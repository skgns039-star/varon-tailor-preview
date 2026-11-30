/* VARON TAILOR — page-only extras. All motion (page-in, Lenis, header, mega menu, accordions, sliders, to-top, video)
   lives in motion/motion.js (widget agent). This file only adds:
   1) --vh fixed per width (avoids 100vh feedback loops; reference uses the same --vh idea)
   2) hero caption lines (reference burns subtitles into its film; our AI film has none, so HTML lines switch like subtitles) */
(function () {
  var html = document.documentElement, vw0 = 0;
  function setVh() { if (innerWidth !== vw0) { vw0 = innerWidth; html.style.setProperty('--vh', innerHeight / 100 + 'px'); } }
  setVh(); addEventListener('resize', setVh);
  document.addEventListener('DOMContentLoaded', function () {
    var sub = document.querySelector('.hero .sub[data-lines]');
    if (!sub) return;
    var lines = JSON.parse(sub.getAttribute('data-lines')), i = 0;
    sub.innerHTML = lines[0];
    setInterval(function () { i = (i + 1) % lines.length; sub.innerHTML = lines[i]; }, 4200);
  });
})();
/* home consult band: on touch screens (no hover) play the caption highlight sweep when the item scrolls into view,
   so phones/tablets get the same motion PC gets on hover (owner decision 11/17: same motion on all devices). */
(function () {
  if (!window.IntersectionObserver || !matchMedia('(hover: none)').matches) return;
  document.addEventListener('DOMContentLoaded', function () {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.closest('.cb-col').classList.add('is-swept'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -20% 0px' });
    document.querySelectorAll('.consult-band .cb-col').forEach(function (el) { io.observe(el.querySelector('h3')); });
  });
})();
/* 2026-11-30 consult band only: entry motion trigger (rule draws, head + items rise in; see style.css) */
(function () {
  var b = document.querySelector('.consult-band');
  if (!b || !window.IntersectionObserver) return;
  b.classList.add('cb-ready');
  var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { b.classList.add('cb-in'); io.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(b);
})();
/* consult band pinned photo: keep the fixed photo box above the footer (footer height → --cb-ft) */
(function () {
  var v = document.querySelector('.cb-visual'), f = document.querySelector('footer');
  if (!v || !f) return;
  var set = function () { v.style.setProperty('--cb-ft', f.offsetHeight + 'px'); };
  set(); addEventListener('resize', set);
  if (window.ResizeObserver) new ResizeObserver(set).observe(f);
})();
