"""Build the Windows icon and README artwork from redline.svg with resvg-py and Pillow."""

from io import BytesIO
from pathlib import Path

from PIL import Image
from resvg_py import svg_to_bytes

ROOT = Path(__file__).resolve().parents[1]
ICO_SIZES = [(s, s) for s in (16, 20, 24, 32, 40, 48, 64, 128, 256)]


def main():
    png = svg_to_bytes(svg_path=str(ROOT / "redline.svg"))
    (ROOT / "demo" / "redline_icon.png").write_bytes(png)
    with Image.open(BytesIO(png)) as master:
        master.save(ROOT / "redline.ico", format="ICO", sizes=ICO_SIZES)


if __name__ == "__main__":
    main()
