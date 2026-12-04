#!/usr/bin/env python3
"""コラム内検索の索引（column-search.json）を作り直す。
新しいコラムを足したら `python3 tools/build_search_index.py` を実行する。
索引は検索窓に文字を入れたときだけ読み込まれるので、ページの表示は重くならない。"""
import html, json, re
from pathlib import Path

PUB = Path(__file__).resolve().parent.parent / "code_sandbox_light_git_bd143990_1787121911"

def text(s):
    s = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", s, flags=re.S)
    s = re.sub(r"<br\s*/?>", " ", s)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()

items = []
for p in sorted(PUB.glob("column-*.html")):
    s = p.read_text(encoding="utf-8")
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S)
    cat = re.search(r'<span class="article-cat">(.*?)</span>', s, re.S)
    body = re.search(r'<div class="article-body">(.*?)<aside class="article-author"', s, re.S)
    if not body:
        body = re.search(r"<main>(.*?)</main>", s, re.S)
    items.append({
        "u": "/" + p.stem,
        "t": text(h1.group(1)) if h1 else p.stem,
        "c": text(cat.group(1)) if cat else "",
        "b": text(body.group(1)) if body else "",
    })
out = PUB / "column-search.json"
out.write_text(json.dumps(items, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(f"{len(items)}本を索引にしました → {out.name}（{out.stat().st_size // 1024}KB）")
