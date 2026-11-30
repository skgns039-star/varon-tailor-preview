/* Shop list cards on touch screens (owner 11/30 "응 보이게해", "알맞게 끄면 다시 정면을 보게"):
   first tap on the photo shows the side view (same 0.3s fade as PC hover), tap again goes to the detail page.
   A left/right swipe on the photo also switches the view. Two dots on the photo show the current view.
   Back to the front view: tap outside the card, tap another card, card scrolled off screen, coming back from the detail page.
   Loaded only by shop-men / shop-business / shop-women / shop-bespoke. PC hover is unchanged. */
(function () {
  if (!matchMedia('(hover: none)').matches) return;
  var cards = [].slice.call(document.querySelectorAll('.prdList [data-m-card-thumb]')).filter(function (a) {
    return a.querySelector('[data-m-card-back]');
  });
  if (!cards.length) return;
  var css = document.createElement('style');
  css.textContent =
    '.prdList [data-m-card-thumb]{-webkit-tap-highlight-color:transparent}' +
    '.prdList [data-m-card-thumb].is-flip [data-m-card-back]{opacity:1}' +
    '.prdList .m-dots{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:6px;pointer-events:none}' +
    '.prdList .m-dots i{width:6px;height:6px;border-radius:50%;background:#fff;opacity:.45;box-shadow:0 0 2px rgba(0,0,0,.35);transition:opacity .3s ease}' +
    '@media (prefers-reduced-motion:reduce){.prdList .m-dots i{transition:opacity .2s linear}}' +
    '.prdList .m-dots i.on{opacity:1}';
  document.head.appendChild(css);
  var flip = function (a, on) {
    var d = a.querySelector('.m-dots').children;
    a.classList.toggle('is-flip', on);
    d[0].classList.toggle('on', !on); d[1].classList.toggle('on', on);
  };
  var front = function (except) { cards.forEach(function (a) { if (a !== except && a.classList.contains('is-flip')) flip(a, false); }); };
  var io = window.IntersectionObserver && new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (!e.isIntersecting) flip(e.target, false); });
  });
  cards.forEach(function (a) {
    var dots = document.createElement('span');
    dots.className = 'm-dots'; dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<i class="on"></i><i></i>';
    a.appendChild(dots);
    if (io) io.observe(a);
    var x0 = null, y0 = 0, swiped = false;
    a.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; swiped = false; }, { passive: true });
    a.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; front(a); flip(a, !a.classList.contains('is-flip')); }
    });
    a.addEventListener('click', function (e) {
      if (swiped) { e.preventDefault(); swiped = false; return; }
      if (!a.classList.contains('is-flip')) { e.preventDefault(); front(a); flip(a, true); }
    });
    var info = a.parentNode.querySelector('.text-info');   /* name tap = detail page (the name is not a link in the markup) */
    if (info) info.addEventListener('click', function (e) { if (!e.target.closest('a,button')) location.href = a.href; });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.prdList [data-m-card-thumb]')) front(null); });
  addEventListener('pageshow', function () { front(null); });   /* back from the detail page (bfcache) */
})();
