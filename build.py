#!/usr/bin/env python3
"""Build script of Research Before the New Year.

    python3 build.py

It joins the sources, the texts, the fonts and the flags into one HTML page and writes
    index.html                                      the page for GitHub Pages, with its icons
    dist/Research-Before-the-New-Year-vX.Y.html     one file that also works offline
    dist/site/                                      a folder for a web space with PHP

Needed: Python 3 with Pillow, fonttools and brotli, and Node.js 18 or later.
"""
import base64, glob, hashlib, io, json, os, re, shutil, subprocess, sys
from PIL import Image
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
VER = '1.3.1'
LANGS = ['tr', 'en', 'es', 'fr', 'de', 'it', 'zh', 'ru', 'hi', 'ja']
PAGES = 'https://utkukose.github.io/research-before-the-new-year/'  # address of the game
API = 'https://www.utkukose.com/newyear/api.php'                      # shared leaderboard and visitor counter
P = lambda *a: os.path.join(ROOT, *a)
read = lambda f: open(f, encoding='utf-8').read()


# ---------------------------------------------------------------- texts
def load_texts():
    tx, bad = {}, []
    for f in sorted(glob.glob(P('i18n', '*.txt'))):
        for no, line in enumerate(read(f).split('\n'), 1):
            if not line.strip() or line[0] == '#':
                continue
            p = line.split('|')
            if len(p) != 11 or any(not x.strip() for x in p):
                bad.append(f'{os.path.basename(f)}:{no} {len(p)} columns instead of 11')
                continue
            if p[0] in tx:
                bad.append(f'{os.path.basename(f)}:{no} repeated key {p[0]}')
            tx[p[0]] = [x.strip() for x in p[1:]]
    if bad:
        sys.exit('Text error:\n' + '\n'.join(bad))
    return tx


# ---------------------------------------------------------------- flags
SKIP = set('fam england scotland wales catalonia europeanunion cs an bv hm um tf gs io'.split())


def draw_flag(cc):
    """Flags that changed after 2008 or are missing in the icon set."""
    im = Image.new('RGB', (16, 11))
    px = im.load()

    def rows(spec):
        y = 0
        for c, n in spec:
            for j in range(n):
                for x in range(16):
                    px[x, y + j] = c
            y += n
    W, K, R = (255, 255, 255), (20, 20, 20), (206, 17, 38)
    if cc == 'ly':
        rows([((231, 0, 19), 3), (K, 5), ((35, 158, 70), 3)])
        for x, y in [(7, 4), (6, 5), (7, 6), (9, 5)]:
            px[x, y] = W
    elif cc == 'sy':
        rows([((0, 122, 61), 4), (W, 3), (K, 4)])
        for x in (4, 8, 11):
            px[x, 5] = R
            px[x, 4] = (238, 150, 160)
    elif cc == 'mr':
        rows([((213, 0, 31), 2), ((0, 107, 63), 7), ((213, 0, 31), 2)])
        for x, y in [(4, 4), (11, 4), (5, 5), (10, 5), (6, 6), (7, 6), (8, 6), (9, 6), (7, 3), (8, 3)]:
            px[x, y] = (255, 215, 0)
    elif cc == 'ls':
        rows([((0, 32, 159), 3), (W, 5), ((0, 154, 68), 3)])
        for x, y in [(7, 3), (8, 3), (7, 4), (8, 4), (6, 5), (7, 5), (8, 5), (9, 5), (5, 6), (6, 6), (7, 6), (8, 6), (9, 6), (10, 6)]:
            px[x, y] = K
    elif cc == 'iq':
        rows([(R, 4), (W, 3), (K, 4)])
        for x in (4, 5, 7, 8, 10, 11):
            px[x, 5] = (0, 122, 61)
        for x in (5, 8, 11):
            px[x, 4] = (90, 170, 125)
    elif cc == 'ss':
        rows([(K, 3), (W, 1), ((218, 18, 26), 3), (W, 1), ((7, 137, 48), 3)])
        for y in range(11):
            for x in range(0, 7 - abs(5 - y)):
                px[x, y] = (15, 71, 175)
        px[2, 5] = px[3, 5] = (252, 221, 9)
    elif cc == 'xk':
        rows([((36, 74, 165), 11)])
        for x, y in [(8, 4), (7, 5), (8, 5), (9, 5), (7, 6), (8, 6), (9, 6), (8, 7)]:
            px[x, y] = (208, 166, 80)
        for x, y in [(4, 3), (6, 2), (7, 2), (9, 2), (10, 2), (12, 3)]:
            px[x, y] = W
    out = im.copy()
    o = out.load()
    for y in range(11):
        for x in range(16):
            c = px[x, y]
            k = 0.32 if (x in (1, 14) and 1 <= y <= 9) or (y in (1, 9) and 1 <= x <= 14) else (0.16 - y * 0.012 if 1 < x < 14 and 1 < y < 9 else 0)
            o[x, y] = tuple(int(v + (255 - v) * max(0, k)) for v in c)
    return out.convert('RGBA')


