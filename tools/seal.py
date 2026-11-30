"""Faithful vector redraw of the GMJ seal. Writes a self-contained SVG with lettering as outlines.

Usage: python3 seal.py <anton.woff2> <out.svg> [--backdrop]
Proportions measured from the current logo: outer cyan ring, white lettering band, inner cyan ring, globe.
Lettering follows the ministry name ("GOOD MORNING", two words). Anton (OFL) stands in for the original
condensed face and is converted to paths, so the file never depends on an installed font.
"""
import math, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

font_path, out = sys.argv[1], sys.argv[2]
backdrop = '--backdrop' in sys.argv

C = 256.0
R_OUT, R_BAND_OUT, R_BAND_IN, R_GLOBE = 248.0, 240.0, 179.0, 172.0
CYAN, WHITE, BLUE, RED, NAVY = '#6FC3DC', '#FFFFFF', '#2F40BB', '#D9171C', '#020824'

f = TTFont(font_path)
gs = f.getGlyphSet(); cmap = f.getBestCmap(); hmtx = f['hmtx']; upm = f['head'].unitsPerEm
cap = f['OS/2'].sCapHeight or 0.73 * upm

def glyph_path(ch, scale, angle_deg, radius, outward=True):
    """Place one glyph centred on angle (clockwise from 12 o'clock) with its baseline at radius."""
    name = cmap[ord(ch)]
    adv = hmtx[name][0]
    pen = SVGPathPen(gs)
    a = math.radians(angle_deg)
    # unit vectors: radial (outward) and tangential (clockwise)
    ux, uy = math.sin(a), -math.cos(a)
    tx, ty = math.cos(a), math.sin(a)
    if outward:   # top arc: glyph up = outward, glyph x = clockwise
        xx, xy, yx, yy = tx, ty, ux, uy
        bx, by = C + ux * radius, C + uy * radius
    else:         # bottom arc: glyph up = inward, glyph x = counter-clockwise (reads left to right)
        xx, xy, yx, yy = -tx, -ty, -ux, -uy
        bx, by = C + ux * radius, C + uy * radius
    # font units: x right, y up. Map (gx, gy) -> base + scale*((gx - adv/2) * X + gy * Y), SVG y down handled by vectors
    ox = -adv / 2
    m = (scale * xx, scale * xy, scale * yx, scale * yy,
         bx + scale * ox * xx, by + scale * ox * xy)
    gs[name].draw(TransformPen(pen, m))
    return pen.getCommands(), adv * scale

def arc_text(segments, centre_deg, radius, cap_px, outward, span_max, track=0.06):
    scale = cap_px / cap
    chars = [(ch, col) for word, col in segments for ch in word]
    advs = [hmtx[cmap[ord(ch)]][0] * scale for ch, _ in chars]
    gap = cap_px * track
    total = sum(advs) + gap * (len(chars) - 1)
    circ_r = radius + (cap_px / 2 if outward else -cap_px / 2)
    span = math.degrees(total / circ_r)
    if span > span_max:  # tighten to fit
        k = span_max / span
        scale *= k; cap_px *= k; advs = [x * k for x in advs]; gap *= k
        total = sum(advs) + gap * (len(chars) - 1); span = span_max
    paths = {}
    pos = -total / 2
    for (ch, col), adv in zip(chars, advs):
        mid = pos + adv / 2
        ang = centre_deg + (math.degrees(mid / circ_r) if outward else -math.degrees(mid / circ_r))
        if ch != ' ':
            d, _ = glyph_path(ch, scale, ang, radius, outward)
            paths.setdefault(col, []).append(d)
        pos += adv + gap
    return paths, span

top, top_span = arc_text([('GOOD MORNING ', BLUE), ('JESUS ', RED), ('GLOBAL ', BLUE), ('PRAYER ', RED), ('MINISTRIES', BLUE)],
                         0, 190.0, 38.0, True, 244)
bot, bot_span = arc_text([('MOUNTAIN IN THE CITY', BLUE)], 180, 230.0, 30.0, False, 124, track=0.1)
dot_angle = (top_span / 2 + (360 - top_span - bot_span) / 4)

def P(pts):  # helper: relative to centre
    return ' '.join(f'{x + C:.1f} {y + C:.1f}' if isinstance(x, (int, float)) else x for x, y in pts)

