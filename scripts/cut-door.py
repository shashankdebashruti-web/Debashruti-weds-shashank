# python scripts/cut-door.py [--check <dir>]
# Cuts the golden temple door pictures into the pieces the opening doors use. There are two drawings of the same
# door: `wide` (16:9, desktop) and `tall` (9:19.5, phone). For each one:
#   src/opening/door-<kind>-frame.webp   the whole picture, the arched doorway left transparent (the next page shows there)
#   src/opening/door-<kind>-leaf-l.webp  the left door leaf, arched at the top
#   src/opening/door-<kind>-leaf-r.webp  the right door leaf
# The doorway, in source pixels, is the box L..R x T..B with a round arch on top. styles.css places the leaves with
# the same numbers as percentages (printed below). --check writes the outline drawn over each picture.
import sys
from PIL import Image, ImageDraw, ImageEnhance

DOORS = {
    'wide': dict(src='art/raw-door/door-wide.png', L=623, R=1047, T=203, B=789),
    'tall': dict(src='art/raw-door/door-tall.png', L=155, R=697, T=427, B=1456),
}
SS = 4  # supersampled mask for a smooth arch edge


# A gentle warm grade, the client's reference (peach light, orange-peach marigolds, the door and the white
# flowers light; an earlier stronger orange was too much): shadows and midtones get a strong orange push, highlights only
# a little, blended by brightness.
def tone(im, sat, r, g, b, con=1.0, lift=0):
    im = ImageEnhance.Color(im).enhance(sat)
    R, G, B = im.split()
    R = R.point(lambda v: min(255, round(v * r + lift)))
    G = G.point(lambda v: min(255, round(v * g + lift * .6)))
    B = B.point(lambda v: min(255, round(v * b + lift * .35)))
    return ImageEnhance.Contrast(Image.merge('RGB', (R, G, B))).enhance(con)


def grade(im):
    light = im.convert('L').point(lambda v: round(255 * (v / 255) ** 1.6))
    out = Image.composite(tone(im, 1.02, 1.0, 0.97, 0.93, 1.0, 2), tone(im, 1.12, 1.03, 0.9, 0.74, 1.08), light)
    return ImageEnhance.Brightness(out).enhance(1.03)
check = sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else None


def arch_mask(d, w, h, ox, oy):
    """mask of the doorway drawn into a w x h canvas whose origin is source pixel (ox, oy)"""
    L, R, T, B = d['L'], d['R'], d['T'], d['B']
    r = (R - L) / 2
    m = Image.new('L', (w * SS, h * SS), 0)
    g = ImageDraw.Draw(m)
    g.ellipse(((L - ox) * SS, (T - oy) * SS, (R - ox) * SS, (T - oy + 2 * r) * SS), fill=255)
    g.rectangle(((L - ox) * SS, (T - oy + r) * SS, (R - ox) * SS, (B - oy) * SS), fill=255)
    return m.resize((w, h), Image.LANCZOS)


for kind, d in DOORS.items():
    im = grade(Image.open(d['src']).convert('RGB'))
    W, H = im.size
    L, R, T, B = d['L'], d['R'], d['T'], d['B']
    CX = (L + R) // 2
    if check:
        o = im.copy()
        g = ImageDraw.Draw(o)
        r = (R - L) / 2
        g.arc((L, T, R, T + 2 * r), 180, 360, fill=(0, 0, 255), width=2)
        g.line([(L, T + r), (L, B), (R, B), (R, T + r)], fill=(0, 0, 255), width=2)
        g.line([(CX, T), (CX, B)], fill=(255, 0, 0), width=1)
        o.crop((L - 60, T - 60, R + 60, B + 30)).save(f'{check}/check-{kind}.png')
        continue
    frame = im.convert('RGBA')
    frame.putalpha(Image.eval(arch_mask(d, W, H, 0, 0), lambda v: 255 - v))
    frame.save(f'src/opening/door-{kind}-frame.webp', quality=88, method=6)
    for side, (a, b) in {'l': (L, CX), 'r': (CX, R)}.items():
        leaf = im.crop((a, T, b, B)).convert('RGBA')
        leaf.putalpha(arch_mask(d, b - a, B - T, a, T))
        leaf.save(f'src/opening/door-{kind}-leaf-{side}.webp', quality=90, method=6)
    pc = lambda v, n: round(v / n * 100, 3)
    print(kind, (W, H), {'left': pc(L, W), 'mid': pc(CX, W), 'top': pc(T, H), 'width': pc(CX - L, W), 'height': pc(B - T, H)})
