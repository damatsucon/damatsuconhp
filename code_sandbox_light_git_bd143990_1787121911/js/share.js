/* コラムの「この記事を送る」：リンクをコピー。押された記録はGoogleアナリティクスへ */
(function () {
  document.querySelectorAll('.article-share').forEach(function (box) {
    var url = box.getAttribute('data-url') || location.href;
    var btn = box.querySelector('.as-copy');
    function track(method) { if (typeof gtag === 'function') gtag('event', 'share', { method: method, item_id: location.pathname }); }
    if (btn) btn.addEventListener('click', function () {
      var done = function () { btn.textContent = 'コピーしました'; setTimeout(function () { btn.textContent = 'リンクをコピー'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('このURLをコピーしてください', url); });
      else prompt('このURLをコピーしてください', url);
      track('copy');
    });
    box.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { track(a.textContent.trim()); }); });
  });
})();
