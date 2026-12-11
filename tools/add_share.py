"""コラム記事の最後（「この記事を書いた人」の直前）に「この記事を送る」の一行を入れる。
何度実行しても二重には入らない。新しいコラムを作ったあとにも実行する。
使い方: python3 tools/add_share.py
"""
import glob, html, os, re, urllib.parse
ROOT = os.path.join(os.path.dirname(__file__), '..', 'code_sandbox_light_git_bd143990_1787121911')
MARK = '<div class="article-share"'
n = 0
for f in sorted(glob.glob(os.path.join(ROOT, 'column-*.html'))):
    s = open(f, encoding='utf-8').read()
    if MARK in s or '<aside class="article-author"' not in s:
        continue
    url = re.search(r'rel="canonical" href="([^"]+)"', s).group(1)
    title = html.unescape(re.search(r'<title>(.*?)</title>', s, re.S).group(1)).split(' | ')[0].strip()
    u = urllib.parse.quote(url, safe='')
    t = urllib.parse.quote(title, safe='')
    block = (
        f'<div class="article-share" data-url="{html.escape(url)}">'
        '<span class="as-k">この記事を送る：</span>'
        '<button type="button" class="as-copy">リンクをコピー</button><span class="as-sep">｜</span>'
        f'<a href="https://social-plugins.line.me/lineit/share?url={u}" target="_blank" rel="nofollow noopener">LINE</a><span class="as-sep">｜</span>'
        f'<a href="https://www.facebook.com/sharer/sharer.php?u={u}" target="_blank" rel="nofollow noopener">Facebook</a><span class="as-sep">｜</span>'
        f'<a href="https://x.com/intent/post?url={u}&amp;text={t}" target="_blank" rel="nofollow noopener">X</a>'
        '</div>\n'
        '<script src="/js/share.js" defer></script>\n\n          '
    )
    s = s.replace('<aside class="article-author"', block + '<aside class="article-author"', 1)
    open(f, 'w', encoding='utf-8').write(s)
    n += 1
print(n, 'files')
