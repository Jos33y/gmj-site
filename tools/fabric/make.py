# GMJ@15 fabric: our own print in the spirit of the anniversary cloth. Violet cotton, white
# resist-dye lettering at every angle, big 15th numerals, round seal stamps. Seamless left to right.
import numpy as np, cv2, random, math, sys
from PIL import Image, ImageDraw, ImageFont
W, H = 2400, 1100
rng = random.Random(15)
A = '/tmp/anton.ttf'

mask = Image.new('L', (W, H), 0)          # where the white "resist" sits
d = ImageDraw.Draw(mask)

def stamp(img_fn, x, y, ang, scale=1.0):
    """Render a motif onto its own layer, rotate, paste at x,y (wrapping across the seam)."""
    m = img_fn(scale)
    m = m.rotate(ang, resample=Image.BICUBIC, expand=True)
    for dx in (-W, 0, W):
        mask.paste(255, (int(x + dx - m.width / 2), int(y - m.height / 2)), m)

def hand(text, px, rng_local):
    """Hand-lettered: each character drawn on its own, with a small tilt, size and baseline wobble,
    then its corners rounded like a marker stroke."""
    glyphs = []
    for ch in text:
        sz = int(px * rng_local.uniform(0.9, 1.1))
        font = ImageFont.truetype(A, sz)
        bb = font.getbbox(ch)
        g = Image.new('L', (bb[2] - bb[0] + 24, bb[3] - bb[1] + 24), 0)
        ImageDraw.Draw(g).text((12 - bb[0], 12 - bb[1]), ch, font=font, fill=255)
        g = g.rotate(rng_local.uniform(-7, 7), resample=Image.BICUBIC, expand=True)
        g = g.crop(g.getbbox())  # ink only, so spacing is set by the letters, not their boxes
        glyphs.append((g, rng_local.uniform(-0.05, 0.05) * px))
    gap = px * 0.05
    w = sum(g.width for g, _ in glyphs) + int(gap * (len(glyphs) - 1)) + 8
    h = max(g.height for g, _ in glyphs) + int(px * 0.12)
    im = Image.new('L', (w + 10, h + 10), 0)
    x = 5
    for g, dy in glyphs:
        im.paste(255, (int(x), int(5 + (h - g.height) / 2 + dy)), g)
        x += g.width + gap + rng_local.uniform(-2, 2)
    a = np.array(im)
    k = max(3, int(px * 0.06)) | 1
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    return Image.fromarray(a)

def word(text, size, mirror=False):
    r = random.Random(rng.random())
    def f(scale):
        im = hand(text, int(size * scale), r)
        return im.transpose(Image.FLIP_LEFT_RIGHT) if mirror else im
    return f

def fifteenth(size):
    r = random.Random(rng.random())
    def f(scale):
        s_ = int(size * scale)
        big = hand('15', s_, r); small = hand('TH', int(s_ * 0.32), r)
        big = big.crop(big.getbbox()); small = small.crop(small.getbbox())
        im = Image.new('L', (big.width + small.width + 12, big.height + 12), 0)
        im.paste(255, (0, 6), big); im.paste(255, (big.width + 6, 6), small)
        return im
    return f

