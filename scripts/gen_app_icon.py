"""Build the Windows ICO (Microsoft-spec BMP DIB + 256px PNG) and PNG artwork from redline.svg."""

from io import BytesIO
from pathlib import Path
import struct

from PIL import Image
from resvg_py import svg_to_bytes

ROOT = Path(__file__).resolve().parents[1]
ICO_SIZES = (16, 20, 24, 32, 40, 48, 64, 128, 256)


def encode_dib_32bpp(img: Image.Image) -> bytes:
    """Encode a square RGBA image as an uncompressed 32-bit BGRA ICO DIB + 1-bit AND mask."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.tobytes()

    # XOR mask: bottom-up 32-bit BGRA
    xor_rows = bytearray(w * h * 4)
    stride = w * 4
    for y in range(h):
        src_row = (h - 1 - y) * stride
        dst_row = y * stride
        for x in range(w):
            si = src_row + x * 4
            di = dst_row + x * 4
            xor_rows[di] = pixels[si + 2]      # B
            xor_rows[di + 1] = pixels[si + 1]  # G
            xor_rows[di + 2] = pixels[si]      # R
            xor_rows[di + 3] = pixels[si + 3]  # A

    # AND mask: bottom-up 1-bit mask, each row padded to 32-bit (4-byte) boundary
    and_row_bytes = ((w + 31) // 32) * 4
    and_rows = bytearray(and_row_bytes * h)
    for y in range(h):
        src_row = (h - 1 - y) * stride
        dst_row = y * and_row_bytes
        for x in range(w):
            if pixels[src_row + x * 4 + 3] == 0:
                and_rows[dst_row + (x >> 3)] |= 0x80 >> (x & 7)

    # BITMAPINFOHEADER (biHeight = 2 * h for XOR + AND masks)
    header = struct.pack(
        "<IIIHHIIIIII",
        40,                  # biSize
        w,                   # biWidth
        h * 2,               # biHeight
        1,                   # biPlanes
        32,                  # biBitCount
        0,                   # biCompression (BI_RGB)
        len(xor_rows) + len(and_rows),  # biSizeImage
        0, 0, 0, 0,          # XPelsPerMeter, YPelsPerMeter, ClrUsed, ClrImportant
    )
    return header + bytes(xor_rows) + bytes(and_rows)


def build_hybrid_ico(master: Image.Image) -> bytes:
    """Write ICO with uncompressed 32bpp BMP DIBs for <=128px and PNG for 256px."""
    payloads = []
    for size in ICO_SIZES:
        resized = master.resize((size, size), Image.Resampling.LANCZOS)
        if size >= 256:
            buf = BytesIO()
            resized.save(buf, format="PNG", optimize=True)
            data = buf.getvalue()
        else:
            data = encode_dib_32bpp(resized)
        payloads.append((size, data))

    out = bytearray(struct.pack("<HHH", 0, 1, len(payloads)))
    offset = 6 + 16 * len(payloads)
    for size, data in payloads:
        dim = 0 if size >= 256 else size
        out.extend(struct.pack("<BBBBHHII", dim, dim, 0, 0, 1, 32, len(data), offset))
        offset += len(data)
    for _, data in payloads:
        out.extend(data)
    return bytes(out)


def main():
    png = svg_to_bytes(svg_path=str(ROOT / "redline.svg"))
    (ROOT / "demo" / "redline_icon.png").write_bytes(png)
    with Image.open(BytesIO(png)) as master:
        (ROOT / "redline.ico").write_bytes(build_hybrid_ico(master))


if __name__ == "__main__":
    main()
