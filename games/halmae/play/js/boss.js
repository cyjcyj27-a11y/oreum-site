// 보스: 상인 모형을 크게 + 손에 든 하찮은 물건 + 골목마다 다른 특기. 던진 물건(투사체)도 여기.
(function () {
  const BS = (window.BOSS = { cur: null, shots: [] });
  const M = (c, o) => CLAY.mat(c, o);
  // 특기 표
  const SKILL = {
    vegboss: { sp: 3.0, dmg: 7, moves: ['swing', 'throw', 'swing', 'throw'], proj: 'radish', n: 3 },
    fishboss: { sp: 2.8, dmg: 11, moves: ['swing', 'spin', 'throw'], proj: 'fish', n: 4 },
    hotteok: { sp: 3.0, dmg: 11, moves: ['fan', 'swing', 'throw', 'fan'], proj: 'hotteok', n: 5 },
    ppeong: { sp: 2.6, dmg: 13, moves: ['swing', 'boom', 'throw', 'boom'], proj: 'disc', n: 6 },
    butcher: { sp: 3.2, dmg: 14, moves: ['dash', 'swing', 'dash', 'dash'], proj: 'meat', n: 3 },
    tteokboss: { sp: 2.7, dmg: 14, moves: ['wave', 'swing', 'throw', 'wave'], proj: 'tteok', n: 5 },
    health: { sp: 3.0, dmg: 15, moves: ['throw', 'swing', 'spin', 'dash'], proj: 'pouch', n: 6, grow: true },
    chair: { sp: 3.0, dmg: 16, moves: ['cone', 'summon', 'throw', 'boom', 'swing', 'dash'], proj: 'note', n: 7 },
  };
  BS.SKILL = SKILL;
  // 손 물건
  function prop(key) {
    const g = new THREE.Group();
    const add = (geo, c, x, y, z, rx, ry, rz, o) => { const m = DOLL.mesh(geo, M(c, o || { rough: 0.45 }), x, y, z, g); m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };
    if (key === 'vegboss') { add(CLAY.capsule(0.11, 0.6, 0.01, 500), '#f4f1e6', 0, -0.4, 0); for (let i = 0; i < 4; i++) add(CLAY.capsule(0.03, 0.35, 0.003, 501 + i), '#4f9e36', (i - 1.5) * 0.05, 0.05, 0, 0, 0, (i - 1.5) * 0.3); }
    else if (key === 'fishboss') { add(CLAY.capsule(0.13, 0.7, 0.01, 505), '#8a9cb4', 0, -0.5, 0, 0, 0, 0, { rough: 0.25 }); add(CLAY.rbox(0.05, 0.3, 0.26, 0.03, 0.003, 506), '#6a7a90', 0, -1.0, 0); add(CLAY.ball(0.04, 8, 0, 507), '#111111', 0.08, -0.2, 0.08); }
    else if (key === 'hotteok') { add(CLAY.rcyl(0.02, 0.02, 0.5, 0.01, 8, 0, 510), '#5a3a20', 0, -0.25, 0); add(CLAY.rbox(0.3, 0.02, 0.36, 0.03, 0.002, 511), '#d8dce0', 0, -0.6, 0.0, 0, 0, 0, { rough: 0.2, ns: 0 }); }
    else if (key === 'ppeong') { add(CLAY.rcyl(0.25, 0.25, 0.04, 0.02, 18, 0.005, 515), '#f2e2b0', 0, -0.35, 0.05, Math.PI / 2, 0, 0, { rough: 0.6 }); }
    else if (key === 'butcher') { add(CLAY.ball(0.3, 14, 0.05, 520), '#e88a8a', 0, -0.5, 0, 0, 0, 0, { rough: 0.35 }); add(CLAY.capsule(0.05, 0.3, 0.004, 521), '#f4eee0', 0, -0.05, 0); }
    else if (key === 'tteokboss') { add(CLAY.rcyl(0.04, 0.04, 0.9, 0.02, 8, 0.003, 525), '#8a5a3a', 0, -0.4, 0); add(CLAY.rcyl(0.18, 0.18, 0.5, 0.06, 14, 0.006, 526), '#a87a4a', 0, -0.9, 0, 0, 0, Math.PI / 2); }
    else if (key === 'health') { add(CLAY.rcyl(0.14, 0.12, 0.34, 0.05, 14, 0.004, 530), '#3a2214', 0, -0.35, 0.05, 0, 0, 0, { rough: 0.2 }); add(CLAY.rbox(0.2, 0.12, 0.02, 0.02, 0.001, 531), '#e8d8b0', 0, -0.3, 0.19); }
    else if (key === 'chair') { add(CLAY.rcyl(0.06, 0.25, 0.45, 0.03, 14, 0.003, 535), '#f4f4f4', 0, -0.35, 0.15, Math.PI / 2, 0, 0, { rough: 0.3 }); add(CLAY.rcyl(0.05, 0.05, 0.2, 0.02, 8, 0.002, 536), '#d8342a', 0, -0.2, -0.05); }
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  BS.make = function (zone, scene, x, z) {
    const key = zone.boss, d = DOLL.merchant(DATA.BOSSSPEC[key]);
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const vm = DOLL.vmat();
    const bm = new THREE.Mesh(d.body, vm); body.add(bm);
    const arm = (n, s) => { const g = new THREE.Group(); g.position.set(s * d.sh[0], d.sh[1], 0); body.add(g); g.add(new THREE.Mesh(d[n], vm)); return g; };
    const leg = (n, s) => { const g = new THREE.Group(); g.position.set(s * d.hip[0], d.hip[1], 0); body.add(g); g.add(new THREE.Mesh(d[n], vm)); return g; };
    const shL = arm('armL', -1), shR = arm('armR', 1), hpL = leg('legL', -1), hpR = leg('legR', 1);
    const hand = new THREE.Group(); hand.position.set(0, -(d.hand || 0.55 * d.k), 0.02); shR.add(hand);
    const pr = prop(key); pr.scale.setScalar(d.k); hand.add(pr);
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    root.position.set(x, 0, z); scene.add(root);
    const sk = SKILL[key];
    const b = { key, zone, root, body, shL, shR, hpL, hpR, d, x, z, yaw: Math.PI, hp: zone.hp, maxhp: zone.hp, st: 'intro', t: 0, ph: 0, mi: 0, sk, flash: 0, poise: 0, scale: 1, grown: false, vx: 0, vz: 0, tele: [], r: 0.75 * d.k };
    BS.cur = b;
    return b;
  };
  BS.remove = function () { if (BS.cur) { BS.cur.root.parent.remove(BS.cur.root); BS.cur.tele.forEach((t) => t.parent && t.parent.remove(t)); BS.cur = null; } BS.shots.forEach((s) => { s.m.parent && s.m.parent.remove(s.m); s.ring && s.ring.parent && s.ring.parent.remove(s.ring); }); BS.shots.length = 0; };
  // 바닥 경고 표시
  const ringMat = () => new THREE.MeshBasicMaterial({ color: '#ff2a1a', transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
  function ring(scene, x, z, r, inner) { const m = new THREE.Mesh(new THREE.RingGeometry(inner == null ? r * 0.82 : inner, r, 40), ringMat()); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, z); m.renderOrder = 3; scene.add(m); return m; }
  function disc(scene, x, z, r) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 40), ringMat()); m.material.opacity = 0.22; m.rotation.x = -Math.PI / 2; m.position.set(x, 0.035, z); m.renderOrder = 3; scene.add(m); return m; }
  function rect(scene, x, z, yaw, len, w) { const g = new THREE.PlaneGeometry(w, len); g.translate(0, len / 2, 0); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, ringMat()); m.material.opacity = 0.25; m.position.y = 0.04; m.renderOrder = 3; const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = yaw; p.add(m); scene.add(p); return p; }
  function cone(scene, x, z, yaw, r, ang) { const g = new THREE.CircleGeometry(r, 32, Math.PI / 2 - ang / 2, ang); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, ringMat()); m.material.opacity = 0.25; m.position.y = 0.04; m.renderOrder = 3; const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = yaw; p.add(m); scene.add(p); return p; }
  // 던질 물건 모양
  function shotMesh(kind) {
    const P = new DOLL.Parts();
    if (kind === 'radish') { P.add(CLAY.capsule(0.13, 0.5, 0.01, 540), '#f4f1e6', 0, 0, 0); P.add(CLAY.capsule(0.04, 0.3, 0.003, 541), '#4f9e36', 0, 0.42, 0); }
    else if (kind === 'fish') { P.add(CLAY.capsule(0.12, 0.5, 0.01, 542), '#8a9cb4', 0, 0, 0); P.add(CLAY.rbox(0.04, 0.24, 0.2, 0.02, 0.002, 543), '#6a7a90', 0, -0.38, 0); }
    else if (kind === 'hotteok') P.add(CLAY.rcyl(0.22, 0.22, 0.07, 0.035, 16, 0.006, 544), '#d8963a', 0, 0, 0);
    else if (kind === 'disc') P.add(CLAY.rcyl(0.3, 0.3, 0.04, 0.02, 18, 0.005, 545), '#f2e2b0', 0, 0, 0);
    else if (kind === 'meat') P.add(CLAY.ball(0.25, 12, 0.04, 546), '#e88a8a', 0, 0, 0, 0, 0, 0, 1, 1.3, 0.8);
    else if (kind === 'tteok') P.add(CLAY.rcyl(0.07, 0.07, 0.7, 0.06, 12, 0.004, 547), '#f6f2e6', 0, 0, 0, 0, 0, Math.PI / 2);
    else if (kind === 'pouch') { P.add(CLAY.rbox(0.26, 0.34, 0.06, 0.04, 0.004, 548), '#6a3a24', 0, 0, 0); P.add(CLAY.rbox(0.18, 0.1, 0.02, 0.02, 0.001, 549), '#e8d8b0', 0, 0.02, 0.04); }
    else { P.add(CLAY.ball(0.14, 10, 0.01, 550), '#1d3a8a', 0, 0, 0); P.add(CLAY.capsule(0.03, 0.35, 0.003, 551), '#1d3a8a', 0.12, 0.25, 0); }
    const m = new THREE.Mesh(P.build(), DOLL.vmat()); m.castShadow = true; return m;
  }
  function throwAt(scene, b, tx, tz, kind, delay, flight) {
    const m = shotMesh(kind); m.scale.setScalar(b.scale); m.position.set(b.x, 2.0 * b.d.k, b.z); scene.add(m);
    const rr = kind === 'disc' ? 1.3 : 1.15;
    BS.shots.push({ m, kind, x0: b.x, z0: b.z, y0: 2.2 * b.d.k, tx, tz, t: -(delay || 0), T: flight || 0.95, ring: ring(scene, tx, tz, rr, 0), r: rr, dmg: b.sk.dmg * 0.8 });
  }
  BS.ctx = null; // 게임이 넣어 줌: {scene, hal(), hurt(dmg,x,z), fx, sfx, say(text), summon(n)}
  BS.update = function (dt, open) {
    const b = BS.cur, C = BS.ctx; if (!C) return;
    // 투사체
    for (let i = BS.shots.length - 1; i >= 0; i--) {
      const s = BS.shots[i]; s.t += dt;
      if (s.t < 0) { s.m.visible = false; continue; } s.m.visible = true;
      const f = Math.min(1, s.t / s.T);
      s.m.position.set(s.x0 + (s.tx - s.x0) * f, s.y0 * (1 - f) + Math.sin(f * Math.PI) * 3.2 + 0.2, s.z0 + (s.tz - s.z0) * f);
      s.m.rotation.x += dt * 9; s.m.rotation.z += dt * 5;
      s.ring.material.opacity = 0.25 + f * 0.35;
      if (f >= 1) {
        const h = C.hal();
        if (Math.hypot(h.x - s.tx, h.z - s.tz) < s.r + 0.3) C.hurt(s.dmg, s.tx, s.tz);
        C.fx.burst(s.tx, 0.2, s.tz, s.kind); C.sfx('land');
        s.m.parent.remove(s.m); s.ring.parent.remove(s.ring); BS.shots.splice(i, 1);
      }
    }
    if (!b) return;
    b.t += dt; b.flash = Math.max(0, b.flash - dt * 5);
    const h = C.hal(), dx = h.x - b.x, dz = h.z - b.z, d = Math.hypot(dx, dz);
    const want = Math.atan2(dx, dz); let da = want - b.yaw; da = Math.atan2(Math.sin(da), Math.cos(da));
    const sp = b.sk.sp * (b.grown ? 1.25 : 1), dm = b.sk.dmg * (b.grown ? 1.2 : 1);
    let walk = 0, armR = 0, armL = 0, lean = 0, lift = 0;
    const clearT = () => { b.tele.forEach((t) => t.parent && t.parent.remove(t)); b.tele.length = 0; };
    if (b.st === 'intro') { armR = -2.4 + Math.sin(b.t * 8) * 0.4; if (b.t > 1.6) { b.st = 'chase'; b.t = 0; } }
    else if (b.st === 'stagger') { lean = -0.4; armR = armL = -1.4; if (b.t > 1.1) { b.st = 'chase'; b.t = 0; } }
    else if (b.st === 'chase') {
      b.yaw += da * Math.min(1, dt * 5);
      const mv = b.sk.moves[b.mi % b.sk.moves.length];
      const near = mv === 'swing' || mv === 'spin' ? 2.0 : 99;
      if (d > near) { b.vx = Math.sin(b.yaw) * sp; b.vz = Math.cos(b.yaw) * sp; walk = 1; } else { b.vx = b.vz = 0; }
      if ((d <= near && b.t > 0.4) || (near > 50 && b.t > 1.3) || b.t > 3.2) { b.st = mv; b.t = 0; b.mi++; b.vx = b.vz = 0; b.hitDone = false; b.ax = h.x; b.az = h.z; b.ay = want;
        if (mv === 'swing') b.tele.push(cone(C.scene, b.x, b.z, b.yaw, 2.6 * b.scale, 2.0));
        if (mv === 'spin') b.tele.push(disc(C.scene, b.x, b.z, 3.0 * b.scale));
        if (mv === 'boom') { b.tele.push(disc(C.scene, b.x, b.z, 5.2)); C.say(T(b.key === 'ppeong' ? '뻥이요오오!' : '조용히 하세요!')); }
        if (mv === 'wave') b.tele.push(ring(C.scene, b.x, b.z, 1.2, 0.8));
        if (mv === 'dash') { b.yaw = want; b.tele.push(rect(C.scene, b.x, b.z, b.yaw, 11, 1.8)); }
        if (mv === 'cone') b.tele.push(cone(C.scene, b.x, b.z, b.yaw, 9, 1.1));
        if (mv === 'summon') C.say(T('상인 여러분 모이세요!'));
        if (mv === 'throw' || mv === 'fan') C.sfx('wind');
      }
    } else if (b.st === 'swing') {
      armR = b.t < 0.65 ? -2.8 * Math.min(1, b.t / 0.5) : -0.2; lean = b.t < 0.65 ? -0.15 : 0.3;
      if (b.t > 0.65 && !b.hitDone) { b.hitDone = true; clearT(); C.sfx('thud'); C.fx.ring(b.x + Math.sin(b.yaw) * 1.4, b.z + Math.cos(b.yaw) * 1.4, 2.2, '#fff6d0'); let a = Math.atan2(dx, dz) - b.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (d < 2.6 * b.scale + 0.3 && Math.abs(a) < 1.05) C.hurt(dm, b.x, b.z); }
      if (b.t > 1.1) { b.st = 'chase'; b.t = 0; }
    } else if (b.st === 'spin') {
      armR = armL = -1.5; if (b.t > 0.75) b.yaw += dt * 22;
      if (b.t > 0.75 && !b.hitDone) { b.hitDone = true; clearT(); C.sfx('whoosh'); C.fx.ring(b.x, b.z, 3.2 * b.scale, '#d8f0ff'); if (d < 3.0 * b.scale + 0.3) C.hurt(dm, b.x, b.z); }
      if (b.t > 1.5) { b.st = 'chase'; b.t = 0; }
    } else if (b.st === 'boom') {
      lift = Math.min(1, b.t / 1.5) * 0.2; armR = armL = -3.0; b.body.scale.setScalar(1 + Math.sin(b.t * 30) * 0.02 * (b.t / 1.6));
      if (b.t > 1.6 && !b.hitDone) { b.hitDone = true; clearT(); C.sfx('boom'); C.fx.ring(b.x, b.z, 5.4, '#fff2b0'); C.fx.ring(b.x, b.z, 4, '#ffffff'); C.shake(0.6); C.fx.burst(b.x, 1, b.z, 'disc', 18); if (d < 5.2 + 0.3) C.hurt(dm * 1.3, b.x, b.z); }
      if (b.t > 2.2) { b.st = 'chase'; b.t = 0; b.body.scale.setScalar(1); }
    } else if (b.st === 'wave') {
      lift = b.t < 0.7 ? b.t * 0.8 : Math.max(0, 0.56 - (b.t - 0.7) * 4); armR = armL = b.t < 0.7 ? -3 : -0.4;
      const t2 = b.t - 0.8;
      if (t2 > 0) { if (!b.hitDone) { b.hitDone = true; C.sfx('boom'); C.shake(0.4); b.waveR = 0.6; } }
      if (t2 > 0 && b.waveR != null) {
        b.waveR += dt * 7; const rr = b.waveR;
        if (b.tele[0]) { b.tele[0].geometry.dispose(); b.tele[0].geometry = new THREE.RingGeometry(rr - 0.45, rr, 48); b.tele[0].material.opacity = 0.55; }
        if (Math.abs(d - rr) < 0.45 && !b.waveHit) { b.waveHit = true; C.hurt(dm, b.x, b.z); }
        if (rr > 9) { clearT(); b.waveR = null; b.waveHit = false; }
      }
      if (b.t > 2.3) { b.st = 'chase'; b.t = 0; clearT(); b.waveR = null; b.waveHit = false; }
    } else if (b.st === 'dash') {
      if (b.t < 0.8) { lean = -0.2; armR = -1.0; }
      else if (b.t < 1.5) { clearT(); lean = 0.45; armR = armL = -1.6; walk = 2; const v = 15; b.vx = Math.sin(b.yaw) * v; b.vz = Math.cos(b.yaw) * v; if (!b.hitDone && d < 1.6 * b.scale) { b.hitDone = true; C.hurt(dm * 1.1, b.x, b.z); } if (Math.random() < 0.5) C.fx.dust(b.x, b.z); }
      else { b.vx = b.vz = 0; }
      if (b.t > 1.9) { b.st = 'chase'; b.t = 0; b.vx = b.vz = 0; }
    } else if (b.st === 'cone') {
      armR = -1.6; lean = -0.1;
      if (b.t > 1.1 && !b.hitDone) { b.hitDone = true; clearT(); C.sfx('mega'); C.fx.cone(b.x, b.z, b.yaw); let a = Math.atan2(dx, dz) - b.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (d < 9 && Math.abs(a) < 0.6) C.hurt(dm, b.x, b.z); }
      if (b.t > 1.6) { b.st = 'chase'; b.t = 0; }
    } else if (b.st === 'summon') {
      armR = armL = -2.8 + Math.sin(b.t * 10) * 0.3;
      if (b.t > 0.6 && !b.hitDone) { b.hitDone = true; C.summon(10); }
      if (b.t > 1.4) { b.st = 'chase'; b.t = 0; }
    } else if (b.st === 'throw' || b.st === 'fan') {
      armR = b.t < 0.5 ? -3 * (b.t / 0.5) : -0.4; lean = b.t < 0.5 ? -0.15 : 0.15;
      if (b.t > 0.5 && !b.hitDone) {
        b.hitDone = true; C.sfx('throw');
        const n = b.sk.n + (b.grown ? 2 : 0);
        for (let i = 0; i < n; i++) {
          let tx, tz;
          if (b.st === 'fan') { const a = b.yaw + (i - (n - 1) / 2) * 0.32, r = Math.min(9, d + 1); tx = b.x + Math.sin(a) * r; tz = b.z + Math.cos(a) * r; }
          else { const a = Math.random() * 6.28, r = i === 0 ? 0 : 1.2 + Math.random() * 2.6; tx = h.x + Math.sin(a) * r + (h.vx || 0) * 0.5; tz = h.z + Math.cos(a) * r + (h.vz || 0) * 0.5; }
          const p = MKT.clamp({ x: tx, z: tz }, open + 1, 0.2);
          throwAt(C.scene, b, p.x, p.z, b.sk.proj, i * 0.12, 0.95);
        }
      }
      if (b.t > 1.2) { b.st = 'chase'; b.t = 0; }
    }
    // 건강원: 절반 아래로 떨어지면 흑염소즙 원샷 → 커짐
    if (b.sk.grow && !b.grown && b.hp < b.maxhp * 0.5 && b.st === 'chase') { b.grown = true; b.st = 'intro'; b.t = 0; C.say(T('흑염소 한 사발 원샷!')); C.sfx('gulp'); }
    if (b.grown && b.scale < 1.35) { b.scale = Math.min(1.35, b.scale + dt * 0.5); b.root.scale.setScalar(b.scale); }
    b.x += b.vx * dt; b.z += b.vz * dt;
    const p = MKT.clamp({ x: b.x, z: b.z }, open + 1, b.r); b.x = p.x; b.z = p.z;
    if (d < b.r + 0.5 && d > 1e-3) { const push = b.r + 0.5 - d; h.x += dx / d * push; h.z += dz / d * push; }
    // 자세
    if (walk) b.ph += dt * (walk === 2 ? 16 : 7);
    const s = Math.sin(b.ph) * (walk ? 1 : 0);
    b.root.position.set(b.x, lift, b.z); b.root.rotation.y = b.yaw;
    b.body.rotation.x = lean; b.body.position.y = Math.abs(Math.cos(b.ph)) * 0.06 * (walk ? 1 : 0);
    b.hpL.rotation.x = s * 0.6; b.hpR.rotation.x = -s * 0.6;
    b.shR.rotation.x = armR || -s * 0.5; b.shL.rotation.x = armL || s * 0.5;
    b.shR.rotation.z = 0.15; b.shL.rotation.z = -0.15;
    b.body.scale.x = b.body.scale.z = 1 + b.flash * 0.06;
  };
  BS.damage = function (dmg, nx, nz) {
    const b = BS.cur; if (!b || b.st === 'intro' || b.dead) return false;
    b.hp -= dmg; b.flash = 1; b.poise += dmg;
    if (b.poise > b.maxhp * 0.12 && b.st !== 'dash' && b.st !== 'boom') { b.poise = 0; b.st = 'stagger'; b.t = 0; b.tele.forEach((t) => t.parent && t.parent.remove(t)); b.tele.length = 0; b.body.scale.setScalar(1); b.waveR = null; }
    b.x += nx * 0.12; b.z += nz * 0.12;
    if (b.hp <= 0) { b.hp = 0; b.dead = true; }
    return true;
  };
})();
