"""Compose the 1920x1080 promo thumbnails in assets/thumbnails/.

    python tool/make_thumbnails.py

Needs assets/screenshots/*.png, assets/logo.svg and the fonts in assets/fonts/
(Plus Jakarta Sans + JetBrains Mono, the app's own typefaces from next/font).
Pages are plain HTML rendered with Playwright, with every image and font
embedded, so the output is reproducible.
Writes devhub-thumb-1-hero.png, -2-devices.png, -3-gallery.png.
"""
import base64
import glob
import io
import os

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.path.join(ROOT, 'assets', 'screenshots')
OUT = os.path.join(ROOT, 'assets', 'thumbnails')

# Copy taken from the app itself (src/app/(auth)/layout.tsx).
TAGLINE = 'Everything you build, in one calm workspace.'
BLURB = ('Projects, tasks, notes, snippets, files and releases in one private '
         'workspace, only for the people your admin invites.')
TAGLINE_2L = 'Everything you build,<br>in one calm workspace.'
PILLS = ['Kanban tasks', 'Markdown notes', 'Encrypted vault', 'Release builds']


def data_uri(path, max_w=1400, fmt='JPEG'):
    """Downscale + embed an image (keeps the HTML small)."""
    with Image.open(path) as im:
        im = im.convert('RGB')
        if im.width > max_w:
            im = im.resize((max_w, round(im.height * max_w / im.width)), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, fmt, quality=94, subsampling=0)
    mime = 'image/jpeg' if fmt == 'JPEG' else 'image/png'
    return f'data:{mime};base64,' + base64.b64encode(buf.getvalue()).decode()


def logo_uri():
    with open(os.path.join(ROOT, 'assets', 'logo.svg'), 'rb') as f:
        return 'data:image/svg+xml;base64,' + base64.b64encode(f.read()).decode()


def font_face(family, rel, weight='200 800'):
    with open(os.path.join(ROOT, rel), 'rb') as f:
        b64 = base64.b64encode(f.read()).decode()
    return (f"@font-face{{font-family:'{family}';font-weight:{weight};"
            f"src:url(data:font/ttf;base64,{b64}) format('truetype');}}")


_SIZES = {}


def size(name):
    """Real pixel size of a screenshot, so every frame keeps its true aspect."""
    if name not in _SIZES:
        with Image.open(os.path.join(SHOTS, name + '.png')) as im:
            _SIZES[name] = im.size
    return _SIZES[name]


def shot(name, **kw):
    return data_uri(os.path.join(SHOTS, name + '.png'), **kw)


