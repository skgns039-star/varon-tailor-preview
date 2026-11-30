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
/* 2026-11-30 home collection slider only (.col-grid). Owner 16:2x: click/tap a cell = it pops out of its place to the middle of the
   screen (dark backdrop, ~0.4s grow) and loops that outfit's 4s clip muted inside the popup; outside click · X · Esc · tapping again
   = it shrinks back into its cell and the front photo returns. One at a time. Empty data-col-video = nothing happens.
   Reduced motion = opens/closes at once. Touch screens: press motion via :active, side view once when the cell reaches mid-screen.
   A drag of the slider never counts as a click. */
(function () {
  var g = document.querySelector('.col-grid'); if (!g) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)'), D = 400, EASE = 'cubic-bezier(.2,.8,.2,1)';
  var thumbs = [].slice.call(g.querySelectorAll('[data-m-card-thumb]')), tap = null, skip = 0;
  var pop = null, stage, img, vid, cur = null, busy = false;
  function build() {
    pop = document.createElement('div'); pop.className = 'col-pop'; pop.hidden = true;
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'true');
    pop.innerHTML = '<div class="col-pop-bg"></div><figure class="col-pop-stage"><img class="col-pop-img" alt=""><video class="col-pop-vid" muted loop playsinline webkit-playsinline preload="none"></video></figure>' +
      '<button type="button" class="col-pop-x" aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
    document.body.appendChild(pop);
    stage = pop.querySelector('.col-pop-stage'); img = pop.querySelector('.col-pop-img'); vid = pop.querySelector('.col-pop-vid');
    vid.muted = true; vid.defaultMuted = true; vid.playsInline = true;
    vid.addEventListener('playing', function () { if (cur) vid.classList.add('is-on'); });
    pop.addEventListener('click', function (e) { e.preventDefault(); close(); });
    pop.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    pop.addEventListener('touchend', function (e) { e.preventDefault(); close(); });   /* tap anywhere (X · photo · backdrop) closes; iOS may not send click */
    document.addEventListener('keydown', function (e) {
      if (!cur) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Tab') { e.preventDefault(); pop.querySelector('.col-pop-x').focus(); }
    });
  }
  function target() {   /* 9:16, no crop: PC ≤85% of screen height · phone ≈ full width */
    var vw = innerWidth, vh = innerHeight, small = vw < 768;
    var w = Math.min(small ? vw - 16 : vw * 0.9, (small ? vh * 0.92 : vh * 0.85) * 9 / 16), h = w * 16 / 9;
    return { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h };
  }
  function box(r) { return { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }; }
  function anim(from, to, fadeIn, done) {
    var t = box(to); for (var k in t) stage.style[k] = t[k];
    if (RM.matches || !stage.animate) { pop.querySelector('.col-pop-bg').style.opacity = fadeIn ? 1 : 0; return done(); }
    stage.animate([box(from), t], { duration: D, easing: EASE });
    var a = pop.querySelector('.col-pop-bg').animate([{ opacity: fadeIn ? 0 : 1 }, { opacity: fadeIn ? 1 : 0 }], { duration: D, easing: 'ease', fill: 'forwards' });
    a.onfinish = done;
  }
  function open(a) {
    var s = a.getAttribute('data-col-video'), f = a.querySelector('picture img'); if (!s || !f || busy || cur) return;
    if (!pop) build(); busy = true; cur = a;
    img.src = f.currentSrc || f.src; img.alt = '';
    pop.setAttribute('aria-label', a.getAttribute('aria-label') || '');
    vid.classList.remove('is-on'); vid.poster = a.getAttribute('data-col-poster') || ''; if (vid.getAttribute('src') !== s) vid.src = s;
    pop.hidden = false; document.documentElement.classList.add('col-pop-open');
    if (window.Motion && Motion.lenis) Motion.lenis.stop();
    var r = a.getBoundingClientRect(); a.classList.add('is-out');
    try { vid.currentTime = 0; } catch (e) {} var p = vid.play(); if (p && p.catch) p.catch(function () {});
    anim(r, target(), true, function () { busy = false; pop.querySelector('.col-pop-x').focus({ preventScroll: true }); });
  }
  function close() {
    if (!cur || busy) return; busy = true; var a = cur;
    anim(stage.getBoundingClientRect(), a.getBoundingClientRect(), false, function () {
      vid.pause(); vid.classList.remove('is-on'); pop.hidden = true; a.classList.remove('is-out');
      document.documentElement.classList.remove('col-pop-open');
      if (window.Motion && Motion.lenis) Motion.lenis.start();
      cur = null; busy = false; a.focus({ preventScroll: true });
    });
  }
  addEventListener('resize', function () { if (cur && !busy) { var t = box(target()); for (var k in t) stage.style[k] = t[k]; } });
  thumbs.forEach(function (a) {
    /* touch: a short still tap opens on touchend (iOS may not send click); the listener also lets iOS apply :active */
    a.addEventListener('touchstart', function (e) { var t = e.touches[0]; tap = { x: t.clientX, y: t.clientY, t: Date.now() }; }, { passive: true });
    a.addEventListener('touchend', function (e) {
      if (!tap) return; var t = e.changedTouches[0];
      if (Math.abs(t.clientX - tap.x) < 10 && Math.abs(t.clientY - tap.y) < 10 && Date.now() - tap.t < 600) { e.preventDefault(); skip = Date.now(); open(a); }
      tap = null;
    });
    a.addEventListener('click', function (e) {
      e.preventDefault(); if (Date.now() - skip < 800) return;
      var sw = g.querySelector('.swiper'); if (sw && sw.swiper && !sw.swiper.allowClick) return;
      open(a);
    });
  });
  if (!window.IntersectionObserver || !matchMedia('(hover: none)').matches) return;
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return; var a = e.target; io.unobserve(a);
      if (!a.querySelector('[data-m-card-back]') || a === cur) return;
      a.classList.add('is-side'); setTimeout(function () { a.classList.remove('is-side'); }, 1400);
    });
  }, { rootMargin: '-40% -30% -40% -30%', threshold: 0 });
  thumbs.forEach(function (a) { io.observe(a); });
})();
