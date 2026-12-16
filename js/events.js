/* 바론테일러 이벤트 화면 그리기 (2026-12-16 고객 영상 요청 K261216-7d4e)
   데이터: data/events.js(window.VT_EVENTS) 또는 구글 시트(window.VT_EVENTS_SHEET, 링크 공개 보기)
   [data-vt-events="home"]  메인 영어 문구 아래 — 진행 중 이벤트 배너 + 전체 보기
   [data-vt-events="list"]  event.html — Event & Promotion, 전체/기간/상시 탭, 진행 중 위·종료 아래(회색 '종료된 이벤트')
   [data-vt-events="read"]  event-read.html?id=… — (12/16 대표님 '옴므처럼') 폭 가득 포스터 → 상세사진·안내 → 다른 이벤트 카드 → LIST·이전/다음 */
(function () {
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var today = (function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); })();
  var dot = function (s) { return s ? s.replace(/-/g, '.') : ''; };
  function drive(u) { var m = /(?:\/d\/|[?&]id=)([\w-]{20,})/.exec(u || ''); return m && /google\.com/.test(u) ? 'https://lh3.googleusercontent.com/d/' + m[1] + '=w2000' : u; }
  function ymd(s) { var m = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(s || ''); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; }
  function norm(e) {
    e.start = ymd(e.start); e.end = ymd(e.end);
    e.type = e.type === '상시' ? '상시' : '기간';
    e.ended = e.type === '기간' && !!e.end && e.end < today;
    e.upcoming = e.type === '기간' && !!e.start && e.start > today;
    e.period = e.type === '상시' ? '상시 진행' : (dot(e.start) + (e.end ? ' ~ ' + dot(e.end) : ''));
    e.cover = drive(e.cover); e.images = (e.images || []).map(drive).filter(Boolean);
    return e;
  }
  function order(list) {
    var live = list.filter(function (e) { return !e.ended; }), done = list.filter(function (e) { return e.ended; });
    live.sort(function (a, b) { return (a.type === '상시') - (b.type === '상시') || (b.start || '').localeCompare(a.start || ''); });
    done.sort(function (a, b) { return (b.end || '').localeCompare(a.end || ''); });
    return live.concat(done);
  }
  function csvRows(t) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < t.length; i++) { var c = t[i];
      if (q) { if (c === '"' && t[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; }
      else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else if (c !== '\r') f += c; }
    if (f || row.length) { row.push(f); rows.push(row); }
    return rows;
  }
  /* 시트 칸(첫 줄 제목): 사용 · 아이디 · 구분 · 제목 · 한줄설명 · 시작일 · 종료일 · 대표사진 · 상세사진 · 안내글 · 메인노출 · 포스터색 */
  function fromSheet(rows) {
    var h = rows.shift().map(function (s) { return s.trim(); }), at = function (r, k) { var i = h.indexOf(k); return i < 0 ? '' : (r[i] || '').trim(); };
    return rows.filter(function (r) { return at(r, '제목') && !/^(N|아니오|X)$/i.test(at(r, '사용')); }).map(function (r, i) {
      return { id: at(r, '아이디') || 'ev' + (i + 1), type: at(r, '구분'), title: at(r, '제목'), sub: at(r, '한줄설명'), start: at(r, '시작일'), end: at(r, '종료일'),
        cover: at(r, '대표사진'), images: at(r, '상세사진').split(/[\n,]+/).map(function (s) { return s.trim(); }).filter(Boolean),
        body: at(r, '안내글').split(/\n+/).filter(Boolean), home: !/^(N|아니오|X)$/i.test(at(r, '메인노출')),
        poster: { color: at(r, '포스터색'), month: MON[+(at(r, '시작일').split('-')[1] || 0) - 1] || 'EVENT', tag: at(r, '한줄설명') } };
    });
  }
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEPT', 'OCT', 'NOV', 'DEC'];
  var src = '';
  function load(done) {
    var local = function () { src = 'local'; done((window.VT_EVENTS || []).map(function (e) { return JSON.parse(JSON.stringify(e)); })); };
    var id = window.VT_EVENTS_SHEET;
    if (!id || !window.fetch) return local();
    var t = setTimeout(function () { local(); }, 5000), fired = false, once = function (f) { return function (x) { if (!fired) { fired = true; clearTimeout(t); f(x); } }; };
    local = once(local);
    fetch('https://docs.google.com/spreadsheets/d/' + id + '/gviz/tq?tqx=out:csv&headers=1', { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { var l = fromSheet(csvRows(t)); if (!l.length) throw 0; src = 'sheet'; once(done)(l); })
      .catch(function () { local(); });
  }
  /* 대표사진이 없을 때 쓰는 사이트 사진(새로 만든 사진 아님) — 제목 단어로 고르고, 없으면 아이디로 돌려 씀 */
  var PH = 'media/images/', POOL = [
    [/혼주|부모/, 'home-about.jpg', '60% 50%'], [/커플|신부/, 'wedding-couple.jpg', '50% 30%'], [/스냅|촬영/, 'rental-feature.jpg', '50% 40%'],
    [/코트|겨울 ?아우터/, 'mtm-hero-1.jpg', '50% 45%'], [/린넨|여름|봄|야외/, 'wedding-hero-w1600.jpg', '50% 55%'], [/비즈니스|오피스|출근/, 'about-hero.jpg', '50% 30%'],
    [/졸업|입학|첫 ?수트/, 'varon-col-05-poster.jpg', '50% 25%'], [/설|새해|신년|명절/, 'stores-hero.jpg', '50% 50%'], [/예복|웨딩|턱시도/, 'home-men-w1080.jpg', '50% 25%']],
    SPARE = [['bespoke-hero.jpg', '50% 50%'], ['home-hero-video-pc-poster.jpg', '50% 50%'], ['home-women-w1080.jpg', '50% 25%'], ['mtm-hero-2.jpg', '50% 50%']];
  function photo(e, skip) {
    var t = (e.title || '') + ' ' + (e.sub || ''), hit = [];
    POOL.forEach(function (r) { if (r[0].test(t)) hit.push([r[1], r[2]]); });
    var h = 0; String(e.id).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; });
    if (skip) hit = hit.filter(function (x) { return x[0] !== skip; });
    var l = skip ? hit : hit.concat(SPARE.slice(h % SPARE.length), SPARE.slice(0, h % SPARE.length));
    return l.length ? { src: PH + l[0][0], pos: l[0][1] } : null;
  }
  /* 대표사진이 사이트 사진(media/…)이면 그 위에 글자를 얹고, 고객이 올린 사진(드라이브 등)은 완성 포스터로 보고 그대로 */
  var isPoster = function (e) { return !!e.cover && !/^media\//.test(e.cover); };
  var MONTHS = { JAN: 'JANUARY', FEB: 'FEBRUARY', MAR: 'MARCH', APR: 'APRIL', MAY: 'MAY', JUN: 'JUNE', JUL: 'JULY', AUG: 'AUGUST', SEPT: 'SEPTEMBER', OCT: 'OCTOBER', NOV: 'NOVEMBER', DEC: 'DECEMBER' };
  function art(e) { return e.cover ? { src: e.cover, pos: '50% 22%' } : photo(e); }
  function poster(e, cls) {
    if (isPoster(e)) return '<div class="ev-img ' + (cls || '') + '"><img src="' + esc(e.cover) + '" alt="' + esc(e.title) + '" loading="lazy"></div>';
    var p = e.poster || {}, a = art(e);
    return '<div class="ev-img ev-poster ev-photo ' + (cls || '') + '" style="--pc:' + esc(p.color || '#2f3a4a') + '"><img src="' + esc(a.src) + '" alt="" loading="lazy" style="object-position:' + a.pos + '">' +
      '<span class="ev-pt"><span class="m">' + esc(p.month && p.month !== 'EVENT' ? p.month : e.type === '상시' ? 'ALWAYS' : 'SPECIAL') + '</span><span class="p">PROMOTION</span><span class="e">EVENT</span><span class="tag">' + esc(p.tag || e.sub || e.title) + '</span></span></div>';
  }
  /* 상세 맨 위 포스터: 화면 폭을 꽉 채운 사진 + 제목·부제·기간·혜택 요약 */
  function hero(e) {
    if (isPoster(e)) return '<figure class="ev-hero is-img"><img src="' + esc(e.cover) + '" alt="' + esc(e.title + ' 포스터') + '"></figure>';
    var p = e.poster || {}, a = art(e), mon = MONTHS[p.month] || '';
    return '<figure class="ev-hero" style="--pc:' + esc(p.color || '#2f3a4a') + '"><img src="' + esc(a.src) + '" alt="" style="object-position:' + a.pos + '">' +
      '<figcaption><span class="h-top"><span class="h-brand">VARON TAILOR</span><span class="h-kicker">' + (mon ? esc(mon) + ' ' : e.type === '상시' ? 'ALWAYS ' : '') + 'EVENT</span></span>' +
      '<span class="h-mid"><strong class="h-title">' + esc(e.title) + '</strong>' + (e.sub && e.sub !== e.title ? '<span class="h-sub">‘' + esc(e.sub) + '’</span>' : '') + '</span>' +
      '<span class="h-bot"><span class="h-type">' + esc(e.type) + ' 이벤트' + (e.ended ? ' · 종료' : '') + '</span><span class="h-date">' + esc(e.period) + '</span>' +
      (p.tag && p.tag !== e.sub ? '<span class="h-tag">' + esc(p.tag) + '</span>' : '') + '<span class="h-logo">VARON TAILOR BESPOKE</span></span></figcaption></figure>';
  }
  var href = function (e) { return 'event-read.html?id=' + encodeURIComponent(e.id); };
  function home(el, list) {
    var live = list.filter(function (e) { return !e.ended && !e.upcoming && e.home !== false; }).slice(0, 3);
    if (!live.length) { el.hidden = true; return; }
    var pc = matchMedia('(min-width:768px)').matches;
    el.innerHTML = '<div class="ev-home-head"><h2>Event &amp; Promotion</h2><a class="ev-more" href="event.html">View all</a></div>' + live.map(function (e, i) {
      /* 어두운 포스터 위에서는 머리글 글자를 흰색으로(사이트 공통 data-m-header-white). PC는 2열이라 메뉴가 걸치는 왼쪽 배너 기준 */
      return '<a class="ev-banner" href="' + href(e) + '"' + (!isPoster(e) && (!pc || i % 2 === 0) ? ' data-m-header-white' : '') + '>' + poster(e, 'wide') + '<span class="ev-cap">[' + esc(e.type) + ' 이벤트] ' + esc(e.title) + (e.sub ? ' · ' + esc(e.sub) : '') + '</span></a>';
    }).join('');
  }
  function list(el, all) {
    var tabs = [['all', '전체'], ['기간', '기간 이벤트'], ['상시', '상시 이벤트']], cur = (location.hash.slice(1) === 'always' ? '상시' : location.hash.slice(1) === 'period' ? '기간' : 'all');
    function draw() {
      var l = all.filter(function (e) { return cur === 'all' || e.type === cur; });
      el.innerHTML = '<div class="ev-list-head"><h2>Event &amp; Promotion</h2>' + (window.VT_EVENTS_NOTE ? '<p class="ev-note">' + esc(window.VT_EVENTS_NOTE) + '</p>' : '') + '<div class="ev-tabs" role="tablist">' + tabs.map(function (t) {
        return '<button type="button" role="tab" aria-selected="' + (t[0] === cur) + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></div>' +
        (l.length ? '<div class="ev-grid">' + l.map(card).join('') + '</div>'
          : '<p class="ev-empty">등록된 이벤트가 없습니다.</p>');
      var g = el.querySelector('.ev-grid,.ev-empty'); if (g) g.classList.add('ev-in');
      el.querySelectorAll('.ev-tabs button').forEach(function (b) { b.onclick = function () { cur = b.getAttribute('data-t'); history.replaceState(null, '', cur === 'all' ? location.pathname : '#' + (cur === '상시' ? 'always' : 'period')); draw(); }; });
    }
    draw();
  }
  function card(e) {
    return '<a class="ev-card' + (e.ended ? ' is-ended' : '') + '" href="' + href(e) + '">' + poster(e) + (e.ended ? '<span class="ev-end">종료된 이벤트</span>' : '') +
      '<div class="ev-text"><h3>' + esc(e.title) + '</h3>' + (e.sub ? '<p>[' + esc(e.sub) + ']</p>' : '') + '<p class="ev-date">' + esc(e.type === '상시' ? '상시' : e.period) + '</p></div></a>';
  }
  function read(el, all) {
    var id = new URLSearchParams(location.search).get('id'), i = -1;
    all.forEach(function (e, k) { if (e.id === id) i = k; });
    if (i < 0) i = id ? -1 : 0;
    if (i < 0) { el.innerHTML = '<div class="ev-read"><p class="ev-empty">이벤트를 찾을 수 없습니다.</p><div class="ev-nav"><a class="btn" href="event.html">LIST</a></div></div>'; return; }
    var e = all[i], prev = all[i - 1], next = all[i + 1], others = all.filter(function (x) { return x !== e; });
    document.title = e.title + ' | Event | VARON TAILOR';
    /* 상세사진: 시트 상세사진 → (완성 포스터가 아닌) 사진만 있으면 다른 사이트 사진 한 장으로 안내 칸을 만든다 */
    var imgs = e.images.filter(function (s) { return !(s === e.cover && !isPoster(e)); }), a2 = photo(e, art(e).src.replace(PH, ''));
    var info = '<div class="ev-info"><p class="ev-badge">' + esc(e.type) + ' 이벤트' + (e.ended ? ' · 종료된 이벤트' : '') + '</p><h2>' + esc(e.title) + '</h2>' +
      '<dl class="ev-facts"><div><dt>기간</dt><dd>' + esc(e.period) + '</dd></div><div><dt>구분</dt><dd>' + esc(e.type) + ' 이벤트</dd></div>' + (e.sub ? '<div><dt>혜택</dt><dd>' + esc(e.sub) + '</dd></div>' : '') + '</dl>' +
      (e.body || []).map(function (p) { return '<p class="ev-p">' + esc(p) + '</p>'; }).join('') + '</div>';
    el.innerHTML = '<article class="ev-read">' + hero(e) +
      '<div class="ev-detail">' + imgs.map(function (s) { return '<img class="ev-dimg" src="' + esc(s) + '" alt="' + esc(e.title) + ' 안내" loading="lazy">'; }).join('') +
      (imgs.length || !a2 ? info : '<div class="ev-panel"><figure class="ev-pimg"><img src="' + esc(a2.src) + '" alt="" loading="lazy" style="object-position:' + a2.pos + '"></figure>' + info + '</div>') +
      (window.VT_EVENTS_NOTE ? '<p class="ev-note">' + esc(window.VT_EVENTS_NOTE) + '</p>' : '') + '</div>' +
      (others.length ? '<section class="ev-others" aria-label="다른 이벤트"><h3 class="ev-oh">Other Events</h3><div class="ev-grid">' + others.map(card).join('') + '</div></section>' : '') +
      '<div class="ev-foot"><div class="ev-nav"><a class="btn" href="event.html">LIST</a></div><div class="ev-pn">' +
      (prev ? '<a href="' + href(prev) + '"><small>PREV</small>' + esc(prev.title) + '</a>' : '<span></span>') +
      (next ? '<a class="nx" href="' + href(next) + '"><small>NEXT</small>' + esc(next.title) + '</a>' : '<span></span>') + '</div></div></article>';
  }
  var els = document.querySelectorAll('[data-vt-events]');
  if (!els.length) return;
  load(function (raw) {
    var all = order(raw.map(norm));
    els.forEach(function (el) { el.setAttribute('data-src', src); var k = el.getAttribute('data-vt-events'); (k === 'home' ? home : k === 'list' ? list : read)(el, all); if (k !== 'list') el.classList.add('ev-in'); else { var h = el.querySelector('.ev-list-head'); if (h) h.classList.add('ev-in'); } });
  });
})();