# DevHub tokens (src/app/globals.css, dark theme + auth aurora panel)
CSS = '''
* { box-sizing: border-box; margin: 0; }
html, body { width: 1920px; height: 1080px; overflow: hidden; }
body {
  font-family: "Plus Jakarta Sans", "Segoe UI", Arial, sans-serif; color: #EEF0FB; position: relative;
  background:
    radial-gradient(900px 640px at 6% -6%, rgba(106,108,245,0.34), transparent 62%),
    radial-gradient(820px 620px at 96% 104%, rgba(144,97,249,0.30), transparent 62%),
    radial-gradient(620px 460px at 58% 46%, rgba(34,184,207,0.09), transparent 65%),
    linear-gradient(135deg, #090a13 0%, #0c0d1d 50%, #11132a 100%);
}
/* the faint 36px grid from the sign-in aurora panel */
body::before {
  content: ""; position: absolute; inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px);
  background-size: 48px 48px;
  -webkit-mask-image: radial-gradient(ellipse 75% 70% at 30% 25%, #000, transparent);
  mask-image: radial-gradient(ellipse 75% 70% at 30% 25%, #000, transparent);
}
.abs { position: absolute; }
.glow { position: absolute; border-radius: 50%; filter: blur(40px); pointer-events: none; }
.vig { position: absolute; inset: 0; background: radial-gradient(1400px 900px at 55% 50%, transparent 58%, rgba(0,0,0,.35) 100%); pointer-events: none; z-index: 8; }
.spark { position: absolute; width: 48px; height: 48px; }
.logo { border-radius: 22%; box-shadow: 0 18px 50px rgba(0,0,0,.55), 0 0 70px rgba(123,127,247,.45); }
h1 { font-weight: 700; letter-spacing: -5px; line-height: 1; white-space: nowrap; }
h1 b { font-weight: 700; background: linear-gradient(120deg, #a5a7ff 0%, #b49bff 50%, #d0b4ff 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent; padding-right: 6px; }
.tag { font-weight: 600; letter-spacing: -1px; line-height: 1.16;
  background: linear-gradient(100deg, #a5a7ff, #d0b4ff); -webkit-background-clip: text; background-clip: text; color: transparent; }
.blurb { color: rgba(238,240,251,.66); line-height: 1.45; font-weight: 500; }
.pills { display: flex; flex-wrap: wrap; gap: 14px; }
.pill {
  display: inline-flex; align-items: center; gap: 12px; padding: 11px 24px;
  border-radius: 999px; border: 2px solid rgba(255,255,255,.12);
  background: rgba(255,255,255,.05); font-size: 26px; font-weight: 600; white-space: nowrap;
}
.pill i { width: 11px; height: 11px; border-radius: 50%; display: block; }
.chip { display: inline-flex; align-items: center; gap: 12px; padding: 13px 28px;
  border-radius: 999px; background: linear-gradient(135deg, #6a6cf5 0%, #9061f9 100%); color: #fff;
  font-weight: 700; font-size: 26px; white-space: nowrap; box-shadow: 0 12px 34px rgba(123,127,247,.40); }
.chip svg { display: block; }
.plat { white-space: nowrap; font-size: 25px; font-weight: 600; color: rgba(238,240,251,.62); letter-spacing: .3px; }
.mono { font-family: "JetBrains Mono", Consolas, monospace; }

/* browser window */
.win { position: absolute; border-radius: 18px; overflow: hidden; background: #11131f;
  box-shadow: 0 0 0 2px rgba(255,255,255,.10), 0 40px 90px rgba(0,0,0,.65); }
.win .bar { height: 44px; display: flex; align-items: center; gap: 9px; padding: 0 18px; background: #161828;
  border-bottom: 1px solid rgba(255,255,255,.06); }
.win .bar i { width: 13px; height: 13px; border-radius: 50%; display: block; }
.win .bar .url { margin-left: 18px; flex: 1; max-width: 46%; height: 26px; border-radius: 8px; background: rgba(255,255,255,.06);
  font: 500 14px "JetBrains Mono", monospace; color: rgba(238,240,251,.5); display: flex; align-items: center; padding: 0 12px; white-space: nowrap; overflow: hidden; }
.win img, .laptop-screen img, .phone img { display: block; width: 100%; height: 100%; }

/* laptop */
.laptop-screen { position: absolute; background: #07080d; border-radius: 24px; padding: 14px;
  box-shadow: 0 0 0 3px #2d3250, 0 40px 90px rgba(0,0,0,.6); }
.laptop-screen img { border-radius: 8px; }
.laptop-base { position: absolute; height: 22px; border-radius: 0 0 26px 26px;
  background: linear-gradient(#3b3f5c, #1b1e30); box-shadow: 0 30px 50px rgba(0,0,0,.5); }
.laptop-base::before { content: ""; position: absolute; left: 50%; top: 0; transform: translateX(-50%);
  width: 150px; height: 8px; border-radius: 0 0 10px 10px; background: #13152a; }

/* phone */
.phone { position: absolute; background: #07080d; border-radius: 58px; padding: 13px;
  box-shadow: 0 0 0 3px #2d3250, 0 40px 90px rgba(0,0,0,.65); }
.phone .scr { position: relative; border-radius: 46px; overflow: hidden; background: #f3f2fc; width: 100%; height: 100%; }
.phone .status { height: 40px; }
.phone .notch { position: absolute; top: 11px; left: 50%; transform: translateX(-50%);
  width: 30%; height: 24px; background: #000; border-radius: 99px; z-index: 2; }

/* floating stat card */
.card {
  position: absolute; display: flex; align-items: center; gap: 22px; padding: 20px 34px 20px 20px;
  border-radius: 26px; background: rgba(17,19,31,.94); border: 2px solid rgba(255,255,255,.11);
  box-shadow: 0 24px 60px rgba(0,0,0,.6); z-index: 6; white-space: nowrap;
}
.card .ic { width: 76px; height: 76px; border-radius: 20px; display: grid; place-items: center; flex: none; }
.card small { display: block; font-size: 25px; font-weight: 500; color: rgba(238,240,251,.6); }
.card strong { display: block; font-size: 38px; font-weight: 700; letter-spacing: -.8px; margin-top: 2px; }
'''

ACCENT_GRAD = 'linear-gradient(135deg,#6a6cf5,#9061f9)'
DOTS = ['#7b7ff7', '#34d3a4', '#a78bfa', '#4cc2f5']   # accent, mint, iris, sky

SPARK = ('<svg class="spark" style="{s}" viewBox="0 0 100 100"><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1">'
         '<stop stop-color="#a5a7ff"/><stop offset="1" stop-color="#d0b4ff"/></linearGradient></defs>'
         '<path d="M50 2 C54 38 62 46 98 50 C62 54 54 62 50 98 C46 62 38 54 2 50 C38 46 46 38 50 2 Z" '
         'fill="url(#sg)" opacity=".9"/></svg>')


