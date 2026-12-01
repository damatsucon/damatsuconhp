# Netlify → Cloudflare Pages 引っ越し手順

方針：急がず、各段階で確認してから次へ進む。今の公開サイト（Netlify）は最後まで止めない。

## 現状
- ドメイン：dmtc-biz.com（お名前.comで取得）
- メール：さくらメール（DNSのMX・TXTレコードを必ず引き継ぐ）
- 公開フォルダ：`code_sandbox_light_git_bd143990_1787121911/`
- Netlify固有の機能：`_redirects` の `/note-rss`（noteのRSS中継）のみ
  - Cloudflareでは `functions/note-rss.js` が代わりを務める（Functionsは_redirectsより優先）
  - `_redirects` はそのまま残す（切り替えまではNetlifyでも使うため）
- Google関係：アナリティクス（各ページ内のコード）、Search Console（確認用HTMLファイル）、サイトマップは住所が同じなので引き継ぎ不要

## 手順
1. [x] 作業用ブランチ `cloudflare-move` をGitHubへ上げる（functions/note-rss.js を追加）
2. [x] 本人：Cloudflareの無料アカウントを作る
3. [x] Cloudflare Pages（プロジェクト名 dmtc-biz、2026-12-01）でリポジトリ damatsucon/damatsuconhp をつなぐ
   - 本番ブランチ：main
   - ビルドコマンド：なし
   - 出力フォルダ：`code_sandbox_light_git_bd143990_1787121911`
4. [x] 仮の住所（〜.pages.dev）で確認：全ページの表示、noteの新着欄、.html付き住所の転送、PDF・画像
5. [x] 今のネームサーバーとDNSレコードの一覧を控える（2026-12-01）
   - お名前.comのネームサーバー：dns1〜dns4.p07.nsone.net（＝Netlify DNS。DNSの中身はNetlifyにある）
   - Netlify DNSのレコード（全5件）：
     | 名前 | 種類 | 値 | 引っ越し後 |
     |---|---|---|---|
     | dmtc-biz.com | MX | 10 bluefrog520.sakura.ne.jp | そのまま写す（さくらメールの受信） |
     | dmtc-biz.com | TXT | v=spf1 a:bluefrog520.sakura.ne.jp ~all | そのまま写す（なりすまし防止） |
     | _dmarc.dmtc-biz.com | TXT | v=DMARC1; p=none; | そのまま写す（なりすまし防止） |
     | dmtc-biz.com | NETLIFY | jolly-cuchufli-9329b2.netlify.app | Cloudflare Pages（dmtc-biz）に向け直す |
     | www.dmtc-biz.com | NETLIFY | jolly-cuchufli-9329b2.netlify.app | Cloudflare Pagesに向け直す |
   - 注意：Netlify DNSのゾーンは、切り替えが落ち着くまで絶対に削除しない（消すとメールも止まる）
6. [x] Cloudflareにドメインを追加し、レコードを照合（2026-12-01、無料プラン、Bot Preference Syncはオフ＝robots.txtは変えない）
   - メール3件（MX 10 bluefrog520.sakura.ne.jp／SPF／DMARC）：控えと完全一致
   - サイトは2段階で移す方針。まず住所録だけをCloudflareへ移し、サイトは当面Netlifyのまま（DNS only）
     - dmtc-biz.com：A 75.2.60.5（Netlifyの公式の受け口）
     - www.dmtc-biz.com：CNAME jolly-cuchufli-9329b2.netlify.app
   - DNSSEC：オフ（DSレコードなし）を確認済み
   - Cloudflareの指定ネームサーバー：etta.ns.cloudflare.com／yadiel.ns.cloudflare.com
7. [x] （2026-12-01 12:00頃 完了。数分で反映し、Cloudflareのゾーンは active。サイト・MX・SPF・DMARCとも新しい住所録で正しく返ることを確認）お名前.comでネームサーバーをCloudflareの指定値（etta／yadiel）に切り替える（元に戻すときは dns1〜dns4.p07.nsone.net）
7b. [x] （2026-12-01 16:20頃 完了）住所録の切り替えが落ち着いたら、Cloudflare Pagesに独自ドメイン（dmtc-biz.com・www）を設定し、サイトをCloudflareへ移す
8. [x] （2026-12-01 メール送受信OK。サイトはCloudflareから配信：全25ページ・PDF・画像200、https有効、noteの新着欄OK、確認ファイル200、存在しない住所は404、.html付きは拡張子なしへ転送、www付き・http はhttps://dmtc-biz.com へ301転送）切り替え後の確認：サイト表示（https）、メールの送受信、Search Consoleの所有権
9. [ ] 1週間ほど様子を見てから、Netlifyのサイトを停止する

## 確認結果（2026-12-01、cloudflare-move.dmtc-biz.pages.dev）
- 全ページ・PDF・画像・サイトマップ・robots.txt：表示OK
- noteの新着欄：/note-rss 経由で記事を取得OK
- .html付きの住所：拡張子なしへ転送OK
- 対応済み：存在しないページが404を返すよう 404.html を追加／Search Console確認ファイルを転送なしで返すよう functions/ に追加

## 引っ越し後の構成（2026-12-01〜）
- 公開：Cloudflare Pages（プロジェクト dmtc-biz、本番ブランチ main、出力フォルダは上記）。mainに上げると自動で公開される
- 住所録：Cloudflare（dmtc-biz.com・www とも CNAME dmtc-biz.pages.dev、プロキシ有効）。メール3件は従来どおり
- www付きの住所 → https://dmtc-biz.com へ301転送（Cloudflareの Redirect Rules）
- Netlifyのクレジットは今後は関係しない

## 公開待ち（naisei-page）の公開
- 当初12月18日の予定を前倒しし、2026-12-01 16:30頃に main へ合流・公開（研修内製化支援、FAQ、コラム6本、新着欄、月替わりの帯〔2027-01-18まで〕など）
- 次は Bing Webmaster Tools の登録（Search Consoleからのインポート）
