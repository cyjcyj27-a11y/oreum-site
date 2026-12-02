// 인물 점토 모형: 할매(낱개 그룹), 상인(색칠 꼭짓점 묶음 → 인스턴스·보스), 무기.
(function () {
  const D = (window.DOLL = {});
  const M = (c, o) => CLAY.mat(c, o);
  const V3 = THREE.Vector3;
  function mesh(geo, mat, x, y, z, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m; }
  D.mesh = mesh;

  // ---------- 색칠 꼭짓점 묶음 ----------
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3();
  function mtx(x, y, z, rx, ry, rz, sx, sy, sz) {
    _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _p.set(x || 0, y || 0, z || 0);
    const a = sx == null ? 1 : sx;
    _s.set(a, sy == null ? a : sy, sz == null ? a : sz);
    return new THREE.Matrix4().compose(_p, _q, _s);
  }
  D.mtx = mtx;
  function Parts() { this.list = []; }
  Parts.prototype.add = function (g, c, x, y, z, rx, ry, rz, sx, sy, sz) { this.list.push({ g, c: new THREE.Color(c), m: mtx(x, y, z, rx, ry, rz, sx, sy, sz) }); return this; };
  Parts.prototype.addM = function (g, c, m) { this.list.push({ g, c: new THREE.Color(c), m }); return this; };
  Parts.prototype.build = function () {
    let n = 0; const gs = [];
    this.list.forEach((it) => { const g = it.g.index ? it.g.toNonIndexed() : it.g.clone(); g.applyMatrix4(it.m); gs.push([g, it.c]); n += g.attributes.position.count; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
    gs.forEach(([g, c]) => {
      const k = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
      for (let i = 0; i < k; i++) { C[(o + i) * 3] = c.r; C[(o + i) * 3 + 1] = c.g; C[(o + i) * 3 + 2] = c.b; }
      o += k; g.dispose();
    });
    const bg = new THREE.BufferGeometry();
    bg.setAttribute('position', new THREE.BufferAttribute(P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); bg.setAttribute('color', new THREE.BufferAttribute(C, 3));
    bg.computeBoundingSphere();
    return bg;
  };
  D.Parts = Parts;
  let vmat = null;
  D.vmat = function () {
    if (vmat) return vmat;
    vmat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0 });
    CLAY.patch(vmat, 1.0, 0.4);
    vmat.customProgramCacheKey = () => 'clayv';
    return vmat;
  };

  // 얼굴: 머리 가운데 (hx,hy,hz), 반지름 r, 앞(+Z)
  function face(P, hx, hy, hz, r, o) {
    o = o || {};
    const at = (x, y, out) => { const k = Math.max(0, 1 - (x * x + y * y) / (r * r)); return [hx + x, hy + y, hz + Math.sqrt(k) * r + (out || 0)]; };
    const ex = r * 0.37, ey = -r * 0.04;
    [-1, 1].forEach((sd) => {
      // 크고 동그란 눈 + 반짝이 두 개
      const p = at(sd * ex, ey, 0.002);
      P.add(CLAY.ball(r * 0.15, 12, 0, 40), '#1d1512', p[0], p[1], p[2], 0, 0, 0, 0.92, 1.18, 0.5);
      const h = at(sd * ex - r * 0.045, ey + r * 0.06, r * 0.07); P.add(CLAY.ball(r * 0.055, 8, 0, 41), '#ffffff', h[0], h[1], h[2]);
      const h2 = at(sd * ex + r * 0.05, ey - r * 0.07, r * 0.07); P.add(CLAY.ball(r * 0.026, 6, 0, 41), '#ffffff', h2[0], h2[1], h2[2]);
      // 짧고 가는 눈썹(화난 상인은 살짝 세움)
      const b = at(sd * ex, ey + r * 0.3, 0.004);
      P.add(CLAY.capsule(r * 0.028, r * 0.12, 0, 42), o.brow || '#4a3020', b[0], b[1], b[2], 0, 0, Math.PI / 2 - sd * (o.angry ? -0.38 : 0.12));
      // 볼터치
      const c = at(sd * r * 0.58, -r * 0.24, -0.002); P.add(CLAY.ball(r * 0.15, 10, 0, 43), '#ff9c9c', c[0], c[1], c[2], 0, 0, 0, 1.25, 0.8, 0.3);
    });
    const n = at(0, -r * 0.16, 0.003); P.add(CLAY.ball(r * 0.06, 8, 0.001, 44), o.skin || '#eebc94', n[0], n[1], n[2]);
    if (o.mustache) [-1, 1].forEach((sd) => { const m = at(sd * r * 0.1, -r * 0.27, 0.006); P.add(CLAY.ball(r * 0.1, 8, 0.002, 45), o.brow || '#3a2a20', m[0], m[1], m[2], 0, 0, -sd * 0.3, 1.4, 0.55, 0.6); });
    const mo = at(0, -r * 0.36, 0.004);
    if (o.open) P.add(CLAY.ball(r * 0.075, 8, 0, 46), '#7a2a26', mo[0], mo[1], mo[2], 0, 0, 0, 1.15, 0.95, 0.5);
    else P.add(new THREE.TorusGeometry(r * 0.075, r * 0.024, 5, 12, Math.PI * 0.85), '#7a3a2a', mo[0], mo[1] + r * 0.03, mo[2], 0, 0, o.frown ? Math.PI * 0.08 : Math.PI + Math.PI * 0.08);
  }
  D.face = face;

  // ---------- 할매 ----------
  // 뿌리 = 발바닥. 관절: body, head, shL, shR(오른손 handR), hipL, hipR
  D.halmae = function () {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const SKIN = '#f6d3b6', DRESS = '#7c2f36', APRON = '#efe5cf', GLOVE = '#ee8fa6', SHOE = '#6a4a34', MET = '#b9ad98';
    const sk = M(SKIN, { rough: 0.45, fs: 1.6 }), dr = M(DRESS, { rough: 0.6, fs: 1.6 }), ap = M(APRON, { rough: 0.6, fs: 1.6 }), gl = M(GLOVE, { rough: 0.28, fs: 1.6 }), sh = M(SHOE, { rough: 0.35 });
    const V2 = (a) => a.map((p) => new THREE.Vector2(p[0], p[1]));
    const dress = CLAY.lump(CLAY.mergeNear(new THREE.LatheGeometry(V2([[0.0, 0.16], [0.31, 0.17], [0.33, 0.22], [0.32, 0.36], [0.31, 0.5], [0.29, 0.62], [0.25, 0.72], [0.17, 0.79], [0.08, 0.82], [0, 0.82]]), 28)), 0.008, 5, 3);
    const bk = new CLAY.Batch();
    bk.add(dress, dr, [0, 0, 0], [0, 0, 0], [1, 1, 0.9]);
    const askirt = new THREE.LatheGeometry(V2([[0.335, 0.19], [0.338, 0.26], [0.33, 0.38], [0.318, 0.5], [0.305, 0.58]]), 16, -Math.PI * 0.36, Math.PI * 0.72);
    askirt.computeVertexNormals();
    bk.add(askirt, M(APRON, { rough: 0.6, side: 1, fs: 1.6 }), [0, 0, 0], [0, 0, 0], [1, 1, 0.92]);
    bk.add(CLAY.rbox(0.3, 0.34, 0.05, 0.02, 0.003, 4), ap, [0, 0.655, 0.24], [-0.14, 0, 0]);
    bk.add(CLAY.rbox(0.17, 0.11, 0.03, 0.015, 0.002, 5), ap, [0.1, 0.38, 0.305], [-0.08, 0.3, 0]);
    bk.add(new THREE.TorusGeometry(0.3, 0.018, 6, 28), ap, [0, 0.58, 0], [Math.PI / 2, 0, 0], [1, 0.9, 1]);
    bk.add(CLAY.capsule(0.018, 0.34, 0.001, 6), ap, [0, 0.69, -0.2], [0.15, 0, 0.62]);
    bk.add(CLAY.capsule(0.018, 0.34, 0.001, 7), ap, [0, 0.69, -0.2], [0.15, 0, -0.62]);
    bk.add(CLAY.ball(0.05, 10, 0.004, 8), ap, [0.06, 0.58, -0.27], [0, 0, 0], [1.3, 0.8, 0.6]);
    bk.add(CLAY.ball(0.05, 10, 0.004, 9), ap, [-0.06, 0.58, -0.27], [0, 0, 0], [1.3, 0.8, 0.6]);
    bk.add(CLAY.capsule(0.016, 0.12, 0.001, 10), ap, [0.03, 0.5, -0.27], [0, 0, 0.2]);
    bk.add(CLAY.capsule(0.016, 0.12, 0.001, 11), ap, [-0.03, 0.5, -0.27], [0, 0, -0.2]);
    bk.add(new THREE.TorusGeometry(0.1, 0.03, 6, 18), dr, [0, 0.82, 0.01], [Math.PI / 2, 0, 0]);
    bk.build(body);
    // 머리
    const head = new THREE.Group(); head.position.set(0, 1.13, 0.01); head.scale.setScalar(1.3); body.add(head);
    const hb = new CLAY.Batch();
    const HR = 0.27;
    hb.add(CLAY.ball(HR, 24, 0.006, 12), sk, [0, 0, 0], [0, 0, 0], [1, 0.97, 0.95]);
    [-1, 1].forEach((s) => hb.add(CLAY.ball(0.06, 10, 0.004, 13), sk, [s * 0.26, -0.02, 0], [0, 0, 0], [0.5, 1, 0.8]));
    CLAY.srand(4242);
    const hairM = [M('#bab3b0', { rough: 0.6, fs: 2 }), M('#a9a2a0', { rough: 0.6, fs: 2 }), M('#c9c3c0', { rough: 0.6, fs: 2 })];
    for (let i = 0; i < 260; i++) {
      const th = CLAY.rnd() * Math.PI * 2, y = 1 - CLAY.rnd() * 1.15;
      const rr = Math.sqrt(Math.max(0, 1 - y * y));
      const x = Math.cos(th) * rr, z = Math.sin(th) * rr;
      if (z > 0.3 && y < 0.42) continue;
      if (y < -0.1 && z > -0.25) continue;
      const R0 = HR * (1.03 + CLAY.rnd() * 0.09), br = 0.045 + CLAY.rnd() * 0.03;
      hb.add(CLAY.ball(br, 12, br * 0.02, 100 + i), hairM[i % 3], [x * R0, y * R0 * 1.02 + 0.03, z * R0 - 0.01]);
    }
    hb.build(head);
    const fp = new Parts();
    face(fp, 0, -0.02, 0, HR * 0.95, { skin: SKIN, brow: '#8a817a' });
    const fm = new THREE.Mesh(fp.build(), D.vmat()); fm.castShadow = false; head.add(fm);
    const met = M(MET, { rough: 0.25, ns: 0 });
    const gx = HR * 0.95 * 0.37, gy = -0.02 - HR * 0.95 * 0.04, gz = 0.252;
    [-1, 1].forEach((s) => {
      mesh(new THREE.TorusGeometry(0.066, 0.007, 6, 22), met, s * gx, gy, gz, head);
      const tm = mesh(CLAY.capsule(0.006, 0.2, 0, 14), met, s * 0.205, gy + 0.01, 0.1, head); tm.rotation.x = Math.PI / 2; tm.rotation.y = s * 0.15;
      const gm = mesh(new THREE.CircleGeometry(0.064, 18), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.2, depthWrite: false }), s * gx, gy, gz - 0.002, head); gm.castShadow = false; gm.scale.setScalar(0.97);
    });
    mesh(CLAY.capsule(0.006, 0.03, 0, 15), met, 0, gy + 0.012, gz + 0.005, head).rotation.z = Math.PI / 2;
    function arm(s) {
      const shd = new THREE.Group(); shd.position.set(s * 0.3, 0.72, 0.02); shd.rotation.z = s * 0.12; body.add(shd);
      const ab = new CLAY.Batch();
      ab.add(CLAY.capsule(0.085, 0.1, 0.005, 20 + s), dr, [0, -0.06, 0]);
      ab.add(CLAY.capsule(0.078, 0.13, 0.005, 22 + s), gl, [0, -0.2, 0]);
      ab.add(new THREE.TorusGeometry(0.078, 0.018, 6, 16), gl, [0, -0.13, 0], [Math.PI / 2, 0, 0]);
      ab.add(CLAY.ball(0.092, 12, 0.006, 24 + s), gl, [0, -0.33, 0.01], [0, 0, 0], [1, 1, 0.92]);
      ab.add(CLAY.capsule(0.034, 0.04, 0.002, 26 + s), gl, [-s * 0.07, -0.3, 0.05], [0.4, 0, s * 0.6]);
      ab.build(shd);
      const hand = new THREE.Group(); hand.position.set(0, -0.34, 0.02); shd.add(hand);
      shd.userData.hand = hand;
      return shd;
    }
    const shR = arm(1), shL = arm(-1);
    function leg(s) {
      const hp = new THREE.Group(); hp.position.set(s * 0.11, 0.24, 0); body.add(hp);
      const lb = new CLAY.Batch();
      lb.add(CLAY.capsule(0.07, 0.12, 0.004, 30 + s), sk, [0, -0.1, 0]);
      lb.add(CLAY.rbox(0.14, 0.09, 0.22, 0.045, 0.003, 32 + s), sh, [0, -0.2, 0.03]);
      lb.build(hp);
      return hp;
    }
    const hipL = leg(-1), hipR = leg(1);
    root.traverse((o) => { if (o.isMesh && o !== fm && !o.material.transparent) o.castShadow = true; });
    root.userData = { body, head, shL, shR, hipL, hipR, handR: shR.userData.hand, handL: shL.userData.hand };
    return root;
  };

  // ---------- 무기(하찮은 것) ----------
  // 손 기준: 손잡이가 원점, 무기 끝은 -Y(팔을 내린 자세에서 아래로) → 팔을 앞으로 들면 앞을 향한다
  D.WEP = [
    { id: 'glove', name: '고무장갑', move: '고무장갑 난타', reach: 2.0, arc: 1.7, pow: 1, spd: 1.15, snd: 'flap' },
    { id: 'pa', name: '대파', move: '대파 일섬', reach: 2.0, arc: 1.9, pow: 1.2, spd: 1.05, snd: 'swish' },
    { id: 'swat', name: '파리채', move: '천지찰싹', reach: 2.1, arc: 1.8, pow: 1.35, spd: 1.2, snd: 'slap' },
    { id: 'scratch', name: '효자손', move: '효도 난무', reach: 2.2, arc: 1.9, pow: 1.5, spd: 1.05, snd: 'tok' },
    { id: 'bag', name: '검정 비닐봉지', move: '바스락 폭풍', reach: 2.3, arc: 2.6, pow: 1.65, spd: 0.95, snd: 'rustle' },
    { id: 'ladle', name: '국자', move: '국자 천둥', reach: 2.1, arc: 2.0, pow: 1.9, spd: 1.0, snd: 'clang' },
    { id: 'tteok', name: '가래떡', move: '말랑 회오리', reach: 2.8, arc: 2.5, pow: 2.1, spd: 0.95, snd: 'boing' },
    { id: 'cart', name: '장바구니 카트', move: '카트 폭주', reach: 2.5, arc: 2.1, pow: 2.5, spd: 0.9, snd: 'clatter' },
  ];
  if (window.LG && LG !== 'ko') D.WEP.forEach((w) => { w.name = T(w.name); w.move = T(w.move); });
  D.weapon = function (id) {
    const g = new THREE.Group();
    const add = (geo, c, x, y, z, rx, ry, rz, o, par) => { const m = mesh(geo, M(c, o || { rough: 0.45 }), x, y, z, par || g); m.rotation.set(rx || 0, ry || 0, rz || 0); return m; };
    if (id === 'glove') {
      // 고무장갑 낀 손에 쥔 큰 고무장갑 한 짝: 손목(입구)을 쥐고 몸통·손가락이 늘어져 철썩
      const pk = '#e0332b', pk2 = '#b8221c', o = { rough: 0.22 };
      g.userData.segs = []; g.userData.flop = true;
      const s0 = new THREE.Group(); g.add(s0); g.userData.segs.push(s0);
      add(CLAY.rcyl(0.075, 0.1, 0.26, 0.03, 14, 0.006, 140), pk, 0, -0.1, 0, 0, 0, 0, o, s0);
      add(new THREE.TorusGeometry(0.1, 0.022, 6, 18), pk2, 0, -0.23, 0, Math.PI / 2, 0, 0, o, s0);
      const s1 = new THREE.Group(); s1.position.y = -0.22; s1.userData.bx = 0.35; s1.userData.bz = 0.12; s0.add(s1); g.userData.segs.push(s1);
      const palm = add(CLAY.rbox(0.25, 0.3, 0.075, 0.035, 0.008, 141), pk, 0, -0.16, 0, 0, 0, 0, o, s1);
      add(CLAY.capsule(0.04, 0.16, 0.004, 142), pk, 0.15, -0.16, 0.03, 0.5, 0, 0.35, o, s1);
      const s2 = new THREE.Group(); s2.position.y = -0.3; s2.userData.bx = 0.3; s2.userData.bz = -0.08; s1.add(s2); g.userData.segs.push(s2);
      [-0.09, -0.03, 0.03, 0.09].forEach((x, i) => {
        const f = new THREE.Group(); f.position.set(x, 0, 0); f.userData.bx = [0.55, 0.25, 0.4, 0.75][i]; f.userData.bz = [0.35, 0.08, -0.12, -0.4][i]; s2.add(f); g.userData.segs.push(f);
        const L = [0.22, 0.27, 0.26, 0.2][i];
        add(CLAY.capsule(0.033, L, 0.004, 143 + i), pk, 0, -L / 2 - 0.02, 0, 0, 0, (i - 1.5) * 0.06, o, f);
      });
      g.userData.segs.forEach((sg) => { sg.rotation.x = sg.userData.bx || 0; sg.rotation.z = sg.userData.bz || 0; });
    } else if (id === 'pa') {
      add(CLAY.rcyl(0.05, 0.055, 0.55, 0.03, 12, 0.003, 50), '#f3f1e2', 0, -0.2, 0);
      add(CLAY.rcyl(0.045, 0.05, 0.25, 0.02, 12, 0.003, 51), '#d9e8b0', 0, -0.55, 0);
      for (let i = 0; i < 5; i++) add(CLAY.capsule(0.032, 0.6, 0.003, 52 + i), i % 2 ? '#3f8a2f' : '#4f9e36', (i - 2) * 0.05, -0.92, 0, 0, 0, (i - 2) * 0.12);
      for (let i = 0; i < 6; i++) add(CLAY.capsule(0.006, 0.06, 0, 58), '#e9dfc0', (i - 2.5) * 0.012, 0.1, 0, 0, 0, (i - 2.5) * 0.3);
    } else if (id === 'swat') {
      add(CLAY.rcyl(0.016, 0.016, 0.8, 0.008, 8, 0.001, 60), '#2a7ad8', 0, -0.38, 0, 0, 0, 0, { rough: 0.3 });
      add(CLAY.rbox(0.26, 0.3, 0.02, 0.06, 0.002, 61), '#ffd23a', 0, -0.92, 0, 0, 0, 0, { rough: 0.3 });
      for (let i = -2; i <= 2; i++) { add(new THREE.BoxGeometry(0.008, 0.26, 0.026), '#d89a10', i * 0.045, -0.92, 0); add(new THREE.BoxGeometry(0.22, 0.008, 0.026), '#d89a10', 0, -0.92 + i * 0.05, 0); }
    } else if (id === 'scratch') {
      add(CLAY.rcyl(0.018, 0.022, 0.85, 0.01, 8, 0.002, 62), '#c8a060', 0, -0.42, 0);
      for (let i = 0; i < 4; i++) add(new THREE.TorusGeometry(0.022, 0.004, 4, 10), '#8a6a3a', 0, -0.15 - i * 0.22, 0, Math.PI / 2, 0, 0);
      add(CLAY.rbox(0.09, 0.12, 0.03, 0.03, 0.002, 63), '#c8a060', 0, -0.9, 0.03, -0.6, 0, 0);
      for (let i = 0; i < 4; i++) add(CLAY.capsule(0.009, 0.04, 0, 64), '#b08850', (i - 1.5) * 0.02, -0.95, 0.07, -1.2, 0, 0);
    } else if (id === 'bag') {
      add(CLAY.capsule(0.012, 0.18, 0.001, 65), '#1e1e22', -0.04, -0.05, 0, 0, 0, -0.5, { rough: 0.25 });
      add(CLAY.capsule(0.012, 0.18, 0.001, 66), '#1e1e22', 0.04, -0.05, 0, 0, 0, 0.5, { rough: 0.25 });
      const b = add(CLAY.ball(0.26, 14, 0.04, 67), '#1e1e22', 0, -0.42, 0, 0, 0, 0, { rough: 0.22 }); b.scale.set(1, 1.15, 0.8);
      add(CLAY.ball(0.08, 8, 0.02, 68), '#e8742a', 0.08, -0.5, 0.17, 0, 0, 0, { rough: 0.5 });
    } else if (id === 'ladle') {
      add(CLAY.rcyl(0.016, 0.016, 0.7, 0.008, 8, 0.001, 69), '#cfd3d8', 0, -0.35, 0, 0, 0, 0, { rough: 0.2, ns: 0 });
      add(new THREE.SphereGeometry(0.13, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#d8dce0', 0, -0.78, 0.06, Math.PI / 2, 0, 0, { rough: 0.15, side: 1, ns: 0 });
    } else if (id === 'tteok') {
      let par = g; g.userData.segs = [];
      for (let i = 0; i < 6; i++) { const sg = new THREE.Group(); sg.position.y = i === 0 ? 0 : -0.24; par.add(sg); add(CLAY.rcyl(0.045, 0.045, 0.26, 0.04, 12, 0.004, 70 + i), '#f6f2e6', 0, -0.12, 0, 0, 0, 0, { rough: 0.35 }, sg); g.userData.segs.push(sg); par = sg; }
    } else if (id === 'cart') {
      // 몸에 붙이는 카트: 할매 앞, 바퀴가 바닥(y=0)
      g.userData.onBody = true;
      const red = M('#d8342a', { rough: 0.35 }), wire = M('#c9ccd0', { rough: 0.25, ns: 0 }), blk = M('#222222', { rough: 0.4 });
      DOLL.mesh(CLAY.rcyl(0.025, 0.025, 0.62, 0.01, 8, 0, 80), red, 0, 0.72, 0.36, g).rotation.z = Math.PI / 2;
      [-1, 1].forEach((s2) => { const p = DOLL.mesh(CLAY.rcyl(0.014, 0.014, 0.42, 0.005, 6, 0, 79), wire, s2 * 0.28, 0.62, 0.48, g); p.rotation.x = 0.9; });
      DOLL.mesh(CLAY.rbox(0.6, 0.42, 0.72, 0.04, 0.002, 81), wire, 0, 0.5, 0.92, g);
      DOLL.mesh(CLAY.rbox(0.54, 0.34, 0.66, 0.03, 0.002, 82), M('#3f8a3a', { rough: 0.5 }), 0, 0.58, 0.92, g);
      DOLL.mesh(CLAY.ball(0.15, 10, 0.02, 83), M('#d6ecaa', { rough: 0.5 }), 0.12, 0.8, 0.86, g);
      DOLL.mesh(CLAY.ball(0.13, 10, 0.02, 88), M('#e8742a', { rough: 0.5 }), -0.12, 0.78, 1.0, g);
      const lk = DOLL.mesh(CLAY.capsule(0.035, 0.55, 0.003, 84), M('#4f9e36', { rough: 0.5 }), -0.15, 0.95, 0.85, g); lk.rotation.x = 0.5;
      [[-0.25, 0.65], [0.25, 0.65], [-0.25, 1.2], [0.25, 1.2]].forEach((w, i) => { DOLL.mesh(CLAY.rcyl(0.012, 0.012, 0.26, 0.005, 6, 0, 85), wire, w[0], 0.2, w[1], g); const wh = DOLL.mesh(CLAY.rcyl(0.06, 0.06, 0.045, 0.015, 12, 0, 86 + i), blk, w[0], 0.06, w[1], g); wh.rotation.z = Math.PI / 2; });
    }
    if (!g.userData.onBody) g.scale.setScalar(1.45);
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return g;
  };

  // ---------- 상인 ----------
  // spec: {shirt, sleeve, apron('full'|'half'|'vest'|''), apronC, pants, skin, hair, hs, hat, hatC, belly, must, shoe, boots, gloveC, sash, towel, h}
  D.merchant = function (sp) {
    // 2등신 점토 인형: 큰 머리, 달걀 몸통, 짧은 팔다리, 동그란 손
    const k = sp.h || 0.9, belly = sp.belly || 1;
    const B = new Parts(), AL = new Parts(), AR = new Parts(), LL = new Parts(), LR = new Parts();
    const BY = 0.64, BR = 0.3 * belly, BH = 0.31;
    const egg = (y) => { const t = (y - BY) / BH; return BR * Math.sqrt(Math.max(0.04, 1 - t * t)); };
    B.add(CLAY.ball(BR, 18, 0.008, 21), sp.shirt, 0, BY, 0, 0, 0, 0, 1, BH / BR, 0.86);
    B.add(CLAY.ball(BR * 0.96, 16, 0.006, 28), sp.pants, 0, BY - 0.07, 0, 0, 0, 0, 1.02, BH / BR * 0.82, 0.88);
    B.add(CLAY.ball(BR * 0.98, 16, 0.006, 22), sp.shirt, 0, BY + 0.05, 0, 0, 0, 0, 1.01, BH / BR * 0.82, 0.87);
    if (sp.apron === 'full' || sp.apron === 'half') {
      const top = sp.apron === 'full' ? 0.9 : 0.68;
      const pts = []; for (let i = 0; i <= 7; i++) { const y = 0.4 + (top - 0.4) * i / 7; pts.push(new THREE.Vector2(egg(y) + 0.016, y)); }
      const lg = new THREE.LatheGeometry(pts, 12, -Math.PI * 0.27, Math.PI * 0.54); lg.computeVertexNormals();
      B.add(lg, sp.apronC, 0, 0, 0, 0, 0, 0, 1, 1, 0.88);
      if (sp.apron === 'full') [-1, 1].forEach((s) => B.add(CLAY.capsule(0.016, 0.16, 0.001, 27), sp.apronC, s * 0.1, 0.96, 0.08, 0.35, 0, s * 0.35));
    }
    if (sp.apron === 'vest') {
      [-1, 1].forEach((s) => { const lg = new THREE.LatheGeometry([0.46, 0.58, 0.7, 0.82, 0.9].map((y) => new THREE.Vector2(egg(y) + 0.016, y)), 10, s > 0 ? Math.PI * 0.07 : Math.PI * 1.13, Math.PI * 0.8); lg.computeVertexNormals(); B.add(lg, sp.apronC, 0, 0, 0, 0, 0, 0, 1, 1, 0.88); });
    }
    if (sp.sash) B.add(new THREE.TorusGeometry(BR * 1.0, 0.035, 6, 20), sp.sash, 0, BY + 0.02, 0, Math.PI / 2, 0.8, 0, 1, 0.86, 1);
    const hy = 1.24, HR = 0.4, f = HR / 0.28;
    B.add(CLAY.ball(HR, 22, 0.005, 24), sp.skin, 0, hy, 0, 0, 0, 0, 1, 0.96, 0.96);
    [-1, 1].forEach((s) => B.add(CLAY.ball(0.07, 8, 0.003, 25), sp.skin, s * 0.385, hy - 0.04, 0, 0, 0, 0, 0.5, 1, 0.8));
    face(B, 0, hy - 0.03, 0, HR * 0.96, { skin: sp.skin, brow: sp.brow || '#3a2a20', mustache: sp.must, angry: true, open: sp.open });
    const hs = sp.hs;
    if (hs === 'short') B.add(CLAY.ball(HR * 1.09, 18, 0.004, 26), sp.hair, 0, hy + 0.07, -0.05, 0.18, 0, 0, 1, 0.8, 1);
    else if (hs === 'perm') { CLAY.srand(77); for (let i = 0; i < 46; i++) { const th = CLAY.rnd() * 6.28, y = 1 - CLAY.rnd() * 1.05, rr = Math.sqrt(1 - y * y); const x = Math.cos(th) * rr, z = Math.sin(th) * rr; if (z > 0.3 && y < 0.45) continue; if (y < -0.05 && z > -0.2) continue; B.add(CLAY.ball(0.1, 8, 0.004, 200 + i), sp.hair, x * HR * 1.06, hy + y * HR * 1.03 + 0.03, z * HR * 1.06 - 0.01); } }
    else if (hs === 'bob') { B.add(CLAY.ball(HR * 1.1, 18, 0.008, 29), sp.hair, 0, hy + 0.01, -0.06, 0, 0, 0, 1.03, 0.97, 1); B.add(CLAY.ball(HR * 0.9, 14, 0.008, 30), sp.hair, 0, hy + 0.24, 0.1, 0, 0, 0, 1.05, 0.42, 0.78); }
    else if (hs === 'bald') B.add(CLAY.ball(HR * 0.74, 14, 0.003, 31), sp.hair, 0, hy - 0.03, -0.2, 0, 0, 0, 1.32, 0.6, 0.8);
    const hat = sp.hat;
    if (hat === 'cap') { B.add(CLAY.ball(HR * 1.07, 18, 0.005, 32), sp.hatC, 0, hy + 0.11, 0, 0, 0, 0, 1, 0.7, 1); B.add(CLAY.rbox(0.3 * f, 0.035, 0.18 * f, 0.016, 0.002, 33), sp.hatC, 0, hy + 0.14, 0.36, -0.12, 0, 0); }
    else if (hat === 'bandana') { B.add(CLAY.ball(HR * 1.08, 18, 0.005, 34), sp.hatC, 0, hy + 0.1, -0.01, 0, 0, 0, 1, 0.68, 1); B.add(CLAY.ball(0.085, 8, 0.004, 35), sp.hatC, 0, hy + 0.05, -0.39, 0, 0, 0, 1.4, 0.8, 0.8); }
    else if (hat === 'chef') B.add(CLAY.rcyl(0.3, 0.3, 0.26, 0.07, 18, 0.005, 36), sp.hatC, 0, hy + 0.36, 0);
    else if (hat === 'band') { B.add(new THREE.TorusGeometry(HR * 1.02, 0.045, 6, 22), sp.hatC, 0, hy + 0.14, 0, Math.PI / 2 + 0.08, 0, 0); B.add(CLAY.ball(0.07, 8, 0.004, 37), sp.hatC, 0, hy + 0.14, -0.37, 0, 0, 0, 1.4, 0.7, 0.7); }
    else if (hat === 'visor') { B.add(new THREE.TorusGeometry(HR * 1.02, 0.04, 6, 22), sp.hatC, 0, hy + 0.14, 0, Math.PI / 2 + 0.05, 0, 0); B.add(CLAY.rbox(0.32 * f, 0.03, 0.2 * f, 0.014, 0.002, 38), sp.hatC, 0, hy + 0.16, 0.37, -0.25, 0, 0); }
    if (sp.towel) B.add(new THREE.TorusGeometry(0.17, 0.05, 6, 16), sp.towel, 0, 0.9, 0, Math.PI / 2 - 0.15, 0, 0, 1.3, 1, 1);
    const shY = 0.82, shX = 0.27 * Math.max(1, belly * 0.95);
    [[AL, -1], [AR, 1]].forEach(([P, s]) => {
      P.add(CLAY.capsule(0.085, 0.08, 0.005, 40 + s), sp.sleeve || sp.shirt, 0, -0.08, 0);
      P.add(CLAY.capsule(0.068, 0.06, 0.005, 42 + s), sp.arm || sp.skin, 0, -0.19, 0);
      if (sp.gloveC) P.add(CLAY.capsule(0.074, 0.06, 0.004, 44 + s), sp.gloveC, 0, -0.22, 0);
      P.add(CLAY.ball(0.09, 12, 0.004, 46 + s), sp.gloveC || sp.skin, 0, -0.29, 0.01);
    });
    [[LL, -1], [LR, 1]].forEach(([P, s]) => {
      P.add(CLAY.capsule(0.1, 0.08, 0.006, 50 + s), sp.pants, 0, -0.1, 0);
      if (sp.boots) P.add(CLAY.capsule(0.105, 0.08, 0.004, 54 + s), sp.shoe, 0, -0.18, 0);
      P.add(CLAY.ball(0.12, 12, 0.004, 52 + s), sp.shoe || '#2a2a2a', 0, -0.26, 0.05, 0, 0, 0, 1, 0.62, 1.35);
    });
    const sc = (g) => { g.scale(k, k, k); g.computeBoundingSphere(); return g; };
    return { body: sc(B.build()), armL: sc(AL.build()), armR: sc(AR.build()), legL: sc(LL.build()), legR: sc(LR.build()), sh: [shX * k, shY * k], hip: [0.12 * k, 0.33 * k], hand: 0.3 * k, k };
  };
})();
