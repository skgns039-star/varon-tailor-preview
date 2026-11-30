/* Shop list cards on touch screens (owner 11/30 "응 보이게해"):
   first tap on the photo shows the side view (same 0.3s fade as PC hover), tap again goes to the detail page.
   A left/right swipe on the photo also switches the view. Two dots on the photo show the current view.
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
  cards.forEach(function (a) {
    var dots = document.createElement('span');
    dots.className = 'm-dots'; dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<i class="on"></i><i></i>';
    a.appendChild(dots);
    var flip = function (on) {
      a.classList.toggle('is-flip', on);
      dots.children[0].classList.toggle('on', !on); dots.children[1].classList.toggle('on', on);
    };
    var x0 = null, y0 = 0, swiped = false;
    a.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; swiped = false; }, { passive: true });
    a.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; flip(!a.classList.contains('is-flip')); }
    });
    a.addEventListener('click', function (e) {
      if (swiped) { e.preventDefault(); swiped = false; return; }
      if (!a.classList.contains('is-flip')) { e.preventDefault(); flip(true); }
    });
    var info = a.parentNode.querySelector('.text-info');   /* name tap = detail page (the name is not a link in the markup) */
    if (info) info.addEventListener('click', function (e) { if (!e.target.closest('a,button')) location.href = a.href; });
  });
})();
