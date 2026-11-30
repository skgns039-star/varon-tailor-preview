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
/* 2026-11-30 lussoso benchmark: edge labels rise once scrolled (class on <html>); touch screens play the caption sweep on view */
(function () {
  var html = document.documentElement;
  if (!html.classList.contains('pg-home')) return;
  var t = function () { html.classList.toggle('lx-scrolled', scrollY > 40); };
  addEventListener('scroll', t, { passive: true }); t();
  if (!window.IntersectionObserver || !matchMedia('(hover: none)').matches) return;
  document.addEventListener('DOMContentLoaded', function () {
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.closest('a').classList.add('is-swept'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -20% 0px' });
    document.querySelectorAll('.lx-grid figcaption, .lx-link figcaption').forEach(function (el) { io.observe(el); });
  });
})();
