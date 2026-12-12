#!/usr/bin/env python3
"""全ページのメニュー（ヘッダー）とパンくずリストを、このファイルの定義から書き出す。

使い方（リポジトリの一番上で）:
    python3 tools/sync_nav.py

- メニューの項目や順番を変えたいときは MENU を直して実行する。
- 新しいページを作ったら PAGES に「ファイル名: (棚, パンくずでの名前)」を足して実行する。
- 何度実行しても結果は同じ（書き換えるのはメニュー・パンくず・構造化データのパンくずだけ）。
"""
import json
import re
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "code_sandbox_light_git_bd143990_1787121911"
BASE = "https://dmtc-biz.com"

# メニュー（棚）: キー → (表示名, 住所)
MENU = [
    ("owner",   "経営者の方へ",     "/keieisha"),
    ("kikan",   "支援機関の皆様へ", "/shienkikan"),
    ("kenshu",  "研修のご担当者へ", "/kenshu"),
    ("cases",   "支援事例",         "/cases"),
    ("column",  "コラム",           "/column"),
    ("profile", "プロフィール",     "/profile"),
    ("contact", "ご相談はこちら",   "/contact"),
]
MENU_BY_KEY = {k: (label, href) for k, label, href in MENU}

# ページ: ファイル名（.htmlなし） → (棚のキー or None, パンくずでの名前)
# 名前が None のページは、その棚の入口（ハブ）そのもの。
PAGES = {
    "keieisha": ("owner", None),
    "keiei": ("owner", "経営計画・事業計画づくり"),
    "hanbai": ("owner", "販路開拓・営業強化"),
    "komon": ("owner", "継続的な経営相談（顧問）"),

    "shienkikan": ("kikan", None),
    "sougyou": ("kikan", "創業塾の企画と講師"),
    "keikaku": ("kikan", "経営計画策定セミナー"),
    "hattatsu": ("kikan", "経営発達支援計画の事業支援"),
    "hanro": ("kikan", "売れるものづくり・販路開拓"),
    "training": ("kikan", "講演・研修テーマ"),
    "ai-jirei": ("kikan", "AI活用事例資料"),
    "koushi": ("kikan", "講師紹介文と写真"),
    "ai-practice-guide": ("owner", "AI活用実践ガイド"),

    "kenshu": ("kenshu", None),
    "naisei": ("kenshu", "研修内製化支援"),
    "ojt": ("kenshu", "OJT・新入社員研修"),
    "followership": ("kenshu", "フォロワーシップ"),
    "logical-thinking": ("kenshu", "問題解決・ロジカルシンキング"),
    "presentation": ("kenshu", "企画力・資料作成・プレゼンテーション"),
    "time-management": ("kenshu", "タイムマネジメント"),
    "trainer": ("kenshu", "社内トレーナー養成プログラム"),
    "cardwork": ("kenshu", "カードワーク（KJ法）"),

    "cases": ("cases", None),
    "column": ("column", None),
    "profile": ("profile", None),
    "contact": ("contact", None),
    "faq": (None, "よくある質問"),
}
# コラム記事（column-*.html）は自動で「コラム」の棚に入る。名前は<title>の「―」より前。

NAV_RE = re.compile(r'<nav class="nav" id="siteNav"[^>]*>.*?</nav>', re.S)
CRUMB_RE = re.compile(r'[ \t]*<nav class="breadcrumb".*?</nav>\n?', re.S)
BACK_TOP_RE = re.compile(r'[ \t]*<p[^>]*>\s*<a href="/"[^>]*>← トップに戻る</a>\s*</p>\n?')
BACK_COLUMN_RE = re.compile(r'[ \t]*<a class="article-back" href="/column">← コラム一覧へ</a>\n?')
BODY_RE = re.compile(r'<body([^>]*)>')
SHELF_ATTR_RE = re.compile(r'\s*data-shelf="[^"]*"')
LD_RE = re.compile(r'(<script type="application/ld\+json">)(.*?)(</script>)', re.S)


def page_info(stem, html):
    if stem in PAGES:
        return PAGES[stem]
    if stem.startswith("column-"):
        m = re.search(r"<title>([^<|]*)", html)
        title = m.group(1).strip() if m else stem
        title = re.split(r"\s*―", title)[0].strip()
        return ("column", title)
    return None


