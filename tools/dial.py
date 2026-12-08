"""Draw two dials: 4:05 (C major) and 9:05 (C minor), mirror images. Usage: dial.py OUT.svg"""
import math, sys

W, H = 900, 1730
R, r = 290, 175
NOTES = ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F']
LIT = {0: '#FF9A62', 1: '#FFD257', 2: '#FFE08A', 3: '#FFE9AE', 4: '#FFF0C9', 5: '#FFF6E0',
       -1: '#FF7F86', -2: '#FF9AA8', -3: '#FFB3C0', -4: '#FFCBD5'}
FONT = "font-family=\"'DejaVu Sans', 'Noto Sans', Arial, sans-serif\""


def pt(cx, cy, place, rho):
    a = math.radians(place * 30.0)
    return cx + rho * math.sin(a), cy - rho * math.cos(a)


def wedge(cx, cy, place, fill):
    gap = 0.6 / 30.0
    a0, a1 = place - 0.5 + gap, place + 0.5 - gap
    x0, y0 = pt(cx, cy, a0, R)
    x1, y1 = pt(cx, cy, a1, R)
    x2, y2 = pt(cx, cy, a1, r)
    x3, y3 = pt(cx, cy, a0, r)
    return (f'<path d="M{x0:.1f},{y0:.1f} A{R},{R} 0 0 1 {x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f} '
            f'A{r},{r} 0 0 0 {x3:.1f},{y3:.1f} Z" fill="{fill}"/>')


def dial(cx, cy, fan, hour, minute):
    out = []
    for p in range(12):
        off = fan.get(p)
        lit = off is not None
        out.append(wedge(cx, cy, p, LIT[off] if lit else '#343434'))
        x, y = pt(cx, cy, p, (R + r) / 2 + (8 if p == 0 else 0))
        out.append(f'<text x="{x:.1f}" y="{y + 14:.1f}" text-anchor="middle" font-size="40" '
                   f'font-weight="600" fill="{"#3a2a20" if lit else "#8c8c8c"}" {FONT}>'
                   f'{NOTES[p]}</text>')
        if p == 0:
            x, y = pt(cx, cy, 0, (R + r) / 2 - 34)
            out.append(f'<text x="{x:.1f}" y="{y + 5:.1f}" text-anchor="middle" font-size="16" '
                       f'fill="#3a2a20" {FONT}>home</text>')
        x, y = pt(cx, cy, p, R + 30)
        out.append(f'<text x="{x:.1f}" y="{y + 8:.1f}" text-anchor="middle" font-size="22" '
                   f'fill="#8c8c8c" {FONT}>{12 if p == 0 else p}</text>')
    # the mirror: through the midpoint of home and its fifth
    x0, y0 = pt(cx, cy, 0.5, R + 14)
    x1, y1 = pt(cx, cy, 6.5, R + 14)
    out.append(f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="#9a9a9a" '
               f'stroke-width="1.6" stroke-dasharray="5 9"/>')
    # the chord: home, minute hand, hour hand
    tri = [pt(cx, cy, p, r - 10) for p in (0, minute, hour)]
    out.append('<polygon points="' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in tri) +
               '" fill="#ffffff" fill-opacity="0.10" stroke="#ffffff" stroke-width="2.5" '
               'stroke-linejoin="round"/>')
    for place, length, width in ((hour, 112, 11), (minute, 150, 5.5)):
        x, y = pt(cx, cy, place, length)
        out.append(f'<line x1="{cx}" y1="{cy}" x2="{x:.1f}" y2="{y:.1f}" stroke="#ffffff" '
                   f'stroke-width="{width}" stroke-linecap="round"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="10" fill="#ffffff"/>')
    for i, (x, y) in enumerate(tri):
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="7.5" '
                   f'fill="{"#FF9A62" if i == 0 else "#ffffff"}" stroke="#1f1f1f" '
                   f'stroke-width="2"/>')
    return '\n'.join(out)


def caption(y, big, small):
    return (f'<text x="{W / 2}" y="{y}" text-anchor="middle" font-size="34" font-weight="600" '
            f'fill="#f2f2f2" {FONT}>{big}</text>\n'
            f'<text x="{W / 2}" y="{y + 38}" text-anchor="middle" font-size="21" fill="#a8a8a8" '
            f'{FONT}>{small}</text>')


major_fan = {p % 12: p for p in range(-1, 6)}     # places 11 to 5
minor_fan = {p % 12: p for p in range(-4, 3)}     # places 8 to 2
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<rect width="{W}" height="{H}" fill="#1f1f1f"/>
<text x="{W / 2}" y="62" text-anchor="middle" font-size="42" font-weight="600" fill="#f2f2f2" {FONT}>The time is a chord</text>
<text x="{W / 2}" y="100" text-anchor="middle" font-size="22" fill="#a8a8a8" {FONT}>home, the hour hand and the minute hand</text>
{dial(450, 480, major_fan, 4, 1)}
{caption(862, '4:05 is C major', 'C, E and G. The seven lit places are the key of C major.')}
{dial(450, 1282, minor_fan, 9, 1)}
{caption(1664, '9:05 is C minor', 'The same shape in the dashed mirror. The lit fan mirrors too.')}
</svg>
'''
open(sys.argv[1], 'w', encoding='utf-8').write(svg)
