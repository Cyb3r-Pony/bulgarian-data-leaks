#!/usr/bin/env python3
"""Generates og-image.png (1200x630) for social link previews. Run: python3 scripts/make-og-image.py"""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
root = os.path.join(os.path.dirname(__file__), '..')
data = json.load(open(os.path.join(root, 'data.json'), encoding='utf-8'))
leaks = data['leaks']
total = len(leaks); priv = sum(l['sector'] == 'private' for l in leaks); pub = total - priv
W, H = 1200, 630
RED, CYAN, BG = (255, 43, 61), (34, 211, 238), (11, 14, 19)
F = '/usr/share/fonts/truetype/dejavu/'
def font(name, size): return ImageFont.truetype(F + name, size)
img = Image.new('RGB', (W, H), BG)
# subtle grid
g = ImageDraw.Draw(img)
for x in range(0, W, 40): g.line([(x, 0), (x, H)], fill=(20, 24, 31))
for y in range(0, H, 40): g.line([(0, y), (W, y)], fill=(20, 24, 31))
# red glow
glow = Image.new('RGB', (W, H), (0, 0, 0)); gd = ImageDraw.Draw(glow)
gd.ellipse([-250, 330, 650, 900], fill=(110, 10, 22)); gd.ellipse([800, -300, 1400, 200], fill=(8, 60, 72))
glow = glow.filter(ImageFilter.GaussianBlur(120))
img = Image.blend(img, Image.composite(glow, img, glow.convert('L').point(lambda v: min(255, v * 2))), 0.9)
d = ImageDraw.Draw(img)
# border frame
d.rectangle([24, 24, W - 25, H - 25], outline=(48, 54, 66), width=2)
d.rectangle([24, 24, 34, H - 25], fill=RED)
# database icon with crack
cx, cy = 1000, 215
for dy in (0, 70, 140):
    d.ellipse([cx - 95, cy - 120 + dy, cx + 95, cy - 70 + dy], outline=CYAN, width=5)
d.line([(cx - 95, cy - 95), (cx - 95, cy + 45)], fill=CYAN, width=5)
d.line([(cx + 95, cy - 95), (cx + 95, cy + 45)], fill=CYAN, width=5)
d.ellipse([cx - 95, cy + 20, cx + 95, cy + 70], outline=CYAN, width=5)
d.line([(cx - 10, cy - 130), (cx - 45, cy - 40), (cx + 5, cy - 40), (cx - 30, cy + 70)], fill=RED, width=11, joint='curve')
d.ellipse([cx - 44, cy + 96, cx - 16, cy + 124], fill=RED)
# text
d.text((80, 80), '// THREAT INTELLIGENCE DATABASE', font=font('DejaVuSansMono.ttf', 24), fill=CYAN)
d.text((80, 150), 'BULGARIAN', font=font('DejaVuSansMono-Bold.ttf', 92), fill=(244, 246, 250))
d.text((80, 252), 'DATA LEAKS', font=font('DejaVuSansMono-Bold.ttf', 92), fill=RED)
d.text((80, 372), 'Tracking breaches exposing the data of Bulgarian', font=font('DejaVuSans.ttf', 27), fill=(170, 180, 196))
d.text((80, 410), 'citizens and organisations', font=font('DejaVuSans.ttf', 27), fill=(170, 180, 196))
# stat boxes
def box(x, num, label, color):
    d.rounded_rectangle([x, 480, x + 230, 580], radius=12, fill=(17, 21, 28), outline=(48, 54, 66), width=2)
    d.rectangle([x, 492, x + 5, 568], fill=color)
    d.text((x + 26, 492), str(num), font=font('DejaVuSansMono-Bold.ttf', 46), fill=(244, 246, 250))
    d.text((x + 26, 548), label, font=font('DejaVuSansMono.ttf', 17), fill=(150, 160, 178))
box(80, total, 'TOTAL LEAKS', RED); box(330, priv, 'PRIVATE SECTOR', CYAN); box(580, pub, 'PUBLIC SECTOR', CYAN)
d.text((870, 560), 'bgdataleaks.xyz', font=font('DejaVuSansMono-Bold.ttf', 30), fill=(244, 246, 250))
img.save(os.path.join(root, 'og-image.png'), optimize=True)
print('og-image.png written', os.path.getsize(os.path.join(root, 'og-image.png')) // 1024, 'KB')
