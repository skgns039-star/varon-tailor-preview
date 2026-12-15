#!/usr/bin/env python3
"""Shop: more outfits (client kakao 12/11 09:06 "핏은 두컷정도로만 … 가상으로 옷을 더 여러벌", owner 12/14: Seedream, 16 new looks
= 12 colour options + 4 jacket/trouser combos, two fit photos per look).
Data: tools/more_outfits.json  looks[] = {key, line: SUIT|WEDDING|BOTH, name, front, left}  (front/left = gate-passed 05_final files only).
Each look = exactly 2 photos: front (card face + detail slide 1) and left side (card back + detail slide 2), same as looks 01-15.
Writes media/images/shop-suit-<key>-<front|left>-<sha8>-w{640,1080,1248}.{jpg,webp}, the cards between <!--more-outfits--> markers
at the end of the shop-business (SUIT) / shop-men (WEDDING) grids, and the VT_LOOKS / VT_NAMES entries in js/detail-looks.js.
Re-runnable (markers + keyed entries are replaced, not duplicated).
usage: python3 -I tools/shop_more_outfits.py [--site DIR] [--no-images] [--skip-gate]   |   --audit  (photos per look, must be 2)"""
import json, os, re, sys, hashlib, subprocess, html
from PIL import Image
A = sys.argv[1:]
SITE = A[A.index('--site')+1] if '--site' in A else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GATE = '/Volumes/nj2trini_2/NJ2_AGENT/N2J_projects/image-gen-agent/tools/report/final_gate.py'
JS = os.path.join(SITE, 'js/detail-looks.js'); IMG = os.path.join(SITE, 'media/images')
WS = (640, 1080, 1248); SZ = '(min-width: 1201px) 34vw, (min-width: 600px) 50vw, 50vw'
M0, M1 = '<!--more-outfits-->', '<!--/more-outfits-->'

def looks_js():
    s = open(JS, encoding='utf-8').read()
    L = json.loads(re.search(r'window\.VT_LOOKS = (\{.*?\});', s).group(1))
    N = json.loads(re.search(r'window\.VT_NAMES = (\[.*?\]);', s, re.S).group(1))
    return s, L, N

if '--audit' in A:
    s, L, N = looks_js(); bad = [k for k, v in L.items() if not v.get('f') or not v.get('s')]
    print(f'looks {len(L)} · 2 photos (front+side) {len(L)-len(bad)} · other {bad}'); sys.exit(1 if bad else 0)

D = json.load(open(os.path.join(SITE, 'tools/more_outfits.json'), encoding='utf-8'))
files = [l[v] for l in D['looks'] for v in ('front', 'left')]
if '--skip-gate' not in A:   # export only gate-passed (and coordinator-confirmed) files
    r = subprocess.run([sys.executable, '-I', GATE, '--check', *files], capture_output=True, text=True)
    if r.returncode: print(r.stdout); sys.exit('final_gate --check failed: nothing written')

def export(src, stem):
    im = Image.open(src).convert('RGB')
    for w in WS:
        x = im if w >= im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        x.save(f'{IMG}/{stem}-w{w}.jpg', quality=88, optimize=True, progressive=True)   # PIL writes no EXIF
        x.save(f'{IMG}/{stem}-w{w}.webp', quality=86, method=6)

def pic(stem, alt):
    ss = lambda e: ', '.join(f'media/images/{stem}-w{w}.{e} {w}w' for w in WS)
    return (f'<picture><source type="image/webp" srcset="{ss("webp")}" sizes="{SZ}"><img srcset="{ss("jpg")}" sizes="{SZ}" '
            f'src="media/images/{stem}-w1248.jpg" alt="{html.escape(alt)}" loading="lazy"></picture>')

s, L, N = looks_js()
cards = {'SUIT': [], 'WEDDING': []}
for l in D['looks']:
    k = l['key']; st = {}
    for v in ('front', 'left'):
        st[v] = f"shop-suit-{k}-{v}-{hashlib.sha256(open(l[v], 'rb').read()).hexdigest()[:8]}"
        if '--no-images' not in A: export(l[v], st[v])
    if l['name'] not in N: N.append(l['name'])
    n = N.index(l['name'])
    L[k] = {'f': [st['front'], list(WS)], 's': [st['left'], list(WS)], 't': l['title']}
    c = (f'<li class=item data-m-card><a class="thumb-box" data-m-card-thumb href="detail.html?look={k}&amp;n={n}">{pic(st["front"], l["name"])}'
         f'<span class="thumb-back" data-m-card-back>{pic(st["left"], "")}</span></a><div class="text-info"><div class="name">{html.escape(l["name"])}</div></div></li>')
    for line in (('SUIT', 'WEDDING') if l['line'] == 'BOTH' else (l['line'],)): cards[line].append(c)
s = re.sub(r'window\.VT_LOOKS = \{.*?\};', lambda m: 'window.VT_LOOKS = ' + json.dumps(L) + ';', s, count=1)
s = re.sub(r'window\.VT_NAMES = \[.*?\];', lambda m: 'window.VT_NAMES = ' + json.dumps(N, ensure_ascii=False) + ';', s, count=1, flags=re.S)
open(JS, 'w', encoding='utf-8').write(s)
for line, fn in (('SUIT', 'shop-business.html'), ('WEDDING', 'shop-men.html')):
    p = os.path.join(SITE, fn); h = open(p, encoding='utf-8').read()
    h = re.sub(re.escape(M0) + '.*?' + re.escape(M1), '', h, flags=re.S)
    i = h.find('<ul class="prdList">'); j = h.find('</ul>', i)
    h = h[:j] + M0 + ''.join(cards[line]) + M1 + h[j:]
    open(p, 'w', encoding='utf-8').write(h)
    print(fn, 'new cards', len(cards[line]), 'total', h[i:h.find('</ul>', i)].count('data-m-card>'))
print('looks', len(L), 'names', len(N))
