// Cloudflare Pages Functions：noteのRSSを /note-rss で中継する。
// Netlifyの _redirects（/note-rss → note.com 200）の代わり。
// 公開フォルダの外（リポジトリ直下の functions/）に置くため、Netlifyには影響しない。
export async function onRequestGet() {
  try {
    const res = await fetch('https://note.com/damatsucon/rss', {
      headers: { 'User-Agent': 'dmtc-biz.com note-rss relay' },
      cf: { cacheTtl: 600, cacheEverything: true },
    });
    return new Response(res.body, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('Content-Type') || 'application/rss+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=600',
      },
    });
  } catch (e) {
    return new Response('', { status: 502 });
  }
}
