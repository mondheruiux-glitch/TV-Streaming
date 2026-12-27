"""Makes the blurred backgrounds behind the glass panels (src/ui/Glass.tsx). Needs Pillow.

Run it again when the posters in PosterWall.tsx or public/assets/donate.jpg change: python3 scripts/glass.py
"""
import re
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ASSETS = Path(__file__).parents[1] / 'public' / 'assets'
OUT = ASSETS / 'glass'
# The poster wall's sizes on a 1920 px screen (PosterWall.module.css). PAD lets a row's blur fade into the next.
CARD, GAP, PAD, SHRINK = (310, 194), 16, 48, 6


def soften(image, radius, colour, light):
    image = image.filter(ImageFilter.GaussianBlur(radius))
    image = ImageEnhance.Color(image).enhance(colour)
    return ImageEnhance.Brightness(image).enhance(light)


source = (ASSETS.parents[1] / 'src' / 'ui' / 'PosterWall.tsx').read_text()
rows = [re.findall(r"'([^']+)'", line) for line in source.split('const ROWS = [')[1].split('];')[0].splitlines()]
for number, names in enumerate(row for row in rows if row):
    width = len(names) * (CARD[0] + GAP)
    strip = Image.new('RGBA', (width * 3, CARD[1] + 2 * PAD))
    for i, name in enumerate(names * 3):  # three times, so the middle one repeats without a seam
        card = ImageOps.fit(Image.open(ASSETS / 'cards' / f'{name}.webp').convert('RGBA'), CARD)
        strip.paste(card, (i * (CARD[0] + GAP), PAD))
    # Premultiplied, so the see-through edge does not turn dark.
    strip = strip.convert('RGBa').filter(ImageFilter.GaussianBlur(22)).convert('RGBA')
    red, green, blue, alpha = strip.split()
    colour = soften(Image.merge('RGB', (red, green, blue)), 0, 1.35, 0.74)
    strip = Image.merge('RGBA', (*colour.split(), alpha)).crop((width, 0, width * 2, strip.height))
    strip.resize((width // SHRINK, strip.height // SHRINK), Image.LANCZOS).save(OUT / f'row-{number + 1}.webp', quality=80)

picture = soften(Image.open(ASSETS / 'donate.jpg').convert('RGB'), 36, 1.4, 1.15)
picture.resize((320, 180), Image.LANCZOS).save(OUT / 'donate.jpg', quality=85)