FIC = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7']  # imaginary countries of the fictional rivals


def draw_fic(cc):
    """Flags of the imaginary countries. Letters: background and symbol colours."""
    M = {
        'q1': ({'.': '#2f5fc4', 'w': '#ffffff', 'y': '#ffd257'}, [
            'yyyyyyyyyyyyyyyy', '................', '..ww.ww..ww.ww..', '..ww.ww..ww.ww..', '...w..w..w..w...', '..w..w....w..w..',
            '................', '...wwwwwwwwww...', '................', '................', 'yyyyyyyyyyyyyyyy']),
        'q2': ({'.': '#35b5c9', 'w': '#ffffff', 'b': '#1f6f9e'}, [
            '................', '.......w........', '....w..w..w.....', '.....w.w.w......', '......www.......', '....wwwwwww.....',
            '......www.......', 'bb...w.w.w...bb.', '..bbw..w..wbb..b', 'bb..bb...bb..bb.', 'bbbbbbbbbbbbbbbb']),
        'q3': ({'.': '#7a4a2c', 'c': '#fbf1de', 'k': '#3b2316', 's': '#d9b48a'}, [
            '................', '.....s..s.......', '......s..s......', '.....s..s.......', '................', '...cccccccc.....',
            '...ckkkkkkccc...', '...cccccccc.c...', '....ccccccccc...', '.....cccccc.....', '..cccccccccccc..']),
        'q4': ({'.': '#9fd0f2', 'w': '#ffffff', 'b': '#5d9fd6'}, [
            'bbbbbbbbbbbbbbbb', '.......w........', '.....w.w.w......', '...w..www..w....', '....w..w..w.....', '..wwwwwwwwwww...',
            '....w..w..w.....', '...w..www..w....', '.....w.w.w......', '.......w........', 'bbbbbbbbbbbbbbbb']),
        'q5': ({'.': '#ef7d2f', 'w': '#fff6e0', 'k': '#4a2314', 'y': '#ffd257'}, [
            '................', '....kkkkkkkk....', '....kwwwwwwk....', '.....kyyyyk.....', '......kyyk......', '.......kk.......',
            '......kwyk......', '.....kwyywk.....', '....kwyyyywk....', '....kkkkkkkk....', '................']),
        'q6': ({'.': '#7a5ac0', 'w': '#ffffff', 'l': '#b9a6e6'}, [
            'llllllllllllllll', '...........w....', '.....wwwwww.....', '....ww...www....', '....w...w..w....', '....w..w...w....',
            '....w.w....w....', '....www...ww....', '.....wwwwww.....', '....w...........', 'llllllllllllllll']),
        'q7': ({'.': '#fffdf4', 'b': '#a9c6e4', 'r': '#e2606a', 'y': '#f2c04a', 'k': '#4a3a40', 'p': '#f0a0a8'}, [
            '..r.............', '..r..........pp.', '..rbbbbbbbbbypp.', '..r........yyy..', '..rbbbbbbbyyybb.', '..r......yyy....',
            '..rbbbbbyyybbbb.', '..r....kyy......', '..rbbbbkkbbbbbb.', '..r.............', '..r.............']),
    }
    pal, rows = M[cc]
    im = Image.new('RGBA', (16, 11))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            v = pal[c]
            im.putpixel((x, y), (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255))
    return im