def icon(path, stroke='#fff', size=42):
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="{stroke}" stroke-width="2.3" '
            f'stroke-linecap="round" stroke-linejoin="round">{path}</svg>')


# lucide-style glyphs (the app uses lucide-react)
ICON_KEY = icon('<path d="M2.6 18.4A2 2 0 0 0 2 19.8V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.2a2 2 0 0 0 1.4-.6l.8-.8a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".6" fill="#fff"/>')
ICON_COLUMNS = icon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>')
ICON_SEARCH = icon('<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>')
ICON_BRANCH = icon('<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>')
ICON_NEXT = ('<svg width="28" height="28" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#fff"/>'
             '<path d="M9 7.5v9M9 7.5l7.2 10.2M15.2 7.5v5.6" stroke="#5b4ee8" stroke-width="2" stroke-linecap="round" fill="none"/></svg>')


def card(style, ic, bg, small, strong):
    return (f'<div class="card" style="{style}"><div class="ic" style="background:{bg}">{ic}</div>'
            f'<div><small>{small}</small><strong>{strong}</strong></div></div>')


def window(name, left, top, w, url, z=1, crop=None, extra=''):
    """Browser window; image area keeps the screenshot's real aspect ratio
    (or a top slice of it when crop=<ratio h/w> is given for tall full-page shots)."""
    iw, ih = size(name)
    ratio = crop if crop else ih / iw
    img_h = round(w * ratio)
    fit = 'object-fit:cover;object-position:top' if crop else ''
    return (f'<div class="win" style="left:{left}px;top:{top}px;width:{w}px;height:{img_h + 44}px;z-index:{z};{extra}">'
            '<div class="bar"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i>'
            f'<i style="background:#28c840"></i><div class="url">{url}</div></div>'
            f'<img src="{shot(name)}" style="height:{img_h}px;{fit}"></div>')


def laptop(name, left, top, w, z=1):
    """Laptop whose screen keeps the screenshot's aspect; base drawn under it."""
    iw, ih = size(name)
    inner_w = w - 28
    h = round(inner_w * ih / iw) + 28
    return (f'<div class="laptop-screen" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;z-index:{z}">'
            f'<img src="{shot(name)}"></div>'
            f'<div class="laptop-base" style="left:{left - 50}px;top:{top + h}px;width:{w + 100}px;z-index:{z}"></div>')


def phone(name, left, top, w, rot=0, z=1):
    """Phone with a status-bar strip above the screenshot, which keeps its real aspect."""
    iw, ih = size(name)
    inner_w = w - 26
    h = 40 + round(inner_w * ih / iw) + 26
    return (f'<div class="phone" style="left:{left}px;top:{top}px;width:{w}px;height:{h}px;'
            f'transform:rotate({rot}deg);z-index:{z}"><div class="scr"><div class="notch"></div><div class="status"></div>'
            f'<img src="{shot(name, max_w=840)}" style="height:auto"></div></div>')


def phone_h(name, w):
    iw, ih = size(name)
    return 40 + round((w - 26) * ih / iw) + 26


def left_block(t):
    pills = ''.join(f'<span class="pill"><i style="background:{c}"></i>{p}</span>' for p, c in zip(PILLS, DOTS))
    return f'''
  <img class="logo abs" src="{logo_uri()}" style="left:110px;top:{t}px;width:136px;height:136px">
  <h1 class="abs" style="left:100px;top:{t + 160}px;font-size:144px">Dev<b>Hub</b></h1>
  <div class="tag abs" style="left:110px;top:{t + 322}px;width:800px;font-size:52px">{TAGLINE_2L}</div>
  <div class="blurb abs" style="left:110px;top:{t + 470}px;width:780px;font-size:28px">{BLURB}</div>
  <div class="pills abs" style="left:110px;top:{t + 620}px;width:640px">{pills}</div>
  <div class="abs" style="left:110px;top:{t + 790}px;display:flex;align-items:center;gap:24px">
    <span class="chip">{ICON_NEXT}Built with Next.js</span>
    <span class="plat">Desktop &nbsp;·&nbsp; Mobile web &nbsp;·&nbsp; Light &amp; dark</span>
  </div>'''


def hero():
    return (
        '<div class="glow" style="left:1060px;top:120px;width:820px;height:820px;background:radial-gradient(circle,rgba(123,127,247,.30),transparent 65%)"></div>'
        + left_block(66)
        + SPARK.format(s='left:905px;top:150px;width:42px;height:42px')
        + SPARK.format(s='left:1856px;top:40px;width:40px;height:40px')
        + SPARK.format(s='left:930px;top:1000px;width:36px;height:36px')
        + window('project-board', 1110, 150, 760, 'devhub.app/projects/atlas-api', z=1,
                 extra='opacity:.92')
        + window('dashboard-dark', 960, 330, 840, 'devhub.app/dashboard', z=2)
        + phone('mobile-tasks', 1600, 395, 290, z=3)
        + card('left:1010px;top:40px', ICON_COLUMNS, ACCENT_GRAD, '4 task views', 'Board · List · Timeline · Calendar')
        + card('left:960px;top:900px', ICON_KEY, 'linear-gradient(135deg,#1fb88c,#34d3a4)', 'Encrypted vault', 'AES-256 · 30s reveal')
        + '<div class="vig"></div>'
    )


