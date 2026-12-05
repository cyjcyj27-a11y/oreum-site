// 게임 규칙·입력·움직임. 케이크 층마다 젤리 용수철(눌림·기울기)이 있어 들고 옮기고 내려놓을 때 몽글몽글 흔들린다.
(function () {
  const G = (window.GAME = {});
  const D = window.DATA;
  const S = (G.S = { mode: 'title', si: 0, n: 3, pegs: [[], [], []], tiers: [], held: null, moves: 0, hist: [], time: 0, save: null, stats: null });
  const KEY = 'cakehanoi.save';
  G.load = function () {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    S.save = Object.assign({ un: 1, st: [], best: [], tm: [], how: 0, done: 0 }, s || {});
    // 판 수가 늘어도 기록이 이어지게 칸을 채운다
    const N = D.STAGES.length;
    ['st', 'best', 'tm'].forEach((k) => { const a = S.save[k]; while (a.length < N) a.push(0); });
  };
  G.store = function () { try { localStorage.setItem(KEY, JSON.stringify(S.save)); } catch (e) {} };
  let dims = null, hoverY = 3, clock = 0;
  const pegX = (k) => (k - 1) * D.GAP;
  // ---------- 케이크 세우기 ----------
  function clearTiers() { S.tiers.forEach((t) => { RND.scene.remove(t.g); t.g.traverse((o) => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); }); }); S.tiers = []; }
  function build(si, onPeg) {
    clearTiers();
    const st = D.STAGES[si]; S.si = si; S.n = st.n;
    dims = D.dims(st.n);
    hoverY = D.PLATE_Y + st.n * dims.h + 0.75;
    for (let i = 0; i < st.n; i++) {
      const g = CAKE.tier(st, i, dims.r[i], dims.h);
      g.matrixAutoUpdate = false; RND.scene.add(g);
      S.tiers.push({ g, i, r: dims.r[i], h: dims.h, x: 0, y: 0, z: 0, vx: 0, vy: 0, pvx: 0, pvy: 0, s: 0, vs: 0, bx: 0, vbx: 0, bz: 0, vbz: 0, fly: null });
    }
    S.pegs = [[], [], []];
    for (let i = st.n - 1; i >= 0; i--) S.pegs[onPeg == null ? st.start[i] : onPeg].push(i);
    layout(true);
    RND.theme(st);
    RND.fit(st.n, hoverY);
  }
  // 받침 위 층들의 쉬는 자리(아래 층의 눌림·기울기를 위층이 이어받는다)
  function layout(snap) {
    for (let k = 0; k < 3; k++) {
      let y = D.PLATE_Y, ox = 0;
      S.pegs[k].forEach((i, j) => {
        const t = S.tiers[i];
        t.restX = pegX(k) + ox; t.restY = y; t.peg = k; t.below = j > 0 ? S.tiers[S.pegs[k][j - 1]] : null;
        if (snap) { t.x = t.restX; t.y = t.restY; }
        const sy = 1 + t.s; y += t.h * sy; ox += t.bx * t.h * sy;
      });
    }
  }
  // ---------- 들기·놓기 ----------
  function top(k) { const p = S.pegs[k]; return p.length ? p[p.length - 1] : -1; }
  function lift(k) {
    const i = top(k); if (i < 0) return false;
    S.pegs[k].pop();
    const t = S.tiers[i];
    S.held = { t, from: k, goalX: pegX(k), drag: false, nudge: null };
    t.fly = 'hold'; t.vs += 2.6; t.vbx += (Math.random() - 0.5) * 1.2; // 들 때 쭉 늘어남
    SND.lift(); return true;
  }
  // 날아가는 중이면 바로 내려놓아 다음 입력을 받는다(빠른 손)
  function finishFlight() {
    S.tiers.forEach((t) => { if (t.fly === 'move' || t.fly === 'fall') { t.x = t.dest.x; t.y = t.dest.y; land(t, 2.5); } });
  }
  function place(k, fromUndo) {
    const H = S.held; if (!H) return;
    const t = H.t, ti = top(k);
    if (k !== H.from && ti >= 0 && ti < t.i) { // 큰 케이크를 작은 케이크 위에: 안 됨
      H.nudge = { k, t: 0 }; t.vbx += (k > H.from ? 1 : -1) * 2.2; const tt = S.tiers[ti]; tt.vbx += (k > H.from ? 1.6 : -1.6); tt.vs -= 0.6;
      SND.nope(); UI.oops(); return;
    }
    S.held = null;
    const y = D.PLATE_Y + S.pegs[k].reduce((a, i) => a + S.tiers[i].h, 0);
    t.dest = { k, x: pegX(k), y, from: H.from, undo: !!fromUndo };
    t.fly = 'move';
  }
  function land(t, sp) {
    const k = t.dest.k;
    t.fly = null; t.vy = 0;
    S.pegs[k].push(t.i);
    t.vs -= Math.min(2.8, 0.8 + sp * 0.3); // 철퍼덕 눌림
    t.vbx += (Math.random() - 0.5) * 0.8; t.vbz += (Math.random() - 0.5) * 0.8;
    S.pegs[k].forEach((i, j) => { if (i !== t.i) { const b = S.tiers[i]; const f = 0.35 + 0.08 * j; b.vs -= f; b.vbx += (Math.random() - 0.5) * f; } });
    FX.splat(t.x, t.y, t.r * 0.95, D.STAGES[S.si].bead);
    SND.land(t.i, S.n);
    if (t.dest.k !== t.dest.from) {
      if (t.dest.undo) { S.moves = Math.max(0, S.moves - 1); }
      else { S.moves++; S.hist.push([t.dest.from, k]); }
      UI.hud();
      if (S.pegs[2].length === S.n && S.mode === 'play') win();
    }
    t.dest = null;
  }
  // ---------- 입력 ----------
  G.tapPeg = function (k) {
    if (S.mode !== 'play' || UI.paused) return;
    finishFlight();
    if (!S.held) { if (lift(k)) UI.hud(); }
    else place(k);
  };
  let drag = null;
  G.down = function (px, py) {
    if (S.mode !== 'play' || UI.paused) return;
    SND.unlock();
    const k = RND.pickStand(px, py);
    const had = !!S.held;
    G.tapPeg(k);
    drag = !had && S.held ? { x0: px, y0: py, moved: false } : null;
  };
  G.move = function (px, py) {
    if (!drag || !S.held) return;
    if (!drag.moved && Math.hypot(px - drag.x0, py - drag.y0) > 16) drag.moved = true;
    if (drag.moved) { S.held.drag = true; S.held.goalX = Math.max(-D.GAP - 0.6, Math.min(D.GAP + 0.6, RND.worldX(px, py))); }
  };
  G.up = function (px, py) {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.moved && S.held) { S.held.drag = false; place(RND.pickStand(px, py)); }
  };
  G.undo = function () {
    if (S.mode !== 'play' || UI.paused) return;
    finishFlight();
    if (S.held) { place(S.held.from); return; }
    const h = S.hist.pop(); if (!h) return;
    lift(h[1]); place(h[0], true);
  };
  G.restart = function () { if (S.mode !== 'play') return; G.start(S.si); };
  // ---------- 판 ----------
  G.start = function (si) {
    S.mode = 'play'; S.moves = 0; S.hist = []; S.time = 0; S.held = null; drag = null;
    FX.clear(); build(si);
    if (S.cand) { RND.scene.remove(S.cand); S.cand = null; }
    UI.stageStart(si); UI.hud();
  };
  function win() {
    S.mode = 'clear';
    const n = S.n, opt = D.STAGES[S.si].opt, stars = D.stars(S.moves, opt), sv = S.save, si = S.si;
    const first = !sv.st[si];
    sv.st[si] = Math.max(sv.st[si], stars);
    sv.best[si] = sv.best[si] ? Math.min(sv.best[si], S.moves) : S.moves;
    sv.tm[si] = sv.tm[si] ? Math.min(sv.tm[si], Math.round(S.time)) : Math.round(S.time);
    sv.un = Math.max(sv.un, Math.min(D.STAGES.length, si + 2));
    const last = si === D.STAGES.length - 1;
    if (last) sv.done = 1;
    G.store();
    // 케이크 전체가 한 번 크게 출렁 + 꽃가루
    S.pegs[2].forEach((i, j) => { const t = S.tiers[i]; setTimeout(() => { t.vs -= 1.1; FX.sparkle(t.x, t.y + t.h, t.r); }, j * 70); });
    setTimeout(() => { FX.confetti(pegX(2), hoverY + 1.5, 110); SND.clear(); }, 250);
    if (last) { setTimeout(ending, 900); return; }
    setTimeout(() => UI.clear({ stars, moves: S.moves, min: opt, time: S.time, first }), 1500);
  }
  // 마지막 판: 웨딩 케이크에 초가 하나씩 켜지고 카메라가 한 바퀴
  function ending() {
    S.mode = 'end';
    const t0 = S.tiers[0];
    const c = CAKE.candles(t0.r, t0.h, 5);
    S.cand = c; S.candT = t0; RND.scene.add(c);
    const tp = t0.g.children.find((o) => o.userData.topper); if (tp) tp.visible = false;
    c.userData.flames.forEach((f, k) => setTimeout(() => { f.visible = true; SND.candle(k); FX.sparkle(c.position.x + f.position.x, f.position.y + 0.1, 0.1); }, 600 + k * 380));
    setTimeout(() => { FX.confetti(pegX(2), hoverY + 2, 160); SND.end(); }, 2700);
    S.endT = 0;
    const sv = S.save;
    S.stats = { moves: sv.best.reduce((a, b) => a + b, 0), stars: sv.st.reduce((a, b) => a + b, 0), max: D.STAGES.length * 3, time: sv.tm.reduce((a, b) => a + b, 0) };
    setTimeout(() => UI.ending(), 5200);
  }
  G.toTitle = function () { S.mode = 'title'; S.held = null; FX.clear(); if (S.cand) { RND.scene.remove(S.cand); S.cand = null; } build(0, 0); };
  // ---------- 매 프레임 ----------
  const KS = 240, CS = 7.5, KB = 170, CB = 6;
  function jelly(t, dt) {
    const n = Math.max(1, Math.ceil(dt / (1 / 120))), h = dt / n;
    for (let i = 0; i < n; i++) jelly1(t, h);
  }
  function jelly1(t, dt) {
    // 아래 층이 기울면 위층도 따라가려 한다(물결처럼 전해짐)
    const bt = t.below && !t.fly ? t.below.bx * 0.55 : 0, bzt = t.below && !t.fly ? t.below.bz * 0.55 : 0;
    t.vs += (-KS * t.s - CS * t.vs) * dt; t.s += t.vs * dt;
    t.vbx += (-KB * (t.bx - bt) - CB * t.vbx) * dt; t.bx += t.vbx * dt;
    t.vbz += (-KB * (t.bz - bzt) - CB * t.vbz) * dt; t.bz += t.vbz * dt;
    t.s = Math.max(-0.38, Math.min(0.38, t.s)); t.bx = Math.max(-0.5, Math.min(0.5, t.bx)); t.bz = Math.max(-0.4, Math.min(0.4, t.bz));
  }
  const _m = new THREE.Matrix4(), _sh = new THREE.Matrix4(), _sc = new THREE.Matrix4();
  function apply(t) {
    const sy = 1 + t.s, sxz = 1 / Math.sqrt(sy);
    _m.makeTranslation(t.x, t.y, t.z);
    _sh.set(1, t.bx, 0, 0, 0, 1, 0, 0, 0, t.bz, 1, 0, 0, 0, 0, 1);
    _sc.makeScale(sxz, sy, sxz);
    t.g.matrix.copy(_m).multiply(_sh).multiply(_sc);
    t.g.matrixWorldNeedsUpdate = true;
  }
  G.update = function (dt) {
    clock += dt;
    if (S.mode === 'play' && !UI.paused) { S.time += dt; UI.time(S.time); }
    layout(false);
    const H = S.held;
    S.tiers.forEach((t) => {
      const ox = t.x, oy = t.y;
      if (t.fly === 'hold') {
        let gx = H.drag ? H.goalX : pegX(H.from);
        if (H.nudge) { H.nudge.t += dt; const u = H.nudge.t / 0.34; if (u >= 1) H.nudge = null; else gx = pegX(H.from) + (pegX(H.nudge.k) - pegX(H.from)) * 0.38 * Math.sin(Math.PI * u); }
        t.x += (gx - t.x) * (1 - Math.exp(-dt * (H.drag ? 20 : 15)));
        const gy = hoverY + Math.sin(clock * 4.2) * 0.06;
        t.y += (gy - t.y) * (1 - Math.exp(-dt * 16));
        t.vs += Math.sin(clock * 8.4) * 1.7 * dt; t.vbz += Math.cos(clock * 5.1) * 0.6 * dt; // 들고 있는 동안 숨 쉬듯 말랑
      } else if (t.fly === 'move') {
        t.x += (t.dest.x - t.x) * (1 - Math.exp(-dt * 17));
        t.y += (hoverY - t.y) * (1 - Math.exp(-dt * 14));
        if (Math.abs(t.dest.x - t.x) < 0.09) { t.fly = 'fall'; t.vy = -1.5; }
      } else if (t.fly === 'fall') {
        t.x += (t.dest.x - t.x) * (1 - Math.exp(-dt * 25));
        t.vy -= 38 * dt; t.y += t.vy * dt;
        if (t.y <= t.dest.y) { t.y = t.dest.y; t.x = t.dest.x; land(t, -t.vy); }
      } else {
        t.x += (t.restX - t.x) * (1 - Math.exp(-dt * 30));
        t.y = t.restY;
      }
      // 움직임의 가속도로 젤리를 흔든다: 옆으로 가속하면 반대로 기울고, 위로 들리면 늘어난다
      if (dt > 0) {
        const vx = (t.x - ox) / dt, vy = (t.y - oy) / dt;
        if (t.fly) { const ax = (vx - t.pvx) / dt, ay = (vy - t.pvy) / dt; t.vbx += Math.max(-9, Math.min(9, -ax * 0.0062)); t.vs += Math.max(-5, Math.min(5, ay * 0.0028)); }
        t.pvx = vx; t.pvy = vy;
      }
      jelly(t, dt);
      apply(t);
    });
    if (S.cand && S.candT) { const t = S.candT; S.cand.position.set(t.x + t.bx * t.h, t.y + t.h * t.s, 0); S.cand.userData.flames.forEach((f, k) => { const w = 1 + Math.sin(clock * 22 + k * 2) * 0.12; f.scale.set(0.07 * w, 0.11 / w, 0.07 * w); }); }
    // 받침 고리: 들고 있을 때 갈 수 있는 받침이 빛남
    RND.stands.forEach((s, k) => {
      let want = 0;
      if (S.mode === 'play' && H) { const ti = top(k); want = k === H.from ? 0.25 : (ti < 0 || ti > H.t.i) ? 0.7 : 0; }
      s.glow += (want - s.glow) * Math.min(1, dt * 10);
      s.ring.material.opacity = s.glow * (0.75 + Math.sin(clock * 6) * 0.25);
    });
    // 카메라
    const ct = RND.camTarget || { d: 20, cy: 2 };
    G.cam = G.cam || { d: ct.d, cy: ct.cy };
    G.cam.d += (ct.d - G.cam.d) * Math.min(1, dt * 3); G.cam.cy += (ct.cy - G.cam.cy) * Math.min(1, dt * 3);
    let spin = 0, dk = 1, lx = 0;
    if (S.mode === 'title') spin = Math.sin(clock * 0.25) * 0.28;
    if (S.mode === 'end') {
      // 완성한 케이크 쪽으로 다가가 천천히 돈다
      S.endT += dt; const u = Math.min(1, S.endT / 2.5), e = u * u * (3 - 2 * u);
      lx = pegX(2) * e; dk = 1 - 0.4 * e; spin = e * Math.sin(S.endT * 0.35) * 0.6;
    }
    RND.camPos(G.cam.d * dk, G.cam.cy, spin, lx);
  };
  // ---------- 시작 ----------
  G.init = function () {
    G.load();
    RND.init(document.getElementById('cv'));
    build(0, 0);
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000) * (window.__TS || 1); last = now;
      G.update(dt); FX.update(dt); RND.render(); RND.perf(dt);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    // 시험 손잡이
    window.__ck = { S, G, pegX, lift, place, finishFlight };
  };
  G.solveStep = null;
})();
