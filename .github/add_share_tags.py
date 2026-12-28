import re, os, glob, html

SITE_URL = 'https://lgsilentkilla.github.io'
IMAGE_URL = SITE_URL + '/og-image.png'
IMAGE_ALT = 'The Great Red Dragon from Maranatha: The End of Days, above the title of the mod'
SITE_NAME = 'Maranatha: The End of Days'
IMG_W, IMG_H = 1200, 630


def esc(v):
    return v.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;').replace('>', '&gt;')


def page_url(rel):
    if rel == 'index.html':
        return SITE_URL + '/'
    d = os.path.dirname(rel)
    return SITE_URL + '/' + d + '/'


pages = sorted(p.replace(os.sep, '/') for p in glob.glob('**/*.html', recursive=True))
pages = [p for p in pages if not p.startswith('.github/')]
changed = 0
for rel in pages:
    src = open(rel, encoding='utf-8').read()
    if 'property="og:title"' in src:
        print('skip (already has tags):', rel)
        continue
    m = re.search(r'<title>(.*?)</title>', src, re.S)
    assert m, 'no title: ' + rel
    title = html.unescape(m.group(1)).strip()
    md = re.search(r'^([ \t]*)<meta name="description" content="([^"]*)">[ \t]*$', src, re.M)
    assert md, 'no description line: ' + rel
    indent = md.group(1)
    desc = html.unescape(md.group(2)).strip()
    url = page_url(rel)
    t = esc(title)
    d = esc(desc)
    a = esc(IMAGE_ALT)
    block = '\n'.join([
        f'{indent}<meta property="og:type" content="website">',
        f'{indent}<meta property="og:site_name" content="{esc(SITE_NAME)}">',
        f'{indent}<meta property="og:title" content="{t}">',
        f'{indent}<meta property="og:description" content="{d}">',
        f'{indent}<meta property="og:url" content="{url}">',
        f'{indent}<meta property="og:image" content="{IMAGE_URL}">',
        f'{indent}<meta property="og:image:width" content="{IMG_W}">',
        f'{indent}<meta property="og:image:height" content="{IMG_H}">',
        f'{indent}<meta property="og:image:alt" content="{a}">',
        f'{indent}<meta name="twitter:card" content="summary_large_image">',
        f'{indent}<meta name="twitter:title" content="{t}">',
        f'{indent}<meta name="twitter:description" content="{d}">',
        f'{indent}<meta name="twitter:image" content="{IMAGE_URL}">',
        f'{indent}<meta name="twitter:image:alt" content="{a}">',
    ])
    new = src[:md.end()] + '\n' + block + src[md.end():]
    open(rel, 'w', encoding='utf-8', newline='').write(new)
    changed += 1
    print('updated', rel)
print('pages updated:', changed)
