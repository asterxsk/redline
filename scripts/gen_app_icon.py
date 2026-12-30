#!/usr/bin/env python3
"""Generate the multi-resolution Windows app icon (redline.ico) for Redline."""

import math
import os
from PIL import Image, ImageDraw, ImageFilter

S = 1024
ICO_SIZES = [(16, 16), (20, 20), (24, 24), (32, 32), (40, 40), (48, 48), (64, 64), (128, 128), (256, 256)]


def squircle_points(cx, cy, rx, ry, n=4.6, steps=360):
    pts = []
    for i in range(steps):
        t = 2.0 * math.pi * i / steps
        ct, st = math.cos(t), math.sin(t)
        x = cx + rx * math.copysign(abs(ct) ** (2.0 / n), ct)
        y = cy + ry * math.copysign(abs(st) ** (2.0 / n), st)
        pts.append((x, y))
    return pts


def make_squircle_mask(size, margin_ratio=0.055, n=4.6):
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    m = size * margin_ratio
    r = (size - 2.0 * m) * 0.5
    d.polygon(squircle_points(size * 0.5, size * 0.5, r, r, n=n, steps=360), fill=255)
    return mask


def vertical_gradient(size, top_rgb, bot_rgb):
    img = Image.new("RGBA", (size, size))
    px = img.load()
    for y in range(size):
        t = y / (size - 1)
        r = int(top_rgb[0] + (bot_rgb[0] - top_rgb[0]) * t)
        g = int(top_rgb[1] + (bot_rgb[1] - top_rgb[1]) * t)
        b = int(top_rgb[2] + (bot_rgb[2] - top_rgb[2]) * t)
        for x in range(size):
            px[x, y] = (r, g, b, 255)
    return img


def radial_glow(size, cx, cy, radius, rgb, max_alpha):
    q = size // 4
    img = Image.new("RGBA", (q, q), (0, 0, 0, 0))
    px = img.load()
    qcx, qcy, qr = cx / 4.0, cy / 4.0, radius / 4.0
    for y in range(q):
        dy = y - qcy
        for x in range(q):
            dx = x - qcx
            dist = math.hypot(dx, dy) / qr
            if dist < 1.0:
                a = int(max_alpha * ((1.0 - dist) ** 2.2))
                px[x, y] = (rgb[0], rgb[1], rgb[2], a)
    return img.resize((size, size), Image.Resampling.BICUBIC)


def render_redline_tachometer():
    mask = make_squircle_mask(S, 0.055, n=4.6)
    bg = vertical_gradient(S, (232, 32, 54), (156, 11, 28))
    bg = Image.alpha_composite(bg, radial_glow(S, S * 0.5, S * 0.24, S * 0.62, (255, 90, 105), 85))

    rim_layer = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    pts = squircle_points(S * 0.5, S * 0.5, S * 0.443, S * 0.443, n=4.6, steps=360)
    ImageDraw.Draw(rim_layer).line(pts + [pts[0]], fill=(255, 160, 170, 68), width=6, joint="curve")
    bg = Image.alpha_composite(bg, rim_layer)

    tile = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    tile.paste(bg, (0, 0), mask)

    fg = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(fg)
    cx, cy = S * 0.5, S * 0.545
    r_outer = S * 0.315
    r_inner = S * 0.228

    start_deg = 150.0
    end_deg = 390.0
    n_ticks = 11
    for i in range(n_ticks):
        ang_deg = start_deg + (end_deg - start_deg) * (i / (n_ticks - 1))
        rad = math.radians(ang_deg)
        ca, sa = math.cos(rad), math.sin(rad)
        is_redline = i >= 8
        ri = r_inner - (10 if is_redline else 0)
        ro = r_outer + (4 if is_redline else -2)
        w = 32 if is_redline else 24
        nx, ny = -sa * (w * 0.5), ca * (w * 0.5)
        quad = [
            (cx + ca * ri - nx, cy + sa * ri - ny),
            (cx + ca * ro - nx, cy + sa * ro - ny),
            (cx + ca * ro + nx, cy + sa * ro + ny),
            (cx + ca * ri + nx, cy + sa * ri + ny),
        ]
        fill = (14, 14, 18, 255) if is_redline else (255, 255, 255, 248)
        d.polygon(quad, fill=fill)

    arc_pts_out = []
    arc_pts_in = []
    for k in range(48):
        ang = math.radians(330.0 + (396.0 - 330.0) * (k / 47.0))
        arc_pts_out.append((cx + math.cos(ang) * (r_outer + 38), cy + math.sin(ang) * (r_outer + 38)))
        arc_pts_in.append((cx + math.cos(ang) * (r_outer + 18), cy + math.sin(ang) * (r_outer + 18)))
    d.polygon(arc_pts_out + list(reversed(arc_pts_in)), fill=(14, 14, 18, 255))

    n_ang = math.radians(352.0)
    ca, sa = math.cos(n_ang), math.sin(n_ang)
    nx, ny = -sa, ca
    tip_r = r_outer - 8
    tail_r = -62
    needle = [
        (cx + ca * tail_r - nx * 24, cy + sa * tail_r - ny * 24),
        (cx + ca * tip_r - nx * 8, cy + sa * tip_r - ny * 8),
        (cx + ca * (tip_r + 12), cy + sa * (tip_r + 12)),
        (cx + ca * tip_r + nx * 8, cy + sa * tip_r + ny * 8),
        (cx + ca * tail_r + nx * 24, cy + sa * tail_r + ny * 24),
    ]
    sh = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sh).polygon([(x, y + 10) for x, y in needle], fill=(40, 0, 8, 120))
    sh = sh.filter(ImageFilter.GaussianBlur(12))
    fg = Image.alpha_composite(fg, sh)
    d = ImageDraw.Draw(fg)
    d.polygon(needle, fill=(255, 255, 255, 255))

    hr = 52
    d.ellipse((cx - hr, cy - hr, cx + hr, cy + hr), fill=(14, 14, 18, 255))
    hr2 = 22
    d.ellipse((cx - hr2, cy - hr2, cx + hr2, cy + hr2), fill=(255, 255, 255, 255))

    out = Image.alpha_composite(tile, fg)
    res = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    res.paste(out, (0, 0), mask)
    return res


def main():
    repo_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    ico_path = os.path.join(repo_root, "redline.ico")
    master = render_redline_tachometer()
    master.save(ico_path, format="ICO", sizes=ICO_SIZES)
    print(f"Generated {ico_path} ({os.path.getsize(ico_path)} bytes, {len(ICO_SIZES)} sizes)")


if __name__ == "__main__":
    main()
