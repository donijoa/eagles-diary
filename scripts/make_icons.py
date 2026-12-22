#!/usr/bin/env python3
"""Generate app icons for '이글스 직관 다꾸' with Pillow.

Draws the hand-traced line-art Suri (수리) mascot — round white egg body with
2-point tuft, tiny dot eyes, yellow oval beak, pink blush and a Hanwha-orange
scarf with navy stripes — on a warm cream (#FFF8F0) rounded sticker tile with
a bold dark ink outline (#2B2623). Vector-like: drawn at 4x and downsampled.

Run: python3 scripts/make_icons.py
"""
import math
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, "icons")
os.makedirs(OUT, exist_ok=True)

CREAM = (255, 248, 240)
PEACH = (255, 233, 218)
INK = (43, 38, 35)
WHITE = (255, 255, 255)
ORANGE = (255, 107, 43)
NAVY = (30, 41, 66)
BEAK = (255, 210, 63)
BLUSH = (255, 194, 194)
PINK = (255, 143, 163)

UNIT = 240.0  # SVG viewBox units


def bez(p0, p1, p2, p3, n=30):
    pts = []
    for i in range(1, n + 1):
        t = i / n
        u = 1 - t
        pts.append((
            u ** 3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t ** 3 * p3[0],
            u ** 3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t ** 3 * p3[1],
        ))
    return pts


def qbez(p0, p1, p2, n=24):
    pts = []
    for i in range(1, n + 1):
        t = i / n
        u = 1 - t
        pts.append((
            u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
            u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
        ))
    return pts


def path_from(start, segments):
    """Build a point list from ('C', c1, c2, end) / ('Q', c, end) / ('L', end) segments."""
    pts = [start]
    cur = start
    for seg in segments:
        kind = seg[0]
        if kind == "C":
            pts += bez(cur, seg[1], seg[2], seg[3])
            cur = seg[3]
        elif kind == "Q":
            pts += qbez(cur, seg[1], seg[2])
            cur = seg[2]
        elif kind == "L":
            pts.append(seg[1])
            cur = seg[1]
    return pts


# Geometry in 240-unit coordinates (traced from assets/svg/suri-home.svg)
BODY = path_from((120, 64), [
    ("C", (132, 52), (137, 41), (136, 33)),
    ("C", (143, 40), (144, 48), (142, 56)),
    ("C", (150, 51), (156, 46), (158, 41)),
    ("C", (158, 51), (154, 60), (149, 67)),
    ("C", (176, 76), (190, 108), (189, 138)),
    ("C", (188, 175), (162, 195), (120, 195)),
    ("C", (78, 195), (52, 175), (51, 138)),
    ("C", (50, 108), (66, 72), (104, 65)),
    ("C", (110, 64), (115, 64), (120, 64)),
])
ARM_L = path_from((62, 135), [
    ("C", (42, 122), (40, 104), (54, 98)),
    ("C", (62, 104), (64, 114), (68, 122)),
])
ARM_R = path_from((178, 135), [
    ("C", (198, 122), (200, 104), (186, 98)),
    ("C", (178, 104), (176, 114), (172, 122)),
])
TAIL_CURVE = path_from((178, 164), [("Q", (202, 158), (200, 138))])
TAIL_FLAME = path_from((200, 138), [
    ("C", (191, 134), (189, 121), (196, 116)),
    ("C", (198, 122), (202, 121), (205, 115)),
    ("C", (212, 121), (210, 135), (200, 138)),
])
SCARF_BAND = path_from((64, 150), [
    ("Q", (120, 168), (176, 150)),
    ("L", (172, 170)),
    ("Q", (120, 186), (68, 170)),
])
SCARF_TAIL = path_from((138, 166), [
    ("L", (156, 164)),
    ("L", (160, 194)),
    ("L", (142, 196)),
])
MOUTH = path_from((108, 128), [("Q", (120, 133), (132, 128))])


