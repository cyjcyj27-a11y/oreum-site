// 점토 케이크 한 층: 크림을 바른 몸통 + 위·아래 크림 방울 테 + 옆면 장식(딸기·초코칩·팥·블루베리·스프링클·진주) + 소스 흘림.
// 몸통 원점은 바닥 가운데. 크림 방울·장식은 꼭짓점 색으로 한 덩어리에 합쳐 재질 하나로 그린다.
(function () {
  const K = (window.CAKE = {});
  const vcMat = () => CLAY.mat('#ffffff', { rough: 0.42, ns: 0.25, vc: 1 });
  const vcShiny = () => CLAY.mat('#ffffff', { rough: 0.22, ns: 0.15, vc: 1, emis: '#1a1a1a', ei: 1 });
  // 꼭짓점 색 조각 합치기: items = [geo, matrix, color]
  function merge(items) {
    let n = 0; const gs = items.map((it) => { const g = it[0].index ? it[0].toNonIndexed() : it[0].clone(); g.applyMatrix4(it[1]); n += g.attributes.position.count; return [g, it[2]]; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    let o = 0;
    gs.forEach(([g, c]) => {
      const cnt = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
      const vc = g.attributes.color;
      for (let i = 0; i < cnt; i++) { const k = (o + i) * 3; if (vc) { C[k] = vc.getX(i) * c.r; C[k + 1] = vc.getY(i) * c.g; C[k + 2] = vc.getZ(i) * c.b; } else { C[k] = c.r; C[k + 1] = c.g; C[k + 2] = c.b; } }
      o += cnt; g.dispose();
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(N, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3));
    out.computeBoundingSphere();
    return out;
  }
  K.merge = merge;
  const M4 = (x, y, z, rx, ry, rz, s, sy) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(s || 1, sy || s || 1, s || 1));
  // 공용 작은 모양(한 번만 만든다)
  let G = null;
  function shapes() {
    if (G) return G;
    G = {};
    // 짤주머니 크림 방울: 위가 뾰족하게 돌아 올라간 별깍지 모양
    const pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; const r = Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t * 0.55) + (t > 0.85 ? 0 : 0); pts.push(new THREE.Vector2(Math.max(0.001, r), t * 1.25)); }
    pts.push(new THREE.Vector2(0.001, 1.32));
    const sw = CLAY.mergeNear(new THREE.LatheGeometry(pts, 10));
    // 별깍지 골: 각도마다 반지름을 조금씩 들쭉날쭉
    const p = sw.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + Math.cos(a * 6) * 0.13; p.setX(i, x * k); p.setZ(i, z * k); }
    sw.computeVertexNormals(); G.swirl = sw;
    G.ball = new THREE.SphereGeometry(1, 10, 7);
    G.ballS = new THREE.SphereGeometry(1, 7, 5);
    G.cap = new THREE.CapsuleGeometry(0.3, 1, 2, 6);
    // 딸기 반쪽: 끝이 뾰족한 달걀
    const sp = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; sp.push(new THREE.Vector2(Math.max(0.001, Math.sin(Math.PI * t) * (1 - t * 0.45) * 0.62 + (t < 0.15 ? 0 : 0)), t * 1.3 - 0.6)); }
    G.berry = CLAY.mergeNear(new THREE.LatheGeometry(sp, 12));
    G.leaf = new THREE.ConeGeometry(0.22, 0.5, 4);
    G.chip = new THREE.ConeGeometry(0.5, 0.75, 8);
    G.cube = CLAY.rbox(1, 1, 1, 0.18, 0.02, 3);
    G.slice = new THREE.CylinderGeometry(1, 1, 0.25, 14, 1, false, 0, Math.PI);
    G.star = new THREE.OctahedronGeometry(1, 0);
    return G;
  }
  const col = (c) => new THREE.Color(c);
  // 한 층 만들기
  K.tier = function (st, i, r, h) {
    shapes();
    const grp = new THREE.Group();
    const front = new THREE.Color(st.tiers[i]);
    // 몸통: 위 가장자리가 둥근 원기둥, 꼭짓점 색으로 아래쪽을 살짝 진하게
    const bg = CLAY.rcyl(r, r * 0.995, h, Math.min(0.12, h * 0.3), 40, r * 0.014, i * 7 + 3);
    bg.translate(0, h / 2, 0);
    const p = bg.attributes.position, cc = new Float32Array(p.count * 3), c = new THREE.Color(), dark = front.clone().multiplyScalar(0.84);
    for (let k = 0; k < p.count; k++) { const y = p.getY(k) / h; c.copy(dark).lerp(front, Math.min(1, 0.35 + y * 0.9)); cc[k * 3] = c.r; cc[k * 3 + 1] = c.g; cc[k * 3 + 2] = c.b; }
    bg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    const body = new THREE.Mesh(bg, CLAY.mat('#ffffff', { rough: 0.5, ns: 0.4, vc: 1 }));
    body.castShadow = body.receiveShadow = true; grp.add(body);
    const items = [], shiny = [];
    const bead = col(st.bead), seed = i * 31 + st.n * 7;
    CLAY.srand(seed + 1);
    // 위 테: 별깍지 크림 방울
    const nTop = Math.max(8, Math.round(r * 2 * Math.PI / 0.19));
    const bs = Math.min(0.12, h * 0.26);
    for (let k = 0; k < nTop; k++) { const a = (k / nTop) * Math.PI * 2; items.push([G.swirl, M4(Math.cos(a) * (r - bs * 0.55), h - 0.02, Math.sin(a) * (r - bs * 0.55), 0, -a + CLAY.rnd(), 0, bs * (0.92 + CLAY.rnd() * 0.16)), bead]); }
    // 아래 테: 둥근 크림 방울
    const nBot = Math.max(8, Math.round(r * 2 * Math.PI / 0.15));
    const bb = Math.min(0.075, h * 0.17);
    for (let k = 0; k < nBot; k++) { const a = ((k + 0.5) / nBot) * Math.PI * 2; items.push([G.ball, M4(Math.cos(a) * (r + bb * 0.25), bb * 0.75, Math.sin(a) * (r + bb * 0.25), 0, 0, 0, bb), bead]); }
    // 소스 흘림: 위 가장자리를 따라 짧고 긴 방울
    if (st.drip) {
      const dc = col(st.drip), nd = Math.max(8, Math.round(r * 2 * Math.PI / 0.22));
      for (let k = 0; k < nd; k++) {
        const a = ((k + 0.3) / nd) * Math.PI * 2, len = h * (0.18 + CLAY.rnd() * 0.42), rr = r + 0.012;
        shiny.push([G.cap, M4(Math.cos(a) * rr, h - len * 0.5 - 0.02, Math.sin(a) * rr, 0, 0, 0, 0.11, len * 0.75), dc]);
      }
      // 위쪽 소스 띠
      const ring = new THREE.TorusGeometry(r - 0.03, 0.045, 6, 48); shiny.push([ring, M4(0, h - 0.035, 0, Math.PI / 2, 0, 0, 1), dc]);
    }
    // 옆면 장식
    const nS = Math.max(5, Math.round(r * 2 * Math.PI / 0.42)), my = h * 0.5;
    for (let k = 0; k < nS; k++) {
      const a = ((k + 0.25) / nS) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
      if (st.deco === 'berry') {
        shiny.push([G.berry, M4(ca * (r + 0.02), my, sa * (r + 0.02), 0, -a, -Math.PI / 2 + 0.25, Math.min(0.15, h * 0.32)), col('#ff3a5a')]);
      } else if (st.deco === 'chip') {
        shiny.push([G.chip, M4(ca * (r + 0.04), my - h * 0.08, sa * (r + 0.04), 0, -a, -Math.PI / 2, 0.075), col('#3a1a0c')]);
        if (k % 2 === 0) shiny.push([G.ball, M4(ca * (r + 0.03), my + h * 0.16, sa * (r + 0.03), 0, 0, 0, 0.055), col('#e8203a')]);
      } else if (st.deco === 'bean') {
        for (let j = 0; j < 3; j++) items.push([G.ballS, M4(Math.cos(a + j * 0.05) * (r + 0.015), my + (j - 1) * h * 0.12, Math.sin(a + j * 0.05) * (r + 0.015), 0, 0, 0, 0.042, 0.034), col('#8a2a2a')]);
      } else if (st.deco === 'blue') {
        shiny.push([G.ball, M4(ca * (r + 0.03), my, sa * (r + 0.03), 0, 0, 0, Math.min(0.08, h * 0.17)), col('#3a3a9a')]);
        items.push([G.leaf, M4(Math.cos(a + 0.12) * (r + 0.02), my + 0.06, Math.sin(a + 0.12) * (r + 0.02), 0, -a, -Math.PI / 2, 0.16), col('#5ab84a')]);
      } else if (st.deco === 'spr') {
        const S = ['#ff3a8a', '#ffd21a', '#3ad8ff', '#7ae83a', '#ffffff', '#b45aff'];
        for (let j = 0; j < 4; j++) { const aa = a + (CLAY.rnd() - 0.5) * 0.5, yy = h * (0.2 + CLAY.rnd() * 0.6); shiny.push([G.cap, M4(Math.cos(aa) * (r + 0.01), yy, Math.sin(aa) * (r + 0.01), CLAY.rnd() * 3, -aa, Math.PI / 2 + CLAY.rnd() * 2, 0.06, 0.07), col(S[(k * 4 + j) % S.length])]); }
      } else if (st.deco === 'lemon') {
        // 반달 레몬 조각 + 머랭 뿔
        shiny.push([G.slice, M4(ca * (r + 0.03), my, sa * (r + 0.03), Math.PI / 2, 0, -a + Math.PI / 2, Math.min(0.13, h * 0.28)), col('#ffd21a')]);
        items.push([G.swirl, M4(Math.cos(a + Math.PI / nS) * (r + 0.02), h * 0.35, Math.sin(a + Math.PI / nS) * (r + 0.02), Math.PI / 2, 0, -(a + Math.PI / nS) + Math.PI / 2, 0.07), col('#fffaf0')]);
      } else if (st.deco === 'cherry') {
        shiny.push([G.ball, M4(ca * (r + 0.05), my, sa * (r + 0.05), 0, 0, 0, Math.min(0.085, h * 0.18)), col('#d8102a')]);
        items.push([G.cap, M4(ca * (r + 0.06), my + 0.1, sa * (r + 0.06), 0, 0, 0.5, 0.025, 0.12), col('#3a7a2a')]);
      } else if (st.deco === 'cocoa') {
        for (let j = 0; j < 5; j++) { const aa = a + (CLAY.rnd() - 0.5) * 0.4, yy = h * (0.25 + CLAY.rnd() * 0.55); items.push([G.ballS, M4(Math.cos(aa) * (r + 0.008), yy, Math.sin(aa) * (r + 0.008), 0, 0, 0, 0.026), col('#6a3a1e')]); }
      } else if (st.deco === 'cube') {
        shiny.push([G.cube, M4(ca * (r + 0.05), my, sa * (r + 0.05), 0.3, -a + 0.4, 0.2, Math.min(0.12, h * 0.25)), col(st.cubeCol || '#ffa21a')]);
      } else if (st.deco === 'sesame') {
        for (let j = 0; j < 6; j++) { const aa = a + (CLAY.rnd() - 0.5) * 0.45, yy = h * (0.2 + CLAY.rnd() * 0.6); items.push([G.cap, M4(Math.cos(aa) * (r + 0.006), yy, Math.sin(aa) * (r + 0.006), 0, -aa, CLAY.rnd() * 3, 0.03, 0.035), col(j % 3 ? '#1e1a18' : '#fffaf0')]); }
      } else if (st.deco === 'flower') {
        const fc = col(st.flowerCol || '#ff9ab8');
        for (let j = 0; j < 5; j++) { const pa = (j / 5) * Math.PI * 2; items.push([G.ball, M4(ca * (r + 0.02) - sa * Math.cos(pa) * 0.045, my + Math.sin(pa) * 0.045, sa * (r + 0.02) + ca * Math.cos(pa) * 0.045, 0, 0, 0, 0.035), fc]); }
        shiny.push([G.ballS, M4(ca * (r + 0.04), my, sa * (r + 0.04), 0, 0, 0, 0.025), col('#ffd23a')]);
      } else if (st.deco === 'star') {
        shiny.push([G.star, M4(ca * (r + 0.04), my, sa * (r + 0.04), 0, -a, Math.PI / 4, Math.min(0.08, h * 0.18), Math.min(0.08, h * 0.18) * 1.2), col('#ffd23a')]);
        for (let j = 0; j < 3; j++) { const aa = a + (CLAY.rnd() - 0.5) * 0.6, yy = h * (0.2 + CLAY.rnd() * 0.6); shiny.push([G.ballS, M4(Math.cos(aa) * (r + 0.01), yy, Math.sin(aa) * (r + 0.01), 0, 0, 0, 0.018), col('#ffffff')]); }
      } else if (st.deco === 'pearl') {
        // 진주 꽃줄: 늘어진 곡선 + 꽃 한 송이
        for (let j = 0; j <= 6; j++) { const t = j / 6, aa = a + (t - 0.5) * (Math.PI * 2 / nS), yy = h * 0.72 - Math.sin(Math.PI * t) * h * 0.3; shiny.push([G.ballS, M4(Math.cos(aa) * (r + 0.012), yy, Math.sin(aa) * (r + 0.012), 0, 0, 0, 0.032), col('#fff8ee')]); }
        const fa = a - Math.PI / nS; items.push([G.swirl, M4(Math.cos(fa) * (r + 0.03), h * 0.72, Math.sin(fa) * (r + 0.03), Math.PI / 2, 0, -fa + Math.PI / 2, 0.075), col(i % 2 ? '#ffb8cc' : '#ffd6a8')]);
      }
    }
    if (items.length) { const m = new THREE.Mesh(merge(items), vcMat()); m.castShadow = true; m.receiveShadow = true; grp.add(m); }
    if (shiny.length) { const m = new THREE.Mesh(merge(shiny), vcShiny()); m.castShadow = true; grp.add(m); }
    // 제일 작은 층 위엔 딸기 하나
    if (i === 0) grp.add(K.topper(r, h));
    grp.userData = { r, h, i };
    return grp;
  };
  // 꼭대기 장식: 크림 한 덩이 + 큰 딸기 + 잎
  K.topper = function (r, h) {
    shapes();
    const items = [];
    items.push([G.swirl, M4(0, h - 0.02, 0, 0, 0.4, 0, 0.26, 0.2), col('#fffaf4')]);
    const g = new THREE.Group();
    const m1 = new THREE.Mesh(merge(items), vcMat()); m1.castShadow = true; g.add(m1);
    const sb = [[G.berry, M4(0, h + 0.36, 0, Math.PI, 0, 0.15, 0.3), col('#ff2e50')]];
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; sb.push([G.leaf, M4(Math.cos(a) * 0.08, h + 0.53, Math.sin(a) * 0.08, Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1, 0.5, 0.45), col('#3ab84a')]); }
    // 씨
    for (let k = 0; k < 14; k++) { const a = k * 2.4, t = 0.25 + (k % 4) * 0.17, rr = 0.17 * Math.sin(Math.PI * t) + 0.02; sb.push([G.ballS, M4(Math.cos(a) * rr, h + 0.52 - t * 0.38, Math.sin(a) * rr, 0, 0, 0, 0.014), col('#ffe68a')]); }
    const m2 = new THREE.Mesh(merge(sb), vcShiny()); m2.castShadow = true; g.add(m2);
    g.userData.topper = true;
    return g;
  };
  // 엔딩 초: 꽈배기 무늬 초 + 불꽃(빛남)
  K.candles = function (r, h, n) {
    shapes();
    const g = new THREE.Group(), flames = [];
    const C = ['#ff7aa8', '#7ad8ff', '#ffe066', '#a8f07a', '#c89aff'];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + 0.3, rr = r * 0.62;
      const c = new THREE.Mesh(CLAY.rcyl(0.045, 0.045, 0.42, 0.02, 10, 0.004, k), CLAY.mat(C[k % C.length], { rough: 0.35, ns: 0.2 }));
      c.position.set(Math.cos(a) * rr, h + 0.21, Math.sin(a) * rr); c.castShadow = true; g.add(c);
      const f = new THREE.Mesh(G.berry, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, 0.6) }));
      f.scale.set(0.07, 0.11, 0.07); f.rotation.x = Math.PI; f.position.set(c.position.x, h + 0.5, c.position.z); f.visible = false; g.add(f); flames.push(f);
    }
    g.userData.flames = flames;
    return g;
  };
})();
