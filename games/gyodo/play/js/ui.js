// 화면·입력·저장·흐름
(function () {
  'use strict';
  var D = GY_DATA, $ = function (id) { return document.getElementById(id); };
  var hover = null, last = 0, acc = 0, pend = null;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var prog = { max: 1, stars: {} };
  try { var sv = JSON.parse(ls('gyodo.prog') || 'null'); if (sv && sv.max) prog = sv; } catch (e) {}
  function save() { ls('gyodo.prog', JSON.stringify(prog)); }
  var NAMES = { normal: '수감자', fast: '날쌘돌이', big: '덩치', tunnel: '땅굴꾼', spy: '변장범', riot: '폭동꾼', king: '탈옥왕' };
  var L = D.L, EN = window.GY_LANG === 'en';
  if (EN) {
    document.documentElement.lang = 'en'; document.title = L('교도관24시'); document.body.classList.add('en');
    document.querySelector('#title .logo').textContent = L('교도관24시');
    document.querySelector('#days h2').textContent = L('근무표');
    $('rotBtn').textContent = L('가로로 보기'); $('rotate').firstElementChild.textContent = L('교도관24시');
  }
  if (window.GY_LANG === 'zh') {
    document.documentElement.lang = 'zh-CN'; document.title = L('교도관24시');
    // 글꼴에 한자가 없으므로 한자 범위만 시스템 중국어 글꼴로 채운다
    var zf = "local('PingFang SC'),local('PingFangSC-Regular'),local('Microsoft YaHei'),local('Microsoft YaHei UI'),local('Noto Sans SC'),local('Noto Sans CJK SC'),local('Source Han Sans SC')";
    var ur = 'U+2E80-2FFF,U+3000-303F,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF';
    var zst = document.createElement('style');
    zst.textContent = ['Mulmaru', 'DungGeunMo'].map(function (f) { return '@font-face{font-family:' + f + ';src:' + zf + ';unicode-range:' + ur + '}'; }).join('') + 'html[lang=zh-CN] *{word-break:normal!important}';
    document.head.appendChild(zst);
    document.querySelector('#title .logo').textContent = L('교도관24시');
    document.querySelector('#days h2').textContent = L('근무표');
    $('rotBtn').textContent = L('가로로 보기'); $('rotate').firstElementChild.textContent = L('교도관24시');
    var zl = { bPause: '暂停', bSpd: '倍速', bBgm: '音乐', bSnd: '音效' };
    for (var zk in zl) $(zk).setAttribute('aria-label', zl[zk]);
  }

  var XG = { ja: { lang: 'ja', aria: { bPause: '一時停止', bSpd: '倍速', bBgm: '音楽', bSnd: '効果音' } },
             pt: { lang: 'pt-BR', aria: { bPause: 'Pausar', bSpd: 'Velocidade', bBgm: 'Música', bSnd: 'Efeitos sonoros' } },
             ru: { lang: 'ru', aria: { bPause: 'Пауза', bSpd: 'Скорость', bBgm: 'Музыка', bSnd: 'Звуки' } } }[window.GY_LANG];
  if (XG) {
    document.documentElement.lang = XG.lang; document.title = L('교도관24시');
    // 글꼴에 없는 글자(가나·한자, 악센트 라틴·키릴)만 시스템 글꼴로 채운다
    var xf = window.GY_LANG === 'ja' ? "local('Hiragino Sans'),local('Hiragino Kaku Gothic ProN'),local('Yu Gothic UI'),local('Yu Gothic'),local('Yu Gothic Medium'),local('YuGothic-Medium'),local('Yu Gothic Regular'),local('YuGothic-Regular'),local('Yu Gothic Bold'),local('YuGothic-Bold'),local('MS PGothic'),local('MS Gothic'),local('Meiryo'),local('Noto Sans JP'),local('Noto Sans CJK JP'),local('Source Han Sans JP')"
      : "local('Segoe UI'),local('Roboto'),local('Arial'),local('Helvetica Neue'),local('Helvetica')";
    var xr = window.GY_LANG === 'ja' ? 'U+2E80-2FFF,U+3000-30FF,U+31F0-31FF,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF' : 'U+00A0-024F,U+0400-04FF,U+1E00-1EFF,U+2010-2027';
    var xst = document.createElement('style');
    xst.textContent = ['Mulmaru', 'DungGeunMo'].map(function (f) { return '@font-face{font-family:' + f + ';src:' + xf + ';unicode-range:' + xr + '}'; }).join('') + (window.GY_LANG === 'ja' ? 'html[lang=ja] *{word-break:normal!important}' : '');
    document.head.appendChild(xst);
    document.querySelector('#title .logo').textContent = L('교도관24시');
    document.querySelector('#days h2').textContent = L('근무표');
    $('rotBtn').textContent = L('가로로 보기'); $('rotate').firstElementChild.textContent = L('교도관24시');
    for (var xk in XG.aria) $(xk).setAttribute('aria-label', XG.aria[xk]);
  }

  GYD.init($('cv'));
  function layout() { GYD.resize(); }
  window.addEventListener('resize', function () { setTimeout(layout, 30); });
  layout();

  // 장비 칸
  var slotEls = {};
  D.TORDER.forEach(function (k, n) {
    var d = D.TOWERS[k], el = document.createElement('div'); el.className = 'slot';
    el.innerHTML = '<canvas width="80" height="80"></canvas><span class="nm">' + L(d.name) + '</span><span class="cs"><i></i>' + d.cost + '</span><div class="lk" style="display:none"><b></b>DAY ' + d.day + '</div>';
    el.addEventListener('pointerdown', function () { if (!GYL.unlocked(k)) return; G.tool = G.tool === k ? null : k; G.sel = null; AU.play('click'); refresh(); });
    $('slots').appendChild(el); slotEls[k] = el;
  });
  // 넘치는 글자만 줄인다(배치는 그대로). 영문 장비 이름 Searchlight 등
  function fitText() {
    document.querySelectorAll('.slot .nm, #tiName, #tBtns .btn, .paper h2, #rInfo, #iZone').forEach(function (el) {
      el.style.fontSize = ''; var fs = parseFloat(getComputedStyle(el).fontSize), n = 0;
      while (el.scrollWidth > el.clientWidth + 1 && fs > 8 && n++ < 20) { fs -= 1; el.style.fontSize = fs + 'px'; }
    });
  }
  window.addEventListener('resize', function () { setTimeout(fitText, 60); });
  function drawIcons() { D.TORDER.forEach(function (k) { GYD.icon(slotEls[k].querySelector('canvas'), k); }); }
  var iconTries = 0; (function waitIcons() { if (GYD.ready()) drawIcons(); else if (iconTries++ < 100) setTimeout(waitIcons, 100); })();

  function refresh() {
    $('sDay').textContent = G.day;
    $('sClock').textContent = G.phase === 'wave' ? D.SLOTS[G.slot] : (D.SLOTS[G.slot] || '24:00');
    $('sCoin').textContent = G.coins | 0;
    for (var i = 0; i < D.LIVES; i++) $('l' + i).className = 'lamp' + (G.warn > i ? ' on' : '');
    $('sRank').textContent = L(D.RANKS[G.zone]);
    D.TORDER.forEach(function (k) {
      var el = slotEls[k], lock = !GYL.unlocked(k);
      el.className = 'slot' + (lock ? ' lock' : '') + (G.tool === k ? ' sel' : '') + (!lock && G.coins < D.TOWERS[k].cost ? ' poor' : '');
      el.querySelector('.lk').style.display = lock ? 'block' : 'none';
      el.querySelector('.cs').style.visibility = lock ? 'hidden' : 'visible';
    });
    $('next').disabled = G.phase !== 'build';
    if (!refresh.fitted) { refresh.fitted = 1; fitText(); }
    $('nextT').textContent = D.SLOTS[G.slot] || '';
    tinfo();
  }
  function tinfo() {
    var el = $('tinfo'), tw = G.sel;
    if (!tw || G.towers[tw.i] !== tw || G.phase === 'title') { el.style.display = 'none'; return; }
    var d = D.TOWERS[tw.type], uc = GYL.upCost(tw);
    $('tiName').textContent = L(d.name) + ' Lv.' + (tw.lv + 1);
    $('tiUp').innerHTML = uc ? 'UP <i></i>' + uc : 'MAX'; $('tiUp').disabled = !uc;
    $('tiUp').style.color = uc && G.coins < uc ? '#ff8a7a' : '';
    $('tiSell').innerHTML = '<i></i>+' + Math.floor(tw.spent * 0.7);
    el.style.display = 'flex'; if (tinfo.last !== tw.i + ':' + tw.lv) { tinfo.last = tw.i + ':' + tw.lv; fitText(); }
    var r = $('cv').getBoundingClientRect(), st = $('stage').getBoundingClientRect(), m = GYD.resize.last || GYD.resize();
    GYD.resize.last = m;
    var px = r.left + m.ox + (tw.x + 0.5) * 32 * m.sc, py = r.top + m.oy + tw.y * 32 * m.sc;
    var w = el.offsetWidth, h = el.offsetHeight;
    var left = Math.max(st.left + 4, Math.min(st.right - w - 4, px - w / 2));
    var top = py - h - 8; if (top < st.top + 4) top = py + 32 * m.sc + 8;
    el.style.left = left + 'px'; el.style.top = top + 'px';
  }
  window.addEventListener('resize', function () { GYD.resize.last = null; });
  $('tiUp').onclick = function () { if (G.sel && GYL.upgrade(G.sel)) AU.play('build'); else AU.play('no'); refresh(); };
  $('tiSell').onclick = function () { if (G.sel) { GYL.sell(G.sel); AU.play('sell'); } refresh(); };

  // 지도 누르기
  var cv = $('cv');
  cv.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') hover = GYD.toCell(e.clientX, e.clientY); });
  cv.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') hover = null; });
  cv.addEventListener('pointerdown', function (e) {
    if (G.phase !== 'build' && G.phase !== 'wave') return;
    AU.init();
    var c = GYD.toCell(e.clientX, e.clientY); if (e.pointerType !== 'touch') hover = c;
    var i = c.y * 20 + c.x, tw = G.towers[i];
    if (c.x < 0 || c.y < 0 || c.x >= 20 || c.y >= 12) return;
    if (tw) { pend = null; if (e.pointerType === 'touch') hover = null; G.sel = G.sel === tw ? null : tw; AU.play('click'); refresh(); return; }
    if (G.tool) {
      // 터치는 두 번: 첫 탭은 미리보기(칸·사거리), 같은 칸을 한 번 더 누르면 놓는다. 마우스는 한 번에
      if (e.pointerType === 'touch' && !(pend && pend.x === c.x && pend.y === c.y && pend.tool === G.tool)) { pend = { x: c.x, y: c.y, tool: G.tool }; hover = c; AU.play('click'); return; }
      pend = null;
      if (GYL.build(G.tool, c.x, c.y)) { AU.play(G.tool === 'door' ? 'door' : 'build'); G.sel = null; G.fx.push({ k: 'dust', x: c.x + 0.5, y: c.y + 0.7, t: 0, life: 0.35 }); if (e.pointerType === 'touch') hover = null; }
      else AU.play('no');
      refresh(); return;
    }
    G.sel = null; refresh();
  });

  $('next').onclick = function () { AU.init(); if (G.phase === 'build') { GYL.startWave(); G.sel = null; refresh(); } };
  $('bPause').onclick = function () { if (G.phase !== 'build' && G.phase !== 'wave') return; G.paused = true; show('pause'); };
  $('pGo').onclick = function () { G.paused = false; hide('pause'); };
  $('pRetry').onclick = function () { G.paused = false; hide('pause'); startDay(G.day); };
  $('pHome').onclick = function () { G.paused = false; hide('pause'); toTitle(); };
  $('bSpd').onclick = function () { G.spd = G.spd === 1 ? 2 : 1; $('bSpd').classList.toggle('on2', G.spd === 2); };
  function syncTogs() { $('bBgm').classList.toggle('off', !AU.bgm()); $('bSnd').classList.toggle('off', !AU.snd()); }
  $('bBgm').onclick = function () { AU.init(); AU.bgm(!AU.bgm()); syncTogs(); };
  $('bSnd').onclick = function () { AU.init(); AU.snd(!AU.snd()); syncTogs(); };
  syncTogs();
  $('rotBtn').onclick = function () { if (window.OL && OL.go) OL.go(); };
  document.addEventListener('keydown', function (e) {
    if (howOn) { if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') { e.preventDefault(); $('hOk').onclick(); } return; }
    if (e.key >= '1' && e.key <= '6') { var k = D.TORDER[+e.key - 1]; if (GYL.unlocked(k)) { G.tool = G.tool === k ? null : k; refresh(); } }
    else if (e.key === ' ' && G.phase === 'build') { e.preventDefault(); $('next').onclick(); }
    else if (e.key === 'Escape') { G.tool = null; G.sel = null; refresh(); }
    else if (e.key === 'f' || e.key === 'F') $('bSpd').onclick();
  });

  function show(id) { $(id).classList.add('show'); fitText(); }
  function hide(id) { $(id).classList.remove('show'); }

  // 타이틀
  function toTitle() {
    G.phase = 'title'; hideAll(); show('title'); document.body.classList.add('ttl'); GYD.resize.last = null; layout();
    titleScene();
    var b = $('tBtns'); b.innerHTML = '';
    if (prog.max > 1) {
      mk('btn main', 'DAY ' + Math.min(prog.max, D.DAYS), function () { startDay(Math.min(prog.max, D.DAYS)); });
      mk('btn', L('근무표'), function () { openDays(); });
    } else mk('btn main', 'START', function () { startDay(1); });
    function mk(cls, txt, fn) { var e = document.createElement('button'); e.className = cls; e.textContent = txt; e.onclick = function () { AU.init(); AU.play('click'); fn(); }; b.appendChild(e); }
  }
  function titleScene() {
    GYL.newDay(1); G.phase = 'title';
    // 감방 앞 몇 명이 어슬렁
    G.enemies = [];
    for (var i = 0; i < 5; i++) { var e = GYL.spawn(['normal', 'fast', 'big', 'normal', 'spy'][i], i); e.title = true; }
    [[6, 4, 'guard'], [12, 7, 'guard'], [15, 3, 'cctv'], [9, 8, 'dog'], [16, 6, 'door'], [16, 5, 'door']].forEach(function (t) { var i = t[1] * 20 + t[0]; G.towers[i] = { type: t[2], lv: 0, x: t[0], y: t[1], i: i, cd: 1, dir: 0, act: 0, hp: 3, spent: 0, ang: 0 }; });
    GYL.refield();
  }
  function hideAll() { ['title', 'days', 'intro', 'result', 'pause'].forEach(hide); }
  function openDays() {
    hide('title'); show('days');
    var g = $('daygrid'); g.innerHTML = '';
    for (var d = 1; d <= D.DAYS; d++) (function (d) {
      var b = document.createElement('button'), s = prog.stars[d] || 0;
      b.innerHTML = d + '<small>' + (s ? '★★★'.slice(0, s) : '') + '</small>';
      b.disabled = d > prog.max;
      b.onclick = function () { AU.play('click'); hide('days'); startDay(d); };
      g.appendChild(b);
    })(d);
  }
  $('dBack').onclick = function () { hide('days'); show('title'); };

  // 하루 시작: 새 장비·새 수감자 소개(이름만)
  function startDay(day) {
    hideAll(); document.body.classList.remove('ttl'); GYD.resize.last = null; layout(); GYL.newDay(day); G.phase = 'intro'; G.tool = 'guard'; refresh();
    $('iDay').textContent = 'DAY ' + day;
    $('iZone').textContent = L(GY_DATA.MAPS[G.zone].name) + '  ·  ' + L(D.RANKS[G.zone]);
    var html = '', newT = D.TORDER.filter(function (k) { return D.TOWERS[k].day === day; }), newE = Object.keys(D.FIRST).filter(function (k) { return D.FIRST[k] === day; });
    if (newT.length || newE.length) {
      html += '<div class="who">';
      newT.forEach(function (k) { html += '<div><span class="tag">NEW</span><canvas width="80" height="80" data-t="' + k + '"></canvas>' + L(D.TOWERS[k].name) + '</div>'; });
      newE.forEach(function (k) { html += '<div><span class="tag" style="background:#1b1d21">!</span><canvas width="80" height="80" data-e="' + k + '"></canvas>' + L(NAMES[k]) + '</div>'; });
      html += '</div>';
    }
    $('iNew').innerHTML = html;
    // 그림 묶음이 아직 안 읽혔으면 읽힌 뒤 다시 그린다(느린 폰에서 분홍 네모)
    (function redo(n) { if (GYD.ready()) $('iNew').querySelectorAll('canvas[data-t]').forEach(function (c) { GYD.icon(c, c.dataset.t); }); else if (n < 100) setTimeout(function () { redo(n + 1); }, 100); })(0);
    $('iNew').querySelectorAll('canvas').forEach(function (c) {
      if (c.dataset.t) GYD.icon(c, c.dataset.t);
      else { var x = c.getContext('2d'), m = GY_ATLAS[D.ENEMIES[c.dataset.e].spr]; if (m) { x.imageSmoothingEnabled = false; var im = new Image(); im.onload = function () { var s = Math.min(70 / m[3], 70 / m[2]); x.drawImage(im, m[0], m[1], m[2], m[3], 40 - m[2] * s / 2, 76 - m[3] * s, m[2] * s, m[3] * s); }; im.src = 'img/atlas.png?v=1'; } }
    });
    show('intro');
  }
  $('iGo').onclick = function () { AU.init(); AU.play('click'); hide('intro'); var go = function () { G.phase = 'build'; refresh(); }; if (!prog.how) openHow(go); else go(); };

  // ── HOW TO PLAY(처음 한 번 + ? 단추): 칸마다 실제 게임 그림으로 한 동작을 되풀이
  var howOn = false, howThen = null, howIc = {};
  (function () {
    var ps = document.querySelectorAll('#how .step p');
    function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
    document.querySelector('#how .lead').innerHTML = esc(L(D.HOWK[6])).replace('▶', '<span class="pl">▶</span>');
    for (var i = 0; i < 3; i++) ps[i].innerHTML = '<b>' + (i + 1) + '</b>' + [0, 1].map(function (j) { return esc(L(D.HOWK[i * 2 + j])).replace('▶', '<span class="pl">▶</span>').replace(/ = /g, ' = ').replace('GAME OVER', 'GAME OVER'); }).join('<br>');
  })();
  function openHow(then) {
    howThen = then; howOn = true; show('how');
    var cvs = document.querySelectorAll('#how .step canvas'), t0 = performance.now();
    (function loop(now) {
      if (!howOn || !$('how').classList.contains('show')) { howOn = false; return; }
      var t = Math.max(0, (now - t0) / 1000);
      how1(cvs[0], t % 4.6, fitCv(cvs[0])); how2(cvs[1], t % 7, fitCv(cvs[1])); how3(cvs[2], t % 6.5, fitCv(cvs[2]));
      requestAnimationFrame(loop);
    })(t0);
  }
  // 그림판 해상도를 보이는 크기에 맞춘다(줄여 그리면 도트가 빠져 보임). 그림은 가로 8칸 = 256 단위
  function fitCv(cv) { var w = Math.max(256, Math.round(cv.clientWidth * Math.min(2, window.devicePixelRatio || 1))); if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * 0.75); } return w / 256; }
  function closeHow() { if (!howOn) return; howOn = false; hide('how'); prog.how = 1; save(); var f = howThen; howThen = null; if (f) f(); }
  $('hOk').onclick = function () { AU.init(); AU.play('click'); closeHow(); };
  $('bHow').onclick = function () { if (howOn) return; AU.init(); AU.play('click'); var was = G.paused; G.paused = true; openHow(function () { G.paused = was; }); };

  // 칸 중심 좌표를 잇는 꺾은선 위 거리 d 의 자리
  function along(pts, d) {
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], sl = Math.abs(dx) + Math.abs(dy);
      if (d <= sl || i === pts.length - 1) { var u = Math.min(1, d / sl); return { x: a[0] + dx * u, y: a[1] + dy * u, dir: Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : (dy > 0 ? 0 : 1) }; }
      d -= sl;
    }
  }
  function kf(keys, t) {
    for (var i = 1; i < keys.length; i++) if (t < keys[i][0]) { var a = keys[i - 1], b = keys[i], u = (t - a[0]) / (b[0] - a[0]); u = u * u * (3 - 2 * u); return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
    var l = keys[keys.length - 1]; return [l[1], l[2]];
  }
  function guardAt(x, y, lv) { return { type: 'guard', x: x, y: y, lv: lv || 0, dir: 0, act: 0, hp: 0, ang: 0 }; }
  function inmate(type) { return { type: type, hp: 1, max: 1, hit: 0, smoke: 0, rev: false, state: 'run', t: 0, dir: 2, fr: 0, x: 0, y: 0 }; }
  // 교도관이 수갑을 던져 잡기: ths 던진 시각들(0.3초 날아감), 마지막 수갑에 검거
  function cuffs(g, e, ths, pos, t, proj, fx) {
    var n = 0;
    ths.forEach(function (t0) {
      var u = t - t0, hp = pos(t0 + 0.3);
      if (u >= 0 && u < 0.25) { g.act = 0.25 - u; var dx = hp.x - g.x - 0.5, dy = hp.y - g.y - 0.5; g.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 2 : 3) : (dy > 0 ? 0 : 1); }
      if (u >= 0 && u < 0.3) { var k = u / 0.3, sx = g.x + 0.5, sy = g.y + 0.2; proj.push({ k: 'cuff', x: sx + (hp.x - sx) * k, y: sy + (hp.y - 0.4 - sy) * k, t: u }); }
      if (u >= 0.3) { n++; if (u < 0.42) e.hit = 0.1; }
    });
    e.hp = 1 - n / ths.length;
    var tc = ths[ths.length - 1] + 0.3;
    if (t >= tc) { e.state = 'caught'; e.t = t - tc; }
    return tc;
  }
  function coinFx(e, t, tc, fx) { if (t >= tc && t - tc < 0.9) fx.push({ k: 'coin', x: e.x, y: e.y - 0.6, t: t - tc, life: 0.9, v: 6 }); }
  // 손가락 대신 도트 화살표(누를 때 한 칸 내려감) + 누른 자리 고리
  var ARW = ['X', 'XX', 'XWX', 'XWWX', 'XWWWX', 'XWWWWX', 'XWWWWWX', 'XWWWWWWX', 'XWWWWXXXX', 'XWXWWX', 'XX XWWX', 'X  XWWX', '    XWWX', '    XXX'];
  function arrow(c, h, x, y, taps, t) {
    var down = false;
    taps.forEach(function (t0) {
      var u = t - t0; if (u < 0 || u > 0.4) return; if (u < 0.15) down = true;
      h.ring(Math.round(x), Math.round(y), 5 + u * 34, 'rgba(255,255,255,' + (1 - u / 0.4).toFixed(2) + ')');
    });
    x = Math.round(x); y = Math.round(y) + (down ? 1 : 0);
    ARW.forEach(function (row, j) { for (var i = 0; i < row.length; i++) if (row[i] !== ' ') h.P(x + i, y + j, 1, 1, row[i] === 'X' ? '#0b0d0f' : '#ffffff'); });
  }
  function ic(type) {
    if (!howIc[type]) { var cv = document.createElement('canvas'); cv.width = cv.height = 80; GYD.icon(cv, type); howIc[type] = cv; }
    return howIc[type];
  }
  function txt(c, s, x, y, px, col, font, al) { c.font = px + 'px ' + (font || 'Mulmaru') + ', monospace'; c.textAlign = al || 'center'; c.fillStyle = col; c.fillText(s, x, y); }

  // 1. 수감자는 빨간 점선을 따라 담 틈으로, 교도관 수갑에 검거 +6
  var H1P = [[11.6, 3.5], [15.5, 3.5], [15.5, 5.5], [19.5, 5.5]];
  var H1D = [[11, 3], [12, 3], [13, 3], [14, 3], [15, 3], [15, 4], [15, 5], [16, 5], [17, 5], [18, 5], [19, 5]];
  function how1(cv, t, k) {
    var g = guardAt(17, 3), e = inmate('normal'), proj = [], fx = [];
    function pos(tt) { return along(H1P, tt * 2.4); }
    var tc = cuffs(g, e, [1.2, 1.75], pos, t, proj, fx), p = pos(Math.min(t, tc));
    e.x = p.x; e.y = p.y; e.dir = p.dir; e.fr = Math.min(t, tc) * 2.4 * 7;
    coinFx(e, t, tc, fx);
    GYD.scene(cv, { cx: 12, cy: 2, k: k, t: t, path: H1D, towers: [g], enemies: e.state === 'caught' && e.t > 1 ? [] : [e], proj: proj, fx: fx });
  }

  // 2. 장비 칸을 누르고 바닥을 두 번(폰) → 철문, 길이 돌아감. 교도관을 누르면 UP
  var H2A = [[13, 5], [14, 5], [15, 5], [16, 5], [17, 5], [18, 5], [19, 5]];
  var H2B = [[13, 5], [14, 5], [15, 5], [16, 5], [16, 6], [17, 6], [18, 6], [19, 6]];
  var H2K = [[0, 120, 170], [0.6, 225, 112], [0.85, 225, 112], [1.4, 112, 118], [2.5, 112, 118], [3.1, 48, 40], [3.7, 48, 40], [4.2, 96, 60], [5.0, 96, 60], [5.8, 150, 178], [7, 150, 178]];
  function how2(cv, t, k) {
    var lv = t >= 4.4 ? 1 : 0, g = guardAt(15, 3, lv), placed = t >= 2.1, sel = t >= 3.3 && t < 5.6, tw = [g], fx = [];
    if (placed) tw.push({ type: 'door', x: 17, y: 5, lv: 0, hp: 3, dir: 0, act: 0, ang: 0 });
    if (t >= 2.1 && t < 2.45) fx.push({ k: 'dust', x: 17.5, y: 5.7, t: t - 2.1, life: 0.35 });
    var ap = kf(H2K, t);
    GYD.scene(cv, {
      cx: 14, cy: 2, k: k, t: t, path: placed ? H2B : H2A, towers: tw, fx: fx, sel: sel ? g : null,
      hover: t >= 1.5 && t < 2.1 ? { x: 17, y: 5, ok: true } : null,
      ui: function (c, h) {
        // 오른쪽 장비 칸(사물함 철판)
        h.P(192, 0, 64, 192, '#30353c'); h.P(192, 0, 3, 192, '#121417');
        [['guard', 10], ['door', 84]].forEach(function (s) {
          var on = s[0] === 'door' && t >= 0.6 && t < 2.1, x = 200, y = s[1], w = 50, hh = 66, d = D.TOWERS[s[0]];
          h.P(x, y, w, hh, '#0b0d0f'); h.P(x + 2, y + 2, w - 4, hh - 5, on ? '#d9a520' : '#4a5560');
          h.P(x + 2, y + 2, w - 4, 2, on ? '#ffd060' : '#6c7a87'); h.P(x + 2, y + hh - 5, w - 4, 2, on ? '#8a5c10' : '#343c45');
          c.drawImage(ic(s[0]), x + 7, y + 5, 36, 36);
          h.P(x + 9, y + 47, 7, 7, '#7a5a10'); h.P(x + 10, y + 48, 5, 5, '#ffd84a');
          txt(c, String(d.cost), x + 19, y + 55, 12, on ? '#1b1d21' : '#ffd84a', 'Mulmaru', 'left');
        });
        // 설치한 교도관을 누르면 뜨는 작은 판(UP / 팔기)
        if (sel) {
          var up = lv ? 110 : 70, sp = lv ? 84 : 35, pd = t >= 4.4 && t < 4.55 ? 1 : 0;
          h.P(68, 26, 108, 48, '#0b0d0f'); h.P(70, 28, 104, 42, '#eceae2');
          txt(c, 'Lv.' + (lv + 1), 122, 42, 12, '#1b1d21');
          h.P(74, 47 + pd, 52, 20, '#0b0d0f'); h.P(76, 49 + pd, 48, 16, '#5d6874'); h.P(76, 49 + pd, 48, 2, '#8794a1');
          txt(c, 'UP ' + up, 100, 61 + pd, 11, '#ffffff');
          h.P(130, 47, 42, 20, '#0b0d0f'); h.P(132, 49, 38, 16, '#9b3a2e'); h.P(132, 49, 38, 2, '#c95a4a');
          txt(c, '+' + sp, 151, 61, 11, '#ffffff');
        }
        arrow(c, h, ap[0], ap[1], [0.6, 1.5, 2.1, 3.3, 4.4], t);
      }
    });
  }

  // 3. ▶ 를 누르면 수감자가 나온다. 잡으면 코인, 놓치면 경고등
  var H3A = [[11.6, 6.5], [19.5, 6.5]], H3B = [[11.6, 3.5], [18.5, 3.5], [18.5, 5.5], [19.5, 5.5]];
  var H3K = [[0, 150, 120], [0.3, 214, 168], [0.7, 214, 168], [1.2, 240, 200]];
  function how3(cv, t, k) {
    var g = guardAt(16, 7), a = inmate('normal'), b = inmate('fast'), proj = [], fx = [], es = [];
    function pa(tt) { return along(H3A, Math.max(0, tt - 0.6) * 2.0); }
    var tc = cuffs(g, a, [1.7, 2.2], pa, t, proj, fx), p = pa(Math.min(t, tc));
    a.x = p.x; a.y = p.y; a.dir = p.dir; a.fr = Math.max(0, Math.min(t, tc) - 0.6) * 14;
    coinFx(a, t, tc, fx);
    if (t >= 0.6 && !(a.state === 'caught' && a.t > 1)) es.push(a);
    var te = 1.0 + 9.9 / 3.0, q = along(H3B, Math.max(0, Math.min(t, te) - 1.0) * 3.0);
    b.x = q.x; b.y = q.y; b.dir = q.dir; b.fr = Math.max(0, t - 1.0) * 21;
    if (t >= te) { b.state = 'esc'; b.t = t - te; }
    if (t >= 1.0 && !(t >= te && b.t > 0.8)) es.push(b);
    var esc = t >= te, coins = t >= tc ? 336 : 330, ap = kf(H3K, t);
    GYD.scene(cv, {
      cx: 12, cy: 2, k: k, t: t, towers: [g], enemies: es, proj: proj, fx: fx, alarm: t >= 0.4 && t < 5,
      flash: esc ? 0.45 - (t - te) : 0, shake: esc && t - te < 0.35,
      ui: function (c, h) {
        // 상단바 무전기 액정: 코인 + 경고등 5개
        h.P(4, 4, 64, 22, '#0b0d0f'); h.P(6, 6, 60, 18, '#3c4a3a'); h.P(8, 8, 56, 14, '#18241a');
        h.P(11, 10, 10, 10, '#7a5a10'); h.P(12, 11, 8, 8, '#ffd84a'); h.P(17, 16, 3, 3, '#d9a520');
        txt(c, String(coins), 25, 20, 13, '#a8f06a', 'DungGeunMo', 'left');
        h.P(72, 4, 70, 22, '#0b0d0f'); h.P(74, 6, 66, 18, '#3c4a3a'); h.P(76, 8, 62, 14, '#18241a');
        for (var i = 0; i < 5; i++) {
          var on = esc && i === 0, lx = 79 + i * 12;
          if (on) { c.fillStyle = 'rgba(255,59,48,.35)'; c.fillRect(lx - 2, 8, 13, 14); }
          h.P(lx, 10, 9, 9, '#0b0d0f'); h.P(lx + 1, 11, 7, 7, on ? '#ff3b30' : '#3a1714');
        }
        // ▶ 단추(노란 철판 + 경고 사선 테)
        var pd = t >= 0.3 && t < 0.45 ? 2 : 0, bx = 186, by = 158 + pd;
        h.P(bx, 160, 64, 28, '#0b0d0f'); h.P(bx, by, 64, 26, '#0b0d0f'); h.P(bx + 2, by + 2, 60, 22, '#f2c230');
        for (var s = 0; s < 60; s += 8) for (var k = 0; k < 3; k++) { var sx2 = bx + 2 + Math.min(57, s + k); h.P(sx2, by + 2 + k, 3, 1, '#1b1d21'); h.P(sx2, by + 21 + k, 3, 1, '#1b1d21'); }
        h.P(bx + 5, by + 6, 54, 14, '#f2c230');
        for (var r = 0; r < 9; r++) h.P(bx + 9, by + 8 + r, 1 + Math.min(r, 8 - r), 1, '#1b1d21');
        txt(c, D.SLOTS[0], bx + 37, by + 18, 11, '#1b1d21');
        arrow(c, h, ap[0], ap[1], [0.3], t);
      }
    });
  }



  window.GY = {
    clear: function () {
      G.phase = 'won'; refresh(); var st = G.warn === 0 ? 3 : G.warn <= 2 ? 2 : 1;
      if (!prog.stars[G.day] || prog.stars[G.day] < st) prog.stars[G.day] = st;
      if (G.day >= prog.max) prog.max = Math.min(D.DAYS + 1, G.day + 1);
      save(); AU.play('clear');
      if (G.day >= D.DAYS) { setTimeout(ending, 900); return; }
      setTimeout(function () {
        $('rTitle').textContent = 'DAY CLEAR';
        $('rStars').innerHTML = '<span>' + '★'.repeat(st) + '</span><span class="off">' + '★'.repeat(3 - st) + '</span>';
        $('rInfo').textContent = L('검거') + ' ' + G.caught;
        var b = $('rBtns'); b.innerHTML = '';
        btn(b, 'btn', 'HOME', toTitle); btn(b, 'btn', 'RETRY', function () { startDay(G.day); }); btn(b, 'btn main', 'NEXT', function () { startDay(G.day + 1); });
        show('result');
      }, 700);
    },
    fail: function () {
      G.phase = 'lost'; AU.play('fail'); refresh();
      $('rTitle').textContent = 'GAME OVER'; $('rStars').innerHTML = ''; $('rInfo').textContent = L('탈옥') + ' ' + G.escaped;
      var b = $('rBtns'); b.innerHTML = '';
      btn(b, 'btn', 'HOME', toTitle); btn(b, 'btn main', 'RETRY', function () { startDay(G.day); });
      show('result');
    }
  };
  function btn(p, cls, txt, fn) { var e = document.createElement('button'); e.className = cls; e.textContent = txt; e.onclick = function () { AU.play('click'); hide('result'); fn(); }; p.appendChild(e); }
  function ending() {
    $('rTitle').textContent = 'THE END';
    $('rStars').innerHTML = '';
    $('rInfo').innerHTML = '<canvas id="endCv" class="endcv" width="200" height="130"></canvas>' + L('30일 근무 완료') + ' · ' + L(D.RANKS[4]);
    setTimeout(function () {
      var c = document.getElementById('endCv'); if (!c) return; var x = c.getContext('2d'); x.imageSmoothingEnabled = false;
      x.fillStyle = '#3a3f46'; x.fillRect(0, 0, 200, 130); x.fillStyle = '#2b2e33'; x.fillRect(0, 96, 200, 34);
      x.fillStyle = '#6e5a44'; x.fillRect(120, 70, 66, 26); x.fillStyle = '#c9cdd3'; x.fillRect(124, 72, 20, 10);
      var m = GY_ATLAS.p_king, im = new Image(); im.onload = function () {
        x.drawImage(im, m[0], m[1], m[2], m[3], 100 - m[2], 112 - m[3] * 2, m[2] * 2, m[3] * 2);
        for (var i = 6; i < 200; i += 16) { x.fillStyle = '#a7b0ba'; x.fillRect(i, 0, 5, 130); x.fillStyle = '#5d6670'; x.fillRect(i + 3, 0, 2, 130); }
        x.fillStyle = '#a7b0ba'; x.fillRect(0, 6, 200, 5); x.fillRect(0, 118, 200, 6);
      }; im.src = 'img/atlas.png?v=1';
    }, 30);
    var b = $('rBtns'); b.innerHTML = ''; btn(b, 'btn main', 'HOME', toTitle);
    show('result');
  }

  // 반복
  function tick(dt) {
    if (G.phase === 'title') {
      G.t += dt;
      G.enemies.forEach(function (e) { e.fr += dt * 3; if (Math.random() < dt * 0.4) e.dir = (Math.random() * 4) | 0; });
      for (var k in G.towers) { var tw = G.towers[k]; tw.ang += dt; if (Math.random() < dt * 0.5) tw.dir = (Math.random() * 4) | 0; }
    } else if (!G.paused) {
      var n = G.spd; while (n-- > 0) GYL.step(dt);
    }
    if (G.phase === 'build' || G.phase === 'wave') {
      if (tick.u === undefined || (tick.u += dt) > 0.15 || tick.ph !== G.phase + G.slot) { tick.u = 0; tick.ph = G.phase + G.slot; refresh(); }
    }
  }
  function loop(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    tick(dt); GYD.frame(G.tool && G.phase === 'build' || G.tool && G.phase === 'wave' ? hover : null);
    requestAnimationFrame(loop);
  }
  window.__fk = { tick: function (n, dt) { for (var i = 0; i < (n || 1); i++) tick(dt || 1 / 60); GYD.frame(hover); }, G: G, prog: prog };
  toTitle(); refresh();
  requestAnimationFrame(loop);
})();
