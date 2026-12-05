// 그리기 바탕: 렌더러·빛·카메라 + 빵집 식탁(체크 식탁보·벽지·가랜드·뒤 선반) + 케이크 받침대 셋.
(function () {
  const R = (window.RND = {});
  const D = window.DATA;
  const M = (c, o) => CLAY.mat(c, o);
  R.init = function (canvas) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    R.renderer = r;
    const s = (R.scene = new THREE.Scene());
    s.background = new THREE.Color('#ffe3ea');
    R.camera = new THREE.PerspectiveCamera(32, 1, 0.5, 200);
    R.hemi = new THREE.HemisphereLight('#fffaf4', '#d8a8b8', 1.2); s.add(R.hemi);
    const sun = (R.sun = new THREE.DirectionalLight('#fff2e2', 2.0));
    sun.position.set(-7, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera; sc.left = -10; sc.right = 10; sc.top = 9; sc.bottom = -6; sc.near = 4; sc.far = 40;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025; sun.shadow.radius = 4;
    s.add(sun); s.add(sun.target); sun.target.position.set(0, 1, 0);
    R.fill = new THREE.DirectionalLight('#e8e4ff', 0.5); R.fill.position.set(9, 5, 8); s.add(R.fill);
    // 뒤에서 오는 테두리빛: 케이크 윤곽이 벽에서 떨어져 보이게
    R.rim = new THREE.DirectionalLight('#ffffff', 0.6); R.rim.position.set(2, 6, -10); s.add(R.rim);
    CLAY.step = 0.3;
    buildRoom();
    buildStands();
    FX.init(s);
    R.resize();
    window.addEventListener('resize', R.resize);
    return R;
  };
  R.resize = function () {
    const w = window.innerWidth, h = window.innerHeight;
    R.renderer.setSize(w, h, false);
    R.camera.aspect = w / h; R.camera.updateProjectionMatrix();
    R.aspect = w / h;
    if (R._fit) R.fit(R._fit[0], R._fit[1]);
  };
  // ---------- 무늬 그림 ----------
  function canvasTex(w, h, fn, rep) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; fn(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  // 체크 식탁보: 두 겹 줄이 겹친 곳이 더 진한 깅엄
  function gingham(g, w, h, c) {
    g.fillStyle = '#fffaf6'; g.fillRect(0, 0, w, h);
    const n = 8, s = w / n;
    g.globalAlpha = 0.55; g.fillStyle = c;
    for (let i = 0; i < n; i += 2) { g.fillRect(i * s, 0, s, h); g.fillRect(0, i * s, w, s); }
    g.globalAlpha = 1;
    // 실 결
    for (let i = 0; i < 1400; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.18)' : 'rgba(120,40,60,.06)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); }
  }
  R.clothTex = null;
  function buildRoom() {
    const s = R.scene;
    // 벽: 세로 줄 벽지 + 작은 하트 점
    R.wallTex = canvasTex(256, 256, (g, w, h) => {}, [10, 4]);
    const wall = (R.wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.MeshStandardMaterial({ map: R.wallTex, roughness: 0.9, emissive: '#ffffff', emissiveMap: R.wallTex, emissiveIntensity: 0.45 })));
    wall.position.set(0, 9, -7); wall.receiveShadow = true; s.add(wall);
    // 걸레받이 나무 띠
    const base = new THREE.Mesh(CLAY.rbox(60, 0.7, 0.3, 0.1, 0.01, 2), M('#f6e2c8', { rough: 0.7, ns: 0.3 }));
    base.position.set(0, -0.1, -6.85); s.add(base);
    // 식탁: 두툼한 나무 상판 위에 체크 식탁보
    R.clothTex = canvasTex(256, 256, (g, w, h) => gingham(g, w, h, '#ff9fb8'), [9, 10]);
    const cloth = (R.cloth = new THREE.Mesh(new THREE.BoxGeometry(40, 0.12, 26), new THREE.MeshStandardMaterial({ map: R.clothTex, roughness: 0.95 })));
    cloth.position.set(0, -0.06, 6); cloth.receiveShadow = true; s.add(cloth);
    // 식탁보 앞 늘어진 주름(물결 판)
    const fg = new THREE.PlaneGeometry(40, 1.6, 120, 1), fp = fg.attributes.position;
    for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, Math.sin(x * 2.2) * 0.12); }
    fg.computeVertexNormals();
    const frill = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: R.clothTex, roughness: 0.95, side: THREE.DoubleSide }));
    frill.position.set(0, -0.86, 19.02); frill.receiveShadow = true; s.add(frill);
    // 가랜드: 벽에 늘어진 줄 + 세모 깃발
    const flags = new THREE.Group(), FC = ['#ff8fb0', '#ffd66a', '#8ad8f0', '#a8e88a', '#c8a8ff'];
    for (let side = -1; side <= 1; side += 2) {
      for (let k = 0; k < 9; k++) {
        const t = k / 8, x = side * (0.9 + t * 9.5), y = 5.5 - Math.sin(Math.PI * t) * 0.9 + t * 0.4;
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.85, 3), M(FC[(k + (side > 0 ? 2 : 0)) % FC.length], { rough: 0.7, ns: 0.4 }));
        f.rotation.z = Math.PI; f.rotation.y = Math.PI / 6; f.position.set(x, y - 0.42, -6.7); flags.add(f);
      }
    }
    s.add(flags);
    // 뒤 선반: 양옆 병·통 (넓은 화면에서 보임)
    const shelfM = M('#f2d2a8', { rough: 0.7, ns: 0.4 });
    [-1, 1].forEach((sd) => {
      const sh = new THREE.Mesh(CLAY.rbox(5.5, 0.22, 1.1, 0.08, 0.01, sd + 5), shelfM); sh.position.set(sd * 10.2, 3.6, -6.3); sh.castShadow = true; sh.receiveShadow = true; s.add(sh);
      const JC = sd < 0 ? ['#ffb8cc', '#fff0c8', '#c8f0d8'] : ['#c8d8ff', '#ffd8b0', '#f8c8f0'];
      for (let k = 0; k < 3; k++) {
        const x = sd * (8.4 + k * 1.7), hh = 0.9 + (k % 2) * 0.4;
        const jar = new THREE.Mesh(CLAY.rcyl(0.46, 0.5, hh, 0.12, 20, 0.02, k + sd), M(JC[k], { rough: 0.3, ns: 0.3 }));
        jar.position.set(x, 3.71 + hh / 2, -6.3); jar.castShadow = true; s.add(jar);
        const lid = new THREE.Mesh(CLAY.rcyl(0.5, 0.5, 0.2, 0.08, 20, 0.01, k), M('#ffffff', { rough: 0.5, ns: 0.3 }));
        lid.position.set(x, 3.71 + hh + 0.1, -6.3); s.add(lid);
      }
    });
    // 앞 식탁 위 소품: 왼쪽 밀대, 오른쪽 거품기 그릇(화면 가장자리)
    const pin = new THREE.Group();
    const pb = new THREE.Mesh(CLAY.capsule(0.28, 2.6, 0.01, 1), M('#f4cf98', { rough: 0.6, ns: 0.5 })); pb.rotation.z = Math.PI / 2; pin.add(pb);
    [-1, 1].forEach((sd) => { const hd = new THREE.Mesh(CLAY.capsule(0.12, 0.7, 0.005, 2), M('#c88a4e', { rough: 0.6, ns: 0.5 })); hd.rotation.z = Math.PI / 2; hd.position.x = sd * 1.9; pin.add(hd); });
    pin.position.set(-8.6, 0.28, 3.2); pin.rotation.y = 0.5; pin.traverse((o) => (o.castShadow = true)); s.add(pin);
    const bowl = new THREE.Mesh(CLAY.rcyl(1.0, 0.6, 0.9, 0.2, 28, 0.02, 4), M('#bfe8f6', { rough: 0.3, ns: 0.3 }));
    bowl.position.set(8.8, 0.45, 2.8); bowl.castShadow = true; s.add(bowl);
    const crm = new THREE.Mesh(CLAY.ball(0.85, 18, 0.06, 3), M('#fffaf2', { rough: 0.4, ns: 0.3 })); crm.scale.y = 0.45; crm.position.set(8.8, 0.95, 2.8); s.add(crm);
  }
  // 벽·식탁보 색을 판마다 바꾼다
  R.theme = function (st) {
    const g = R.wallTex.image.getContext('2d'), w = 256, h = 256;
    g.fillStyle = st.wall[0]; g.fillRect(0, 0, w, h);
    g.fillStyle = st.wall[1]; g.fillRect(0, 0, w / 2, h);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(w / 2 - 6, 0, 6, h); g.fillRect(w - 6, 0, 6, h);
    g.fillStyle = 'rgba(255,255,255,.7)';
    const heart = (x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.35); g.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.4, y - s, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.4, y - s, x + s, y - s * 0.4, x, y + s * 0.35); g.fill(); };
    heart(w * 0.75, h * 0.3, 14); heart(w * 0.75, h * 0.8, 14);
    R.wallTex.needsUpdate = true;
    const cg = R.clothTex.image.getContext('2d'); gingham(cg, 256, 256, st.cloth); R.clothTex.needsUpdate = true;
    R.scene.background.set(st.wall[0]);
  };
  // ---------- 케이크 받침대 셋 ----------
  R.stands = [];
  function buildStands() {
    const porc = new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.16, metalness: 0 }), gold = new THREE.MeshStandardMaterial({ color: '#f6c25a', roughness: 0.3, metalness: 0, emissive: '#7a4a00', emissiveIntensity: 0.25 });
    for (let k = 0; k < 3; k++) {
      const g = new THREE.Group(), x = (k - 1) * D.GAP;
      const foot = new THREE.Mesh(CLAY.rcyl(0.62, 0.78, 0.16, 0.07, 32, 0, k), porc); foot.position.y = 0.08;
      const neck = new THREE.Mesh(CLAY.rcyl(0.2, 0.3, 0.5, 0.06, 20, 0, k + 3), porc); neck.position.y = 0.4;
      const plate = new THREE.Mesh(CLAY.rcyl(1.72, 1.55, 0.13, 0.06, 48, 0, k + 6), porc); plate.position.y = D.PLATE_Y - 0.065;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.035, 6, 64), gold); rim.rotation.x = Math.PI / 2; rim.position.y = D.PLATE_Y - 0.01;
      // 받침 앞 레이스 테: 작은 반원 방울
      [foot, neck, plate].forEach((m) => { m.castShadow = true; m.receiveShadow = true; });
      g.add(foot, neck, plate, rim);
      for (let j = 0; j < 40; j++) { const a = (j / 40) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), porc); b.position.set(Math.cos(a) * 1.66, D.PLATE_Y - 0.14, Math.sin(a) * 1.66); g.add(b); }
      // 번호 딱지: 받침 발 앞 둥근 점토 딱지
      const tag = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ map: tagTex(k), transparent: true }));
      tag.position.set(0, 0.015, 1.98); tag.rotation.x = -Math.PI / 2; tag.scale.setScalar(1.15); g.add(tag);
      g.position.x = x; R.scene.add(g);
      // 고를 때 받침 아래 빛 고리
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.78, 1.98, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.02, 0); R.scene.add(ring);
      R.stands.push({ g, x, ring, glow: 0 });
    }
  }
  function tagTex(k) {
    return canvasTex(128, 128, (g) => {
      g.fillStyle = k === 2 ? '#ffd23a' : '#ffffff'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill();
      g.lineWidth = 8; g.strokeStyle = '#6a3a4a'; g.stroke();
      g.fillStyle = '#6a3a4a'; g.font = '700 70px Ttl, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(k + 1), 64, 70);
    });
  }
  R.tagRefresh = function () { R.stands.forEach((s, k) => { const t = s.g.children.find((c) => c.geometry && c.geometry.type === 'CircleGeometry'); if (t) { t.material.map = tagTex(k); t.material.needsUpdate = true; } }); };
  // ---------- 카메라: 받침 셋과 들어 올린 케이크 높이가 다 들어오게 ----------
  R.fit = function (n, hoverY) {
    R._fit = [n, hoverY];
    const port = R.aspect < 0.8, short = window.innerHeight < 480;
    R.el = port ? 0.55 : 0.36;
    const vf = THREE.MathUtils.degToRad(R.camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * R.aspect);
    // 위는 상단바 자리, 아래는 번호 딱지·단추 자리까지
    const halfW = D.GAP + (port ? 2.15 : 1.95), top = hoverY + (short ? 1.5 : 0.9), bot = port ? -0.3 : -1.1, halfH = (top - bot) / 2 + 0.3;
    const padH = port ? 1.5 : 1.08;
    const d = Math.max(halfW / Math.tan(hf / 2), (halfH * padH) / Math.tan(vf / 2)) + (port ? 0.4 : 0.9);
    const cy = (top + bot) / 2 + (port ? 1.2 : 0);
    R.camTarget = { d, cy };
  };
  R.camPos = function (d, cy, spin, lx, el) {
    el = el == null ? (R.el || 0.36) : el; const a = spin || 0; lx = lx || 0;
    R.camera.position.set(lx + Math.sin(a) * Math.cos(el) * d, cy + Math.sin(el) * d, Math.cos(a) * Math.cos(el) * d);
    R.camera.lookAt(lx, cy, 0);
  };
  // 화면 x(픽셀) → 이 높이에서의 세계 x
  const _v = new THREE.Vector3(), _r = new THREE.Raycaster(), _pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), _hit = new THREE.Vector3();
  R.worldX = function (px, py) {
    _v.set((px / window.innerWidth) * 2 - 1, -(py / window.innerHeight) * 2 + 1, 0.5);
    _r.setFromCamera(_v, R.camera);
    return _r.ray.intersectPlane(_pl, _hit) ? _hit.x : 0;
  };
  // 눌린 곳에 가장 가까운 받침(화면 x 기준, 넉넉하게)
  R.pickStand = function (px, py) {
    let best = -1, bd = 1e9;
    R.stands.forEach((s, k) => { _v.set(s.x, D.PLATE_Y + 0.8, 0).project(R.camera); const sx = (_v.x * 0.5 + 0.5) * window.innerWidth; const dd = Math.abs(sx - px); if (dd < bd) { bd = dd; best = k; } });
    return best;
  };
  R.render = function () { R.renderer.render(R.scene, R.camera); };
  // 처음 90프레임이 느리면 해상도·그림자를 낮춘다
  let fs = [], level = 0;
  R.perf = function (dt) {
    if (level >= 2 || fs.length > 400) return;
    fs.push(dt);
    if (fs.length === 90) {
      const m = fs.slice().sort((a, b) => a - b)[45];
      if (m > 0.024) { level++; if (level === 1) { R.renderer.setPixelRatio(1); R.resize(); } else { R.sun.shadow.mapSize.set(512, 512); R.sun.shadow.map && R.sun.shadow.map.dispose(); R.sun.shadow.map = null; } fs = []; }
    }
  };
})();
