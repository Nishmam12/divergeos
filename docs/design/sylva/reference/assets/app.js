/* Sylva preview — shared behaviour. Plain script, no build step. Data is the DivergeOS demo session (hand-written sample). */
(function () {
  'use strict';

  // ── Theme (Sylva / Paper), remembered in this browser ───────────────────
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('dv-theme'); } catch (e) {}
  root.setAttribute('data-theme', saved === 'paper' ? 'paper' : 'sylva');
  window.dvToggleTheme = function () {
    var next = root.getAttribute('data-theme') === 'paper' ? 'sylva' : 'paper';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('dv-theme', next); } catch (e) {}
    document.querySelectorAll('[data-theme-label]').forEach(function (el) { el.setAttribute('aria-label', next === 'paper' ? 'Switch to Sylva theme' : 'Switch to Paper theme'); });
  };

  // ── Icons (lucide paths) ────────────────────────────────────────────────
  var P = {
    arrowRight: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    arrowUpRight: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
    sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    merge: '<path d="m8 6 4-4 4 4"/><path d="M12 2v10.3a4 4 0 0 1-1.172 2.872L4 22"/><path d="m20 22-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    pen: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    play: '<path d="M6 3 20 12 6 21Z"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    drop: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    branch: '<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'
  };
  var icon = window.dvIcon = function (n, cls) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + P[n] + '</svg>';
  };
  var MARK = window.dvMark = '<svg viewBox="5 4 23 23" aria-hidden="true"><path d="M9 23 L15 17 L24 8 M15 17 L24 22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="23" r="3.2" fill="currentColor"/><circle cx="24" cy="8" r="3.2" fill="currentColor"/><circle cx="24" cy="22" r="3.2" fill="currentColor"/></svg>';
  document.querySelectorAll('[data-icon]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', icon(el.getAttribute('data-icon'), el.getAttribute('data-icon-class'))); });
  document.querySelectorAll('[data-mark]').forEach(function (el) { el.innerHTML = MARK; });

  // ── Demo data (from src/data/demo/session.ts) ───────────────────────────
  var STAGES = ['baseline', 'explored', 'refined', 'final', 'post_intervention'];
  var STAGE_LABEL = { baseline: 'Independent', explored: 'Explored', refined: 'AI-refined', final: 'Final', post_intervention: 'After intervention' };
  var CLUSTERS = [
    { id: 'c-discovery', name: 'Discovery and matching', n: 1 },
    { id: 'c-peer', name: 'Peer pathways', n: 2 },
    { id: 'c-formats', name: 'New project formats', n: 3 },
    { id: 'c-faculty', name: 'Faculty access', n: 4 }
  ];
  var PEOPLE = { 'p-tahmid': 'Tahmid', 'p-nusrat': 'Nusrat', 'p-arif': 'Arif', 'p-maliha': 'Maliha', 'p-sadman': 'Sadman' };
  function I(id, title, by, origin, c, x, y, from, to) { return { id: id, title: title, by: by, origin: origin, c: c, x: x, y: y, from: from, to: to }; }
  var IDEAS = [
    I('i-portal', 'Research opportunity discovery portal', 'p-tahmid', 'human', 'c-discovery', 28, 38, 'baseline', 'explored'),
    I('i-labmap', 'Shared map of university laboratories', 'p-arif', 'human', 'c-discovery', 40, 56, 'baseline', 'refined'),
    I('i-matching', 'Research collaboration matching system', 'p-maliha', 'human', 'c-discovery', 34, 42, 'baseline', 'explored'),
    I('i-mentoring', 'Student-to-student research mentoring network', 'p-nusrat', 'human', 'c-peer', 74, 26, 'baseline', 'refined'),
    I('i-shadowing', 'Research shadowing programme', 'p-sadman', 'human', 'c-peer', 78, 36, 'baseline', 'final'),
    I('i-shortprojects', 'Short-term interdisciplinary research projects', 'p-maliha', 'human', 'c-formats', 68, 70, 'baseline', 'refined'),
    I('i-datasets', 'Open dataset challenges hosted by departments', 'p-sadman', 'human', 'c-formats', 74, 80, 'baseline', 'final'),
    I('i-officehours', 'Faculty-led research office hours', 'p-nusrat', 'human', 'c-faculty', 24, 80, 'baseline', 'refined'),
    I('i-platform', 'Research discovery and matching platform', null, 'human', 'c-discovery', 31, 40, 'explored', 'refined'),
    I('i-collab-platform', 'Interdisciplinary research collaboration platform', null, 'ai_assisted', 'c-discovery', 30, 37, 'refined', null),
    I('i-labdirectory', 'Lab availability map inside the platform', 'p-arif', 'human', 'c-discovery', 36, 50, 'refined', null),
    I('i-mentormatch', 'Mentor-matching module', null, 'ai_assisted', 'c-discovery', 38, 36, 'refined', null),
    I('i-booking', 'Office-hour booking feature', null, 'ai_assisted', 'c-discovery', 25, 47, 'refined', null),
    I('i-microprojects', 'Interdisciplinary micro-projects', 'p-maliha', 'human', 'c-formats', 66, 68, 'refined', null),
    I('i-shadowweeks', 'Cross-department shadowing weeks', null, 'human', 'c-peer', 76, 30, 'post_intervention', null)
  ];
  var CHANGES = [
    { kind: 'merge', text: 'Discovery portal and matching system merged into one platform.', meta: 'Explored · team merge' },
    { kind: 'ai', text: 'The platform was broadened into an interdisciplinary collaboration platform.', meta: 'AI-refined · AI-assisted rewrite' },
    { kind: 'edit', text: 'The lab map was folded into the platform as a view.', meta: 'AI-refined · human edit' },
    { kind: 'ai', text: 'Peer mentoring became a mentor-matching module of the platform.', meta: 'AI-refined · AI-assisted rewrite' },
    { kind: 'ai', text: 'Faculty office hours became a booking feature.', meta: 'AI-refined · AI-assisted rewrite' },
    { kind: 'edit', text: 'Short projects were cut to four-week micro-projects.', meta: 'AI-refined · human edit' },
    { kind: 'drop', text: 'Research shadowing was not carried into the final set.', meta: 'Final · discussion' },
    { kind: 'drop', text: 'Open dataset challenges were not carried into the final set.', meta: 'Final · discussion' }
  ];
  window.dvData = { STAGES: STAGES, STAGE_LABEL: STAGE_LABEL, CLUSTERS: CLUSTERS, IDEAS: IDEAS, PEOPLE: PEOPLE, CHANGES: CHANGES };
  var revived = false;
  try { revived = localStorage.getItem('dv-revived') === '1'; } catch (e) {}
  window.dvRevived = function () { return revived; };
  window.dvSetRevived = function (v) { revived = v; try { localStorage.setItem('dv-revived', v ? '1' : '0'); } catch (e) {} };

  function at(idea, stage) {
    var s = STAGES.indexOf(stage);
    if (STAGES.indexOf(idea.from) > s) return false;
    if (idea.to && STAGES.indexOf(idea.to) <= s) return false;
    if (idea.from === 'post_intervention' && !revived) return false;
    return true;
  }
  window.dvIdeasAt = function (stage) { return IDEAS.filter(function (i) { return at(i, stage); }); };
  window.dvMetrics = function (stage) {
    var list = window.dvIdeasAt(stage);
    var counts = {}; list.forEach(function (i) { counts[i.c] = (counts[i.c] || 0) + 1; });
    var represented = Object.keys(counts).length;
    var top = 0; Object.keys(counts).forEach(function (k) { top = Math.max(top, counts[k]); });
    var inZone = list.filter(function (i) { var dx = i.x - 30, dy = i.y - 40; return Math.sqrt(dx * dx + dy * dy) <= 15; }).length;
    return { count: list.length, counts: counts, represented: represented, share: list.length ? top / list.length : 0, zone: list.length ? inZone / list.length : 0 };
  };
  window.dvPct = function (v) { var p = Math.round(v * 1000) / 10; return (p % 1 === 0 ? p.toFixed(0) : p.toFixed(1)) + '%'; };

  // ── Shared header ───────────────────────────────────────────────────────
  var header = document.querySelector('[data-app-header]');
  if (header) {
    var active = header.getAttribute('data-app-header');
    var sub = header.getAttribute('data-sub') || 'Round 1 prototype · sample data';
    function nav(href, label, key) { return '<a class="dv-btn ' + (active === key ? 'dv-btn-secondary' : 'dv-btn-quiet') + '" href="' + href + '"' + (active === key ? ' aria-current="page"' : '') + '>' + label + '</a>'; }
    header.outerHTML = '<header class="dv-header sticky no-print">' +
      '<a class="dv-header-brand" href="index.html"><span class="dv-dock-mark">' + MARK + '</span><span><span class="dv-header-name">DivergeOS</span><br><span class="dv-header-sub">' + sub + '</span></span></a>' +
      '<nav class="dv-header-nav" aria-label="Main">' + nav('sessions.html', 'Sessions', 'sessions') + nav('new.html', 'New session', 'new') + nav('workspace.html', 'Demo', 'demo') +
      '<span class="dv-header-divider" aria-hidden="true"></span>' +
      '<button class="dv-btn dv-btn-quiet dv-btn-sm" type="button" onclick="dvReset()">' + icon('reset') + 'Reset demo</button>' +
      '<button class="dv-btn dv-btn-secondary dv-btn-sm" type="button" data-theme-label aria-label="Switch theme" onclick="dvToggleTheme()">' + icon('sun') + '</button></nav></header>';
  }
  window.dvReset = function () { window.dvSetRevived(false); try { localStorage.removeItem('dv-int'); } catch (e) {} location.reload(); };

  // ── Session frame: title, dock, stage bar ───────────────────────────────
  var frame = document.querySelector('[data-session-frame]');
  var frameType = frame ? frame.getAttribute('data-session-frame') : '';
  if (frame) {
    var tab = frame.getAttribute('data-session-frame');
    var tabs = [['workspace.html', 'grid', 'Workspace', 'workspace', '<span class="dv-badge dv-badge-mist">5</span>'], ['analysis.html', 'activity', 'Analysis', 'analysis', ''], ['interventions.html', 'bulb', 'Interventions', 'interventions', '<span class="dv-badge dv-badge-clay">3</span>'], ['report.html', 'file', 'Report', 'report', '']];
    var stages = [['Independent thinking', 'Write alone'], ['Exploration', 'Share and group'], ['AI refinement', 'Refine together'], ['Analysis', 'See what changed'], ['Intervention', 'Revisit lost ideas'], ['Synthesis', 'Wrap up']];
    var current = 3;
    frame.outerHTML = '<div class="dv-stack" style="gap:1rem">' +
      '<div><p class="dv-kicker">Demo session · 5 people · 90 minutes</p><h1 class="session-title" style="margin-top:.5rem">Improving University Research Collaboration</h1>' +
      '<p class="session-problem">How might universities make research opportunities more accessible to undergraduate students across different departments?</p></div>' +
      '<nav class="dv-dock center no-print" aria-label="Session sections">' + tabs.map(function (t) { return '<a class="dv-dock-tab" href="' + t[0] + '"' + (tab === t[3] ? ' aria-current="page"' : '') + '>' + icon(t[1]) + '<span>' + t[2] + '</span>' + t[4] + '</a>'; }).join('') + '</nav>' +
      (tab === 'workspace' ? '<ol class="dv-stages no-print" aria-label="Session stage">' + stages.map(function (s, i) {
        var n = i + 1, done = i < current, cur = i === current;
        var num = i === 0 ? icon('lock') : done ? icon('check') : (n < 10 ? '0' + n : n);
        return '<li><button class="dv-stage" type="button"' + (cur ? ' aria-current="step"' : '') + (done ? ' data-state="done"' : '') + (i === 0 ? ' title="Independent thinking has ended and can\'t be reopened."' : '') + '><span class="dv-stage-num" aria-hidden="true">' + num + '</span><span><span class="dv-stage-name">' + n + '. ' + s[0] + '</span><span class="dv-stage-hint">' + s[1] + '</span></span></button></li>';
      }).join('') + '</ol>' : '') + '</div>';
  }

  // ── Idea map ────────────────────────────────────────────────────────────
  window.dvDrawMap = function (el, stage) {
    var list = window.dvIdeasAt(stage);
    var present = {}; list.forEach(function (i) { present[i.c] = true; });
    var lost = IDEAS.filter(function (i) { return i.from === 'baseline' && !present[i.c] && stage !== 'baseline'; });
    var W = 600, H = 360, X = function (v) { return 20 + v / 100 * (W - 40); }, Y = function (v) { return 20 + v / 100 * (H - 40); };
    var zoneR = 15 / 100 * (W - 40);
    var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<ellipse cx="' + X(30) + '" cy="' + Y(40) + '" rx="' + zoneR + '" ry="' + zoneR * 0.62 + '" fill="rgba(255,255,255,0.03)" stroke="var(--cluster-other)" stroke-dasharray="4 5"/>' +
      '<text x="' + X(30) + '" y="' + (Y(40) - zoneR * 0.62 - 10) + '" text-anchor="middle" font-size="11" fill="var(--dim)" font-family="Lexend, sans-serif" letter-spacing="1.2">AI DEFAULT ZONE</text>';
    lost.forEach(function (i) { svg += '<circle cx="' + X(i.x) + '" cy="' + Y(i.y) + '" r="11" fill="none" stroke="var(--clay)" stroke-width="1.5"><title>' + i.title + ' (no longer represented)</title></circle>'; });
    list.forEach(function (i) {
      var n = CLUSTERS.filter(function (c) { return c.id === i.c; })[0].n;
      svg += '<circle class="map-pt" cx="' + X(i.x) + '" cy="' + Y(i.y) + '" r="8" fill="var(--cluster-' + n + ')" stroke="var(--ground)" stroke-width="1.5"><title>' + i.title + '</title></circle>';
    });
    el.innerHTML = svg + '</svg>';
    el.setAttribute('aria-label', 'Idea map, ' + STAGE_LABEL[stage] + ': ' + list.length + ' ideas. ' + (lost.length ? 'Rings mark starting ideas whose direction is no longer represented.' : ''));
  };

  // ── Modals ──────────────────────────────────────────────────────────────
  document.querySelectorAll('[data-open]').forEach(function (b) { b.addEventListener('click', function () { var d = document.getElementById(b.getAttribute('data-open')); if (d && d.showModal) d.showModal(); }); });
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { var d = b.closest('dialog'); if (d) d.close(); }); });

  // ── Segmented ───────────────────────────────────────────────────────────
  document.querySelectorAll('.dv-seg').forEach(function (g) {
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      g.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      g.dispatchEvent(new CustomEvent('dv-change', { detail: b.getAttribute('data-value') }));
    });
  });

  // ── Motion (Tessera's, without packages) ────────────────────────────────
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var sylva = function () { return root.getAttribute('data-theme') !== 'paper'; };

  // Hero film: the pre-rendered loop of Tessera's three.js scene. Intro once, then loop.
  var film = document.querySelector('.hero-film');
  if (film) {
    var narrow = innerWidth < 860 || innerHeight > innerWidth;
    var base = 'assets/film/' + (narrow ? 'narrow' : 'desktop');
    film.querySelector('[data-poster]').src = base + '-poster.webp';
    var intro = film.querySelector('.film-intro'), loop = film.querySelector('.film-loop');
    var live = function (v) { v.classList.add('is-live'); };
    var playLoop = function () { loop.addEventListener('playing', function () { live(loop); intro.classList.remove('is-live'); }, { once: true }); loop.src = base + '-loop.h264.mp4'; loop.play().catch(function () {}); };
    if (!calm) {
      intro.addEventListener('playing', function () { live(intro); }, { once: true });
      intro.addEventListener('ended', playLoop, { once: true });
      intro.addEventListener('error', playLoop, { once: true });
      intro.src = base + '-intro.h264.mp4';
      intro.play().catch(playLoop);
      document.addEventListener('visibilitychange', function () {
        var v = loop.getAttribute('src') ? loop : intro;
        if (document.hidden) v.pause(); else v.play().catch(function () {});
      });
    }
  }

  // Pollen: a few dozen motes drifting up the world backdrop, ~30 fps, paused in hidden tabs.
  var world = document.querySelector('.world-fixed .dv-world');
  if (world && !calm && frameType !== 'workspace') {
    var cv = document.createElement('canvas'); cv.className = 'world-motes'; world.appendChild(cv);
    var ctx = cv.getContext('2d'), motes = [], W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 1.5), raf = 0, last = 0;
    var seed = function (y) { return { x: Math.random() * W, y: y == null ? Math.random() * H : y, r: 0.6 + Math.random() * 1.5, rise: 4 + Math.random() * 10, sway: 6 + Math.random() * 18, phase: Math.random() * Math.PI * 2, glow: 0.25 + Math.random() * 0.5 }; };
    var size = function () {
      W = innerWidth; H = innerHeight; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(48, Math.round(W * H / 1e6 * 26) + 8); motes = []; for (var k = 0; k < n; k++) motes.push(seed());
    };
    var frame = function (now) {
      raf = requestAnimationFrame(frame);
      if (now - last < 1000 / 30) return;
      var dt = last ? Math.min((now - last) / 1000, 0.1) : 0; last = now;
      ctx.clearRect(0, 0, W, H);
      if (!sylva()) return;
      var t = now / 1000;
      motes.forEach(function (m, idx) {
        m.y -= m.rise * dt; if (m.y < -8) { m = motes[idx] = seed(H + 8); }
        ctx.globalAlpha = m.glow * (0.55 + 0.45 * Math.sin(t * 0.9 + m.phase * 3));
        ctx.fillStyle = '#eef2e3'; ctx.beginPath(); ctx.arc(m.x + Math.sin(t * 0.35 + m.phase) * m.sway, m.y, m.r, 0, Math.PI * 2); ctx.fill();
      });
    };
    size(); addEventListener('resize', size); raf = requestAnimationFrame(frame);
    document.addEventListener('visibilitychange', function () { cancelAnimationFrame(raf); if (!document.hidden) { last = 0; raf = requestAnimationFrame(frame); } });
  }

  // ── Scroll reveal ───────────────────────────────────────────────────────
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.add('reveal-ready');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el); });
  }
})();
