// Cloudflare Pages Functions：Search Consoleの所有者確認ファイルを、転送なしでそのまま返す。
// Cloudflare Pagesは「〜.html」を拡張子なしの住所へ自動で転送するため、
// 確認ファイルだけはここで直接返す（Googleの確認が転送で失敗しないように）。
export function onRequestGet() {
  return new Response('google-site-verification: google4d904d9c4fe4759f.html', {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