def seal(r):
    def f(scale):
        R = int(r * scale); im = Image.new('L', (2 * R + 20, 2 * R + 20), 0); g = ImageDraw.Draw(im)
        c = R + 10
        g.ellipse((c - R, c - R, c + R, c + R), outline=255, width=max(6, R // 9))
        g.ellipse((c - R * 0.72, c - R * 0.72, c + R * 0.72, c + R * 0.72), outline=255, width=max(3, R // 22))
        font = ImageFont.truetype(A, int(R * 0.9)); bb = font.getbbox('15')
        g.text((c - (bb[2] + bb[0]) / 2, c - (bb[3] + bb[1]) / 2), '15', font=font, fill=255)
        # little marks round the ring, like the seal's lettering
        sf = ImageFont.truetype(A, max(10, int(R * 0.16)))
        for k, ch in enumerate('GMJ FAMILY 2011 GMJ 2026 '):
            a = k / 25 * 2 * math.pi
            g.text((c + math.cos(a) * R * 0.86 - 5, c + math.sin(a) * R * 0.86 - 8), ch, font=sf, fill=255)
        return im
    return f

# A loose grid with jitter, so it fills evenly but never looks machine-set.
cols, rows = 7, 4
cells = [(i, j) for i in range(cols) for j in range(rows)]
rng.shuffle(cells)
for n, (i, j) in enumerate(cells):
    x = (i + 0.5 + rng.uniform(-0.35, 0.35)) * W / cols
    y = (j + 0.5 + rng.uniform(-0.3, 0.3)) * H / rows
    ang = rng.choice([0, 0, 90, -90, 180, 15, -20, 200, 75])
    k = n % 9
    if k in (0, 3): stamp(fifteenth(rng.uniform(150, 210)), x, y, ang)
    elif k == 5: stamp(seal(rng.uniform(70, 95)), x, y, rng.uniform(0, 360))
    elif k == 7: stamp(word('2011', rng.uniform(70, 90)), x, y, ang)
    else: stamp(word("GMJ@15", rng.uniform(80, 100), mirror=rng.random() < 0.25), x, y, ang)

# Fill the gaps with small marks: dots and short dashes, as the print has.
for _ in range(220):
    x, y = rng.uniform(0, W), rng.uniform(0, H)
    if rng.random() < 0.6:
        r = rng.uniform(4, 9); 
        for dx in (-W, 0, W): d.ellipse((x + dx - r, y - r, x + dx + r, y + r), fill=255)
    else:
        a = rng.uniform(0, math.pi); L = rng.uniform(14, 30)
        for dx in (-W, 0, W): d.line((x + dx, y, x + dx + math.cos(a) * L, y + math.sin(a) * L), fill=255, width=6)

m = np.array(mask).astype(np.float32) / 255
# Hand-printed edge: warp with soft noise, then roughen the threshold.
def noise(scale, seed):
    r = np.random.default_rng(seed)
    small = r.standard_normal((H // scale + 2, W // scale + 2)).astype(np.float32)
    n = cv2.resize(small, (W + scale * 2, H + scale * 2), interpolation=cv2.INTER_CUBIC)[:H, :W]
    # make it tile across the seam
    n = (n + np.roll(n, W // 2, axis=1)) / 2
    return n
dx = noise(40, 1) * 4.5; dy = noise(40, 2) * 4.5
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
m = cv2.remap(m, (gx + dx) % W, gy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
m = cv2.GaussianBlur(m, (0, 0), 2.2)
grain = noise(3, 3) * 0.16 + noise(12, 4) * 0.12
m = np.clip((m - 0.5 + grain) * 3.2 + 0.5, 0, 1)
# Dye takes unevenly: some letters print fully, some fade to lilac.
uneven = np.clip(0.78 + noise(160, 5) * 0.35, 0.45, 1)
m = m * uneven

# Cloth: violet with a dyed mottle and a faint weave.
ground = np.zeros((H, W, 3), np.float32)
base = np.array([0x5A, 0x22, 0x8A], np.float32) / 255   # RGB
deep = np.array([0x45, 0x16, 0x6E], np.float32) / 255
mott = np.clip(0.55 + noise(110, 6) * 0.28 + noise(20, 7) * 0.08, 0, 1)[..., None]
ground = base * mott + deep * (1 - mott)
weave = (np.sin(gx * 1.9) * np.sin(gy * 1.9) * 0.012)[..., None]
ground = np.clip(ground + weave, 0, 1)
ink = np.array([0xF1, 0xE8, 0xFA], np.float32) / 255     # white with a lilac cast
out = ground * (1 - m[..., None]) + ink * m[..., None]
img = Image.fromarray((out * 255).astype(np.uint8))
img.save(sys.argv[1], quality=82, method=6)
img.resize((W // 3, H // 3)).save('/tmp/fabric_prev.jpg', quality=85)
print(img.size)
