/* ロゴマークの解説（遊び心）
   フッターのロゴの絵・月替わりの帯の透かしのD・見出しの右の印（.page-mark）・コラム記事の終わりの印を押すと、
   ロゴの解説の窓が開く。解説の文章はこのファイルの中だけにあり、押したときに窓を作る（各ページのHTMLには入れない）。
   全文はプロフィール（/profile#logo）に載せている。文章を直すときは両方を直す。 */
(function () {
  var D = 'M615.5 1115V627.5H1031.5A140 140 0 0 1 1171.5 767.5V920.5A140 140 0 0 1 1031.5 1060.5H830.5V403.5H1034A350 350 0 0 1 1384 753.5V914A350 350 0 0 1 1034 1264H559';
  var STAR = '1400.0,290.0 1407.7,361.5 1435.4,344.6 1418.5,372.3 1490.0,380.0 1418.5,387.7 1435.4,415.4 1407.7,398.5 1400.0,470.0 1392.3,398.5 1364.6,415.4 1381.5,387.7 1310.0,380.0 1381.5,372.3 1364.6,344.6 1392.3,361.5';
  var onProfile = /^\/profile(\.html)?$/.test(location.pathname);

  /* 押せる場所の見た目（読み込み時に入れる小さな指定だけ） */
  var base = document.createElement('style');
  base.textContent =
    '.footer-logo img{cursor:pointer;}' +
    '.page-mark{pointer-events:auto; cursor:pointer; z-index:3;}' +
    '.page-mark:focus-visible{outline:3px solid #22372f; outline-offset:4px;}' +
    '.fb-mark path{pointer-events:visibleStroke; cursor:pointer;}' +
    '.ls-end{position:absolute; left:50%; top:-46px; width:44px; height:44px; margin:-8px 0 0 -22px; padding:0; border:0; background:transparent; cursor:pointer; border-radius:8px;}' +
    '.ls-end:focus-visible{outline:2px solid #22372f; outline-offset:2px;}';
  document.head.appendChild(base);

  var dlg = null, lastFocus = null;

  function build() {
    var st = document.createElement('style');
    st.textContent =
      '.ls-dlg{width:min(560px, calc(100% - 32px)); max-height:calc(100% - 48px); margin:auto; padding:36px 36px 30px; border:0; border-radius:14px; background:#fff; color:#1f1d1a; overflow:auto;}' +
      '.ls-dlg::backdrop{background:rgba(31,29,26,.5);}' +
      '.ls-dlg[open]{animation:lsIn .35s cubic-bezier(.2,.7,.2,1);}' +
      '@keyframes lsIn{from{opacity:0; transform:translateY(8px) scale(.98);}}' +
      '.ls-close{position:absolute; top:10px; right:10px; min-width:44px; height:44px; padding:0 12px; border:1px solid rgba(31,29,26,.22); border-radius:14px; background:#fff; color:#1f1d1a; font:700 13px/1 var(--sans, sans-serif); cursor:pointer;}' +
      '.ls-close:hover{background:#e6ece8;}' +
      '.ls-mark{display:block; width:96px; height:96px; padding:17px 20px; box-sizing:border-box; border-radius:22px; background:#22372f; margin:0 0 20px;}' +
      '.ls-mark path{fill:none; stroke:#fff; stroke-width:113; stroke-dasharray:1; stroke-dashoffset:0;}' +
      '.ls-mark polygon{fill:#d4af37;}' +
      '.ls-dlg[open] .ls-mark path{animation:lsDraw 2.2s .2s cubic-bezier(.45,.05,.25,1) both;}' +
      '.ls-dlg[open] .ls-mark polygon{transform-box:view-box; transform-origin:1400px 380px; animation:lsStar .7s 2.2s ease both;}' +
      '@keyframes lsDraw{from{stroke-dashoffset:1;}}' +
      '@keyframes lsStar{from{opacity:0; transform:scale(.4);}}' +
      '.ls-h{font-family:var(--serif, serif); font-size:22px; font-weight:700; line-height:1.5; margin:0 0 14px;}' +
      '.ls-dlg p{font-size:15px; line-height:1.85; margin:0 0 12px; letter-spacing:0;}' +
      '.ls-more{display:inline-block; margin-top:6px; font-size:14px; font-weight:700; color:#22372f; text-decoration:underline; text-underline-offset:4px;}' +
      '.ls-more:hover{text-decoration-thickness:2px;}' +
      '@media (max-width:560px){ .ls-dlg{padding:28px 22px 24px;} .ls-mark{width:72px; height:72px; padding:13px 15px; border-radius:16px;} .ls-h{font-size:20px;} }' +
      '@media (prefers-reduced-motion: reduce){ .ls-dlg[open], .ls-dlg[open] .ls-mark path, .ls-dlg[open] .ls-mark polygon{animation:none;} }';
    document.head.appendChild(st);

    dlg = document.createElement('dialog');
    dlg.className = 'ls-dlg';
    dlg.setAttribute('aria-labelledby', 'ls-h');
    dlg.innerHTML =
      '<button type="button" class="ls-close">閉じる</button>' +
      '<svg class="ls-mark" viewBox="500 290 1000 1090" aria-hidden="true" focusable="false"><path pathLength="1" d="' + D + '"/><polygon points="' + STAR + '"/></svg>' +
      '<h2 class="ls-h" id="ls-h">ロゴマークについて</h2>' +
      '<p>ダーマツコンサルティングのロゴマークは、二つのDを重ねた形をしています。</p>' +
      '<p>内側のDは、私が支援する方々です。経営者だけでなく、そこで働く社員の皆様、そして事業者を支える立場の皆様も含みます。外側のDは私です。二つのDで一本の線を描くように、進む方向を一緒に定めていきます。</p>' +
      '<p>しかもこの形は、一筆書きで描くことができます。線が途切れないように、私が手を離したあとも、取り組みが途切れずに続いていく。そうして現場に根づくところまでを支援の目的にしている、という意味を込めています。</p>' +
      '<p>そして右上に、小さな金色の星を添えました。この星は金星、暁の明星です。夜明け前、東の空でひときわ明るく輝き、進む方向を教えてくれる星です。</p>' +
      (onProfile ? '' : '<a class="ls-more" href="/profile#logo">続きはプロフィールで</a>');
    document.body.appendChild(dlg);
    dlg.querySelector('.ls-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { if (lastFocus && lastFocus.focus) lastFocus.focus(); });
  }

  function open(e) {
    if (e) e.preventDefault();
    lastFocus = document.activeElement;
    if (!dlg) build();
    if (typeof dlg.showModal !== 'function') { location.href = '/profile#logo'; return; }
    if (!dlg.open) dlg.showModal();
    dlg.querySelector('.ls-close').focus();
  }

  function asButton(el) {
    el.removeAttribute('aria-hidden');
    el.removeAttribute('focusable');
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');
    el.setAttribute('aria-label', 'ロゴマークについて');
    el.addEventListener('click', open);
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') open(e); });
  }

  /* 1. フッター：ロゴの絵だけ。「DA-MATSU consulting」の文字はこれまでどおりトップへ */
  document.querySelectorAll('.footer-logo img').forEach(function (img) {
    img.setAttribute('title', 'ロゴマークについて');
    img.addEventListener('click', open);
  });
  /* 2. 見出しの右の印（経営者・支援機関・研修・支援事例・プロフィール） */
  document.querySelectorAll('svg.page-mark').forEach(asButton);
  /* 3. 月替わりの帯の透かしのD（線の上を押したときだけ） */
  document.querySelectorAll('svg.fb-mark path').forEach(function (p) { p.addEventListener('click', open); });
  /* 4. コラム記事の終わりの印 */
  document.querySelectorAll('.article-author').forEach(function (a) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ls-end';
    b.setAttribute('aria-label', 'ロゴマークについて');
    b.addEventListener('click', open);
    a.appendChild(b);
  });
})();
