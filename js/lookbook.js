/* lookbook rows -> bottom sheet (benchmark lussoso.com/lookbook: sheet slides up 0.6s cubic-bezier(.7,0,.3,1),
   page scroll locked at its position, Close shown after 600ms). ESC closes; focus returns to the row. */
(function () {
  var board = document.querySelector('.lk-board'); if (!board) return;
  var close = board.querySelector('.lk-close'), body = document.body, cur = null, pos = 0, t = null;
  function open(btn) {
    var li = btn.closest('.lk-rec'), cont = li.querySelector('.lk-cont');
    cur = btn; pos = window.scrollY || window.pageYOffset;
    cont.hidden = false; cont.scrollTop = 0; cont.tabIndex = -1; void cont.offsetWidth;   // paint at translateY(100%) first
    li.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    body.classList.add('lk-lock'); body.style.top = -pos + 'px'; cont.focus({ preventScroll: true });
    clearTimeout(t); t = setTimeout(function () { close.hidden = false; close.focus({ preventScroll: true }); }, 600);
  }
  function shut() {
    if (!cur) return;
    var li = cur.closest('.lk-rec'), cont = li.querySelector('.lk-cont'), btn = cur; cur = null;
    clearTimeout(t); close.hidden = true;
    li.classList.remove('open'); btn.setAttribute('aria-expanded', 'false');
    body.classList.remove('lk-lock'); body.style.top = '';
    window.scrollTo({ top: pos, behavior: 'instant' }); btn.focus({ preventScroll: true });
    var done = function () { if (!li.classList.contains('open')) cont.hidden = true; };
    setTimeout(done, matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 600);
  }
  board.addEventListener('click', function (e) { var b = e.target.closest('.lk-open'); if (b) open(b); });
  close.addEventListener('click', shut);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
})();
/* bottom pinned photo (lussoso .last-visual): keep the fixed photo box just above the footer (footer height → --lk-ft) */
(function () {
  var v = document.querySelector('.lk-last'), f = document.querySelector('footer'); if (!v || !f) return;
  var set = function () { v.style.setProperty('--lk-ft', f.offsetHeight + 'px'); };
  set(); window.addEventListener('resize', set); if (window.ResizeObserver) new ResizeObserver(set).observe(f);
})();