# Page text lines on the Bible, interpolated between top and bottom page curves
def page_lines(side):
    s = 1 if side == 'r' else -1
    out = []
    for col in range(2):
        x0, x1 = (8 + col * 74, 70 + col * 74)
        for i in range(13):
            t = (i + 0.7) / 13.6
            pts = []
            for x in (x0, (x0 + x1) / 2, x1):
                ytop = 28 - 16 * (x / 150) ** 1.4
                ybot = 90 - 8 * (x / 150) ** 1.2
                y = ytop + (ybot - ytop) * t
                pts.append((s * x, y))
            (ax, ay), (bx2, by2), (cx2, cy2) = pts
            length = abs(cx2 - ax)
            out.append(f'M{ax + C:.1f} {ay + C:.1f}Q{bx2 + C:.1f} {by2 - 1.5 + C:.1f} {cx2 + C:.1f} {cy2 + C:.1f}')
    return out

svg = []
svg.append(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="seal-t">')
svg.append('<title id="seal-t">Good Morning Jesus Global Prayer Ministries, Mountain in the City</title>')
svg.append(f'''<defs>
<radialGradient id="ocean" cx="0.36" cy="0.32" r="0.78"><stop offset="0" stop-color="#CDEBFB"/><stop offset="0.35" stop-color="#7DBDEB"/><stop offset="0.75" stop-color="#2F73C4"/><stop offset="1" stop-color="#173F86"/></radialGradient>
<radialGradient id="land" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#F7DC94"/><stop offset="0.5" stop-color="#D9A24E"/><stop offset="1" stop-color="#8F5A22"/></radialGradient>
<radialGradient id="rim" cx="0.5" cy="0.5" r="0.5"><stop offset="0.82" stop-color="#0B2350" stop-opacity="0"/><stop offset="1" stop-color="#0B2350" stop-opacity="0.55"/></radialGradient>
<linearGradient id="cross" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EE3338"/><stop offset="1" stop-color="#B70F14"/></linearGradient>
<linearGradient id="crossH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0444A"/><stop offset="0.5" stop-color="#D9171C"/><stop offset="1" stop-color="#A80D12"/></linearGradient>
<linearGradient id="skinL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E9A774"/><stop offset="1" stop-color="#C47E4C"/></linearGradient>
<linearGradient id="skinR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B06A3C"/><stop offset="1" stop-color="#7E4220"/></linearGradient>
<linearGradient id="thumb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0B88A"/><stop offset="1" stop-color="#C47C48"/></linearGradient>
<linearGradient id="cuff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF9FF"/><stop offset="1" stop-color="#C9C1E3"/></linearGradient>
<linearGradient id="page" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#EFE5CC"/></linearGradient>
<linearGradient id="cover" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A4421"/><stop offset="1" stop-color="#3F200D"/></linearGradient>
<clipPath id="globeClip"><circle cx="{C}" cy="{C}" r="{R_GLOBE}"/></clipPath>
</defs>''')
if backdrop:
    svg.append(f'<rect width="512" height="512" fill="{NAVY}"/>')
# Rings
svg.append(f'<circle cx="{C}" cy="{C}" r="{R_OUT}" fill="{CYAN}"/>')
svg.append(f'<circle cx="{C}" cy="{C}" r="{R_BAND_OUT}" fill="{WHITE}"/>')
svg.append(f'<circle cx="{C}" cy="{C}" r="{R_BAND_IN}" fill="{CYAN}"/>')
# Globe
svg.append(f'<g clip-path="url(#globeClip)">')
svg.append(f'<circle cx="{C}" cy="{C}" r="{R_GLOBE}" fill="url(#ocean)"/>')
grid = []
for k in (-0.75, -0.45, -0.15, 0.15, 0.45, 0.75):
    grid.append(f'<ellipse cx="{C}" cy="{C}" rx="{abs(k) * R_GLOBE:.1f}" ry="{R_GLOBE}" />')
for y in (-120, -70, -20, 30, 80, 130):
    w = math.sqrt(max(0, R_GLOBE ** 2 - y ** 2))
    grid.append(f'<path d="M{C - w:.1f} {C + y:.1f}Q{C:.1f} {C + y + 10:.1f} {C + w:.1f} {C + y:.1f}"/>')
svg.append(f'<g fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1.2">{"".join(grid)}</g>')
import random
rng = random.Random(1111)
def rough(poly, it=3, amp=7.0):
    pts = poly[:]
    for k in range(it):
        out = []
        for i in range(len(pts)):
            a, b = pts[i], pts[(i + 1) % len(pts)]
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            dx, dy = b[0] - a[0], b[1] - a[1]
            L = math.hypot(dx, dy) or 1
            off = rng.uniform(-1, 1) * amp * min(1, L / 30)
            out += [a, (mx - dy / L * off, my + dx / L * off)]
        pts = out
        amp *= 0.55
    return 'M' + 'L'.join(f'{x + C:.1f} {y + C:.1f}' for x, y in pts) + 'Z'
continents = [
    [(-176,-46),(-160,-90),(-130,-125),(-100,-142),(-70,-152),(-40,-146),(-46,-126),(-60,-108),(-70,-86),(-86,-74),(-100,-50),(-118,-28),(-138,-4),(-140,24),(-122,52),(-112,64),(-134,58),(-156,36),(-172,0)],
    [(-20,-168),(4,-176),(30,-166),(28,-150),(8,-144),(-12,-152)],
    [(66,-150),(96,-163),(126,-152),(124,-134),(112,-118),(100,-98),(84,-102),(70,-118)],
    [(96,-84),(124,-90),(150,-80),(166,-56),(174,-20),(168,14),(154,46),(136,74),(120,80),(114,56),(108,30),(96,12),(84,-12),(84,-44),(88,-68)],
    [(-118,92),(-96,84),(-74,96),(-64,118),(-72,142),(-92,160),(-108,156),(-116,130)],
    [(150,-120),(168,-110),(176,-90),(160,-96)],
]
svg.append('<g fill="url(#land)" stroke="#6E4316" stroke-opacity="0.45" stroke-width="0.9" stroke-linejoin="round">' +
           ''.join(f'<path d="{rough(c)}"/>' for c in continents) + '</g>')
svg.append('<g fill="none" stroke="#FFF4D6" stroke-opacity="0.55" stroke-width="1.1" stroke-linecap="round">' +
           ''.join(f'<path d="{rough([(x * 0.7 + cx0 * 0.3, y * 0.7 + cy0 * 0.3) for x, y in c[:len(c)//2]], 2, 5).rstrip("Z")}"/>'
                   for c in continents[:1] + continents[3:4] for cx0, cy0 in [(sum(p[0] for p in c) / len(c), sum(p[1] for p in c) / len(c))]) + '</g>')
svg.append(f'<circle cx="{C}" cy="{C}" r="{R_GLOBE}" fill="url(#rim)"/>')
svg.append(f'<ellipse cx="{C - 62}" cy="{C - 78}" rx="58" ry="34" fill="#FFFFFF" fill-opacity="0.16" transform="rotate(-28 {C - 62} {C - 78})"/>')

# Cross (behind hands, in front of globe)
svg.append(f'<rect x="{C - 18}" y="{C - 140}" width="36" height="170" fill="url(#cross)"/>')
svg.append(f'<rect x="{C - 104}" y="{C - 68}" width="208" height="36" fill="url(#crossH)"/>')
svg.append(f'<rect x="{C - 18}" y="{C - 140}" width="5" height="170" fill="#FF6A6E" fill-opacity="0.35"/>')
svg.append(f'<rect x="{C - 104}" y="{C - 68}" width="208" height="5" fill="#FF6A6E" fill-opacity="0.35"/>')

# Bible
B = lambda d: f'<path d="{d}" transform="translate({C} {C})"'
svg.append(B('M-170 20L-170 116C-106 108 -44 114 0 128C44 114 106 108 170 116L170 20Z') + ' fill="url(#cover)"/>')
for s_ in (-1, 1):
    s = s_
    svg.append(B(f'M{s*158} 84C{s*106} 76 {s*44} 76 {s*2} 90L{s*2} 116C{s*44} 102 {s*106} 100 {s*160} 108Z') + ' fill="#E7DBBD"/>')
    for k in range(5):
        y0 = 88 + k * 4.5
        svg.append(B(f'M{s*158} {y0:.1f}C{s*106} {y0-7:.1f} {s*44} {y0-7:.1f} {s*2} {y0+3:.1f}') + ' fill="none" stroke="#C9B98F" stroke-width="0.8"/>')
    svg.append(B(f'M{s*156} 24C{s*104} 10 {s*42} 10 {s*3} 28L{s*2} 90C{s*44} 76 {s*106} 76 {s*158} 84Z') + ' fill="url(#page)" stroke="#D8CBA6" stroke-width="0.8"/>')
svg.append('<g fill="none" stroke="#8E877A" stroke-width="1.6" stroke-dasharray="7 2 4 2 9 2 5 2" stroke-linecap="round" opacity="0.75">' +
           ''.join(f'<path d="{d}"/>' for d in page_lines('l') + page_lines('r')) + '</g>')
svg.append(B('M-3 28L3 28L4 92L-4 92Z') + ' fill="#D9CDAA" opacity="0.7"/>')
svg.append(B('M-4 116L4 116L5 140L0 133L-5 140Z') + f' fill="{RED}"/>')

# Praying hands, tilted slightly so the fingertips lean left, rising from the open Bible
def capsule(b, t, w, taper=0.78):
    bx, by = b; tx, ty = t
    dx, dy = tx - bx, ty - by; L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L
    wb, wt = w / 2, w * taper / 2
    p1 = (bx + nx * wb, by + ny * wb); p2 = (tx + nx * wt, ty + ny * wt)
    p3 = (tx - nx * wt, ty - ny * wt); p4 = (bx - nx * wb, by - ny * wb)
    return (f'M{p1[0]:.1f} {p1[1]:.1f}L{p2[0]:.1f} {p2[1]:.1f}'
            f'A{wt:.1f} {wt:.1f} 0 0 0 {p3[0]:.1f} {p3[1]:.1f}L{p4[0]:.1f} {p4[1]:.1f}Z')
hands = []
hand = []
# Two hands pressed palm to palm, seen from the front: left hand lit, right hand in shade,
# a seam down the middle, fingertips meeting at the top, both thumbs side by side in front.
hand.append('<path d="M0 10L-21 10C-27 -14 -27 -44 -20 -72C-15 -94 -8 -112 -2 -124C-1 -126 0 -126 0 -124Z" fill="url(#skinL)"/>')
hand.append('<path d="M0 10L21 10C27 -14 27 -44 20 -72C15 -94 8 -112 2 -124C1 -126 0 -126 0 -124Z" fill="url(#skinR)"/>')
# Finger lines on each hand, following the outer edges
hand.append('<path d="M-6 -118C-11 -104 -15 -86 -17 -66M-11 -108C-15 -94 -19 -78 -21 -60" fill="none" stroke="#7A3E1C" stroke-width="1" opacity="0.45" stroke-linecap="round"/>')
hand.append('<path d="M6 -118C11 -104 15 -86 17 -66M11 -108C15 -94 19 -78 21 -60" fill="none" stroke="#4E2410" stroke-width="1" opacity="0.45" stroke-linecap="round"/>')
# Seam between the palms
hand.append('<path d="M0 -124L0 -40" stroke="#4E2410" stroke-width="1.4" opacity="0.7"/>')
# Thumbs: right thumb behind, left thumb in front
hand.append(f'<path d="{capsule((10, 6), (4, -42), 12.5, 0.88)}" fill="#B87443" stroke="#6E3417" stroke-width="0.8"/>')
hand.append(f'<path d="{capsule((-10, 6), (-3, -44), 12.5, 0.88)}" fill="url(#thumb)" stroke="#8A4A24" stroke-width="0.8"/>')
hand.append('<path d="M-8 -36C-6 -39 -3 -39 -1 -36M4 -34C6 -37 8 -37 9 -34" fill="none" stroke="#6E3417" stroke-width="0.9" opacity="0.6"/>')
# Light along the left edge, shade along the right
hand.append('<path d="M-18 -72C-14 -92 -8 -110 -3 -121" fill="none" stroke="#F6C9A2" stroke-width="2" stroke-linecap="round" opacity="0.7"/>')
hand.append('<path d="M21 10C27 -14 27 -44 20 -72" fill="none" stroke="#3E1C0A" stroke-width="1.6" opacity="0.5"/>')
hands.append(f'<g transform="scale(1.12 1.04)">{"".join(hand)}</g>')
hands.append('<g transform="translate(0 6) scale(0.82)"><path d="M-6 6C10 2 30 6 40 18C48 30 44 46 30 52C14 56 0 52 -6 44Z" fill="url(#cuff)" stroke="#A79CCB" stroke-width="1"/>'
 + '<path d="M6 6C-10 2 -30 6 -40 18C-48 30 -44 46 -30 52C-14 56 0 52 6 44Z" fill="url(#cuff)" stroke="#A79CCB" stroke-width="1"/>'
 + '<path d="M-32 22C-24 16 -14 14 -4 16M-36 36C-26 30 -14 28 -2 30M32 24C24 18 14 16 6 18M34 38C26 32 14 30 4 32" fill="none" stroke="#A79CCB" stroke-width="1.2" stroke-linecap="round"/></g>')
svg.append(f'<g transform="translate({C - 2} {C + 56}) rotate(-12)">{"".join(hands)}</g>')
svg.append('</g>')  # end globe clip

# Lettering
for col, ds in top.items():
    svg.append(f'<path fill="{col}" d="{"".join(ds)}"/>')
for col, ds in bot.items():
    svg.append(f'<path fill="{col}" d="{"".join(ds)}"/>')
for s in (-1, 1):
    a = math.radians(180 - s * (180 - dot_angle) if False else s * (dot_angle + (360 - top_span - bot_span) / 4 * 0) )
for s in (-1, 1):
    ang = math.radians(s * (top_span / 2 + (360 - top_span - bot_span) / 4))
    x, y = C + math.sin(ang) * 210, C - math.cos(ang) * 210
    svg.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="{RED}"/>')
svg.append('</svg>')
open(out, 'w').write('\n'.join(svg))
print('top span', round(top_span), 'bottom span', round(bot_span))