def build_nav(section, indent="      "):
    lines = [f'{indent}<nav class="nav" id="siteNav" aria-label="メインメニュー">']
    for key, label, href in MENU:
        attrs = f'href="{href}"'
        if key == "contact":
            attrs += ' class="cta"'
        if key == section:
            attrs += ' aria-current="true"'
        lines.append(f"{indent}  <a {attrs}>{label}</a>")
    lines.append(f"{indent}</nav>")
    return "\n".join(lines).lstrip()


def trail(stem, section, name):
    """[(名前, 住所), ...] トップから現在のページまで"""
    items = [("トップ", "/")]
    if section:
        label, href = MENU_BY_KEY[section]
        if section == "contact":
            label = "ご相談・お問い合わせ"
        items.append((label, href))
    if name:
        items.append((name, f"/{stem}"))
    return items


def build_crumb(items, indent):
    lis = []
    for i, (label, href) in enumerate(items):
        if i == len(items) - 1:
            lis.append(f'<li aria-current="page">{label}</li>')
        else:
            lis.append(f'<li><a href="{href}">{label}</a></li>')
    return f'{indent}<nav class="breadcrumb" aria-label="現在地"><ol>{"".join(lis)}</ol></nav>\n'


def update_ld(html, items):
    def repl(m):
        raw = m.group(2)
        if "BreadcrumbList" not in raw:
            return m.group(0)
        data = json.loads(raw)
        nodes = data.get("@graph", [data])
        for node in nodes:
            if node.get("@type") == "BreadcrumbList":
                node["itemListElement"] = [
                    {"@type": "ListItem", "position": i + 1,
                     "name": "ホーム" if href == "/" else label,
                     "item": BASE + href}
                    for i, (label, href) in enumerate(items)
                ]
        lead = "\n  " if raw.startswith("\n") else ""
        tail = "\n  " if raw.rstrip(" ").endswith("\n") else ""
        seps = (",", ":") if '":"' in raw else (", ", ": ")
        return m.group(1) + lead + json.dumps(data, ensure_ascii=False, separators=seps) + tail + m.group(3)
    return LD_RE.sub(repl, html)


def set_shelf(html, section):
    """<body> に data-shelf="棚のキー" を付ける（色分けに使う）。棚がなければ外す。"""
    def repl(m):
        attrs = SHELF_ATTR_RE.sub("", m.group(1))
        if section:
            attrs += f' data-shelf="{section}"'
        return f"<body{attrs}>"
    return BODY_RE.sub(repl, html, count=1)


def process(path):
    stem = path.stem
    html = path.read_text(encoding="utf-8")
    if 'id="siteNav"' not in html:
        return False
    orig = html

    if stem == "index":
        html = NAV_RE.sub(lambda m: build_nav(None), html, count=1)
    else:
        info = page_info(stem, html)
        if info is None:
            print(f"  ! PAGES に未登録: {path.name}（メニューだけ更新）")
            html = NAV_RE.sub(lambda m: build_nav(None), html, count=1)
        else:
            section, name = info
            html = NAV_RE.sub(lambda m: build_nav(section), html, count=1)
            items = trail(stem, section, name)
            # 既存のパンくずを外し、戻るリンクの位置（なければ<main>直下のwrap先頭）に置く
            m = CRUMB_RE.search(html) or BACK_TOP_RE.search(html) or BACK_COLUMN_RE.search(html)
            if m:
                indent = re.match(r"[ \t]*", m.group(0)).group(0)
                html = html[:m.start()] + build_crumb(items, indent) + html[m.end():]
            else:
                m = re.search(r'<main[^>]*>.*?<div class="wrap">\n', html, re.S)
                if m:
                    html = html[:m.end()] + build_crumb(items, "        ") + html[m.end():]
            html = update_ld(html, items)
            html = set_shelf(html, section)
        # 相談の行き先を /contact にそろえる
        html = html.replace('href="/#contact"', 'href="/contact"')

    if html != orig:
        path.write_text(html, encoding="utf-8")
        return True
    return False


def main():
    changed = [p.name for p in sorted(SITE.glob("*.html")) if process(p)]
    print(f"更新したページ: {len(changed)}")
    for n in changed:
        print("  -", n)


if __name__ == "__main__":
    sys.exit(main())
