# python scripts/cut-door.py
# Cuts the golden temple door (art/raw-door/door-src.jpg, 900x1600) into the pieces the opening doors use:
#   src/opening/door-frame.webp   the whole picture with the arched doorway left transparent (the next page shows there)
#   src/opening/door-leaf-l.webp  the left door leaf, arched at the top
#   src/opening/door-leaf-r.webp  the right door leaf
#   src/opening/door-blur.webp    a small blurred copy that fills the sides on wide screens
# The doorway (in source pixels) is the box L..R x T..B with a round arch on top; Gate.jsx/styles.css place the
# leaves with the same numbers as percentages.
from PIL import Image, ImageDraw, ImageFilter

SRC = 'art/raw-door/door-src.jpg'
L, R, T, B = 196, 716, 317, 1278
CX = (L + R) // 2
SS = 4  # supersampled mask for a smooth arch edge

im = Image.open(SRC).convert('RGB')
W, H = im.size

def arch_mask(w, h, ox, oy):
    """mask of the doorway drawn into a w x h canvas whose origin is source pixel (ox, oy)"""
    m = Image.new('L', (w * SS, h * SS), 0)
    d = ImageDraw.Draw(m)
    r = (R - L) / 2
    x0, y0 = (L - ox) * SS, (T - oy) * SS
    d.ellipse((x0, y0, (R - ox) * SS, (T - oy + 2 * r) * SS), fill=255)
    d.rectangle((x0, (T - oy + r) * SS, (R - ox) * SS, (B - oy) * SS), fill=255)
    return m.resize((w, h), Image.LANCZOS)

hole = arch_mask(W, H, 0, 0)
frame = im.copy().convert('RGBA')
frame.putalpha(Image.eval(hole, lambda v: 255 - v))
frame.save('src/opening/door-frame.webp', quality=88, method=6)

for side, (a, b) in {'l': (L, CX), 'r': (CX, R)}.items():
    box = (a, T, b, B)
    leaf = im.crop(box).convert('RGBA')
    leaf.putalpha(arch_mask(b - a, B - T, a, T))
    leaf.save(f'src/opening/door-leaf-{side}.webp', quality=90, method=6)

im.resize((W // 6, H // 6), Image.LANCZOS).filter(ImageFilter.GaussianBlur(6)).save('src/opening/door-blur.webp', quality=70)
print('door: frame', (W, H), 'leaves', (CX - L, B - T), 'percent', {
    'left': round(L / W * 100, 3), 'mid': round(CX / W * 100, 3), 'top': round(T / H * 100, 3),
    'width': round((CX - L) / W * 100, 3), 'height': round((B - T) / H * 100, 3)})