def flag_sprite():
    src = P('vendor/flags')
    codes = sorted(f[:-4] for f in os.listdir(src) if f.endswith('.png') and f[:-4] not in SKIP)
    own = ['ly', 'sy', 'mr', 'ls', 'iq', 'ss', 'xk']
    codes = sorted(set(codes) | set(own)) + FIC
    n = 16
    rows = (len(codes) + n - 1) // n
    im = Image.new('RGBA', (n * 16, rows * 11), (0, 0, 0, 0))
    for i, c in enumerate(codes):
        f = draw_fic(c) if c in FIC else draw_flag(c) if c in own else Image.open(os.path.join(src, c + '.png')).convert('RGBA')
        im.paste(f, ((i % n) * 16, (i // n) * 11))
    q = im.quantize(255, method=Image.Quantize.FASTOCTREE)
    b = io.BytesIO()
    q.save(b, 'PNG', optimize=True)
    return [c.upper() for c in codes], b.getvalue(), (n * 16, rows * 11)


# ---------------------------------------------------------------- time zone -> country
def tz_map(codes):
    if not os.path.exists('/usr/share/zoneinfo/zone.tab'):  # for example on Windows: the stored list
        s = read(P('vendor', 'timezones.txt'))
        return s, s.count(',') + s.count('=')
    near = {'IM': 'GB', 'JE': 'GB', 'GG': 'GB', 'CW': 'NL', 'SX': 'NL', 'BQ': 'NL', 'BL': 'FR', 'MF': 'FR', 'TF': 'FR', 'AQ': 'NZ', 'UM': 'US', 'IO': 'GB', 'GS': 'GB'}
    m = {}
    for l in read('/usr/share/zoneinfo/zone.tab').split('\n'):
        if l and l[0] != '#':
            p = l.split('\t')
            m[p[2]] = near.get(p[0], p[0])
    for l in read('/usr/share/zoneinfo/tzdata.zi').split('\n'):
        p = l.split(' ')
        if p[0] == 'L' and p[1] in m and p[2] not in m:
            m[p[2]] = m[p[1]]
    # old names that browsers still report
    old = {'Asia/Calcutta': 'IN', 'Asia/Katmandu': 'NP', 'Asia/Rangoon': 'MM', 'Asia/Saigon': 'VN', 'Europe/Kiev': 'UA', 'America/Buenos_Aires': 'AR', 'Asia/Istanbul': 'TR', 'Turkey': 'TR', 'Europe/Nicosia': 'CY', 'Atlantic/Faeroe': 'FO', 'Africa/Asmera': 'ER', 'America/Indianapolis': 'US', 'America/Louisville': 'US', 'America/Godthab': 'GL', 'Asia/Dacca': 'BD', 'Asia/Chongqing': 'CN', 'Asia/Harbin': 'CN', 'Asia/Kashgar': 'CN', 'PRC': 'CN', 'ROC': 'TW', 'ROK': 'KR', 'Japan': 'JP', 'Singapore': 'SG', 'Hongkong': 'HK', 'Iran': 'IR', 'Israel': 'IL', 'Egypt': 'EG', 'Eire': 'IE', 'GB': 'GB', 'Poland': 'PL', 'Portugal': 'PT', 'Europe/Belfast': 'GB', 'US/Pacific': 'US', 'US/Mountain': 'US', 'US/Central': 'US', 'US/Eastern': 'US', 'US/Hawaii': 'US', 'US/Alaska': 'US', 'Australia/ACT': 'AU', 'Australia/NSW': 'AU', 'Pacific/Truk': 'FM', 'Pacific/Ponape': 'FM', 'Pacific/Enderbury': 'KI', 'America/Fort_Wayne': 'US'}
    for k, v in old.items():
        m.setdefault(k, v)
    by = {}
    for z, c in m.items():
        if c in codes and not z.startswith('Etc/'):
            by.setdefault(c, []).append(z)
    # compact form: zones with the same prefix are grouped
    out = []
    for c in sorted(by):
        g = {}
        for z in sorted(by[c]):
            a, _, b = z.partition('/')
            g.setdefault(a if b else '', []).append(b or a)
        out.append(c + ':' + '|'.join((k + '=' if k else '=') + ','.join(v) for k, v in g.items()))
    open(P('vendor', 'timezones.txt'), 'w', encoding='utf-8').write(';'.join(out))
    return ';'.join(out), sum(len(v) for v in by.values())


# ---------------------------------------------------------------- fonts
def subset_font(path, text, layout=True):
    opt = subset.Options()
    opt.flavor = 'woff2'
    opt.layout_features = ['kern', 'liga', 'ccmp', 'locl', 'mark', 'mkmk'] if layout else []
    opt.hinting = False
    opt.desubroutinize = True
    opt.notdef_outline = True
    opt.name_IDs = [1, 2, 13, 14]
    f = TTFont(path, recalcTimestamp=False)
    s = subset.Subsetter(opt)
    s.populate(text=text)
    s.subset(f)
    f.flavor = 'woff2'
    b = io.BytesIO()
    f.save(b)
    return b.getvalue(), set(f.getBestCmap() or {})


def region_names(codes):
    js = 'const c=%s;const o={};for(const l of %s){const d=new Intl.DisplayNames([l==="zh"?"zh-CN":l],{type:"region"});o[l]=c.map(x=>d.of(x));const f=new Intl.DateTimeFormat(l==="zh"?"zh-CN":l,{day:"numeric",month:"long"});for(let i=27;i<32;i++)o[l].push(f.format(new Date(2026,11,i)));}console.log(JSON.stringify(o))' % (json.dumps(codes), json.dumps(LANGS))
    return json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)


def scale_font(path, upem, text=None):
    """Scales a pixel font so that one pixel of its grid is one CSS pixel at 16 px."""
    f = TTFont(path, recalcTimestamp=False)
    if text:
        opt = subset.Options()
        opt.layout_features = ['kern', 'ccmp', 'locl']
        opt.name_IDs = [1, 2, 13, 14]
        opt.hinting = False
        s = subset.Subsetter(opt)
        s.populate(text=text)
        s.subset(f)
    f['head'].unitsPerEm = upem
    f.flavor = 'woff2'
    b = io.BytesIO()
    f.save(b)
    return b.getvalue(), set(f.getBestCmap() or {})


def fonts(tx, codes, js):
    names = region_names([c for c in codes if c.upper() not in [f.upper() for f in FIC]])
    col = lambda i: ''.join(v[i] for v in tx.values())
    jer = P('vendor/fonts/jersey-10-%s-400-normal.woff2')
    hnd = P('vendor/fonts/handjet-cyrillic-700-normal.woff2')
    out, info = [], []
    b64 = lambda b: base64.b64encode(b).decode()

    def face(fam, data, rng=''):
        out.append(f"@font-face{{font-family:{fam};font-weight:400 700;font-display:block;src:url(data:font/woff2;base64,{b64(data)}) format('woff2'){rng}}}")
        info.append(f'{fam}: {len(data) // 1024} KB')
    pc = set()
    # Latin: Jersey 10
    for part, rng in (('latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'), ('latin-ext', 'U+0100-0130,U+0132-0151,U+0154-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0')):
        d, have = scale_font(jer % part, 1200)
        pc |= have
        face('RBN', d, ';unicode-range:' + rng)
    # Cyrillic: Handjet
    d, cy = scale_font(hnd, 7680, ''.join(chr(c) for c in range(0x400, 0x460)) + '№')
    face('RBNR', d, ';unicode-range:U+0400-045F,U+2116')
    # Chinese and Japanese: Fusion Pixel, only the characters used in the game
    base = '，。、！？：；（）「」『』《》…·－～ー％＋'
    extra = {'zh': '中文新年快乐研究日本語简体', 'ja': '日本語中文明けましておめでとう'}
    for lang, k, fam in (('zh', 'sc', 'RBNC'), ('ja', 'jp', 'RBNJ')):
        txt = col(LANGS.index(lang)) + ''.join(names[lang]) + base + extra[lang] + ''.join(re.findall(r'[\u3000-\u9fff\uff00-\uffef]', js)) + '月日年时分時'
        chars = ''.join(sorted(set(c for c in txt if ord(c) > 0x2e00)))
        d, have = subset_font(P('vendor/fonts', f'fusion-pixel-12px-proportional-{k}-extra-400-normal.woff2'), chars, False)
        face(fam, d)
        info[-1] += f', {len(chars)} characters, missing: {"".join(c for c in chars if ord(c) not in have)!r}'
    # check: characters of the texts that no font contains
    for i, l in enumerate(LANGS):
        if l in ('zh', 'ja', 'hi'):
            continue
        m = sorted(set(c for c in col(i) + ''.join(names[l]) if ord(c) not in pc and not (l == 'ru' and ord(c) in cy)))
        if m:
            info.append(f'{l}: characters without a font {m}')
    return '\n'.join(out), info


# ---------------------------------------------------------------- page
DATA_JS = r'''
// ===== Data: texts, flags, time zones (written by build.py) =====
const VER = '%(ver)s';
const TX = %(tx)s;
const FLAGC = '%(codes)s'.split(' '), FLAGI = {}; FLAGC.forEach((c, i) => { FLAGI[c] = i; }); const FLROWS = Math.ceil(FLAGC.length / 16) - 1;
const FLAGSRC = 'data:image/png;base64,%(png)s'; const FLIMG = new Image(); FLIMG.src = FLAGSRC;
{ const s = document.createElement('style'); s.textContent = '.flag{background-image:url(' + FLAGSRC + ');background-size:1600%% ' + (FLROWS + 1) * 100 + '%%}'; document.head.appendChild(s); }
function flagIMG(cc, id) { const i = FLAGI[cc]; const a = id ? ' id="' + id + '"' : ''; return i === undefined ? '<i class="flag none"' + a + '></i>' : '<i class="flag"' + a + ' style="background-position:' + (i %% 16) / 15 * 100 + '%% ' + (i >> 4) / FLROWS * 100 + '%%"></i>'; }
function flagTo(x, cc, X, Y) { const i = FLAGI[cc]; if (i === undefined || !FLIMG.complete || !FLIMG.naturalWidth) return; x.fillStyle = '#2a1d24'; x.fillRect(X - 1, Y - 1, 18, 13); x.drawImage(FLIMG, (i %% 16) * 16, (i >> 4) * 11, 16, 11, X, Y, 16, 11); }
const CN = {}; function cname(cc) { const k = LANG + cc; if (CN[k]) return CN[k]; if (isFic(cc)) return CN[k] = t('c_' + cc); let n = cc; try { const d = CN['_' + LANG] || (CN['_' + LANG] = new Intl.DisplayNames([LANG === 'zh' ? 'zh-CN' : LANG], { type: 'region' })); n = d.of(cc) || cc; } catch (e) { } return CN[k] = n; }
const CLC = {}; function CLIST() { if (CLC[LANG]) return CLC[LANG]; const L = FLAGC.filter(c => !isFic(c)).map(c => [c, cname(c)]); let f = null; try { f = new Intl.Collator(LANG === 'zh' ? 'zh-CN' : LANG).compare; } catch (e) { } L.sort((a, b) => f ? f(a[1], b[1]) : a[1] < b[1] ? -1 : 1); return CLC[LANG] = L; }
const TZMAP = {}; '%(tz)s'.split(';').forEach(q => { const c = q.slice(0, 2); q.slice(3).split('|').forEach(g => { const i = g.indexOf('='), p = g.slice(0, i); g.slice(i + 1).split(',').forEach(z => { TZMAP[(p ? p + '/' : '') + z] = c; }); }); });
'''


def build():
    os.makedirs(P('dist'), exist_ok=True)
    tx = load_texts()
    codes, png, size = flag_sprite()
    tz, nz = tz_map(set(codes))
    files = sorted(glob.glob(P('src', '*.js')))
    js_src = '\n'.join(read(f) for f in files)
    missing = sorted(k for k in set(re.findall(r"\bt\('([a-zA-Z0-9_]+)'[,)]", js_src)) if k not in tx)
    if missing:
        sys.exit('Missing text: ' + ', '.join(missing))
    css_fonts, info = fonts(tx, codes, js_src + read(P('page.html')))
    data = DATA_JS % {'ver': VER, 'tx': json.dumps(tx, ensure_ascii=False, separators=(',', ':')), 'codes': ' '.join(codes), 'png': base64.b64encode(png).decode(), 'tz': tz}
    parts = []
    for f in files:
        parts.append(read(f))
        if os.path.basename(f) == '61_creator.js':
            parts.append(data)
    js = "'use strict';\n" + '\n'.join(parts)
    js = js.replace('</script', '<\\/script')
    open(P('dist', '_app.js'), 'w', encoding='utf-8').write(js)
    r = subprocess.run(['node', '--check', P('dist', '_app.js')], capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stderr)
    css = read(P('page.css'))
    html = read(P('page.html'))

    desc = 'A pixel RPG in 10 languages: finish your research, persuade your friends, pick up your family and reach the New Year countdown in time.'

    def make(head, api, csp=True):
        h = html.replace('<!--HEAD-->', head).replace('<!--API-->', f'<meta name="rbny-api" content="{api}">\n<meta name="rbny-home" content="{PAGES}">')
        h = h.replace('/*FONTS*/', css_fonts).replace('/*CSS*/', css).replace('/*JS*/', js)
        if csp:  # content security policy: only the scripts of this page run, and only the leaderboard is contacted
            codes = re.findall(r'<script>(.*?)</script>', h, re.S)
            sha = ' '.join("'sha256-" + base64.b64encode(hashlib.sha256(c.encode()).digest()).decode() + "'" for c in codes)
            site = re.match(r'https://[^/]+', api).group(0) if api.startswith('https:') else "'self'"
            rule = f"default-src 'none'; script-src {sha}; style-src 'unsafe-inline'; img-src 'self' data: blob:; font-src data:; media-src data: blob:; connect-src {site}; manifest-src 'self'; base-uri 'none'; form-action 'none'"
            h = h.replace('<meta charset="utf-8">', f'<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="{rule}">', 1)
        return h
    hosted = f'''<link rel="canonical" href="{PAGES}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<meta property="og:type" content="website">
<meta property="og:title" content="Research Before the New Year">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{PAGES}">
<meta property="og:image" content="{PAGES}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">'''
    ic = base64.b64encode(open(P('assets', 'icon-180.png'), 'rb').read()).decode()
    single = f'<link rel="icon" type="image/png" href="data:image/png;base64,{ic}">\n<link rel="apple-touch-icon" href="data:image/png;base64,{ic}">'
    extra = glob.glob(P('assets', '*.png')) + glob.glob(P('assets', '*.webmanifest'))
    # GitHub Pages: the root of the repository
    open(P('index.html'), 'w', encoding='utf-8').write(make(hosted, API))
    for f in extra:
        shutil.copy(f, P(os.path.basename(f)))
    # one file
    out = P('dist', f'Research-Before-the-New-Year-v{VER}.html')
    open(out, 'w', encoding='utf-8').write(make(single, API, csp=False))
    # a web space with PHP: the page and its own leaderboard
    site = P('dist', 'site')
    os.makedirs(site, exist_ok=True)
    open(os.path.join(site, 'index.html'), 'w', encoding='utf-8').write(make(hosted, 'api.php'))
    shutil.copy(P('server', 'api.php'), os.path.join(site, 'api.php'))
    shutil.copy(P('server', 'htaccess.txt'), os.path.join(site, '.htaccess'))
    for f in extra:
        shutil.copy(f, os.path.join(site, os.path.basename(f)))
    os.remove(P('dist', '_app.js'))
    print(f'texts: {len(tx)} keys x {len(LANGS)} languages; flags: {len(codes)}, {len(png) // 1024} KB, {size}; time zones: {nz}')
    print('\n'.join(info))
    print(f'index.html and {os.path.basename(out)}: {os.path.getsize(out) // 1024} KB')


if __name__ == '__main__':
    build()
