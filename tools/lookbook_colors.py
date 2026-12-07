#!/usr/bin/env python3
"""Lookbook colour options (client kakao 12/07 13:05 + owner approval 12/07 14:3x "응똑같이해서 색상코드 바꿔서 더등록해").
Data: tools/lookbook_colors.json  (one group = one shop outfit: original + recoloured variants, gate-passed files only).
Writes media/images/lookbook/varon-lookbook-NN-<slug>-{m,w1080,}.{webp,jpg} (800 / 1080 / native 1248 wide, 2:3 like
lookbook 13-15) and the records between <!--lk-colors--> markers at the end of the lookbook list. Re-runnable.
usage: python3 -I tools/lookbook_colors.py [--no-images]"""
import json, os, re, sys, html
from PIL import Image
SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(os.path.join(SITE, 'tools/lookbook_colors.json'), encoding='utf-8'))
OUT = os.path.join(SITE, 'media/images/lookbook')
SIZES = [('-m', 800), ('-w1080', 1080), ('', None)]

def export(src, stem):
    im = Image.open(src).convert('RGB')
    for suf, w in SIZES:
        r = im if not w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        r.save(f'{OUT}/{stem}{suf}.jpg', quality=88, optimize=True, progressive=True)   # PIL writes no EXIF/metadata
        r.save(f'{OUT}/{stem}{suf}.webp', quality=86, method=6)
    return im.size

def pic(stem, size, alt):
    W, H = size; mh = round(H * 800 / W)
    ss = lambda ext: f'media/images/lookbook/{stem}-m.{ext} 800w, media/images/lookbook/{stem}-w1080.{ext} 1080w, media/images/lookbook/{stem}.{ext} {W}w'
    sz = '(min-width: 601px) 24vw, 48vw'
    return (f'<figure class="lk-fig"><picture><source type="image/webp" srcset="{ss("webp")}" sizes="{sz}">'
            f'<img loading="lazy" srcset="{ss("jpg")}" sizes="{sz}" src="media/images/lookbook/{stem}-m.jpg" alt="{html.escape(alt)}" '
            f'width="800" height="{mh}" decoding="async"></picture>')

def build(images=True):
    recs = []
    for g in D['groups']:
        n = g['no']; figs = []; lines = []
        for k, v in enumerate([g['original']] + g['variants']):
            stem = f"varon-lookbook-{v['file_no']:02d}-{v['slug']}"
            size = export(v['src'], stem) if images else Image.open(v['src']).size
            cap = v['label']
            alt = f"바론테일러 {g['title']} 컬러 옵션 — {cap} (AI 모델 착용 이미지)"
            figs.append(pic(stem, size, alt) + f'<figcaption class="lk-cap">{html.escape(cap)}</figcaption></figure>')
            lines.append(html.escape(cap))
        recs.append(
            f'<li class="lk-rec lk-color"><div class="lk-title"><p class="number">{n}.</p><p class="subject"><button type="button" class="lk-open" '
            f'aria-controls="lk-p{n}" aria-expanded="false">{html.escape(g["title"])} · 컬러 옵션</button></p><p class="date">{html.escape(g["scene"])}</p></div>'
            f'<div class="lk-cont" id="lk-p{n}" role="dialog" aria-modal="true" aria-label="{html.escape(g["title"])} 컬러 옵션" data-lenis-prevent hidden>'
            f'<div class="lk-txt"><p class="title">{html.escape(g["title"])} · 컬러 옵션</p><p>{"<br>".join(lines)}</p>'
            f'<p class="lk-note">{html.escape(D["note"])}</p></div><div class="lk-img">{"".join(figs)}</div></div></li>')
    block = '<!--lk-colors-->' + ''.join(recs) + '<!--/lk-colors-->'
    p = os.path.join(SITE, 'lookbook.html'); s = open(p, encoding='utf-8').read()
    if '<!--lk-colors-->' in s:
        s = re.sub(r'<!--lk-colors-->.*?<!--/lk-colors-->', lambda m: block, s, flags=re.S)
    else:
        i = s.index('</ul>', s.index('id="lk-p15"'))   # end of the lookbook list (records 1-15)
        s = s[:i] + block + s[i:]
    open(p, 'w', encoding='utf-8').write(s)
    print('records', len(recs), 'images', sum(1 + len(g['variants']) for g in D['groups']))

if __name__ == '__main__':
    build('--no-images' not in sys.argv)
