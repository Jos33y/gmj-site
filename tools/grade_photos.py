"""Apply the GMJ photo grade to selected originals and write them into src/assets/photos.

Usage: python3 tools/grade_photos.py <originals-dir> <catalogue.json>
The catalogue is the photo catalogue export (idx -> file). Originals are never changed.

Grade (gmj/photo-catalogue.md): saturation down about 20%, magenta stage light pulled back,
shadows lifted into the logo navy, highlights warmed towards gold, clipped whites softened,
skin kept true. Astro then makes the AVIF and WebP sizes from these files at build time.
"""
import json, os, sys
import numpy as np
from PIL import Image

PICKS = {  # catalogue idx -> slug used by the site
    221: 'hall-hands-raised', 237: 'worship-packed', 56: 'covenant-arms-raised', 101: 'covenant-white-day',
    239: 'anniversary-banner', 206: 'rally-street', 24: 'women-laughing', 20: 'saxophone',
    138: 'programme-prayer', 133: 'hall-from-rear', 167: 'prophet-portrait', 2: 'prophet-preaching',
    236: 'hall-hands-high', 129: 'programme-bibles',
    8: 'hall-arms-raised', 111: 'ministers-praying', 96: 'covenant-handkerchiefs',
    158: 'pray-women-blue', 125: 'testimony-orange',
    93: 'welcome-smiles', 109: 'praise-many-churches', 46: 'women-praying-still', 151: 'man-fists-raised', 156: 'woman-hands-open',
    102: 'covenant-white-joy', 36: 'covenant-choir', 60: 'covenant-white-cloth', 76: 'covenant-drama', 108: 'covenant-hall', 80: 'covenant-rotimi', 85: 'covenant-last-day', 42: 'covenant-word', 94: 'covenant-handkerchiefs-raised',
}
NAVY = np.array([0.03, 0.06, 0.17])
GOLD = np.array([1.0, 0.86, 0.62])

# 15th Anniversary set (Joseey's anniversary.zip, 19 Dec): position in the zip's sorted file list -> slug. Graded the same way.
ANNIV_PICKS = {"4": "anniv-horse", "53": "anniv-hands-up", "72": "anniv-prophet", "50": "anniv-arms-raised", "43": "anniv-rally-dance", "19": "anniv-prints", "12": "anniv-fifteen", "3": "anniv-walk", "32": "anniv-shirt", "55": "anniv-hall", "37": "anniv-group", "69": "anniv-singers", "57": "anniv-dance"}


def grade(im: Image.Image) -> Image.Image:
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255
    lum = (a @ np.array([0.2126, 0.7152, 0.0722]))[..., None]
    a = lum + (a - lum) * 0.8
    mag = np.clip(np.minimum(a[..., 0], a[..., 2]) - a[..., 1], 0, 1)[..., None]
    a = a - mag * np.array([0.22, -0.08, 0.3])
    a = 0.5 + (a - 0.5) * 1.05
    sh = np.clip(1 - lum * 2.2, 0, 1)
    hi = np.clip((lum - 0.55) * 2.2, 0, 1)
    a = a * (1 - 0.22 * sh) + NAVY * 0.22 * sh
    a = a * (1 - 0.14 * hi) + a * GOLD * 0.14 * hi
    a = np.minimum(a, 0.965)
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

src, cat = sys.argv[1], sys.argv[2]
rows = {r['idx']: r for r in json.load(open(cat))}
out = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'photos')
os.makedirs(out, exist_ok=True)
for idx, slug in PICKS.items():
    im = Image.open(os.path.join(src, rows[idx]['file']))
    grade(im).save(os.path.join(out, f'{slug}.jpg'), quality=90, optimize=True, progressive=True)
    print(f'{idx:>4} -> {slug}.jpg {im.size}')
