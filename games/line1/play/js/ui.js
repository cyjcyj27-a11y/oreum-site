// 화면·입력·저장·흐름: 타이틀, 노선도, 판 소개, 카드 뽑기, 도감, 엔딩
(function () {
  'use strict';
  var D = L1_DATA, L = D.L, $ = function (id) { return document.getElementById(id); };
  var hover = null, last = 0, pend = null;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var prog = { max: 1, stars: {}, cards: {}, dex: {}, seen: {}, cseen: {} };
  try { var sv = JSON.parse(ls('line1.prog') || 'null'); if (sv && sv.max) { prog = sv; ['stars', 'cards', 'dex', 'seen', 'cseen'].forEach(function (k) { prog[k] = prog[k] || {}; }); } } catch (e) {}
  function save() { ls('line1.prog', JSON.stringify(prog)); }
  var EN = window.L1_LANG === 'en';
  if (EN) {
    document.documentElement.lang = 'en'; document.title = L('1호선 빌런'); document.body.classList.add('en');
    $('logoT').textContent = L('1호선 빌런'); $('rotT').textContent = L('1호선 빌런'); $('rotBtn').textContent = L('가로로 보기');
    $('routeH').textContent = L('노선도'); $('tabV').textContent = L('빌런'); $('tabC').textContent = L('카드');
  } else if (window.L1_LANG === 'zh') {
    document.documentElement.lang = 'zh-CN'; document.title = L('1호선 빌런');
    $('logoT').textContent = '号线恶人'; $('rotT').textContent = L('1호선 빌런'); $('rotBtn').textContent = L('가로로 보기');
    $('routeH').textContent = L('노선도'); $('tabV').textContent = L('빌런'); $('tabC').textContent = L('카드');
    $('sSta').textContent = L('소요산'); $('sRank').textContent = L('순경');
  } else if (window.L1_LANG === 'ja') {
    document.title = L('1호선 빌런');
    $('logoT').textContent = '号線ヴィラン'; $('rotT').textContent = L('1호선 빌런'); $('rotBtn').textContent = L('가로로 보기');
    $('routeH').textContent = L('노선도'); $('tabV').textContent = L('빌런'); $('tabC').textContent = L('카드');
    $('sSta').textContent = L('소요산'); $('sRank').textContent = L('순경');
  } else if (window.L1_LANG === 'pt' || window.L1_LANG === 'ru') {
    document.title = L('1호선 빌런'); document.body.classList.add('en');
    $('logoT').textContent = L('1호선 빌런'); $('rotT').textContent = L('1호선 빌런'); $('rotBtn').textContent = L('가로로 보기');
    $('routeH').textContent = L('노선도'); $('tabV').textContent = L('빌런'); $('tabC').textContent = L('카드');
    $('sSta').textContent = L('소요산'); $('sRank').textContent = L('순경');
  }
  L1D.init($('cv'));
  function layout() { L1D.resize(); }
  window.addEventListener('resize', function () { setTimeout(layout, 30); });
  layout();

  // 장비 칸
  var slotEls = {};
  D.TORDER.forEach(function (k) {
    var d = D.TOWERS[k], el = document.createElement('div'); el.className = 'slot';
    el.innerHTML = '<canvas width="88" height="88"></canvas><span class="nm">' + L(d.name) + '</span><span class="cs"><i></i><b></b></span><div class="lk" style="display:none"><b></b>RUN ' + d.st + '</div>';
    el.addEventListener('pointerdown', function () { if (!L1L.unlocked(k)) return; G.tool = G.tool === k ? null : k; G.sel = null; AU.play('click'); refresh(); });
    $('slots').appendChild(el); slotEls[k] = el;
  });
  function fitText() {
    document.querySelectorAll('.slot .nm, #tiName, #tBtns .btn, .sheet h2, #rInfo, #iZone, #nextT, .card .nm').forEach(function (el) {
      el.style.fontSize = ''; var fs = parseFloat(getComputedStyle(el).fontSize), n = 0;
      while (el.scrollWidth > el.clientWidth + 1 && fs > 7 && n++ < 24) { fs -= 1; el.style.fontSize = fs + 'px'; }
    });
  }
  window.addEventListener('resize', function () { setTimeout(fitText, 60); });
  function drawIcons() { D.TORDER.forEach(function (k) { L1D.icon(slotEls[k].querySelector('canvas'), k); }); }
  (function waitIcons(n) { if (L1D.ready()) drawIcons(); else if (n < 100) setTimeout(function () { waitIcons(n + 1); }, 100); })(0);

  function refresh() {
    $('sStage').textContent = G.stage;
    $('sSta').textContent = L(L1L.station(Math.min(G.slot, G.nslot - 1)));
    $('sCoin').textContent = G.coins | 0;
    var lp = $('lamps'); if (lp.childNodes.length !== G.lives) { lp.innerHTML = ''; for (var i = 0; i < G.lives; i++) { var s = document.createElement('span'); s.className = 'lamp'; lp.appendChild(s); } }
    for (i = 0; i < G.lives; i++) lp.childNodes[i].className = 'lamp' + (G.warn > i ? ' on' : '');
    $('sRank').textContent = L(D.RANKS[G.zone]);
    D.TORDER.forEach(function (k) {
      var el = slotEls[k], lock = !L1L.unlocked(k), c = L1L.cost(k);
      el.className = 'slot' + (lock ? ' lock' : '') + (G.tool === k ? ' sel' : '') + (!lock && G.coins < c ? ' poor' : '');
      el.querySelector('.lk').style.display = lock ? 'block' : 'none';
      el.querySelector('.cs').style.visibility = lock ? 'hidden' : 'visible';
      el.querySelector('.cs b').textContent = c;
    });
    $('next').disabled = G.phase !== 'build';
    var nt = G.phase === 'build' ? L(L1L.station(G.slot)) : '';
    if ($('nextT').textContent !== nt) { $('nextT').textContent = nt; fitText(); }
    if (!refresh.fitted) { refresh.fitted = 1; fitText(); }
    tinfo();
  }
  function tinfo() {
    var el = $('tinfo'), tw = G.sel;
    if (!tw || G.towers[tw.i] !== tw || G.phase === 'title') { el.style.display = 'none'; return; }
    var d = D.TOWERS[tw.type], uc = L1L.upCost(tw);
    $('tiName').textContent = L(d.name) + ' Lv.' + (tw.lv + 1);
    $('tiUp').innerHTML = uc ? 'UP <i></i>' + uc : 'MAX'; $('tiUp').disabled = !uc;
    $('tiUp').style.color = uc && G.coins < uc ? '#d12a1e' : '';
    $('tiSell').innerHTML = '<i></i>+' + L1L.sellVal(tw);
    el.style.display = 'flex'; if (tinfo.last !== tw.i + ':' + tw.lv) { tinfo.last = tw.i + ':' + tw.lv; fitText(); }
    var r = $('cv').getBoundingClientRect(), st = $('stage').getBoundingClientRect(), m = L1D.resize.last || L1D.resize();
    L1D.resize.last = m;
    var px = r.left + m.ox + (tw.x + 0.5) * 32 * m.sc, py = r.top + m.oy + tw.y * 32 * m.sc;
    var w = el.offsetWidth, h = el.offsetHeight;
    var left = Math.max(st.left + 4, Math.min(st.right - w - 4, px - w / 2));
    var top = py - h - 8; if (top < st.top + 4) top = py + 32 * m.sc + 8;
    el.style.left = left + 'px'; el.style.top = top + 'px';
  }
  window.addEventListener('resize', function () { L1D.resize.last = null; });
  $('tiUp').onclick = function () { if (G.sel && L1L.upgrade(G.sel)) AU.play('build'); else AU.play('no'); refresh(); };
  $('tiSell').onclick = function () { if (G.sel) { L1L.sell(G.sel); AU.play('sell'); } refresh(); };

  // 지도 누르기(터치는 첫 탭 미리보기, 같은 칸 두 번째 탭에 놓기)
  var cv = $('cv');
  cv.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') hover = L1D.toCell(e.clientX, e.clientY); });
  cv.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') hover = null; });
  cv.addEventListener('pointerdown', function (e) {
    if (G.phase !== 'build' && G.phase !== 'wave') return;
    AU.init();
    var c = L1D.toCell(e.clientX, e.clientY); if (e.pointerType !== 'touch') hover = c;
    if (c.x < 0 || c.y < 0 || c.x >= 20 || c.y >= 12) return;
    var tw = G.towers[c.y * 20 + c.x];
    if (tw) { pend = null; if (e.pointerType === 'touch') hover = null; G.sel = G.sel === tw ? null : tw; AU.play('click'); refresh(); return; }
    if (G.tool) {
      if (e.pointerType === 'touch' && !(pend && pend.x === c.x && pend.y === c.y && pend.tool === G.tool)) { pend = { x: c.x, y: c.y, tool: G.tool }; hover = c; AU.play('click'); return; }
      pend = null;
      if (L1L.build(G.tool, c.x, c.y)) { AU.play(G.tool === 'fence' ? 'fence' : 'build'); G.sel = null; G.fx.push({ k: 'dust', x: c.x + 0.5, y: c.y + 0.7, t: 0, life: 0.35 }); if (e.pointerType === 'touch') hover = null; }
      else AU.play('no');
      refresh(); return;
    }
    G.sel = null; refresh();
  });

  $('next').onclick = function () { AU.init(); if (G.phase === 'build') { L1L.startWave(); G.sel = null; refresh(); } };
  $('bPause').onclick = function () { if (G.phase !== 'build' && G.phase !== 'wave') return; G.paused = true; show('pause'); };
  $('pGo').onclick = function () { G.paused = false; hide('pause'); };
  $('pRetry').onclick = function () { G.paused = false; hide('pause'); startStage(G.stage); };
  $('pHome').onclick = function () { G.paused = false; hide('pause'); toTitle(); };
  $('bSpd').onclick = function () { G.spd = G.spd === 1 ? 2 : 1; $('bSpd').classList.toggle('on2', G.spd === 2); };
  function syncTogs() { $('bBgm').classList.toggle('off', !AU.bgm()); $('bSnd').classList.toggle('off', !AU.snd()); }
  $('bBgm').onclick = function () { AU.init(); AU.bgm(!AU.bgm()); syncTogs(); };
  $('bSnd').onclick = function () { AU.init(); AU.snd(!AU.snd()); syncTogs(); };
  syncTogs();
  $('rotBtn').onclick = function () { if (window.OL && OL.go) OL.go(); };
  document.addEventListener('keydown', function (e) {
    if ($('how').classList.contains('show')) { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); $('howOk').click(); } return; }
    if (e.key >= '1' && e.key <= '8') { var k = D.TORDER[+e.key - 1]; if (L1L.unlocked(k)) { G.tool = G.tool === k ? null : k; refresh(); } }
    else if (e.key === ' ' && G.phase === 'build') { e.preventDefault(); $('next').onclick(); }
    else if (e.key === 'Escape') { G.tool = null; G.sel = null; refresh(); }
    else if (e.key === 'f' || e.key === 'F') $('bSpd').onclick();
  });
  function show(id) { $(id).classList.add('show'); fitText(); }
  function hide(id) { $(id).classList.remove('show'); }
  function hideAll() { ['title', 'route', 'dex', 'intro', 'result', 'pick', 'pause'].forEach(hide); }
  function mkBtn(p, cls, txt, fn) { var e = document.createElement('button'); e.className = cls; e.textContent = txt; e.onclick = function () { AU.init(); AU.play('click'); fn(); }; p.appendChild(e); return e; }

  // 타이틀: 실제 객차 장면(빌런들이 어슬렁, 창밖 풍경이 흐른다)
  function toTitle() {
    G.phase = 'title'; hideAll(); show('title'); document.body.classList.add('ttl'); L1D.resize.last = null; layout();
    titleScene();
    var b = $('tBtns'); b.innerHTML = '';
    if (prog.max > 1) {
      mkBtn(b, 'btn main', 'RUN ' + Math.min(prog.max, D.STAGES), function () { goStage(Math.min(prog.max, D.STAGES)); });
      mkBtn(b, 'btn', L('노선도'), openRoute);
      mkBtn(b, 'btn', L('도감'), function () { openDex('v'); });
    } else mkBtn(b, 'btn main', 'START', function () { goStage(1); });
  }
  function titleScene() {
    L1L.newStage(Math.min(prog.max, 61), prog.cards); G.phase = 'title'; G.vel = 1;
    G.enemies = [];
    var who = ['preacher', 'b_danso', 'spread', 'drunk', 'trot', 'pigeon', 'b_armor', 'phone'];
    var spots = [[3, 4], [9, 6], [14, 3], [6, 8], [12, 8], [16, 6], [7, 3], [17, 9]];
    who.forEach(function (k, i) { var e = L1L.spawn(k, i); e.x = spots[i][0] + 0.5; e.y = spots[i][1] + 0.5; e.ci = L1L.idx(spots[i][0], spots[i][1]); e.dir = i % 2 ? 2 : 3; e.face = e.dir; });
    [[5, 5, 'staff'], [11, 4, 'guard'], [15, 7, 'gongik'], [10, 9, 'announce']].forEach(function (t) { var i = t[1] * 20 + t[0]; G.towers[i] = { type: t[2], lv: 0, x: t[0], y: t[1], i: i, cd: 1, dir: 0, act: 0, hp: 3, spent: 0, ang: 0, stun: 0 }; });
    L1L.refield();
  }

  // 노선도: 7구간 x 10역(10번째는 보스)
  function openRoute() {
    hide('title'); show('route');
    var g = $('routes'); g.innerHTML = '';
    for (var z = 0; z < 7; z++) {
      var line = document.createElement('div'); line.className = 'rline';
      line.innerHTML = '<div class="zn">' + L(D.MAPS[z].name) + '</div><div class="st"></div>';
      var st = line.querySelector('.st');
      for (var l = 1; l <= 10; l++) (function (s) {
        var b = document.createElement('button'), stars = prog.stars[s] || 0;
        b.textContent = s; b.className = (s % 10 === 0 ? 'boss ' : '') + (stars ? 's' + stars : '') + (s === Math.min(prog.max, D.STAGES) ? ' cur' : '');
        b.disabled = s > prog.max;
        b.onclick = function () { AU.play('click'); hide('route'); goStage(s); };
        st.appendChild(b);
      })(z * 10 + l);
      g.appendChild(line);
    }
  }
  $('rBack').onclick = function () { hide('route'); show('title'); };

  // 도감: 빌런 22, 카드 24. 처음 잡으면 열린다
  var dexTab = 'v';
  function openDex(tab) {
    dexTab = tab; hide('title'); show('dex');
    $('tabV').classList.toggle('on', tab === 'v'); $('tabC').classList.toggle('on', tab === 'c');
    var g = $('dexgrid'); g.innerHTML = '';
    if (tab === 'v') {
      var all = D.VILLAINS.concat(D.BOSSES), n = 0;
      all.forEach(function (k) {
        var got = !!prog.dex[k], d = document.createElement('div'); if (got) n++;
        d.className = 'd' + (got ? '' : ' no') + (D.ENEMIES[k].boss ? ' boss' : '');
        d.innerHTML = '<canvas width="88" height="88"></canvas><span>' + (got ? L(D.ENEMIES[k].name) : '?') + '</span>';
        g.appendChild(d); L1D.face(d.querySelector('canvas'), k);
      });
      g.style.gridTemplateColumns = ''; $('dexN').textContent = n + '/' + all.length;
    } else {
      var m = 0;
      D.CARDS.forEach(function (c) {
        var cnt = prog.cards[c.id] || 0, d = document.createElement('div'); if (cnt) m++;
        d.className = 'cd' + (c.g ? ' g' : '') + (cnt ? '' : ' no');
        d.innerHTML = cnt ? '<b>' + L(c.name) + '</b><br>' + L(c.v) + (c.max > 1 ? '<br>' + cnt + '/' + c.max : '') : '?';
        g.appendChild(d);
      });
      $('dexN').textContent = m + '/' + D.CARDS.length;
    }
  }
  $('tabV').onclick = function () { AU.play('click'); openDex('v'); };
  $('tabC').onclick = function () { AU.play('click'); openDex('c'); };
  $('dBack').onclick = function () { hide('dex'); show('title'); };
  function dexFull() { var all = D.VILLAINS.concat(D.BOSSES); return all.every(function (k) { return prog.dex[k]; }) && D.CARDS.every(function (c) { return prog.cards[c.id]; }); }

  // 판 시작: 새 장비·새 빌런 소개(그림과 이름만)
  function startStage(s) {
    hideAll(); document.body.classList.remove('ttl'); L1D.resize.last = null; layout();
    L1L.newStage(s, prog.cards); G.phase = 'intro'; G.tool = 'staff'; refresh();
    $('iStage').textContent = 'RUN ' + s;
    $('iZone').textContent = L(D.MAPS[G.zone].name);
    var html = '', newT = D.TORDER.filter(function (k) { return D.TOWERS[k].st === s; }), newE = D.VILLAINS.filter(function (k) { return D.FIRST[k] === s; });
    if (s % 10 === 0) newE.push(D.BOSSES[G.zone]);
    if (newT.length || newE.length) {
      html += '<div class="who">';
      newT.forEach(function (k) { html += '<div><span class="tag">NEW</span><canvas width="88" height="88" data-t="' + k + '"></canvas>' + L(D.TOWERS[k].name) + '</div>'; });
      newE.forEach(function (k) { html += '<div><span class="tag bad">' + (D.ENEMIES[k].boss ? 'BOSS' : '!') + '</span><canvas width="88" height="88" data-e="' + k + '"></canvas>' + L(D.ENEMIES[k].name) + '</div>'; });
      html += '</div>';
    }
    $('iNew').innerHTML = html;
    (function redo(n) { if (L1D.ready()) $('iNew').querySelectorAll('canvas').forEach(function (c) { if (c.dataset.t) L1D.icon(c, c.dataset.t); else L1D.face(c, c.dataset.e); }); else if (n < 100) setTimeout(function () { redo(n + 1); }, 100); })(0);
    show('intro');
  }
  $('iGo').onclick = function () { AU.init(); AU.play('click'); hide('intro'); G.phase = 'build'; refresh(); };

  // 카드 셋: 뒤집힌 채 펼쳐지고 하나씩 열린다(금테는 빛이 먼저 샌다). 하나 고르면 쌓인다
  function drawCards(boss) {
    var pool = D.CARDS.filter(function (c) { return (prog.cards[c.id] || 0) < c.max; }), out = [];
    for (var i = 0; i < 3 && pool.length; i++) {
      var gold = pool.filter(function (c) { return c.g; }), norm = pool.filter(function (c) { return !c.g; });
      var wantGold = (boss && i === 0) || Math.random() < 0.08;
      var from = wantGold && gold.length ? gold : norm.length ? norm : gold;
      var c = from[(Math.random() * from.length) | 0]; out.push(c); pool.splice(pool.indexOf(c), 1);
    }
    return out;
  }
  function openPick(then) {
    var list = drawCards(G.stage % 10 === 0);
    if (!list.length) { then(); return; }
    $('pTitle').textContent = 'CARD'; var box = $('cards'); box.innerHTML = ''; $('pBtns').innerHTML = '';
    var picked = false;
    list.forEach(function (c, i) {
      var el = document.createElement('div'); el.className = 'card' + (c.g ? ' gold' : '');
      var cnt = prog.cards[c.id] || 0;
      el.innerHTML = '<div class="b"></div><div class="f"><div class="cnt">' + (c.max > 1 ? (cnt + 1) + '/' + c.max : '') + '</div><div class="nm">' + L(c.name) + '</div><div class="v">' + L(c.v) + '</div></div>';
      setTimeout(function () { el.classList.add('open'); AU.play(c.g ? 'gold' : 'card'); fitText(); }, 450 + i * 520 + (c.g ? 500 : 0));
      el.onclick = function () {
        if (picked || !el.classList.contains('open')) return; picked = true;
        prog.cards[c.id] = cnt + 1; save(); AU.play(c.g ? 'gold' : 'card');
        box.querySelectorAll('.card').forEach(function (o) { if (o !== el) o.classList.add('dim'); }); el.classList.add('pick');
        setTimeout(function () { hide('pick'); then(); }, 900);
      };
      box.appendChild(el);
    });
    show('pick');
  }

  window.L1 = {
    clear: function () {
      G.phase = 'won'; refresh(); var st = G.warn === 0 ? 3 : G.warn <= 2 ? 2 : 1;
      if (!prog.stars[G.stage] || prog.stars[G.stage] < st) prog.stars[G.stage] = st;
      if (G.stage >= prog.max) prog.max = Math.min(D.STAGES, G.stage + 1);
      Object.keys(G.dex || {}).forEach(function (k) { prog.dex[k] = 1; });
      save(); AU.play('clear');
      var s = G.stage;
      setTimeout(function () {
        openPick(function () {
          if (s >= D.STAGES) { ending(); return; }
          $('rTitle').textContent = 'CLEAR';
          $('rStars').innerHTML = '<span>' + '★'.repeat(st) + '</span><span class="off">' + '★'.repeat(3 - st) + '</span>';
          $('rInfo').textContent = L('검거') + ' ' + G.caught;
          var b = $('rBtns'); b.innerHTML = '';
          mkBtn(b, 'btn', 'HOME', function () { hide('result'); toTitle(); });
          mkBtn(b, 'btn', 'RETRY', function () { hide('result'); startStage(s); });
          mkBtn(b, 'btn main', 'NEXT', function () { hide('result'); startStage(s + 1); });
          show('result');
        });
      }, 800);
    },
    fail: function () {
      G.phase = 'lost'; AU.play('fail'); refresh();
      Object.keys(G.dex || {}).forEach(function (k) { prog.dex[k] = 1; }); save();
      $('rTitle').textContent = 'GAME OVER'; $('rStars').innerHTML = ''; $('rInfo').textContent = L('민원') + ' ' + G.escaped;
      var b = $('rBtns'); b.innerHTML = '';
      mkBtn(b, 'btn', 'HOME', function () { hide('result'); toTitle(); });
      mkBtn(b, 'btn main', 'RETRY', function () { hide('result'); startStage(G.stage); });
      show('result');
    }
  };
  // 엔딩: 텅 빈 막차에 혼자 앉아 퇴근하는 보안관. 도감 100% 면 빌런들이 얌전히 같이 앉아 간다
  function ending() {
    var full = dexFull();
    $('rTitle').textContent = 'THE END'; $('rStars').innerHTML = '';
    $('rInfo').innerHTML = '<canvas id="endCv" class="endcv" width="300" height="180"></canvas>' + L('70판 근무 완료') + ' ' + L(D.RANKS[6]);
    var b = $('rBtns'); b.innerHTML = ''; mkBtn(b, 'btn main', 'HOME', function () { hide('result'); toTitle(); });
    show('result');
    var c = document.getElementById('endCv'), x = c.getContext('2d'), m = L1_MAP.bake(0); x.imageSmoothingEnabled = false;
    var t0 = performance.now();
    (function anim() {
      if (!document.getElementById('endCv')) return;
      var t = (performance.now() - t0) / 1000;
      x.fillStyle = '#0b0e1c'; x.fillRect(0, 0, 300, 180);
      for (var i = 0; i < 14; i++) { var lx = ((i * 53 - t * 25) % 340 + 340) % 340 - 20; x.fillStyle = '#ffd76a'; x.fillRect(Math.round(lx), 14 + (i % 3) * 3, 2, 2); }
      x.drawImage(m.cv, 96, 0, 300, 180, 0, 0, 300, 180);
      x.fillStyle = 'rgba(20,24,60,.25)'; x.fillRect(0, 0, 300, 180);
      // 보안관(가운데 좌석), 빌런들은 양옆
      var seat = [[150, 60, 'g_guard', 0]];
      if (full) { var v = D.VILLAINS.concat(D.BOSSES.slice(0, 6)); v.forEach(function (k, i) { var col = i % 11, row = (i / 11) | 0; if (col === 5) return; seat.push([18 + col * 26, 60 + row * 70, D.ENEMIES[k].spr, D.ENEMIES[k].hiker ? 8 + (i % 4) : D.ENEMIES[k].bird ? 10 : 0]); }); }
      seat.forEach(function (s) { var A = L1_ATLAS[s[2]]; if (!A) return; var im = endImg; if (!im.complete) return; var r = A[5] || 1; x.drawImage(im, A[0] + (s[3] % A[4]) * A[2] * r, A[1], A[2] * r, A[3] * r, Math.round(s[0] - A[2] / 2), Math.round(s[1] - A[3] + (((t * 2 + s[0]) | 0) % 9 === 0 ? 1 : 0)), A[2], A[3]); });
      requestAnimationFrame(anim);
    })();
  }
  var endImg = new Image(); endImg.src = 'img/atlas.png?v=6';

  // 반복
  function tick(dt) {
    if (G.phase === 'title') {
      G.t += dt; G.scroll += dt * 150;
      G.enemies.forEach(function (e) { e.fr += dt * 3; if (Math.random() < dt * 0.4) { e.dir = Math.random() < 0.5 ? 2 : 3; e.face = e.dir; } });
      for (var k in G.towers) { var tw = G.towers[k]; tw.ang += dt; if (Math.random() < dt * 0.5) tw.dir = (Math.random() * 4) | 0; }
    } else if (!G.paused && G.phase !== 'intro') {
      var n = G.spd; while (n-- > 0) L1L.step(dt);
    }
    if (G.phase === 'build' || G.phase === 'wave') {
      if (tick.u === undefined || (tick.u += dt) > 0.15 || tick.ph !== G.phase + G.slot) { tick.u = 0; tick.ph = G.phase + G.slot; refresh(); }
    }
  }
  function loop(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    tick(dt); L1D.frame(G.tool && (G.phase === 'build' || G.phase === 'wave') ? hover : null);
    requestAnimationFrame(loop);
  }
  // ── 게임 설명(처음 START 때 한 번, 게임 중엔 ? 단추). 칸마다 실제 게임 그림으로 그 동작을 되풀이해 보여 준다
  var HOW_TXT = [['빌런은 문으로 타서 오른쪽 연결문으로 가요', '연결문을 넘으면 민원, 빨간 램프가 다 켜지면 GAME OVER'],
    ['오른쪽 칸에서 장비를 고르고 바닥을 눌러 놓아요', '폰은 같은 칸을 한 번 더 눌러요', '놓은 장비를 누르면 UP 하거나 팔 수 있어요'],
    ['역 이름 단추를 누르면 문이 열리고 빌런이 타요', '빌런을 붙잡으면 코인이 쌓여요', '마지막 역까지 지키면 CLEAR']];
  $('howIntro').textContent = L('전략 디펜스게임입니다. 인물과 장비를 어디에 놓느냐에 따라 결과가 달라져요. 배치하고 역 이름 단추를 눌러 결과를 본 뒤, 다음 전략을 세워 끝까지 막아 내세요.');
  document.querySelectorAll('#how .step p').forEach(function (p, i) { p.innerHTML = HOW_TXT[i].map(function (s) { return '<span>' + L(s) + '</span>'; }).join(''); });
  var HW = 480, HH = 360, HS = 480 / 256, howRun = false, hMap = null;
  function hE(k) { return k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k); }
  function hL(a, b, k) { return a + (b - a) * Math.max(0, Math.min(1, k)); }
  function hHash(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  // 객차 바탕: 창밖(1구간 산) + 구운 객차 그림 + 문짝. 지도 좌표 그대로(sx, sy 만큼 밀어서)
  function hScene(g, sx, sy, scroll, o, wave, t) {
    var P = L1D.P, T = 32;
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    g.fillStyle = '#121418'; g.fillRect(0, 0, HW, HH);
    g.setTransform(HS, 0, 0, HS, -sx * HS, -sy * HS); g.imageSmoothingEnabled = false;
    if (!hMap) hMap = L1_MAP.bake(0);
    P(0, 3, 640, 26, '#9fd0ef'); P(0, 15, 640, 14, '#cfe8f4');
    g.fillStyle = '#4f7d4c';
    for (var i = Math.floor(scroll / 26) - 1; i < Math.floor((scroll + 640) / 26) + 2; i++) { var X = Math.round(i * 26 - scroll), hh = 6 + hHash(i) * 10; g.beginPath(); g.moveTo(X - 14, 29); g.lineTo(X + 13, 29 - hh); g.lineTo(X + 40, 29); g.fill(); }
    P(0, 27, 640, 2, '#6f665c');
    g.drawImage(hMap.cv, 0, 0);
    hMap.spawns.forEach(function (s) {
      if (s[1] !== 0) return;
      var X = s[0] * T, Y = 3, H = T - 3, w = Math.round((T - 4) / 2 * (1 - o));
      if (w > 0) [0, 1].forEach(function (side) {
        var x0 = side ? X + T - 2 - w : X + 2;
        P(x0, Y, w, H, '#b9c0c8'); P(x0, Y, w, 2, '#e1e6eb'); P(side ? x0 : x0 + w - 1, Y, 1, H, '#7f8790');
        if (w > 6) { P(x0 + (side ? 2 : w - 8), Y + 4, 6, 13, '#5f7f93'); P(x0 + (side ? 3 : w - 7), Y + 5, 2, 9, '#a9c6d6'); }
      });
      if (o > 0.5 && wave && ((t * 4) | 0) % 2) P(X + 12, 0, 8, 2, '#ff9a3a');
    });
    hMap.exits.forEach(function (e) { P(e[0] * T + 10, e[1] * T + 3, 4, 4, wave && ((t * 3) | 0) % 2 ? '#ff3b30' : '#7a2620'); });
  }
  // 빌런 한 명(draw.js drawEnemy 와 같은 프레임 규칙). o: hp(0~1), hit, caught(초), esc(초)
  function hVil(g, type, x, y, dir, t, o) {
    o = o || {}; var def = D.ENEMIES[type], px = x * 32, py = y * 32 + 12, sp = def.spr, P = L1D.P;
    if (o.caught != null) {
      var a = Math.max(0, 1 - Math.max(0, o.caught - 0.5) * 2);
      L1D.shadow(px, py, 16); L1D.spr(sp, 0, px, py + Math.min(6, o.caught * 20), false, a);
      g.globalAlpha = a; P(px - 6, py - 22, 5, 5, '#d7dce2'); P(px + 1, py - 22, 5, 5, '#d7dce2'); P(px - 5, py - 21, 3, 3, '#3a3f46'); P(px + 2, py - 21, 3, 3, '#3a3f46'); P(px - 1, py - 20, 2, 1, '#d7dce2'); g.globalAlpha = 1;
      return;
    }
    var row = dir === 0 ? 0 : dir === 1 ? 1 : 2, f = row * 4 + ((t * 5) | 0) % 4;
    if (o.esc != null) { var u = Math.min(1, o.esc / 0.8); L1D.spr(sp, f, px + u * 18, py, false, 1 - u); return; }
    L1D.shadow(px, py, 14);
    if (def.aura === 'hush') { var ph = (t * 1.3) % 1; g.globalAlpha = 0.45 * (1 - ph); L1D.ring(px, py - 26, 4 + ph * def.ar * 32 * 0.8, '#ffe04a'); g.globalAlpha = 1; }
    L1D.spr(sp, f, px, py, dir === 3);
    if (o.hit > 0) L1D.spr(sp, f, px, py, dir === 3, 0.75, true);
    if (o.hp != null && o.hp < 1) { var hy = py - 46; P(px - 9, hy, 18, 4, '#1b1d21'); P(px - 8, hy + 1, Math.round(16 * Math.max(0, o.hp)), 2, o.hp > 0.5 ? '#7bd14a' : o.hp > 0.25 ? '#f2c744' : '#ff4d3a'); }
  }
  // 장비 한 명(draw.js drawTower 와 같은 프레임 규칙)
  function hTow(type, x, y, dir, t, act) {
    var def = D.TOWERS[type], cx = x * 32 + 16, by = y * 32 + 29, row = dir === 0 ? 0 : dir === 1 ? 1 : 2;
    L1D.shadow(cx, by, 18);
    L1D.spr(def.spr, row * 4 + (act > 0 ? (act > 0.14 ? 2 : 3) : ((t * 1.5 + x) | 0) % 2), cx, by, dir === 3);
  }
  // 화면 앞 그림(상단바 LED 알약, 광고 액자 칸, 노선 표지판 단추, 손가락). 화면 좌표
  function hFont(g, s, maxW, size, fam) { do { g.font = size + 'px ' + fam; } while (g.measureText(s).width > maxW && --size > 8); return size; }
  function hLed(g, x, y, w, h) {
    g.fillStyle = '#7f8790'; g.fillRect(x - 3, y + h, w + 6, 6); g.fillStyle = '#1e2128'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    g.fillStyle = '#0d0e10'; g.fillRect(x, y, w, h); g.fillStyle = '#26180a';
    for (var i = x + 3; i < x + w - 1; i += 4) for (var j = y + 3; j < y + h - 1; j += 4) g.fillRect(i, j, 1, 1);
    g.strokeStyle = '#5a6068'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }
  function hCoins(g, x, y, n) {
    hLed(g, x, y, 112, 38);
    g.fillStyle = '#7a5a10'; g.fillRect(x + 10, y + 10, 18, 18); g.fillStyle = '#ffd84a'; g.fillRect(x + 12, y + 12, 14, 14); g.fillStyle = '#d9a520'; g.fillRect(x + 12, y + 23, 14, 3); g.fillRect(x + 23, y + 12, 3, 14);
    g.font = '24px DOSSaemmul, monospace'; g.textAlign = 'left'; g.fillStyle = '#ff9a2a'; g.shadowColor = 'rgba(255,154,42,.6)'; g.shadowBlur = 6; g.fillText(String(n), x + 36, y + 29); g.shadowBlur = 0;
  }
  function hLamps(g, x, y, lit, n) {
    n = n || 5; hLed(g, x, y, 14 + n * 22, 38);
    for (var i = 0; i < n; i++) {
      var X = x + 10 + i * 22, on = i < lit;
      g.fillStyle = '#000'; g.fillRect(X, y + 10, 18, 18); g.fillStyle = on ? '#ff3b30' : '#3a1714';
      if (on) { g.shadowColor = '#ff3b30'; g.shadowBlur = 12; } g.fillRect(X + 3, y + 13, 12, 12); g.shadowBlur = 0;
    }
  }
  function hSlot(g, x, y, w, h, type, sel) {
    var d = D.TOWERS[type];
    g.fillStyle = sel ? '#8a5c10' : '#7f8790'; g.fillRect(x - 3, y + h, w + 6, 6);
    g.fillStyle = '#1e2128'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    g.fillStyle = sel ? '#ffe9a0' : '#f4f1e6'; g.fillRect(x, y, w, h);
    g.fillStyle = sel ? '#f2c230' : '#c2c8cf'; g.fillRect(x, y, w, 3); g.fillRect(x, y + h - 3, w, 3); g.fillRect(x, y, 3, h); g.fillRect(x + w - 3, y, 3, h);
    L1D.spr(d.spr, 0, x + w / 2, y + h - 40, false, null, false, 1.25);
    var nm = L(d.name); g.fillStyle = '#0052a4'; g.fillRect(x + 8, y + h - 38, w - 16, 18);
    hFont(g, nm, w - 22, 14, 'DOSGothic, monospace'); g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(nm, x + w / 2, y + h - 24);
    g.font = '16px DOSSaemmul, monospace'; var cs = String(d.cost), tw = g.measureText(cs).width;
    g.fillStyle = '#7a5a10'; g.fillRect(x + w / 2 - tw / 2 - 9, y + h - 15, 11, 11); g.fillStyle = '#ffd84a'; g.fillRect(x + w / 2 - tw / 2 - 8, y + h - 14, 9, 9);
    g.fillStyle = '#1b1d21'; g.textAlign = 'left'; g.fillText(cs, x + w / 2 - tw / 2 + 5, y + h - 4);
  }
  function hNext(g, x, y, w, h, st, label) {   // st 0 보통, 1 눌림, 2 꺼짐(운행 중)
    var dy = st === 1 ? 4 : 0;
    if (st !== 1) { g.fillStyle = '#002f63'; g.fillRect(x - 3, y + h, w + 6, 8); }
    g.fillStyle = '#1e2128'; g.fillRect(x - 3, y - 3 + dy, w + 6, h + 6);
    var gr = g.createLinearGradient(0, y + dy, 0, y + h + dy); gr.addColorStop(0, '#2a74c8'); gr.addColorStop(0.5, '#0052a4'); gr.addColorStop(1, '#00428a');
    g.fillStyle = gr; g.fillRect(x, y + dy, w, h); g.fillStyle = '#5e9ae0'; g.fillRect(x, y + dy, w, 2);
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 14, y + dy + h / 2 - 8); g.lineTo(x + 28, y + dy + h / 2); g.lineTo(x + 14, y + dy + h / 2 + 8); g.fill();
    hFont(g, label, w - 44, 20, 'DOSSaemmul, DOSGothic, monospace'); g.textAlign = 'left'; g.fillStyle = '#002f63'; g.fillText(label, x + 36, y + dy + h / 2 + 9); g.fillStyle = '#fff'; g.fillText(label, x + 36, y + dy + h / 2 + 7);
    if (st === 2) { g.fillStyle = 'rgba(70,74,80,.62)'; g.fillRect(x - 3, y - 3, w + 6, h + 14); }
  }
  function hTinfo(g, cx, by, up, sell) {
    var w = 176, h = 74, x = Math.round(cx - w / 2), y = Math.round(by - h);
    g.fillStyle = '#7f8790'; g.fillRect(x - 3, y + h, w + 6, 6); g.fillStyle = '#1e2128'; g.fillRect(x - 3, y - 3, w + 6, h + 6);
    g.fillStyle = '#f4f1e6'; g.fillRect(x, y, w, h); g.fillStyle = '#c2c8cf'; g.fillRect(x, y, w, 3); g.fillRect(x, y + h - 3, w, 3); g.fillRect(x, y, 3, h); g.fillRect(x + w - 3, y, 3, h);
    var nm = L('역무원') + ' Lv.1'; g.fillStyle = '#0052a4'; g.fillRect(x + 6, y + 6, w - 12, 22);
    hFont(g, nm, w - 20, 16, 'DOSSaemmul, DOSGothic, monospace'); g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(nm, cx, y + 23);
    [[x + 8, true, up, '#ffffff', '#d5dade', '#23262c'], [x + w / 2 + 3, false, sell, '#e85a4a', '#9b1c16', '#fff']].forEach(function (b) {
      var bw = w / 2 - 11, bx = b[0], byy = y + 36, bh = 28;
      g.fillStyle = '#1e2128'; g.fillRect(bx - 2, byy - 2, bw + 4, bh + 4);
      var gg = g.createLinearGradient(0, byy, 0, byy + bh); gg.addColorStop(0, b[3]); gg.addColorStop(1, b[4]); g.fillStyle = gg; g.fillRect(bx, byy, bw, bh);
      g.font = '16px DOSSaemmul, monospace'; g.textAlign = 'left';
      var lead = b[1] ? 'UP ' : '', num = b[1] ? String(b[2]) : '+' + b[2], tw = g.measureText(lead).width + 14 + g.measureText(num).width, x0 = bx + (bw - tw) / 2;
      g.fillStyle = b[5]; if (lead) g.fillText('UP', x0, byy + 20);
      var cx0 = x0 + g.measureText(lead).width;
      g.fillStyle = '#7a5a10'; g.fillRect(cx0, byy + 9, 11, 11); g.fillStyle = '#ffd84a'; g.fillRect(cx0 + 1, byy + 10, 9, 9);
      g.fillStyle = b[5]; g.fillText(num, cx0 + 14, byy + 20);
    });
  }
  function hFinger(g, x, y, down) {
    var s = 4; g.save(); g.translate(Math.round(x), Math.round(y));
    if (down) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 20, 0, 6.2832); g.stroke(); g.strokeStyle = 'rgba(255,154,42,.9)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 30, 0, 6.2832); g.stroke(); }
    g.translate(-1.5 * s, down ? 3 : 0);
    var px = function (a, b, w, h, c) { g.fillStyle = c; g.fillRect(a * s, b * s, w * s, h * s); };
    px(-1, -1, 5, 9, '#1e2128'); px(-2, 5, 12, 10, '#1e2128');
    px(0, 0, 3, 8, '#ffffff'); px(-1, 6, 10, 8, '#ffffff');
    px(3, 6, 1, 3, '#c2c8cf'); px(6, 6, 1, 3, '#c2c8cf'); px(-1, 13, 10, 1, '#c2c8cf');
    g.restore();
  }
  function hScr(x, y, sx, sy) { return [(x * 32 - sx) * HS, (y * 32 - sy) * HS]; }

  // 1: 빌런이 문으로 타서 연결문으로 → 넘어가면 민원 도장 + 램프 하나 켜짐
  function howA(g, t) {
    var sx = 384, sy = 8, o = hE((t - 0.6) / 0.4), wave = t > 0.5, k = 0;
    hScene(g, sx, sy, Math.min(t, 0.5) * 40, o, wave, t);
    function dot(x, y) { g.globalAlpha = ((t * 3 + k++) | 0) % 3 === 0 ? 0.85 : 0.45; g.fillStyle = '#ff5a3c'; g.fillRect(Math.round(x * 32 - 1), Math.round(y * 32 - 1), 3, 3); g.globalAlpha = 1; }
    if (t < 1.1) { for (var yy = 1; yy <= 5; yy += 0.5) dot(15.5, yy + 0.5); for (var xx = 16; xx <= 19; xx += 0.5) dot(xx + 0.5, 5.5); }
    if (t >= 1 && t < 2.85) hVil(g, 'preacher', 15.5, hL(0.55, 5.45, (t - 1) / 1.85), 0, t);
    else if (t >= 2.85 && t < 4.45) hVil(g, 'preacher', hL(15.5, 19.5, (t - 2.85) / 1.6), 5.45, 2, t);
    else if (t >= 4.45 && t < 5.25) hVil(g, 'preacher', 19.5, 5.45, 2, t, { esc: t - 4.45 });
    var e = t - 4.45;
    if (e > 0 && e < 1.2) L1D.fx({ k: 'complain', x: 17.9, y: 4.6, t: e, life: 1.2 });
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (e > 0 && e < 0.45) { g.fillStyle = 'rgba(255,40,30,' + Math.min(0.35, 0.45 - e) + ')'; g.fillRect(0, 0, HW, HH); }
    hLamps(g, 14, 14, e > 0 ? 1 : 0);
  }
  // 2: 장비 칸을 누르고 → 바닥을 두 번 눌러 놓기 → 놓은 장비를 누르면 UP·판매 판
  function howB(g, t) {
    var sx = 64, sy = 40, tx = 5, ty = 4;
    hScene(g, sx, sy, 0, 0, false, t);
    var placed = t > 2.25, sel = t > 0.6, picked = t > 3.3 && t < 5.6;
    var c = hScr(tx + 0.5, ty + 0.5, sx, sy);
    if (sel && !placed && t > 1.6) {
      var X = tx * 32, Y = ty * 32, P = L1D.P;
      g.fillStyle = 'rgba(120,230,120,.28)'; g.fillRect(X, Y, 32, 32);
      P(X, Y, 32, 2, '#8ef08e'); P(X, Y + 30, 32, 2, '#8ef08e'); P(X, Y, 2, 32, '#8ef08e'); P(X + 30, Y, 2, 32, '#8ef08e');
      L1D.ring(X + 16, Y + 16, D.TOWERS.staff.r * 32, 'rgba(160,255,160,.8)', true);
    }
    if (picked) L1D.ring(tx * 32 + 16, ty * 32 + 16, D.TOWERS.staff.r * 32, 'rgba(255,255,255,.85)');
    if (placed) hTow('staff', tx, ty, 0, t, 0);
    if (t > 2.25 && t < 2.6) L1D.fx({ k: 'dust', x: tx + 0.5, y: ty + 0.7, t: t - 2.25, life: 0.35 });
    g.setTransform(1, 0, 0, 1, 0, 0);
    // 오른쪽 장비 칸(객차 광고 액자)
    g.fillStyle = '#dfe0d6'; g.fillRect(352, 0, 128, HH); g.fillStyle = '#b9bcb2'; g.fillRect(356, 0, 8, HH); g.fillStyle = '#1e2128'; g.fillRect(352, 0, 4, HH);
    hSlot(g, 374, 30, 96, 140, 'gongik', false);
    hSlot(g, 374, 192, 96, 140, 'staff', sel);
    hCoins(g, 14, 14, placed ? 260 - D.TOWERS.staff.cost : 260);
    if (picked) hTinfo(g, c[0], c[1] - 60, D.TOWERS.staff.up[0], Math.floor(D.TOWERS.staff.cost * 0.7));
    var f;
    if (t < 0.5) f = [hL(250, 422, hE(t / 0.5)), hL(300, 262, hE(t / 0.5))];
    else if (t < 0.8) f = [422, 262];
    else if (t < 1.5) f = [hL(422, c[0], hE((t - 0.8) / 0.7)), hL(262, c[1], hE((t - 0.8) / 0.7))];
    else if (t < 2.5) f = [c[0], c[1]];
    else if (t < 3.1) f = [c[0], hL(c[1], c[1] - 18, hE((t - 2.5) / 0.6))];
    else if (t < 3.6) f = [c[0], c[1] - 18];
    else f = [hL(c[0], 270, hE((t - 3.6) / 0.6)), hL(c[1] - 18, 330, hE((t - 3.6) / 0.6))];
    var down = (t > 0.55 && t < 0.75) || (t > 1.55 && t < 1.75) || (t > 2.15 && t < 2.35) || (t > 3.2 && t < 3.4);
    if (t > 1.55 && t < 2.6) { g.font = '26px DOSSaemmul, monospace'; g.textAlign = 'center'; var n = t > 2.15 ? '2' : '1'; g.fillStyle = '#1e2128'; g.fillText(n, c[0] + 40, c[1] - 26); g.fillStyle = '#ffe04a'; g.fillText(n, c[0] + 38, c[1] - 28); }
    hFinger(g, f[0], f[1], down);
  }
  // 3: 역 이름 단추 → 열차가 서고 문이 열림 → 빌런이 타고 장비가 붙잡아 코인
  function howC(g, t) {
    var sx = 0, sy = 12, o = hE((t - 0.9) / 0.4), wave = t > 0.5;
    var scroll = t < 0.5 ? t * 150 : 75 + (1 - Math.pow(1 - Math.min(1, (t - 0.5) / 0.5), 2)) * 40;
    hScene(g, sx, sy, scroll, o, wave, t);
    var list = [], v1y = hL(0.55, 5.4, (t - 1.3) / 2.0);
    // 역무원(5,2): 호루라기 세 번 → 잡상인 검거
    var shots = [1.85, 2.45, 3.05], sAct = 0, hp1 = 1, hit1 = 0;
    shots.forEach(function (s) { if (t > s && t < s + 0.28) sAct = 0.28 - (t - s); if (t > s + 0.15) { hp1 -= 1 / 3; if (t < s + 0.27) hit1 = 1; } });
    var c1 = t > 3.2 ? t - 3.2 : null, v1c = Math.min(v1y, hL(0.55, 5.4, 1.9 / 2.0));
    // 사회복무요원(7,4): 세 번 휘둘러 취객 검거
    var v2t = t - 2.3, v2x = 3.5, v2y = hL(0.55, 3.6, v2t / 1.26); if (v2t > 1.26) v2x = hL(3.5, 6.0, (v2t - 1.26) / 1.0);
    var swings = [4.0, 4.5, 5.0], gAct = 0, hp2 = 1, hit2 = 0;
    swings.forEach(function (s) { if (t > s && t < s + 0.28) gAct = 0.28 - (t - s); if (t > s) { hp2 -= 1 / 3; if (t < s + 0.12) hit2 = 1; } });
    var c2 = t > 5.05 ? t - 5.05 : null;
    list.push({ y: 2.9, f: function () { hTow('staff', 5, 2, t > 1.6 && t < 3.4 ? 3 : 0, t, sAct); } });
    list.push({ y: 4.9, f: function () { hTow('gongik', 7, 4, t > 3.8 && t < 5.3 ? 3 : 0, t, gAct); } });
    if (t > 1.3 && (c1 == null || c1 < 1)) list.push({ y: v1c + 0.4, f: function () { hVil(g, 'vendor', 3.5, v1c, 0, t, c1 != null ? { caught: c1 } : { hp: hp1, hit: hit1 }); } });
    if (v2t > 0 && (c2 == null || c2 < 1)) list.push({ y: v2y + 0.4, f: function () { hVil(g, 'drunk', v2x, v2y, v2t > 1.26 ? 2 : 0, t, c2 != null ? { caught: c2 } : { hp: hp2, hit: hit2 }); } });
    list.sort(function (a, b) { return a.y - b.y; }).forEach(function (it) { it.f(); });
    shots.forEach(function (s) { var u = (t - s) / 0.15; if (u > 0 && u < 1) L1D.proj({ k: 'note', x: hL(5.5, 3.6, u), y: hL(2.1, v1c - 0.4, u), t: t - s }); });
    swings.forEach(function (s) { if (t > s && t < s + 0.25) L1D.fx({ k: 'swing', x: v2x, y: v2y - 0.6, t: t - s, life: 0.25, c: '#ff7a3a' }); });
    if (c1 != null && c1 < 0.9) L1D.fx({ k: 'coin', x: 3.5, y: v1c - 0.8, t: c1, life: 0.9, v: D.ENEMIES.vendor.pay });
    if (c2 != null && c2 < 0.9) L1D.fx({ k: 'coin', x: v2x, y: v2y - 0.8, t: c2, life: 0.9, v: D.ENEMIES.drunk.pay });
    g.setTransform(1, 0, 0, 1, 0, 0);
    hCoins(g, 14, 14, 210 + (c1 != null ? D.ENEMIES.vendor.pay : 0) + (c2 != null ? D.ENEMIES.drunk.pay : 0));
    hNext(g, 270, 292, 192, 46, t < 0.45 ? 0 : t < 0.7 ? 1 : 2, L(D.STATIONS[0][1]));
    var f = t < 0.4 ? [hL(390, 366, hE(t / 0.4)), hL(250, 316, hE(t / 0.4))] : t < 1.0 ? [366, 316] : [hL(366, 420, hE((t - 1) / 0.5)), hL(316, 380, hE((t - 1) / 0.5))];
    if (t < 1.5) hFinger(g, f[0], f[1], t > 0.45 && t < 0.7);
  }
  function openHow(then) {
    show('how'); howRun = true; document.body.classList.add('howing'); fitHow(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHow); var tok = {}; openHow.tok = tok;
    var cvs = [].slice.call(document.querySelectorAll('#how .step canvas')), t0 = performance.now();
    function frame(now) {
      if (!howRun || openHow.tok !== tok) return;
      var t = Math.max(0, (now - t0) / 1000);
      if (L1D.ready()) [[howA, 6.4], [howB, 6.2], [howC, 6.8]].forEach(function (h, i) { var g = cvs[i].getContext('2d'); L1D.on(g, function () { h[0](g, t % h[1]); }); });
      requestAnimationFrame(frame);
    }
    frame(t0);
    $('howOk').onclick = function () { AU.init(); AU.play('click'); howRun = false; prog.how = 1; save(); hide('how'); document.body.classList.remove('howing'); then(); };
  }
  // 창이 화면 아래로 넘치면 설명 글만 조금씩 줄인다(폰 가로·긴 번역)
  function fitHow() {
    var ps = document.querySelectorAll('#how .step p, #howIntro'), sh = document.querySelector('#how .sheet'); if (!$('how').classList.contains('show')) return;
    var cvs = document.querySelectorAll('#how .step canvas'), h480 = document.documentElement.classList.contains('h480'), ch = 28;
    ps.forEach(function (p) { p.style.fontSize = ''; }); cvs.forEach(function (c) { c.style.height = ''; });
    // 폰 가로: 글자를 줄이기 전에 그림부터 조금 줄인다(그림 높이 28vh → 22vh)
    while (h480 && sh.getBoundingClientRect().bottom > innerHeight - 4 && ch > 22) { ch -= 1; cvs.forEach(function (c) { c.style.height = ch * innerHeight / 100 + 'px'; }); }
    var base = [].map.call(ps, function (p) { return parseFloat(getComputedStyle(p).fontSize); }), k = 1;
    while (sh.getBoundingClientRect().bottom > innerHeight - 4 && k > 0.55) { k -= 0.04; ps.forEach(function (p, i) { p.style.fontSize = Math.max(9, base[i] * k).toFixed(2) + 'px'; }); }
  }
  window.addEventListener('resize', function () { setTimeout(fitHow, 80); });
  function goStage(s) { if (!prog.how) { hide('title'); hide('route'); openHow(function () { startStage(s); }); } else startStage(s); }
  $('bHow').onclick = function () {
    if (howRun || G.phase === 'title') return;
    AU.init(); AU.play('click'); var was = G.paused; G.paused = true;
    openHow(function () { G.paused = was; });
  };

  window.__fk = { openHow: openHow, tick: function (n, dt) { for (var i = 0; i < (n || 1); i++) tick(dt || 1 / 60); L1D.frame(hover); }, G: G, prog: prog, startStage: startStage, toTitle: toTitle, openRoute: openRoute, openDex: openDex, ending: ending };
  toTitle(); refresh();
  requestAnimationFrame(loop);
})();