def draw_suri(d, S, k, dy):
    """Draw Suri scaled by k around (120,120) with vertical offset dy (in units)."""
    pxu = S / UNIT

    def P(pt):
        x, y = pt
        return ((120 + (x - 120) * k) * pxu, (120 + (y - 120) * k + dy) * pxu)

    def pts(lst):
        return [P(p) for p in lst]

    def w(stroke_width):
        return max(1, int(round(stroke_width * pxu * k)))

    def ell(cx, cy, rx, ry, fill=None, outline=None, outline_w=0):
        x, y = P((cx, cy))
        box = [x - rx * pxu * k, y - ry * pxu * k, x + rx * pxu * k, y + ry * pxu * k]
        d.ellipse(box, fill=fill, outline=outline, width=w(outline_w) if outline else 0)

    # feet
    for foot in [
        [((98, 192), (92, 208)), ((98, 192), (98, 210)), ((98, 192), (105, 207))],
        [((142, 192), (135, 207)), ((142, 192), (142, 210)), ((142, 192), (148, 208))],
    ]:
        for a, b in foot:
            d.line([P(a), P(b)], fill=INK, width=w(5.5))
            r = w(5.5) / 2
            for pt in (P(a), P(b)):
                d.ellipse([pt[0] - r, pt[1] - r, pt[0] + r, pt[1] + r], fill=INK)

    # tiny tail flame
    d.line(pts(TAIL_CURVE), fill=INK, width=w(4), joint="curve")
    d.polygon(pts(TAIL_FLAME), fill=ORANGE)
    d.line(pts(TAIL_FLAME) + [pts(TAIL_FLAME)[0]], fill=INK, width=w(3.5), joint="curve")

    # waving arms
    for arm in (ARM_L, ARM_R):
        ap = pts(arm)
        d.polygon(ap, fill=WHITE)
        d.line(ap, fill=INK, width=w(5.5), joint="curve")
        for pt in (ap[0], ap[-1]):
            r = w(5.5) / 2
            d.ellipse([pt[0] - r, pt[1] - r, pt[0] + r, pt[1] + r], fill=INK)

    # egg body with 2-point tuft
    bp = pts(BODY)
    d.polygon(bp, fill=WHITE)
    d.line(bp + [bp[0]], fill=INK, width=w(5.5), joint="curve")

    # orange scarf band + navy stripes
    inter = pts(SCARF_BAND)
    d.polygon(inter, fill=ORANGE)
    d.line(inter + [inter[0]], fill=INK, width=w(4.5), joint="curve")
    for a, b in [((84, 156), (92, 175)), ((112, 162), (114, 180)), ((140, 160), (138, 178))]:
        d.line([P(a), P(b)], fill=NAVY, width=w(8))

    # scarf tail
    st = pts(SCARF_TAIL)
    d.polygon(st, fill=ORANGE)
    d.line(st + [st[0]], fill=INK, width=w(4), joint="curve")
    d.line([P((140, 176)), P((158, 174))], fill=NAVY, width=w(6))

    # face: blush, dot eyes, beak, smile
    ell(86, 134, 8, 4.5, fill=BLUSH)
    ell(154, 134, 8, 4.5, fill=BLUSH)
    ell(96, 120, 6, 6, fill=INK)
    ell(144, 120, 6, 6, fill=INK)
    ell(120, 128, 13, 8.5, fill=BEAK, outline=INK, outline_w=4)
    mp = pts(MOUTH)
    d.line(mp, fill=INK, width=w(3), joint="curve")
    for pt in (mp[0], mp[-1]):
        r = w(3) / 2
        d.ellipse([pt[0] - r, pt[1] - r, pt[0] + r, pt[1] + r], fill=INK)


def make_icon(size, maskable=False, ss=4):
    S = size * ss
    pxu = S / UNIT
    img = Image.new("RGB", (S, S), CREAM)
    d = ImageDraw.Draw(img)

    # soft peach halo behind Suri
    halo_c = (120, 126 if not maskable else 124)
    halo_r = 88 if not maskable else 96
    hx, hy, hr = halo_c[0] * pxu, halo_c[1] * pxu, halo_r * pxu
    d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=PEACH)

    if maskable:
        draw_suri(d, S, 0.72, 4)
    else:
        draw_suri(d, S, 0.80, 5)
        # bold dark-ink rounded sticker outline
        inset = 8 * pxu
        rad = 46 * pxu
        d.rounded_rectangle([inset, inset, S - inset, S - inset], radius=rad,
                            outline=INK, width=max(2, int(round(6.5 * pxu))))

    return img.resize((size, size), Image.LANCZOS)


def main():
    specs = [
        ("icon-192.png", 192, False),
        ("icon-512.png", 512, False),
        ("icon-maskable-512.png", 512, True),
        ("apple-touch-icon.png", 180, False),
        ("favicon-32.png", 32, False),
    ]
    for name, size, maskable in specs:
        im = make_icon(size, maskable=maskable)
        path = os.path.join(OUT, name)
        im.save(path, optimize=True)
        print("wrote", path, im.size)


if __name__ == "__main__":
    main()
