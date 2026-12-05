// 알갱이: 크림 튐(내려놓을 때), 스프링클 꽃가루(판 끝), 반짝이. InstancedMesh 두 개를 돌려 쓴다.
(function () {
  const F = (window.FX = {});
  const N = 260;
  let ballM, capM, P = [];
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
  F.init = function (scene) {
    ballM = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ roughness: 0.4 }), N);
    capM = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.3, 1, 2, 5), new THREE.MeshStandardMaterial({ roughness: 0.35, emissive: '#222222' }), N);
    [ballM, capM].forEach((m) => { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.castShadow = false; scene.add(m); for (let i = 0; i < N; i++) m.setColorAt(i, _c.set('#fff')); });
  };
  function add(kind, x, y, z, vx, vy, vz, s, col, life, g) {
    if (P.length > N * 2 - 4) P.shift();
    P.push({ kind, x, y, z, vx, vy, vz, s, col: new THREE.Color(col), life, t: 0, g: g == null ? 9 : g, rx: Math.random() * 6, ry: Math.random() * 6, spin: (Math.random() - 0.5) * 14, floor: 0 });
  }
  // 크림 튐: 내려놓은 자리 둘레로 작은 방울
  F.splat = function (x, y, r, col) {
    for (let i = 0; i < 16; i++) { const a = Math.random() * Math.PI * 2, sp = 1.4 + Math.random() * 2; add('b', x + Math.cos(a) * r, y + 0.05, Math.sin(a) * r, Math.cos(a) * sp, 2 + Math.random() * 2.5, Math.sin(a) * sp, 0.04 + Math.random() * 0.04, col, 0.6 + Math.random() * 0.3); }
  };
  // 스프링클 꽃가루: 위에서 흩날림
  const SC = ['#ff3a8a', '#ffd21a', '#3ad8ff', '#7ae83a', '#ffffff', '#b45aff', '#ff8a3a'];
  F.confetti = function (x, y, n) {
    for (let i = 0; i < (n || 90); i++) { const a = Math.random() * Math.PI * 2, sp = 1 + Math.random() * 4.5; add('c', x + (Math.random() - 0.5) * 1.5, y, (Math.random() - 0.5) * 1.5, Math.cos(a) * sp, 4 + Math.random() * 5, Math.sin(a) * sp * 0.6, 0.06 + Math.random() * 0.03, SC[i % SC.length], 2.2 + Math.random() * 1.2, 5.5); }
  };
  // 반짝이: 위로 천천히
  F.sparkle = function (x, y, r) {
    for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2; add('b', x + Math.cos(a) * r * Math.random(), y + Math.random() * 0.6, Math.sin(a) * r * Math.random(), 0, 0.8 + Math.random(), 0, 0.035, '#fff6b0', 0.9, -0.5); }
  };
  F.update = function (dt) {
    let nb = 0, nc = 0;
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt;
      if (p.t > p.life) { P.splice(i, 1); continue; }
      p.vy -= p.g * dt;
      if (p.kind === 'c') { p.vx *= 1 - dt * 1.2; p.vz *= 1 - dt * 1.2; if (p.vy < -2.2) p.vy = -2.2; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.03) { p.y = 0.03; p.vy *= -0.2; p.vx *= 0.5; p.vz *= 0.5; }
      p.rx += p.spin * dt;
      const k = Math.min(1, (p.life - p.t) / 0.3), s = p.s * k;
      _p.set(p.x, p.y, p.z); _e.set(p.rx, p.ry, p.rx * 0.6); _q.setFromEuler(_e);
      if (p.kind === 'c') { if (nc >= N) continue; _s.set(s, s * 1.4, s); _m.compose(_p, _q, _s); capM.setMatrixAt(nc, _m); capM.setColorAt(nc, p.col); nc++; }
      else { if (nb >= N) continue; _s.set(s, s, s); _m.compose(_p, _q, _s); ballM.setMatrixAt(nb, _m); ballM.setColorAt(nb, p.col); nb++; }
    }
    ballM.count = nb; capM.count = nc;
    ballM.instanceMatrix.needsUpdate = capM.instanceMatrix.needsUpdate = true;
    if (ballM.instanceColor) ballM.instanceColor.needsUpdate = true;
    if (capM.instanceColor) capM.instanceColor.needsUpdate = true;
  };
  F.clear = function () { P = []; };
})();
