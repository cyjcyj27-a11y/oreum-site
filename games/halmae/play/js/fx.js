// 효과: 점토 부스러기(인스턴스 공), 먼지, 충격파 고리, 글자 튀기(퍽!), 별 반짝
(function () {
  const F = (window.FX = {});
  const CAP = 260;
  let im, P = [], rings = [], scene;
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
  const COL = { radish: ['#f4f1e6', '#4f9e36'], fish: ['#8a9cb4', '#c8d8e8'], hotteok: ['#d8963a', '#f2c060', '#5a3a1a'], disc: ['#f2e2b0', '#fff6d8'], meat: ['#e88a8a', '#ffffff'], tteok: ['#f6f2e6', '#ffffff'], pouch: ['#6a3a24', '#3a1a10'], note: ['#1d3a8a', '#ffd23a'], hit: ['#fff6c8', '#ffd23a', '#ffffff'], dust: ['#d8ccb4', '#c8bca4'], coin: ['#ffd84a', '#e8a818'] };
  F.init = function (sc) {
    scene = sc;
    const g = CLAY.ball(0.07, 8, 0.01, 600);
    im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 0.5 }), CAP);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = false; im.count = 0;
    for (let i = 0; i < CAP; i++) im.setColorAt(i, _c.set('#ffffff'));
    scene.add(im);
  };
  function add(x, y, z, vx, vy, vz, col, life, sz, grav) {
    if (P.length >= CAP) P.shift();
    P.push({ x, y, z, vx, vy, vz, c: new THREE.Color(col), life, t: 0, sz: sz || 1, g: grav == null ? 16 : grav });
  }
  F.burst = function (x, y, z, kind, n) {
    const cs = COL[kind] || COL.hit; n = n || 10;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = 2 + Math.random() * 4; add(x, y, z, Math.cos(a) * sp, 2 + Math.random() * 5, Math.sin(a) * sp, cs[i % cs.length], 0.6 + Math.random() * 0.5, 0.7 + Math.random() * 0.9); }
  };
  F.hit = function (x, y, z, big) {
    const n = big ? 14 : 7;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, sp = 3 + Math.random() * (big ? 7 : 4); add(x, y, z, Math.cos(a) * sp, 1 + Math.random() * 4, Math.sin(a) * sp, COL.hit[i % 3], 0.25 + Math.random() * 0.2, big ? 1.1 : 0.7, 6); }
  };
  F.dust = function (x, z, n) {
    n = n || 3;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; add(x + Math.cos(a) * 0.3, 0.1, z + Math.sin(a) * 0.3, Math.cos(a) * 1.2, 0.8 + Math.random(), Math.sin(a) * 1.2, COL.dust[i % 2], 0.5 + Math.random() * 0.3, 1.6 + Math.random(), 1); }
  };
  F.ring = function (x, z, r, col) {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), new THREE.MeshBasicMaterial({ color: col || '#ffffff', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.08, z); m.renderOrder = 4; scene.add(m);
    rings.push({ m, r, t: 0, T: 0.45 });
  };
  F.cone = function (x, z, yaw) {
    for (let i = 0; i < 26; i++) { const a = yaw + (Math.random() - 0.5) * 1.1, sp = 9 + Math.random() * 6; add(x + Math.sin(a) * 1.2, 1.6, z + Math.cos(a) * 1.2, Math.sin(a) * sp, Math.random() * 2, Math.cos(a) * sp, i % 2 ? '#ffffff' : '#ffd23a', 0.6, 1.2, 0); }
  };
  F.update = function (dt) {
    let n = 0;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt;
      if (p.t > p.life) { P.splice(i, 1); continue; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; }
    }
    for (const p of P) {
      const k = 1 - Math.pow(p.t / p.life, 3);
      _m.compose(_v.set(p.x, p.y, p.z), _q, _s.setScalar(p.sz * k));
      im.setMatrixAt(n, _m); im.setColorAt(n, p.c); n++;
    }
    im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; r.t += dt; const f = r.t / r.T;
      if (f >= 1) { scene.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); rings.splice(i, 1); continue; }
      const s = 0.3 + f * r.r; r.m.scale.set(s, s, s); r.m.material.opacity = 0.8 * (1 - f);
    }
  };
  // 글자 튀기기(DOM): 퍽!·찰싹! 같은 의성어, 피해 숫자
  const pops = [];
  F.pop = function (wx, wy, wz, text, cls) {
    const el = document.createElement('div'); el.className = 'pop ' + (cls || ''); el.textContent = text;
    document.getElementById('pops').appendChild(el);
    pops.push({ el, p: new THREE.Vector3(wx, wy, wz), t: 0, T: cls === 'big' ? 1.0 : 0.7, dx: (Math.random() - 0.5) * 40 });
  };
  const _p = new THREE.Vector3();
  F.updatePops = function (dt, cam) {
    const w = window.innerWidth, h = window.innerHeight;
    for (let i = pops.length - 1; i >= 0; i--) {
      const o = pops[i]; o.t += dt;
      if (o.t > o.T) { o.el.remove(); pops.splice(i, 1); continue; }
      _p.copy(o.p); _p.y += o.t * 1.2; _p.project(cam);
      if (_p.z > 1) { o.el.style.opacity = 0; continue; }
      const f = o.t / o.T, sc = f < 0.15 ? 0.6 + f / 0.15 * 0.6 : 1.2 - (f - 0.15) * 0.3;
      o.el.style.transform = 'translate(' + ((_p.x * 0.5 + 0.5) * w + o.dx * f) + 'px,' + ((-_p.y * 0.5 + 0.5) * h) + 'px) translate(-50%,-50%) scale(' + sc.toFixed(2) + ')';
      o.el.style.opacity = f > 0.7 ? (1 - f) / 0.3 : 1;
    }
  };
  F.clear = function () { P.length = 0; pops.forEach((o) => o.el.remove()); pops.length = 0; rings.forEach((r) => scene.remove(r.m)); rings.length = 0; };
})();
