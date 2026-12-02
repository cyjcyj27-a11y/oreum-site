// 시장바닥 본체: 할매 조작·공격·무쌍기, 카메라, 골목 진행, 동전·먹을 것, HUD
(function () {
  const G = (window.GAME = {});
  const $ = (id) => document.getElementById(id);
  const ZS = () => DATA.ZONES;
  const KEY = 'halmae.save';
  G.save = null;
  G.defSave = () => ({ zone: 0, coins: 0, up: { pow: 0, hp: 0, spd: 0, mus: 0, coin: 0 }, weps: ['glove'], wep: 'glove', ko: 0, saved: 0, time: 0, deaths: 0, hits: 0, maxCombo: 0, clear: 0 });
  G.load = function () { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.up) return Object.assign(G.defSave(), s); } catch (e) {} return null; };
  G.store = function () { try { localStorage.setItem(KEY, JSON.stringify(G.save)); } catch (e) {} };

  // ---------- 바탕 ----------
  let scene, cam, hal, wepMesh = null, clock, running = false, paused = false;
  const H = { x: 0, z: -3, vx: 0, vz: 0, yaw: Math.PI, hp: 100, maxhp: 100, mus: 0, st: 'idle', t: 0, combo: 0, queue: false, inv: 0, hurtT: 0, ph: 0, dodgeX: 0, dodgeZ: 0, musT: 0, musHit: 0, hitDone: false };
  G.H = H;
  const CAM = { yaw: 0, pitch: 0.72, dist: 8.2, ox: 0, shake: 0, lastHand: -9, intro: null };
  const RUN = { zone: 0, killed: 0, spawned: 0, boss: null, phase: 'fight', combo: 0, comboT: 0, spawnT: 0, slow: 1, slowT: 0, stopT: 0, t: 0, koShown: 0, sinceHit: 0 };
  G.RUN = RUN;
  let coins = [], foods = [], coinIM = null;

  G.init = function () {
    const cv = $('cv');
    RND.init(cv); scene = RND.scene; cam = RND.camera;
    MKT.build(scene);
    MOBS.init(scene); FX.init(scene);
    hal = DOLL.halmae(); scene.add(hal);
    // 발밑 노란 고리(사람 많을 때 할매 찾기)
    G.foot = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 36), new THREE.MeshBasicMaterial({ color: '#ffe92e', transparent: true, opacity: 0.75, depthWrite: false }));
    G.foot.rotation.x = -Math.PI / 2; G.foot.position.y = 0.03; G.foot.renderOrder = 2; scene.add(G.foot);
    const cg = CLAY.rcyl(0.16, 0.16, 0.04, 0.02, 18, 0.002, 700);
    coinIM = new THREE.InstancedMesh(cg, CLAY.mat('#f4c22a', { rough: 0.18, ns: 0, metal: 0.6 }), 80); coinIM.count = 0; coinIM.castShadow = true; coinIM.frustumCulled = false; scene.add(coinIM);
    MOBS.onKO = onKO; MOBS.onLand = (m) => { FX.dust(m.x, m.z, 4); SND.play('land', 0.5); };
    BOSS.ctx = { scene, hal: () => H, hurt: hurtHal, fx: FX, sfx: (n) => SND.play(n), say: (t) => UI.say(t), shake: (a) => { CAM.shake = Math.max(CAM.shake, a); }, summon: (n) => { for (let i = 0; i < n; i++) spawnOne(true); } };
    IN.bindTouch();
    clock = new THREE.Clock();
    G.save = G.load();
    UI.init();
    titleScene();
    G.readyAt = performance.now();
    requestAnimationFrame(loop);
  };

  // ---------- 처음 화면 장면 ----------
  function titleScene() {
    H.x = 0; H.z = -4; H.yaw = 0; RUN.phase = 'title';
    hal.position.set(H.x, 0, H.z); hal.rotation.y = 0;
    setWeapon('pa');
    // 뒤에서 몰려오는 상인들(제자리 걸음)
    MOBS.clear(); MOBS.prepare(['veg_m', 'veg_f', 'snack_f', 'fish_m']);
    const ks = ['veg_m', 'veg_f', 'snack_f', 'fish_m'];
    for (let i = 0; i < 14; i++) { const m = MOBS.spawn(ks[i % 4], -3.2 + (i % 5) * 1.6 + (Math.random() - 0.5) * 0.5, H.z - 6 - Math.floor(i / 5) * 1.8 - Math.random() * 0.6, H.x, H.z); m.title = true; }
  }
  G.titleScene = titleScene;

  // ---------- 무기 ----------
  function wepInfo(id) { return DOLL.WEP.find((w) => w.id === id) || DOLL.WEP[0]; }
  G.wepInfo = wepInfo;
  function setWeapon(id) {
    if (wepMesh) { wepMesh.parent.remove(wepMesh); wepMesh = null; }
    { wepMesh = DOLL.weapon(id); (wepMesh.userData.onBody ? hal : hal.userData.handR).add(wepMesh); }
    H.wep = id;
  }
  G.setWeapon = setWeapon;
  G.cycleWeapon = function () {
    const ws = G.save.weps; if (ws.length < 2) return;
    const i = (ws.indexOf(G.save.wep) + 1) % ws.length; G.save.wep = ws[i]; setWeapon(ws[i]); SND.play('click');
    UI.toast(wepInfo(ws[i]).name); UI.hud(true);
  };

  // ---------- 판 시작 ----------
  G.start = function (fresh) {
    if (fresh || !G.save) G.save = G.defSave();
    const S = G.save;
    if (S.zone >= 8) S.zone = 0;
    // 지난 골목 셔터는 열어 둔다
    MKT.shutters.forEach((sh, i) => { sh.position.y = i < S.zone ? 5.2 : 0; sh.visible = i >= S.zone; });
    startZone(S.zone);
    setWeapon(S.wep);
    running = true; paused = false;
    document.body.classList.add('playing'); document.body.classList.remove('paused');
    SND.battle();
    IN.lock();
  };
  function startZone(i) {
    const zs = ZS(); MOBS.clear(); RUN.zone = i; RUN.killed = 0; RUN.spawned = 0; RUN.phase = 'fight'; RUN.spawnT = 0; RUN.koShown = 0;
    BOSS.remove(); MOBS.clear(); FX.clear(); clearPick();
    const S = G.save;
    H.maxhp = 100 + 25 * S.up.hp; H.hp = H.maxhp; H.mus = Math.min(H.mus, 100); H.st = 'idle'; H.inv = 1.5;
    const z0 = i < 7 ? MKT.zoneZ(i)[0] : MKT.PLAZA.z0 + 2;
    H.x = 0; H.z = z0 - 9; H.yaw = Math.PI; CAM.yaw = 0; CAM.pitch = 0.72;
    MOBS.prepare(zs[i].mobs);
    // 미리 몇 명
    for (let k = 0; k < 10; k++) spawnOne();
    UI.zoneIntro(i);
    UI.hud(true);
  }
  G.startZone = startZone;

  // ---------- 상인 부르기 ----------
  function spawnOne(near) {
    const zs = ZS(), zone = zs[RUN.zone];
    const key = zone.mobs[(Math.random() * zone.mobs.length) | 0];
    let x, z;
    if (RUN.zone < 7) {
      const [z0, z1] = MKT.zoneZ(RUN.zone);
      // 할매 앞뒤 6~18m 안 가게 안쪽에서 걸어 나옴
      for (let k = 0; k < 6; k++) {
        const dz = (Math.random() < 0.7 ? -1 : 1) * (6 + Math.random() * 12);
        z = Math.min(z0 - 1, Math.max(z1 + 1, H.z + dz));
        if (Math.abs(z - H.z) > 4) break;
      }
      x = (Math.random() < 0.5 ? -1 : 1) * (MKT.HW + 1.3);
      if (near) { const a = Math.random() * 6.28; x = H.x + Math.sin(a) * 7; z = H.z + Math.cos(a) * 7; }
    } else {
      const P = MKT.PLAZA, a = Math.random() * 6.28, r = near ? 7 : 11 + Math.random() * 5;
      x = Math.max(-P.hw + 0.5, Math.min(P.hw - 0.5, H.x + Math.sin(a) * r)); z = Math.max(P.z1 + 7, Math.min(P.z0 - 1, H.z + Math.cos(a) * r));
    }
    MOBS.spawn(key, x, z, H.x, H.z, RUN.zone);
    RUN.spawned++;
  }

  // ---------- KO ----------
  function onKO(m) {
    const S = G.save;
    RUN.killed++; S.ko++;
    SND.play('ko', 0.6);
    // 동전
    const n = 1 + (Math.random() < 0.35 ? 1 : 0) + (Math.random() < 0.08 ? 3 : 0);
    for (let i = 0; i < n; i++) dropCoin(m.x, m.z, Math.random() < 0.15 ? 500 : 100);
    if (Math.random() < 0.06 + (H.hp < H.maxhp * 0.4 ? 0.08 : 0)) dropFood(m.x, m.z);
    if (Math.floor(S.ko / 100) > Math.floor((S.ko - 1) / 100)) UI.bigKO(Math.floor(S.ko / 100) * 100);
  }
  function dropCoin(x, z, v) {
    const a = Math.random() * 6.28, s = 1.5 + Math.random() * 2;
    coins.push({ x, z, y: 0.5, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: 5 + Math.random() * 2, v, t: 0, r: Math.random() * 6 });
  }
  function dropFood(x, z) {
    const f = DATA.FOODS[(Math.random() * DATA.FOODS.length) | 0];
    const P = new DOLL.Parts();
    if (f.ko === '귤') P.add(CLAY.ball(0.16, 12, 0.01, 710), f.c, 0, 0.16, 0);
    else if (f.ko === '시식 떡') { P.add(CLAY.rbox(0.3, 0.12, 0.3, 0.05, 0.004, 711), '#f6a8c0', 0, 0.06, 0); P.add(CLAY.rcyl(0.01, 0.01, 0.25, 0.004, 4, 0, 712), '#c8a060', 0.05, 0.2, 0, 0.3, 0, 0); }
    else { P.add(CLAY.rcyl(0.09, 0.09, 0.5, 0.03, 12, 0.003, 713), '#1f2a1f', 0, 0.09, 0, 0, 0, Math.PI / 2); P.add(CLAY.rcyl(0.075, 0.075, 0.51, 0.02, 12, 0, 714), '#f4f1e6', 0, 0.09, 0, 0, 0, Math.PI / 2); }
    const m = new THREE.Mesh(P.build(), DOLL.vmat()); m.castShadow = true; m.position.set(x, 0, z); scene.add(m);
    foods.push({ m, f, x, z, t: 0 });
  }
  function clearPick() { coins.length = 0; foods.forEach((o) => scene.remove(o.m)); foods.length = 0; }
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
  function updPick(dt) {
    const S = G.save, mult = 1 + 0.2 * S.up.coin;
    let n = 0;
    for (let i = coins.length - 1; i >= 0; i--) {
      const c = coins[i]; c.t += dt;
      const dx = H.x - c.x, dz = H.z - c.z, d = Math.hypot(dx, dz);
      if (c.t > 0.5 && d < 3.2) { const k = Math.min(1, dt * 9); c.x += dx * k; c.z += dz * k; c.y += (0.8 - c.y) * k; }
      else { c.vy -= 18 * dt; c.x += c.vx * dt; c.z += c.vz * dt; c.y += c.vy * dt; if (c.y < 0.08) { c.y = 0.08; c.vy *= -0.4; c.vx *= 0.7; c.vz *= 0.7; } }
      if (c.t > 0.5 && d < 0.5) { S.coins += Math.round(c.v * mult / 100); coins.splice(i, 1); SND.play('coin', 0.5); UI.hudCoin(); continue; }
      if (c.t > 14) { coins.splice(i, 1); continue; }
      c.r += dt * 6;
      _e.set(Math.PI / 2, c.r, 0); _q.setFromEuler(_e); const sc = c.v >= 500 ? 1.35 : 1;
      _m4.compose(_v.set(c.x, c.y + 0.12, c.z), _q, _s.set(sc, sc, sc)); if (n < 80) coinIM.setMatrixAt(n++, _m4);
    }
    coinIM.count = n; coinIM.instanceMatrix.needsUpdate = true;
    for (let i = foods.length - 1; i >= 0; i--) {
      const o = foods[i]; o.t += dt; o.m.rotation.y += dt * 2; o.m.position.y = 0.1 + Math.abs(Math.sin(o.t * 3)) * 0.15;
      if (Math.hypot(H.x - o.x, H.z - o.z) < 0.8) { H.hp = Math.min(H.maxhp, H.hp + o.f.heal); scene.remove(o.m); foods.splice(i, 1); SND.play('eat'); FX.pop(H.x, 1.6, H.z, o.f.name, 'heal'); continue; }
      if (o.t > 25) { scene.remove(o.m); foods.splice(i, 1); }
    }
  }

  // ---------- 할매가 맞음 ----------
  function hurtHal(dmg, fx, fz) {
    if (H.inv > 0 || H.st === 'dodge' || H.st === 'musou' || H.st === 'dead' || RUN.phase !== 'fight' && RUN.phase !== 'boss') return;
    H.hp -= dmg; H.inv = 0.45; RUN.sinceHit = 0;
    const dx = H.x - fx, dz = H.z - fz, d = Math.hypot(dx, dz) || 1;
    H.vx = dx / d * 3.5; H.vz = dz / d * 3.5;
    if (dmg >= 8 || H.st === 'idle') { H.st = 'hurt'; H.t = 0; }
    SND.play('hurt', Math.min(1, 0.4 + dmg / 15)); CAM.shake = Math.max(CAM.shake, 0.15 + dmg / 60);
    UI.hurtFlash();
    if (H.hp <= 0) { H.hp = 0; H.st = 'dead'; H.t = 0; RUN.phase = 'dead'; G.save.deaths++; G.store(); SND.play('boom', 0.5); setTimeout(() => UI.gameOver(), 1400); }
  }

  // ---------- 공격 ----------
  function softTarget(reach) {
    let best = null, bd = 1e9;
    const consider = (x, z) => { const dx = x - H.x, dz = z - H.z, d = Math.hypot(dx, dz); if (d > reach + 1.6) return; let a = Math.atan2(dx, dz) - H.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > 1.1 && d > 1.2) return; const sc = d + Math.abs(a) * 1.2; if (sc < bd) { bd = sc; best = Math.atan2(dx, dz); } };
    for (const m of MOBS.list) if (m.st !== 'fly' && m.st !== 'flat' && m.st !== 'gone') consider(m.x, m.z);
    if (BOSS.cur && !BOSS.cur.dead) consider(BOSS.cur.x, BOSS.cur.z);
    return best;
  }
  function powMul() { return 1 + 0.15 * G.save.up.pow; }
  function strike(reach, arc, dmg, kb, launch, big) {
    const w = wepInfo(H.wep);
    if (wepMesh && wepMesh.userData.flop) wepMesh.userData.wob = 1;
    let n = MOBS.hitArc(H.x, H.z, H.yaw, reach, arc, dmg, kb, launch, (m) => { FX.hit(m.x, 1.1, m.z, big); });
    const b = BOSS.cur;
    if (b && !b.dead) {
      const dx = b.x - H.x, dz = b.z - H.z, d = Math.hypot(dx, dz); let a = Math.atan2(dx, dz) - H.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
      if (d < reach + b.r + 0.2 && (Math.abs(a) < arc / 2 + 0.3 || d < b.r + 0.8)) { if (BOSS.damage(dmg * 0.9, dx / (d || 1), dz / (d || 1))) { n++; FX.hit(b.x, 1.6, b.z, true); UI.hudBoss(); if (b.dead) bossDown(); } }
    }
    // 소품
    for (const p of MKT.props) {
      const dx = p.m.position.x - H.x, dz = p.m.position.z - H.z, d = Math.hypot(dx, dz);
      if (d < reach + 0.3) { let a = Math.atan2(dx, dz) - H.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < arc / 2 + 0.2) kickProp(p, dx / (d || 1), dz / (d || 1), launch ? 9 : 6); }
    }
    const mus = H.st === 'musou';
    if (n > 0) {
      SND.play(w.snd, big ? 1 : 0.8);
      RUN.combo += n; RUN.comboT = 2.2; G.save.hits += n; if (RUN.combo > G.save.maxCombo) G.save.maxCombo = RUN.combo;
      H.mus = Math.min(100, H.mus + n * (1.3 + 0.26 * G.save.up.mus) * (big ? 1.4 : 1));
      RUN.stopT = big ? 0.07 : 0.035; CAM.shake = Math.max(CAM.shake, big ? 0.22 : 0.08);
      const words = { puk: ['퍽!', '팍!'], flap: ['철썩!', '찰싹!'], swish: ['휙!', '팍!'], slap: ['찰싹!', '착!'], tok: ['딱!', '톡!'], rustle: ['바스락!', '퍽!'], clang: ['깡!', '땡!'], boing: ['뿅!', '물컹!'], clatter: ['덜컹!', '쾅!'] }[w.snd];
      if (Math.random() < (big ? 1 : 0.35)) FX.pop(H.x + Math.sin(H.yaw) * reach * 0.7, 1.7, H.z + Math.cos(H.yaw) * reach * 0.7, T(words[(Math.random() * 2) | 0]), big ? 'big' : '');
      UI.combo(RUN.combo);
    } else if (!mus) SND.play('whiff', 0.7);
    return n;
  }
  function kickProp(p, nx, nz, sp) { p.v.set(nx * sp, 4 + Math.random() * 3, nz * sp); p.w = 8 + Math.random() * 6; p.ax.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize(); p.air = true; }
  function updProps(dt, open) {
    for (const p of MKT.props) {
      if (!p.air) {
        // 날아온 상인에 부딪힘
        for (const m of MOBS.list) if (m.st === 'fly' && m.y < 1.2) { const dx = p.m.position.x - m.x, dz = p.m.position.z - m.z, d = Math.hypot(dx, dz); if (d < 0.7) { kickProp(p, dx / (d || 1), dz / (d || 1), 5); break; } }
        continue;
      }
      p.v.y -= 20 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotateOnWorldAxis(p.ax, p.w * dt);
      if (p.m.position.y <= 0) { p.m.position.y = 0; if (Math.abs(p.v.y) > 2) { p.v.y *= -0.35; p.v.x *= 0.6; p.v.z *= 0.6; p.w *= 0.6; SND.play('land', 0.3); } else { p.air = false; p.v.set(0, 0, 0); p.m.rotation.x = p.m.rotation.z = 0; } }
      const c = MKT.clamp({ x: p.m.position.x, z: p.m.position.z }, open + 1, 0.3); p.m.position.x = c.x; p.m.position.z = c.z;
    }
  }

  // ---------- 보스 ----------
  function bossIn() {
    const zone = ZS()[RUN.zone];
    let bx = 0, bz;
    if (RUN.zone < 7) bz = Math.max(MKT.zoneZ(RUN.zone)[1] + 3, H.z - 13); else bz = MKT.PLAZA.z1 + 9;
    BOSS.make(zone, scene, bx, bz);
    RUN.phase = 'boss';
    CAM.intro = { t: 0, T: 2.4 };
    UI.bossIntro(zone);
    UI.hudBoss();
    SND.play('gong');
  }
  function bossDown() {
    const b = BOSS.cur;
    RUN.phase = 'clear'; RUN.slow = 0.25; RUN.slowT = 1.6;
    SND.play('boom'); CAM.shake = 0.5;
    FX.ring(b.x, b.z, 6, '#fff2b0'); FX.burst(b.x, 1.5, b.z, 'hit', 24);
    for (let i = 0; i < 18; i++) dropCoin(b.x, b.z, 500);
    // 남은 상인들은 같이 날아감
    MOBS.list.forEach((m) => { if (m.st !== 'fly' && m.st !== 'flat') MOBS.damage(m, 9999, Math.sign(m.x - b.x) || 1, Math.sign(m.z - b.z) || 1, 1.5, true); });
    // 보스 날려 보내기
    b.st = 'down'; b.flyT = 0;
    const S = G.save, zone = ZS()[RUN.zone];
    S.saved += zone.val;
    setTimeout(() => {
      if (zone.wep && S.weps.indexOf(zone.wep) < 0) S.weps.push(zone.wep);
      S.zone = RUN.zone + 1; S.clear = Math.max(S.clear, S.zone);
      G.store();
      if (RUN.zone === 7) { UI.ending(); return; }
      UI.zoneClear(RUN.zone, zone);
    }, 2600);
  }
  G.nextZone = function () {
    const S = G.save;
    const sh = MKT.shutters[RUN.zone];
    if (sh) { RUN.shutter = { sh, t: 0 }; SND.play('shutter'); }
    const nw = ZS()[RUN.zone].wep;
    if (nw && S.weps.indexOf(nw) >= 0) { S.wep = nw; setWeapon(nw); setTimeout(() => { UI.banner(T('새 무기'), wepInfo(nw).name); SND.play('fanfare'); }, 400); }
    BOSS.remove();
    RUN.phase = 'walk'; // 셔터 넘어가기 전까지 상인 없음
    RUN.walkTo = RUN.zone + 1;
    G.store();
    UI.hud(true);
    IN.lock();
  };

  // ---------- 매 프레임 ----------
  function loop() {
    requestAnimationFrame(loop);
    let dt = Math.min(0.05, clock.getDelta());
    perf(dt);
    if (RUN.phase === 'title') { titleUpdate(dt); RND.render(); return; }
    if (!running || paused) { RND.render(); return; }
    // 멈칫(타격감)·느린 화면
    if (RUN.stopT > 0) { RUN.stopT -= dt; dt *= 0.08; }
    if (RUN.slowT > 0) { RUN.slowT -= dt; dt *= RUN.slow; } else RUN.slow = 1;
    G.save.time += dt;
    IN.read();
    const open = RUN.phase === 'walk' ? RUN.walkTo : RUN.zone;
    updHal(dt, open);
    if (RUN.phase === 'fight' || RUN.phase === 'boss') {
      const zone = ZS()[RUN.zone];
      const cap = RND.low ? 26 : 36;
      RUN.spawnT -= dt;
      const want = RUN.phase === 'boss' ? Math.min(cap, 14) : cap;
      if (RUN.phase === 'fight' && RUN.spawned >= zone.quota) { /* 다 불렀음 */ }
      else if (MOBS.alive() < want && RUN.spawnT <= 0) { spawnOne(); RUN.spawnT = RUN.phase === 'boss' ? 0.9 : 0.18; }
      if (RUN.phase === 'fight' && RUN.killed >= zone.quota) bossIn();
    }
    MOBS.update(dt, H.x, H.z, hurtHal, open);
    BOSS.update(dt, open);
    if (BOSS.cur && BOSS.cur.st === 'down') bossFly(dt);
    updProps(dt, open);
    updPick(dt);
    FX.update(dt);
    if (RUN.comboT > 0) { RUN.comboT -= dt; if (RUN.comboT <= 0) { RUN.combo = 0; UI.combo(0); } }
    if (RUN.shutter) { const s = RUN.shutter; s.t += dt; s.sh.position.y = Math.min(5.2, s.t * 2.2); if (s.t > 2.6) { s.sh.visible = false; RUN.shutter = null; } }
    if (RUN.phase === 'walk') {
      const nz = RUN.walkTo < 7 ? MKT.zoneZ(RUN.walkTo)[0] - 2 : MKT.PLAZA.z0 - 3;
      UI.arrow(true);
      if (H.z < nz) { UI.arrow(false); startZoneKeep(RUN.walkTo); }
    }
    updCam(dt);
    FX.updatePops(dt, cam);
    UI.hud(false);
    RND.follow(_v.set(H.x, 0, H.z));
    RND.render();
  }
  function startZoneKeep(i) {
    // 걸어 들어온 자리에서 바로 이어 시작(할매 자리는 그대로)
    const x = H.x, z = H.z, yaw = H.yaw, cy = CAM.yaw, hp = H.hp;
    startZone(i); H.x = x; H.z = z; H.yaw = yaw; CAM.yaw = cy; H.hp = Math.max(hp, H.maxhp * 0.6);
  }
  function bossFly(dt) {
    const b = BOSS.cur; b.flyT += dt;
    const t = b.flyT;
    b.root.position.set(b.x, Math.max(0, 9 * t - 6 * t * t) , b.z - t * 4);
    b.root.rotation.x = -t * 6;
    if (t > 1.6) { b.root.visible = false; }
  }

  function titleUpdate(dt) {
    const t = performance.now() / 1000;
    hal.position.set(H.x, 0, H.z); hal.rotation.y = 0.0; if (G.foot) G.foot.visible = false;
    const u = hal.userData;
    poseIdle(u, t);
    const a = Math.sin(t * 0.15) * 0.35;
    cam.position.set(H.x + Math.sin(a) * 3.4 + 0.4, 1.5, H.z + Math.cos(a) * 3.4);
    cam.lookAt(H.x + 1.1, 1.32, H.z);
    RND.follow(_v.set(H.x, 0, H.z));
    for (const m of MOBS.list) { m.ph += dt * 7; m.yaw = Math.atan2(H.x - m.x, H.z - m.z); }
    MOBS.draw();
  }
  function poseIdle(u, t) {
    u.body.position.y = Math.sin(t * 2) * 0.01; u.body.rotation.set(0, 0, 0);
    u.hipL.rotation.x = u.hipR.rotation.x = 0;
    u.shR.rotation.set(-0.35 + Math.sin(t * 2) * 0.05, 0, 0.12); u.shL.rotation.set(-0.2, 0, -0.12);
    u.head.rotation.set(0, Math.sin(t * 0.7) * 0.15, 0);
  }

  // ---------- 할매 움직임 ----------
  function updHal(dt, open) {
    const S = G.save, w = wepInfo(H.wep), spd = w.spd;
    H.t += dt; H.inv = Math.max(0, H.inv - dt); RUN.sinceHit += dt;
    const look = IN.takeLook();
    if (!CAM.intro) { CAM.yaw -= look[0]; CAM.pitch = Math.max(0.12, Math.min(1.05, CAM.pitch + look[1])); if (look[0] || look[1]) CAM.lastHand = performance.now() / 1000; }
    // 입력 → 화면 기준 방향
    const cy = CAM.yaw, fx = -Math.sin(cy), fz = -Math.cos(cy), rx = Math.cos(cy), rz = -Math.sin(cy);
    let mx = rx * IN.mx + fx * -IN.mz, mz = rz * IN.mx + fz * -IN.mz; const ml = Math.hypot(mx, mz);
    if (ml > 1) { mx /= ml; mz /= ml; }
    const moving = ml > 0.1;
    const SP = 4.6 * (1 + 0.07 * S.up.spd);
    const dead = H.st === 'dead';
    // 행동 입력
    if (!dead && RUN.phase !== 'clear') {
      if (IN.take('wep') && H.st === 'idle') G.cycleWeapon();
      if (IN.take('musou') && H.mus >= 100 && H.st !== 'musou') { H.st = 'musou'; H.t = 0; H.mus = 0; H.musHit = 0; H.musSnd = 0; RUN.slow = 0.3; RUN.slowT = 0.45; SND.play('musou'); UI.musou(wepInfo(H.wep).move); CAM.shake = 0.3; }
      if (IN.take('dodge') && (H.st === 'idle' || H.st === 'atk' || H.st === 'hurt') ) { H.st = 'dodge'; H.t = 0; const dx = moving ? mx : Math.sin(H.yaw), dz = moving ? mz : Math.cos(H.yaw); const dl = Math.hypot(dx, dz) || 1; H.dodgeX = dx / dl; H.dodgeZ = dz / dl; H.yaw = Math.atan2(H.dodgeX, H.dodgeZ); SND.play('dodge'); }
      const atk = IN.take('atk') || (IN.atkHeld && H.st === 'idle');
      if (atk) {
        if (H.st === 'idle' || (H.st === 'hurt' && H.t > 0.2)) { H.st = 'atk'; H.t = 0; H.combo = 0; H.hitDone = false; const tg = softTarget(w.reach); if (tg != null) H.yaw = tg; }
        else if (H.st === 'atk') H.queue = true;
      }
      if (IN.take('heavy') && (H.st === 'idle' || H.st === 'atk' && H.hitDone)) { H.st = 'heavy'; H.t = 0; H.hitDone = false; H.queue = false; }
    }
    // 상태
    let vx = 0, vz = 0;
    const u = hal.userData;
    let armR = 0, armL = 0, armRz = 0.12, lean = 0, twist = 0, legA = 0, bodyY = 0, spin = 0;
    const T1 = 0.1 / spd, T2 = 0.16 / spd, T3 = 0.36 / spd;
    if (H.st === 'idle' || H.st === 'hurt') {
      if (H.st === 'hurt') { if (H.t > 0.3) H.st = 'idle'; lean = -0.3; vx = H.vx; vz = H.vz; H.vx *= Math.pow(0.01, dt); H.vz *= Math.pow(0.01, dt); }
      else if (moving) {
        vx = mx * SP; vz = mz * SP;
        const want = Math.atan2(mx, mz); let da = want - H.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); H.yaw += da * Math.min(1, dt * 12);
        H.ph += dt * SP * 3.2 * Math.min(1, ml);
      }
      const s = Math.sin(H.ph) * (moving ? 1 : 0);
      legA = s * 0.75; armR = -s * 0.6 - 0.15; armL = s * 0.6 - 0.1; bodyY = Math.abs(Math.cos(H.ph)) * 0.05 * (moving ? 1 : 0);
      twist = s * 0.08 * (moving ? 1 : 0);
      if (!moving && H.st === 'idle') { const t = performance.now() / 1000; armR = -0.35 + Math.sin(t * 2) * 0.04; armL = -0.2; bodyY = Math.sin(t * 2) * 0.008; }
    } else if (H.st === 'atk') {
      const c = H.combo, last = c === 3;
      const tt = H.t;
      const sideA = c % 2 === 0 ? 1 : -1;
      if (tt < T1) { const f = tt / T1; armR = -1.4 - f * 0.8; armRz = 0.12 + sideA * 1.0 * f; twist = sideA * 0.45 * f; }
      else if (tt < T2) { const f = (tt - T1) / (T2 - T1); armR = -2.2 + f * 0.9; armRz = 0.12 + sideA * (1.0 - f * 2.2); twist = sideA * (0.45 - f * 1.0); lean = 0.15; }
      else { armR = -1.3; armRz = 0.12 - sideA * 1.2; twist = -sideA * 0.55; lean = 0.1; }
      if (last) { armR -= 0.4; }
      if (tt < T2) { vx = Math.sin(H.yaw) * 3.4; vz = Math.cos(H.yaw) * 3.4; }
      if (!H.hitDone && tt >= T1) {
        H.hitDone = true;
        const big = last;
        strike(w.reach * (big ? 1.15 : 1), w.arc * (big ? 1.3 : 1), (big ? 16 : 9) * w.pow * powMul(), big ? 1.4 : 1, big, big);
        if ((H.wep === 'tteok' || H.wep === 'glove') && wepMesh) wepMesh.userData.wob = 1;
      }
      if (moving && tt > T2) { const want = Math.atan2(mx, mz); let da = want - H.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); H.yaw += da * Math.min(1, dt * 6); }
      if (tt > T3 * (last ? 1.5 : 1)) {
        if (H.queue && !last) { H.combo++; H.t = 0; H.hitDone = false; H.queue = false; const tg = softTarget(w.reach); if (tg != null) H.yaw = tg; else if (moving) H.yaw = Math.atan2(mx, mz); }
        else { H.st = 'idle'; H.queue = false; }
      }
    } else if (H.st === 'heavy') {
      const tw = 0.32 / spd;
      if (H.t < tw) { armR = -1.0; armRz = 1.6 * (H.t / tw); twist = 0.9 * (H.t / tw); lean = -0.1; }
      else { const f = Math.min(1, (H.t - tw) / 0.35); spin = f * Math.PI * 2; armR = -1.6; armRz = 1.4; lean = 0.15; }
      if (!H.hitDone && H.t >= tw + 0.08) { H.hitDone = true; SND.play('heavy'); FX.ring(H.x, H.z, w.reach + 1.2, '#ffffff'); FX.dust(H.x, H.z, 6); strike(w.reach + 0.8, Math.PI * 2, 14 * w.pow * powMul(), 1.6, true, true); }
      if (H.t > tw + 0.6) H.st = 'idle';
    } else if (H.st === 'dodge') {
      const f = H.t / 0.42; const sp = 10 * (1 - f * 0.7);
      vx = H.dodgeX * sp; vz = H.dodgeZ * sp; lean = 0.6; bodyY = -0.25 * Math.sin(f * Math.PI); legA = 0; armR = armL = -0.8;
      if (H.t < 0.05) FX.dust(H.x, H.z, 3);
      if (H.t > 0.42) H.st = 'idle';
    } else if (H.st === 'musou') {
      const D = 2.8;
      armR = -1.6; armRz = 1.5; armL = -1.4; spin = H.t * 22; bodyY = 0.15 + Math.abs(Math.sin(H.t * 10)) * 0.2;
      if (moving) { vx = mx * SP * 0.8; vz = mz * SP * 0.8; }
      if (H.t > 0.45) {
        const k = Math.floor((H.t - 0.45) / 0.22);
        const ks = Math.floor((H.t - 0.45) / 0.075);
        if (ks > (H.musSnd || 0) && H.t < D - 0.4) { H.musSnd = ks; SND.play('mhit', 0.75 + Math.random() * 0.25); }
        if (k > H.musHit && H.t < D - 0.4) { H.musHit = k; strike(4.6, Math.PI * 2, 18 * w.pow * powMul(), 1.8, true, true); FX.ring(H.x, H.z, 5, '#ffe9a0'); FX.dust(H.x, H.z, 4); CAM.shake = Math.max(CAM.shake, 0.18); }
      }
      if (H.t > D - 0.4 && !H.hitDone) { H.hitDone = true; strike(7.5, Math.PI * 2, 40 * w.pow * powMul(), 2.4, true, true); FX.ring(H.x, H.z, 8, '#ffffff'); FX.ring(H.x, H.z, 6, '#ffd23a'); SND.play('boom'); CAM.shake = 0.6; RUN.slow = 0.3; RUN.slowT = 0.5; }
      if (H.t > D) { H.st = 'idle'; H.hitDone = false; H.inv = 0.6; }
    } else if (H.st === 'dead') {
      lean = 0; bodyY = 0;
    }
    // 카트는 미는 자세
    if (H.wep === 'cart' && (H.st === 'idle' || H.st === 'hurt')) { armR = -1.25; armL = -1.25; armRz = 0.05; }
    H.x += vx * dt; H.z += vz * dt;
    H.vx = vx; H.vz = vz;
    const p = MKT.clamp({ x: H.x, z: H.z }, open + 1, 0.35); H.x = p.x; H.z = p.z;
    if (Math.hypot(vx, vz) > 3 && Math.random() < dt * 6) FX.dust(H.x, H.z, 1);
    // 모형 자세
    hal.position.set(H.x, 0, H.z);
    G.foot.position.x = H.x; G.foot.position.z = H.z; G.foot.visible = true;
    hal.rotation.y = H.yaw + spin;
    if (H.st === 'dead') { const f = Math.min(1, H.t / 0.6); hal.rotation.x = 0; u.body.rotation.set(-f * 1.45, 0, 0); u.body.position.set(0, -f * 0.12, -f * 0.3); return; }
    u.body.rotation.set(lean, twist, 0); u.body.position.set(0, bodyY, 0);
    u.hipL.rotation.x = legA; u.hipR.rotation.x = -legA;
    u.shR.rotation.set(armR, 0, armRz); u.shL.rotation.set(armL, 0, -0.12);
    u.head.rotation.set(0, -twist * 0.6, 0);
    // 맞은 뒤 깜빡임
    hal.visible = !(H.st === 'hurt' && Math.floor(H.t * 24) % 2 === 1);
    // 가래떡 출렁
    if (wepMesh && wepMesh.userData.segs) { const wb = wepMesh.userData.wob = Math.max(0, (wepMesh.userData.wob || 0) - dt * 2.5); const tn = performance.now(); if (wepMesh.userData.flop) { const sw = Math.min(1, Math.hypot(H.vx || 0, H.vz || 0) / 5); wepMesh.userData.segs.forEach((sg, i) => { if (!i) return; const a = i < 3 ? 0.12 + wb * 0.9 + sw * 0.15 : 0.1 + wb * 1.2; sg.rotation.x = (sg.userData.bx || 0) + Math.sin(tn / (i < 3 ? 70 : 55) + i * 1.3) * a; sg.rotation.z = (sg.userData.bz || 0) + Math.sin(tn / 85 + i * 2.1) * a * 0.6; }); } else wepMesh.userData.segs.forEach((sg, i) => { if (i) sg.rotation.z = Math.sin(tn / 90 + i) * (0.08 + wb * 0.35); }); }
  }

  // ---------- 카메라 ----------
  function updCam(dt) {
    const now = performance.now() / 1000;
    let tx = H.x, ty = 1.0, tz = H.z;
    if (CAM.intro && BOSS.cur) {
      const c = CAM.intro; c.t += dt; const b = BOSS.cur;
      const k = Math.min(1, c.t / 0.5) * (c.t > c.T - 0.5 ? (c.T - c.t) / 0.5 : 1);
      tx += (b.x - tx) * k; tz += (b.z - tz) * k; ty += 0.6 * k;
      if (c.t > c.T) CAM.intro = null;
    }
    // 옆으로 걸을 때 천천히 등 뒤로(손으로 돌린 뒤 0.9초는 안 함)
    if ((H.st === 'idle') && Math.hypot(H.vx, H.vz) > 1 && now - CAM.lastHand > 0.9 && !IN.locked) {
      const back = Math.atan2(-H.vx, -H.vz); let da = back - CAM.yaw; da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) < 2.6) CAM.yaw += Math.sin(da) * 0.6 * dt;
    }
    const dist = CAM.dist * (H.st === 'musou' ? 1.25 : 1) * (BOSS.cur && RUN.phase === 'boss' ? 1.1 : 1);
    let cx = tx + Math.sin(CAM.yaw) * Math.cos(CAM.pitch) * dist, cyy = ty + Math.sin(CAM.pitch) * dist, cz = tz + Math.cos(CAM.yaw) * Math.cos(CAM.pitch) * dist;
    // 골목에선 가게 안으로 안 들어가게 팔 줄이기
    const lim = tz < MKT.PLAZA.z0 ? MKT.PLAZA.hw - 0.5 : MKT.HW + 0.4;
    if (Math.abs(cx) > lim) { const f = (lim * Math.sign(cx) - tx) / (cx - tx || 1); cx = tx + (cx - tx) * f; cyy = ty + (cyy - ty) * f; cz = tz + (cz - tz) * f; }
    if (cz > 8.6) { const f = (8.6 - tz) / (cz - tz || 1); cx = tx + (cx - tx) * f; cyy = ty + (cyy - ty) * f; cz = tz + (cz - tz) * f; }
    cyy = Math.min(cyy, 6.6); cyy = Math.max(cyy, 0.5);
    CAM.shake = Math.max(0, CAM.shake - dt * 1.8);
    const sh = CAM.shake * CAM.shake * 0.6;
    cam.position.set(cx + (Math.random() - 0.5) * sh, cyy + (Math.random() - 0.5) * sh, cz + (Math.random() - 0.5) * sh);
    cam.lookAt(tx, ty + 0.25, tz);
    const fovT = H.st === 'musou' ? 66 : 58; cam.fov += (fovT - cam.fov) * Math.min(1, dt * 4); cam.updateProjectionMatrix();
  }

  // ---------- 멈춤·처음 화면 ----------
  G.pause = function (on) {
    if (!running) return;
    paused = on; document.body.classList.toggle('paused', on);
    if (on) { unlock(); IN.clear(); }
    else { IN.lock(); clock.getDelta(); }
  };
  G.isRunning = () => running;
  G.toTitle = function () {
    running = false; paused = false; document.body.classList.remove('playing', 'paused');
    unlock();
    BOSS.remove(); MOBS.clear(); FX.clear(); clearPick(); IN.clear();
    G.store(); titleScene(); SND.calm();
  };
  G.retry = function () { startZone(RUN.zone); running = true; paused = false; document.body.classList.add('playing'); document.body.classList.remove('paused'); IN.lock(); SND.battle(); };
  G.resumeAfterUI = function () { paused = false; document.body.classList.remove('paused'); IN.lock(); clock.getDelta(); };
  G.selfUnlock = 0;
  function unlock() { if (document.pointerLockElement) { G.selfUnlock = performance.now(); try { document.exitPointerLock(); } catch (e) {} } }
  G.holdForUI = function () { paused = true; document.body.classList.add('paused'); unlock(); IN.clear(); };

  // ---------- 성능: 느리면 한 단계 낮춤 ----------
  let pf = { n: 0, t: 0, done: false };
  function perf(dt) {
    if (pf.done || !running) return;
    pf.n++; pf.t += dt;
    if (pf.t > 4) { const fps = pf.n / pf.t; pf.done = true; if (fps < 42) RND.setLow(true); G.fps = fps; }
  }
  G.cam = () => cam; G.scene = () => scene;
})();
