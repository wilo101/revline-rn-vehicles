# Draws all Revline art: icons, night backdrops, launcher mark. Own work, no third-party assets. Run from project root: python3 tools/gen_assets.py
from PIL import Image, ImageDraw
import math, os
O = 'assets/img'; os.makedirs(O, exist_ok=True)
S = 8; N = 96
COL = {'k': (8, 10, 20), 'w': (255, 255, 255), 'g': (150, 158, 178), 'b': (74, 120, 255), 'r': (255, 92, 92), 's': (70, 214, 130)}
def icon(name, fn):
    for ck, col in COL.items():
        im = Image.new('RGBA', (N*S, N*S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        fn(d, col + (255,), N*S); im.resize((N, N), Image.LANCZOS).save(f'{O}/i_{name}_{ck}.png')
def L(d, c, pts, w=6, s=8): d.line([(x*s, y*s) for x, y in pts], fill=c, width=w*s, joint='curve')
def circ(d, c, x, y, r, w=6, s=8): d.ellipse([(x-r)*s, (y-r)*s, (x+r)*s, (y+r)*s], outline=c, width=w*s)
def rr(d, c, x0, y0, x1, y1, r=8, w=6, s=8): d.rounded_rectangle([x0*s, y0*s, x1*s, y1*s], radius=r*s, outline=c, width=w*s)
def dot(d, c, x, y, r, s=8): d.ellipse([(x-r)*s, (y-r)*s, (x+r)*s, (y+r)*s], fill=c)
def heart(x, y, k):
    pts = []
    for i in range(60):
        t = i/60*2*math.pi; pts.append((x + k*16*math.sin(t)**3, y - k*(13*math.cos(t) - 5*math.cos(2*t) - 2*math.cos(3*t) - math.cos(4*t))))
    return pts
icon('home', lambda d, c, n: (L(d, c, [(16, 46), (48, 18), (80, 46)]), L(d, c, [(26, 42), (26, 78), (70, 78), (70, 42)])))
icon('search', lambda d, c, n: (circ(d, c, 42, 42, 24, 7), L(d, c, [(60, 60), (80, 80)], 8)))
icon('bulb', lambda d, c, n: (circ(d, c, 48, 38, 24, 6), L(d, c, [(38, 64), (38, 74), (58, 74), (58, 64)], 6), L(d, c, [(40, 84), (56, 84)], 6)))
icon('brief', lambda d, c, n: (rr(d, c, 12, 30, 84, 78, 8, 6), L(d, c, [(34, 30), (34, 20), (62, 20), (62, 30)], 6), L(d, c, [(12, 50), (84, 50)], 5)))
icon('user', lambda d, c, n: (circ(d, c, 48, 34, 15), L(d, c, [(18, 82), (22, 66), (48, 58), (74, 66), (78, 82)], 6)))
icon('heart', lambda d, c, n: d.line([(x*8, y*8) for x, y in heart(48, 50, 1.9)] + [(heart(48, 50, 1.9)[0][0]*8, heart(48, 50, 1.9)[0][1]*8)], fill=c, width=48, joint='curve'))
icon('heartfill', lambda d, c, n: d.polygon([(x*8, y*8) for x, y in heart(48, 50, 2.0)], fill=c))
icon('bell', lambda d, c, n: (L(d, c, [(22, 70), (26, 66), (28, 44), (36, 26), (60, 26), (68, 44), (70, 66), (74, 70), (22, 70)], 6), L(d, c, [(42, 82), (54, 82)], 6)))
icon('back', lambda d, c, n: L(d, c, [(58, 18), (28, 48), (58, 78)], 7))
icon('chev', lambda d, c, n: L(d, c, [(34, 20), (64, 48), (34, 76)], 7))
icon('filter', lambda d, c, n: (L(d, c, [(14, 28), (82, 28)], 6), L(d, c, [(24, 48), (72, 48)], 6), L(d, c, [(36, 68), (60, 68)], 6)))
icon('star', lambda d, c, n: d.polygon([(48*8+math.cos(-math.pi/2+i*math.pi/5)*(36 if i%2==0 else 16)*8, 50*8+math.sin(-math.pi/2+i*math.pi/5)*(36 if i%2==0 else 16)*8) for i in range(10)], fill=c))
icon('play', lambda d, c, n: d.polygon([(32*8, 20*8), (32*8, 76*8), (78*8, 48*8)], fill=c))
icon('link', lambda d, c, n: (rr(d, c, 8, 34, 52, 62, 14, 6), rr(d, c, 44, 34, 88, 62, 14, 6)))
icon('edit', lambda d, c, n: (L(d, c, [(20, 76), (24, 58), (64, 18), (78, 32), (38, 72), (20, 76)], 6),))
icon('close', lambda d, c, n: (L(d, c, [(22, 22), (74, 74)], 7), L(d, c, [(74, 22), (22, 74)], 7)))
icon('check', lambda d, c, n: L(d, c, [(20, 50), (40, 70), (76, 28)], 8))
icon('plus', lambda d, c, n: (L(d, c, [(48, 20), (48, 76)], 7), L(d, c, [(20, 48), (76, 48)], 7)))
icon('trash', lambda d, c, n: (L(d, c, [(22, 28), (74, 28)], 6), L(d, c, [(36, 28), (38, 16), (58, 16), (60, 28)], 5), L(d, c, [(30, 28), (34, 80), (62, 80), (66, 28)], 6)))
icon('clock', lambda d, c, n: (circ(d, c, 48, 48, 30), L(d, c, [(48, 28), (48, 48), (64, 56)], 6)))
icon('doc', lambda d, c, n: (L(d, c, [(24, 14), (24, 82), (72, 82), (72, 30), (56, 14), (24, 14)], 6), L(d, c, [(56, 14), (56, 30), (72, 30)], 5), L(d, c, [(34, 50), (62, 50)], 5), L(d, c, [(34, 64), (62, 64)], 5)))
icon('lock', lambda d, c, n: (rr(d, c, 22, 42, 74, 84, 8, 6), L(d, c, [(32, 42), (32, 28), (40, 16), (56, 16), (64, 28), (64, 42)], 6)))
icon('out', lambda d, c, n: (L(d, c, [(40, 16), (16, 16), (16, 80), (40, 80)], 6), L(d, c, [(34, 48), (82, 48)], 6), L(d, c, [(68, 34), (82, 48), (68, 62)], 6)))
icon('share', lambda d, c, n: (L(d, c, [(48, 62), (48, 14)], 6), L(d, c, [(32, 28), (48, 14), (64, 28)], 6), L(d, c, [(24, 42), (16, 42), (16, 82), (80, 82), (80, 42), (72, 42)], 6)))
icon('mark', lambda d, c, n: L(d, c, [(26, 14), (26, 82), (48, 62), (70, 82), (70, 14), (26, 14)], 6))
icon('chat', lambda d, c, n: (L(d, c, [(14, 20), (82, 20), (82, 62), (40, 62), (22, 80), (22, 62), (14, 62), (14, 20)], 6)))
icon('send', lambda d, c, n: d.polygon([(12*8, 16*8), (86*8, 48*8), (12*8, 80*8), (24*8, 50*8)], fill=c))
icon('grid', lambda d, c, n: [rr(d, c, x, y, x+30, y+30, 6, 6) for x in (12, 54) for y in (12, 54)])
icon('chart', lambda d, c, n: (L(d, c, [(14, 14), (14, 82), (84, 82)], 6), L(d, c, [(26, 66), (44, 44), (58, 56), (80, 24)], 6)))
icon('users', lambda d, c, n: (circ(d, c, 34, 32, 13), L(d, c, [(8, 78), (12, 62), (34, 56), (56, 62), (60, 78)], 6), circ(d, c, 68, 36, 10, 5), L(d, c, [(68, 56), (86, 62), (88, 76)], 5)))
icon('gear', lambda d, c, n: (circ(d, c, 48, 48, 16, 7), [L(d, c, [(48 + math.cos(a)*26, 48 + math.sin(a)*26), (48 + math.cos(a)*38, 48 + math.sin(a)*38)], 8) for a in [i*math.pi/4 for i in range(8)]]))
icon('car', lambda d, c, n: (L(d, c, [(8, 62), (8, 48), (22, 44), (34, 26), (62, 26), (76, 44), (90, 48), (90, 62), (8, 62)], 6), circ(d, c, 28, 64, 9, 6), circ(d, c, 70, 64, 9, 6)))
icon('upload', lambda d, c, n: (L(d, c, [(48, 62), (48, 18)], 7), L(d, c, [(30, 34), (48, 16), (66, 34)], 7), L(d, c, [(14, 62), (14, 82), (82, 82), (82, 62)], 6)))
icon('store', lambda d, c, n: (L(d, c, [(12, 34), (20, 14), (76, 14), (84, 34)], 6), L(d, c, [(12, 34), (84, 34)], 6), L(d, c, [(18, 34), (18, 82), (78, 82), (78, 34)], 6)))
icon('palette', lambda d, c, n: (circ(d, c, 48, 48, 34, 6), dot(d, c, 34, 38, 5), dot(d, c, 52, 28, 5), dot(d, c, 66, 42, 5)))
def hexcol(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
# Night backdrops: gradient, light beams, a car silhouette drawn here. Own work.
PAL = [('#0A2CC8', '#02061C', '#4C8DFF'), ('#4A4F5C', '#0B0C10', '#C9CFDD'), ('#1C1C20', '#000000', '#8A8F9C'), ('#8A0F14', '#120204', '#FF5C5C'), ('#0E5A33', '#010A05', '#46D682')]
def backdrop(i, w=780, h=1400, car=True):
    top, bot, glow = [hexcol(x) for x in PAL[i]]
    im = Image.new('RGB', (w, h)); px = im.load()
    for y in range(h):
        t = y/h; k = min(1, t*1.3)
        r = tuple(int(top[j]*(1-k)*0.9 + bot[j]*k) for j in range(3))
        for x in range(w): px[x, y] = r
    d = ImageDraw.Draw(im, 'RGBA')
    for n in range(5):
        x = 150 + n*120; d.polygon([(x-4, 0), (x+4, 0), (x+70, 760), (x-70, 760)], fill=glow + (16,))
    for n in range(6):
        d.rectangle([60+n*120, 90+n*40, 150+n*120, 100+n*40], fill=glow + (60,))
    if car:
        cy = 760; col = (4, 6, 12, 255)
        pts = [(110, cy), (120, cy-60), (250, cy-86), (330, cy-170), (520, cy-176), (620, cy-92), (690, cy-70), (700, cy)]
        d.polygon(pts, fill=col); [(d.ellipse([a, cy-48, a+100, cy+52], fill=col, outline=glow + (230,), width=7), d.ellipse([a+32, cy-16, a+68, cy+20], fill=glow + (200,))) for a in (170, 530)]
        d.polygon([(345, cy-158), (510, cy-160), (590, cy-98), (260, cy-96)], fill=glow + (110,))
        d.rectangle([110, cy+4, 700, cy+14], fill=glow + (150,))
        d.ellipse([130, cy+30, 690, cy+80], fill=glow + (30,))
    return im
for i in range(5):
    backdrop(i).save(f'{O}/art{i}.jpg', quality=82)
    backdrop(i).crop((70, 530, 730, 1000)).resize((360, 256), Image.LANCZOS).save(f'{O}/thumb{i}.jpg', quality=82)
def launcher(sz):
    im = Image.new('RGBA', (sz*4, sz*4), (6, 10, 40, 255)); u = sz*4/100; d = ImageDraw.Draw(im)
    d.polygon([(26*u, 74*u), (46*u, 26*u), (60*u, 26*u), (40*u, 74*u)], fill=(74, 120, 255, 255))
    d.polygon([(44*u, 74*u), (64*u, 26*u), (78*u, 26*u), (58*u, 74*u)], fill=(255, 255, 255, 255))
    return im.resize((sz, sz), Image.LANCZOS)
for dpi, sz in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
    b = f'android/app/src/main/res/mipmap-{dpi}'; im = launcher(sz); im.save(f'{b}/ic_launcher.png')
    m = Image.new('L', (sz, sz), 0); ImageDraw.Draw(m).ellipse([0, 0, sz-1, sz-1], fill=255); r = im.copy(); r.putalpha(m); r.save(f'{b}/ic_launcher_round.png')
print('assets ok')

names = sorted(f[:-4] for f in os.listdir(O) if f.endswith(('.png', '.jpg')) and not f.startswith('thumb') or f.startswith('thumb'))
names = sorted(set(f.rsplit('.', 1)[0] + '|' + f.rsplit('.', 1)[1] for f in os.listdir(O)))
with open('src/img.ts', 'w') as fh:
    fh.write('export const IMG = {\n')
    for n in names:
        b, e = n.split('|'); fh.write(f"  {b}: require('../assets/img/{b}.{e}'),\n")
    fh.write('};\nexport type ImgName = keyof typeof IMG;\n')