def devices():
    return (
        '<div class="glow" style="left:1000px;top:160px;width:900px;height:760px;background:radial-gradient(circle,rgba(144,97,249,.26),transparent 65%)"></div>'
        + left_block(66)
        + SPARK.format(s='left:905px;top:150px;width:42px;height:42px')
        + SPARK.format(s='left:1840px;top:120px;')
        + laptop('dashboard-dark', 960, 230, 830, z=1)
        + phone('mobile-dashboard', 1610, 400, 260, z=3)
        + card('left:1040px;top:70px', ICON_SEARCH, ACCENT_GRAD, 'Global search', 'Ctrl + K, everywhere')
        + card('left:990px;top:880px', ICON_BRANCH, 'linear-gradient(135deg,#0a8fd1,#4cc2f5)', 'Build tracker', 'Branch · commit · artifacts')
        + '<div class="vig"></div>'
    )


def gallery():
    pw = 300
    ph = phone_h('mobile-projects', pw)
    return f'''
  <div class="glow" style="left:460px;top:300px;width:1000px;height:760px;background:radial-gradient(circle,rgba(123,127,247,.28),transparent 65%)"></div>
  <div class="abs" style="left:0;top:60px;width:1920px;display:flex;justify-content:center;align-items:center;gap:34px">
    <img class="logo" src="{logo_uri()}" style="width:128px;height:128px">
    <h1 style="font-size:140px">Dev<b>Hub</b></h1>
  </div>
  <div class="tag abs" style="left:0;top:228px;width:1920px;text-align:center;font-size:52px">{TAGLINE}</div>
  {SPARK.format(s='left:130px;top:110px;')}
  {SPARK.format(s='left:1750px;top:190px;width:42px;height:42px')}
  {window('notes-editor', 180, 410, 640, 'devhub.app/notes', z=1)}
  {window('vault', 1100, 410, 640, 'devhub.app/vault', z=1)}
  {laptop('dashboard-dark', 520, 370, 880, z=3)}
  {phone('mobile-projects', 70, 1080 - ph + 120, pw, rot=-4, z=4)}
  {phone('mobile-tasks', 1920 - 70 - pw, 1080 - ph + 120, pw, rot=4, z=4)}
  <div class="vig"></div>'''


PAGES = {
    'devhub-thumb-1-hero.png': hero,
    'devhub-thumb-2-devices.png': devices,
    'devhub-thumb-3-gallery.png': gallery,
}

# Warn about any text that runs off-canvas or overflows its box.
CHECK_JS = '''() => {
  const bad = [];
  for (const el of document.querySelectorAll('h1, .tag, .blurb, .pill, .chip, .plat, .card')) {
    const r = el.getBoundingClientRect();
    if (r.left < 0 || r.top < 0 || r.right > 1920 || r.bottom > 1080 || el.scrollWidth > el.clientWidth + 1)
      bad.push(el.className + ' ' + el.textContent.trim().slice(0, 30) + ' ' + JSON.stringify([r.left, r.top, r.right, r.bottom].map(Math.round)));
  }
  return bad;
}'''


def main():
    os.makedirs(OUT, exist_ok=True)
    css = (font_face('Plus Jakarta Sans', 'assets/fonts/PlusJakartaSans.ttf')
           + font_face('JetBrains Mono', 'assets/fonts/JetBrainsMono.ttf', '100 800') + CSS)
    with sync_playwright() as p:
        try:
            browser = p.chromium.launch()
        except Exception:
            exe = sorted(glob.glob(os.path.join(os.environ.get('LOCALAPPDATA', ''), 'ms-playwright',
                                                'chromium-*', 'chrome-win*', 'chrome.exe')))[-1]
            browser = p.chromium.launch(executable_path=exe)
        page = browser.new_page(viewport={'width': 1920, 'height': 1080})
        for name, build in PAGES.items():
            page.set_content(f'<html><head><meta charset="utf-8"><style>{css}</style></head><body>{build()}</body></html>')
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(700)
            for warning in page.evaluate(CHECK_JS):
                print('  warning:', name, warning)
            path = os.path.join(OUT, name)
            page.screenshot(path=path)
            with Image.open(path) as im:
                assert im.size == (1920, 1080), im.size
            print('saved', path)
        browser.close()


if __name__ == '__main__':
    main()
