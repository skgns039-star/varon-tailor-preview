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
/* 2026-11-30 home collection slider only (.col-grid): click/tap = loop that cell's clip (data-col-video, empty = nothing happens);
   click/tap the same cell again = stop → front; another cell = previous one stops (one clip at a time).
   Touch screens (no hover, owner 11/17 "same motion on all devices"): the press motion runs on touch (:active, needs a touchstart
   listener on iOS), and the side view plays once when a cell reaches the middle of the screen (front → side → front, same fade as PC hover).
   A drag of the slider never counts as a click. */
(function () {
  var g = document.querySelector('.col-grid'); if (!g) return;
  var cur = null, tap = null, skip = 0, thumbs = [].slice.call(g.querySelectorAll('[data-m-card-thumb]'));
  function stop(a) { if (!a) return; var v = a.querySelector('.col-vid'); a.classList.remove('is-playing'); if (v) { v.classList.remove('is-on'); v.pause(); } if (cur === a) cur = null; }
  function play(a) {
    var s = a.getAttribute('data-col-video'); if (!s) return;
    stop(cur); cur = a; a.classList.remove('is-side');
    var v = a.querySelector('.col-vid');
    if (!v) { v = document.createElement('video'); v.className = 'col-vid'; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'none';
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.poster = a.getAttribute('data-col-poster') || ''; v.src = s; a.appendChild(v);
      v.addEventListener('playing', function () { if (a.classList.contains('is-playing')) v.classList.add('is-on'); }); }
    a.classList.add('is-playing'); try { v.currentTime = 0; } catch (e) {}
    var p = v.play(); if (p && p.catch) p.catch(function () { stop(a); });
  }
  thumbs.forEach(function (a) {
    function toggle() { if (a.classList.contains('is-playing')) stop(a); else play(a); }
    /* touch: a short still tap toggles on touchend (same as the home lightbox; iOS may not send click), the listener also lets iOS apply :active */
    a.addEventListener('touchstart', function (e) { var t = e.touches[0]; tap = { x: t.clientX, y: t.clientY, t: Date.now() }; }, { passive: true });
    a.addEventListener('touchend', function (e) {
      if (!tap) return; var t = e.changedTouches[0];
      if (Math.abs(t.clientX - tap.x) < 10 && Math.abs(t.clientY - tap.y) < 10 && Date.now() - tap.t < 600) { e.preventDefault(); skip = Date.now(); toggle(); }
      tap = null;
    });
    a.addEventListener('click', function (e) {
      e.preventDefault(); if (Date.now() - skip < 800) return;
      var sw = g.querySelector('.swiper'); if (sw && sw.swiper && !sw.swiper.allowClick) return;
      toggle();
    });
  });
  if (!window.IntersectionObserver || !matchMedia('(hover: none)').matches) return;
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return; var a = e.target; io.unobserve(a);
      if (!a.querySelector('[data-m-card-back]') || a.classList.contains('is-playing')) return;
      a.classList.add('is-side'); setTimeout(function () { a.classList.remove('is-side'); }, 1400);
    });
  }, { rootMargin: '-40% -30% -40% -30%', threshold: 0 });
  thumbs.forEach(function (a) { io.observe(a); });
})();
