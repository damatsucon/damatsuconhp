#!/usr/bin/env python3
"""セミナー動向ダッシュボードの「検索エンジンにも読める要約」を、最新データから作り直す。

data/seminar-dashboard-data.json を更新したあとに実行する:
    python3 tools/update_dashboard_static.py

seminar-dashboard.html の <!-- sd-static:start ... --> と <!-- sd-static:end --> の間と、
構造化データ（FAQPage）の件数を書き換える。
"""
import collections as C
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent / "code_sandbox_light_git_bd143990_1787121911"
PAGE = ROOT / "seminar-dashboard.html"
DATA = ROOT / "data" / "seminar-dashboard-data.json"

DEF = {
    "人材・労務・採用": "採用・定着、労務管理、法改正への対応、ハラスメント対策",
    "AI・DX": "生成AIの使い方、業務のデジタル化、ITツールの導入",
    "販路・集客": "販路開拓、SNS・Webでの集客、展示会、EC、輸出",
    "その他専門": "食品表示、知的財産、品質管理、技術研修など、個別の専門分野",
    "経営戦略": "新規事業、ビジネスモデル、地域活性化、経営者向けの講演",
    "財務・会計": "決算・税務、資金繰り、資金調達",
    "創業": "創業塾、創業セミナー、開業の手続き",
    "事業承継": "後継者の育成、M&A、承継の進め方",
    "セキュリティ": "情報セキュリティ、サイバー攻撃への備え",
    "環境・脱炭素": "省エネ、GX、脱炭素経営",
    "BCP": "事業継続計画、防災への備え",
    "補助金・事業計画": "支援制度の説明、事業計画の立て方",
    "価格転嫁・交渉": "値上げ・価格交渉、取引の適正化",
}


def pct(a, b):
    return f"{a / b * 100:.1f}%" if b else "―"


def month_label(m):
    y, mm = m.split("-")
    return f"{y}年{int(mm)}月"


def fmt(s):
    if not s:
        return "未確認"
    if "ハイブリッド" in s:
        return "ハイブリッド"
    if any(k in s for k in ["オンライン", "Zoom", "zoom", "WEB", "Web", "ウェビナー", "Teams", "配信"]):
        return "オンライン"
    return "会場"


def faq_items(n, orgs, date):
    return [
        ("だれでも無料で使えますか？", "はい。登録は不要で、どなたでも無料でお使いいただけます。研修企画の資料に数字を引用される場合は、「ダーマツコンサルティング調べ」と出典を添えてください。"),
        ("データはどのくらいの頻度で更新されますか？", "週1回、各団体の公式案内を巡回して、新しい案内の追加と内容の更新を行っています。ページ上部に最終収集日を表示しています。"),
        ("どこの団体のセミナーが対象ですか？", f"47都道府県の商工会議所、商工会連合会、よろず支援拠点、中小企業団体中央会、産業支援センター・財団など、中小企業向けの支援機関が案内するセミナーです。{date}時点で{n:,}件・{orgs:,}団体を収集しています。"),
        ("自分の団体のセミナーが載っていません。", "収集できた範囲での集計のため、すべてのセミナーを網羅しているわけではありません。公式サイトで案内を公開されている場合は、次回以降の巡回で追加される可能性があります。"),
        ("件数の多いテーマほど、受講者の需要が多いということですか？", "いいえ。件数は主催者が案内したセミナーの数で、参加者数や満足度ではありません。件数の少ないテーマは「需要がない」とは限らず、「学ぶ機会が少ない」テーマである場合もあります。"),
        ("この結果をもとに、セミナーの企画を相談できますか？", "はい。テーマの組み立てから講師まで、<a href=\"/shienkikan\">支援機関の皆様へ</a>のページからご相談いただけます。"),
    ]


def build(d):
    it = d["items"]
    meta = d["meta"]
    n = len(it)
    date = meta.get("collectedDateLabel", "")
    orgs = meta.get("orgCount", 0)
    th = C.Counter(x[5] for x in it).most_common()
    rows = "".join(
        f'<tr><th scope="row">{t}</th><td>{c:,}件</td><td>{pct(c, n)}</td><td>{DEF.get(t, "")}</td></tr>' for t, c in th
    )
    top3 = sum(c for _, c in th[:3])
    low3 = [t for t, _ in th[-3:]][::-1]
    mo = sorted(C.Counter(x[2][:7] for x in it).items())
    mrows = "".join(f'<tr><th scope="row">{month_label(m)}</th><td>{c:,}件</td></tr>' for m, c in mo)
    first = mo[0][0] if mo else ""
    late = [x for x in it if x[2][:7] > first]
    lt = C.Counter(x[5] for x in late).most_common(3)
    pf = C.Counter(x[0] for x in it).most_common(10)
    prows = "".join(f'<tr><th scope="row">{p}</th><td>{c}件</td></tr>' for p, c in pf)
    fm = C.Counter(fmt(x[7]) for x in it)
    free = sum(1 for x in it if x[8] == "無料")
    feek = sum(1 for x in it if x[8])
    tkc = C.Counter(x[5] for x in it if x[0] == "東京都").most_common(2)
    late_txt = ""
    if lt:
        late_txt = (f"{month_label(first)}より後に開催予定の{len(late):,}件では、"
                    + "、".join(f"{t}（{c}件）" for t, c in lt) + "の順に多くなっています。")
    tk_txt = ""
    if len(tkc) >= 2:
        tk_txt = (f"東京都では{tkc[0][0]}（{tkc[0][1]}件）と{tkc[1][0]}（{tkc[1][1]}件）が多く、"
                  "ほかの地域より早く広がるテーマの目安として「東京の先行指標」に表示しています。")
    faqs = "\n".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq_items(n, orgs, date))
    html = f'''
<section class="plain-summary sd-static" aria-labelledby="sdThemeTitle">
<h2 id="sdThemeTitle">全国のテーマ別件数（{date}時点）</h2>
<p>収集した{n:,}件を、13のテーマに分けた全国の内訳です。上のグラフで県を選ぶと、この全国の割合と比べて、その県で多いテーマ・手薄なテーマが分かります。</p>
<div class="sd-tbl-wrap"><table class="sd-tbl"><caption>全国のテーマ別件数と割合</caption><thead><tr><th scope="col">テーマ</th><th scope="col">件数</th><th scope="col">割合</th><th scope="col">主な内容</th></tr></thead><tbody>{rows}</tbody></table></div>
<p>上位の3テーマ（{"、".join(t for t, _ in th[:3])}）で全体の{pct(top3, n)}を占めます。一方、{"、".join(low3)}は件数が少なく、全国的に開催の少ないテーマです。</p>
</section>

<section class="plain-summary sd-static" aria-labelledby="sdMonthTitle">
<h2 id="sdMonthTitle">開催月・開催形式・参加費の傾向</h2>
<div class="sd-cols">
<div class="sd-tbl-wrap"><table class="sd-tbl"><caption>開催月別の件数（開催初日の月）</caption><thead><tr><th scope="col">開催月</th><th scope="col">件数</th></tr></thead><tbody>{mrows}</tbody></table></div>
<div class="sd-tbl-wrap"><table class="sd-tbl"><caption>収集件数の多い都道府県（上位10）</caption><thead><tr><th scope="col">都道府県</th><th scope="col">件数</th></tr></thead><tbody>{prows}</tbody></table></div>
</div>
<p>先の月ほど案内がまだ出そろっていないため、件数は少なく見えます。{late_txt}</p>
<p>開催形式は、会場での開催が{fm["会場"]:,}件（{pct(fm["会場"], n)}）、オンラインが{fm["オンライン"]:,}件（{pct(fm["オンライン"], n)}）、会場とオンラインのハイブリッドが{fm["ハイブリッド"]:,}件（{pct(fm["ハイブリッド"], n)}）、未確認が{fm["未確認"]:,}件です。参加費を確認できた{feek:,}件のうち、無料のセミナーは{free:,}件（{pct(free, feek)}）でした。{tk_txt}</p>
</section>

<section class="plain-summary sd-static" aria-labelledby="sdUseTitle">
<h2 id="sdUseTitle">研修企画での使い方</h2>
<p>商工会議所・商工会の経営指導員や、よろず支援拠点・産業支援機関でセミナーを企画するご担当者を想定してつくりました。次のような場面でお使いいただけます。</p>
<ul class="sd-list">
<li><strong>来年度の事業計画で、テーマを選ぶとき</strong>：自分の県で全国より割合の低いテーマが「企画候補ランキング」に並びます。手薄なテーマは、地域の事業者にとって学ぶ機会が少ないテーマでもあります。</li>
<li><strong>上司や関係機関に企画を説明するとき</strong>：「企画メモ」では、県・開催予定月・テーマを選ぶと、全国・東京との差、近隣の類似予定、他地域のタイトル例を一枚にまとめられます。企画書の根拠として、そのまま使えます。</li>
<li><strong>近隣と日程やテーマが重ならないか確かめるとき</strong>：セミナー一覧では、県・テーマ・団体・キーワードで絞り込めます。同じ月に近くで同じテーマの講座がないかを、事前に確認できます。</li>
<li><strong>タイトルや切り口を考えるとき</strong>：他の地域で実際に案内されたセミナー名を、テーマごとに見比べられます。</li>
</ul>
<p>テーマの選び方と開催形式の考え方は、コラム「<a href="/column-seminar-2027">来年度のセミナー、満席になるのはどんな講座か</a>」でも詳しく書いています。</p>
</section>

<section class="plain-summary sd-static sd-faq" aria-labelledby="sdFaqTitle">
<h2 id="sdFaqTitle">よくある質問</h2>
{faqs}
</section>
'''
    return html, faq_items(n, orgs, date)


def main():
    d = json.loads(DATA.read_text(encoding="utf-8"))
    s = PAGE.read_text(encoding="utf-8")
    html, faqs = build(d)
    s = re.sub(r"(<!-- sd-static:start[^>]*-->).*?(<!-- sd-static:end -->)",
               lambda m: m.group(1) + html + m.group(2), s, count=1, flags=re.S)
    m = re.search(r'(<script type="application/ld\+json">\s*)(\{.*?\})(\s*</script>)', s, re.S)
    ld = json.loads(m.group(2))
    graph = [g for g in ld["@graph"] if g.get("@type") != "FAQPage"]
    graph.append({"@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}}
        for q, a in faqs]})
    ld["@graph"] = graph
    s = s[:m.start(2)] + json.dumps(ld, ensure_ascii=False) + s[m.end(2):]
    PAGE.write_text(s, encoding="utf-8")
    print("updated", PAGE.name)


if __name__ == "__main__":
    main()
