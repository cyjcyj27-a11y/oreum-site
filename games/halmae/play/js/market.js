// 재래시장 거리: 골목 7개(일자로 이어짐) + 중앙 광장. 가게·차양·간판·진열 물건·아케이드 지붕·셔터.
(function () {
  const W = (window.MKT = {});
  const M = (c, o) => CLAY.mat(c, o);
  W.L = 40; W.HW = 6.4; W.WALK = 5.3;
  W.zoneZ = (i) => [-i * W.L, -(i + 1) * W.L]; // [시작 z, 끝 z]
  W.PLAZA = { z0: -7 * 40, z1: -7 * 40 - 44, hw: 15 };
  const NAMES = {
    veg: ['싱싱야채', '총각야채', '제일청과', '무조건싸요', '배추왕국', '대파천국', '고추나라', '산지직송', '오늘만특가', '채소백화점'],
    fish: ['제일수산', '바다사랑', '동태나라', '오징어왕', '새우젓상회', '꽃게천국', '갈치대왕', '고등어집', '싱싱수산', '젓갈백화점'],
    snack: ['원조호떡', '떡볶이천국', '순대왕', '김밥나라', '꽈배기집', '어묵명가', '튀김백화점', '찹쌀도넛', '분식의정석', '호떡의전설'],
    dry: ['뻥튀기대장', '건어물나라', '멸치왕', '김가게', '오징어구이', '견과류상회', '황태덕장', '마른안주', '뻥이요상회', '한봉지천원'],
    meat: ['한우명가', '제일정육', '돼지천국', '수육전문', '족발대장', '갈비나라', '순대국밥', '닭강정', '고기백화점', '오늘도고기'],
    tteok: ['제일떡집', '방앗간', '가래떡전문', '인절미집', '시루떡', '고춧가루방앗간', '참기름집', '떡보의하루', '백설기', '꿀떡나라'],
    hlth: ['흑염소건강원', '양파즙', '홍삼나라', '칡즙명가', '배즙전문', '장어즙', '건강백세', '녹용상회', '약초나라', '즙의달인'],
    sq: ['번영회', '노래자랑', '경품추첨', '시식코너', '어묵꼬치', '솜사탕', '번데기', '군밤', '뻥튀기', '식혜'],
  };
  const BANNERS = ['김장철 대박 세일', '오늘만 이 가격', '덤은 없습니다', '깎아 달라 하지 마세요', '현금 결제 환영', '카드 수수료 별도', '정 없는 시장', '흥정 금지 구역'];

  // ---------- 그림판 ----------
  function floorTex(base) {
    const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, N, N);
    CLAY.srand(91);
    for (let i = 0; i < 40; i++) { const x = CLAY.rnd() * N, y = CLAY.rnd() * N, r = 20 + CLAY.rnd() * 70; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, CLAY.rnd() < 0.6 ? 'rgba(60,40,20,.10)' : 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    g.strokeStyle = 'rgba(40,30,20,.35)'; g.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, N); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(N, i * 128); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128 + 3, 0); g.lineTo(i * 128 + 3, N); g.stroke(); g.beginPath(); g.moveTo(0, i * 128 + 3); g.lineTo(N, i * 128 + 3); g.stroke(); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  // 간판 묶음 그림: 칸마다 글자(512x112), 20칸
  function signAtlas(names, cols) {
    const cw = 512, ch = 112, cv = document.createElement('canvas'); cv.width = cw * 2; cv.height = ch * 10; const g = cv.getContext('2d');
    names.forEach((n, i) => {
      n = T(n);
      const x = (i % 2) * cw, y = Math.floor(i / 2) * ch, c = cols[i % cols.length];
      g.fillStyle = c[0]; g.fillRect(x, y, cw, ch);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, y, cw, 10);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + ch - 10, cw, 10);
      g.strokeStyle = c[2] || 'rgba(0,0,0,.35)'; g.lineWidth = 8; g.strokeRect(x + 6, y + 6, cw - 12, ch - 12);
      let fs = 74; g.font = '700 ' + fs + 'px GSans, sans-serif';
      while (g.measureText(n).width > cw - 60 && fs > 30) { fs -= 4; g.font = '700 ' + fs + 'px GSans, sans-serif'; }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,.25)'; g.strokeText(n, x + cw / 2, y + ch / 2 + 4);
      g.fillStyle = c[1]; g.fillText(n, x + cw / 2, y + ch / 2 + 2);
    });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  function bannerTex(text, bg, fg) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 160; const g = cv.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 160);
    g.fillStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 1024; i += 6) g.fillRect(i, 0, 2, 160);
    text = T(text); let bf = 96; g.font = bf + 'px Butpen, GSans, sans-serif';
    while (g.measureText(text).width > 960 && bf > 40) { bf -= 4; g.font = bf + 'px Butpen, GSans, sans-serif'; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = 'rgba(0,0,0,.3)'; g.strokeText(text, 512, 86); g.fillStyle = fg; g.fillText(text, 512, 84);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function plane(w, h, u0, v0, u1, v1) {
    const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0);
    return g;
  }

  // ---------- 진열 물건(골목마다) ----------
  // bt = Batch, x,z = 진열대 위 가운데, s = 길 쪽 방향(+1 왼쪽 가게는 +x 가 길)
  const G = {};
  function cacheG(key, fn) { return G[key] || (G[key] = fn()); }
  function goods(bt, kind, x, y, z, s, sd) {
    CLAY.srand(sd);
    const R = CLAY.rnd;
    const tray = (c) => bt.add(cacheG('tray', () => CLAY.rbox(1.1, 0.12, 2.6, 0.04, 0.004, 300)), M(c, { rough: 0.5 }), [x, y + 0.06, z]);
    if (kind === 'veg') {
      tray('#c8a46a');
      for (let i = 0; i < 9; i++) { const px = x + (R() - 0.5) * 0.7, pz = z + (i - 4) * 0.28; bt.add(cacheG('cab', () => CLAY.ball(0.2, 14, 0.03, 301)), M(i % 3 ? '#cfe6a0' : '#a8d07a', { rough: 0.55 }), [px, y + 0.3, pz], [R(), R(), R()], [1, 0.9, 1]); bt.add(cacheG('cab2', () => CLAY.ball(0.16, 10, 0.03, 302)), M('#5f9e3a', { rough: 0.55 }), [px + 0.05, y + 0.36, pz - 0.04], [0, 0, 0], [1.1, 0.7, 1]); }
      for (let i = 0; i < 4; i++) bt.add(cacheG('rad', () => CLAY.capsule(0.07, 0.4, 0.008, 303)), M('#f4f1e6', { rough: 0.4 }), [x - s * 0.35, y + 0.22, z + (i - 1.5) * 0.3], [Math.PI / 2, 0, 0.2]);
      bt.add(cacheG('basket', () => CLAY.rcyl(0.32, 0.26, 0.24, 0.03, 16, 0.004, 304)), M('#d8342a', { rough: 0.4 }), [x + s * 0.2, y + 0.22, z + 1.0]);
      for (let i = 0; i < 10; i++) bt.add(cacheG('pep', () => CLAY.capsule(0.03, 0.1, 0.003, 305)), M('#e0281e', { rough: 0.35 }), [x + s * 0.2 + (R() - 0.5) * 0.35, y + 0.36, z + 1.0 + (R() - 0.5) * 0.35], [R() * 3, R() * 3, R() * 3]);
    } else if (kind === 'fish') {
      bt.add(cacheG('ice', () => CLAY.rbox(1.0, 0.3, 2.5, 0.06, 0.004, 310)), M('#f2f6f8', { rough: 0.4 }), [x, y + 0.15, z]);
      bt.add(cacheG('icetop', () => CLAY.rbox(0.9, 0.06, 2.4, 0.03, 0.01, 311)), M('#d8eef6', { rough: 0.15 }), [x, y + 0.32, z]);
      for (let i = 0; i < 6; i++) { const pz = z + (i - 2.5) * 0.4; bt.add(cacheG('fish', () => CLAY.capsule(0.08, 0.42, 0.006, 312)), M(i % 2 ? '#7a8ea8' : '#9aaabb', { rough: 0.25 }), [x, y + 0.4, pz], [0, 0, Math.PI / 2]); bt.add(cacheG('tail', () => CLAY.rbox(0.03, 0.16, 0.14, 0.02, 0.002, 313)), M('#6a7a90', { rough: 0.3 }), [x + s * 0.32, y + 0.4, pz]); }
      bt.add(cacheG('tub', () => CLAY.rcyl(0.38, 0.32, 0.3, 0.04, 18, 0.004, 314)), M('#d8342a', { rough: 0.4 }), [x - s * 0.1, -0.0 + 0.15, z + 1.6]);
    } else if (kind === 'snack') {
      bt.add(cacheG('plate', () => CLAY.rbox(1.0, 0.1, 2.0, 0.03, 0.003, 320)), M('#2a2626', { rough: 0.3 }), [x, y + 0.05, z]);
      bt.add(cacheG('tbk', () => CLAY.rbox(0.8, 0.12, 0.9, 0.12, 0.03, 321)), M('#e2481e', { rough: 0.25 }), [x, y + 0.15, z - 0.45]);
      for (let i = 0; i < 6; i++) bt.add(cacheG('hot', () => CLAY.rcyl(0.13, 0.13, 0.05, 0.025, 16, 0.006, 322)), M('#d8963a', { rough: 0.35 }), [x + ((i % 2) - 0.5) * 0.36, y + 0.13, z + 0.3 + Math.floor(i / 2) * 0.3]);
      for (let i = 0; i < 5; i++) bt.add(cacheG('kim', () => CLAY.rcyl(0.06, 0.06, 0.5, 0.02, 12, 0.003, 323)), M('#1f2a1f', { rough: 0.4 }), [x - s * 0.1, y + 0.2 + i * 0.02, z + 1.2 + (i - 2) * 0.13], [0, 0, Math.PI / 2]);
    } else if (kind === 'dry') {
      tray('#8a6a42');
      for (let i = 0; i < 4; i++) { bt.add(cacheG('box', () => CLAY.rbox(0.5, 0.18, 0.5, 0.02, 0.003, 330)), M('#c89a5a', { rough: 0.6 }), [x, y + 0.2, z + (i - 1.5) * 0.6]); bt.add(cacheG('anch', () => CLAY.rbox(0.44, 0.06, 0.44, 0.02, 0.02, 331)), M('#c8ccd0', { rough: 0.3 }), [x, y + 0.3, z + (i - 1.5) * 0.6]); }
      for (let i = 0; i < 7; i++) bt.add(cacheG('ppg', () => CLAY.rcyl(0.22, 0.22, 0.02, 0.01, 18, 0.004, 332)), M('#f2e2b0', { rough: 0.6 }), [x + s * 0.55, y + 0.9 + i * 0.03, z - 1.4], [0, 0, 0]);
    } else if (kind === 'meat') {
      bt.add(cacheG('case', () => CLAY.rbox(1.0, 0.7, 2.5, 0.05, 0.003, 340)), M('#e8e8e8', { rough: 0.3 }), [x, y - 0.2, z]);
      bt.add(cacheG('glass', () => CLAY.rbox(0.9, 0.06, 2.4, 0.02, 0.001, 341)), M('#ff6a6a', { rough: 0.2, emis: '#ff3030', ei: 0.6 }), [x, y + 0.17, z]);
      for (let i = 0; i < 4; i++) bt.add(cacheG('meatH', () => CLAY.ball(0.18, 12, 0.04, 342)), M('#e88a8a', { rough: 0.35 }), [x - s * 0.3, y + 1.4, z + (i - 1.5) * 0.55], [0, R(), 0], [0.8, 1.5, 0.6]);
      for (let i = 0; i < 4; i++) bt.add(cacheG('hook', () => CLAY.rcyl(0.01, 0.01, 0.4, 0.005, 6, 0, 343)), M('#bbbbbb', { rough: 0.3, ns: 0 }), [x - s * 0.3, y + 1.85, z + (i - 1.5) * 0.55]);
    } else if (kind === 'tteok') {
      tray('#d8c8a0');
      const C = ['#f6a8c0', '#a8d890', '#ffffff', '#f6d88a', '#c8a0e0'];
      for (let i = 0; i < 10; i++) bt.add(cacheG('tt', () => CLAY.rbox(0.38, 0.1, 0.38, 0.04, 0.006, 350)), M(C[i % 5], { rough: 0.35 }), [x + ((i % 2) - 0.5) * 0.45, y + 0.17, z + (Math.floor(i / 2) - 2) * 0.46]);
      bt.add(cacheG('steam', () => CLAY.rcyl(0.36, 0.36, 0.4, 0.04, 18, 0.004, 351)), M('#b8a070', { rough: 0.5 }), [x - s * 0.2, y + 0.35, z + 1.55]);
    } else if (kind === 'hlth') {
      for (let i = 0; i < 6; i++) bt.add(cacheG('juice', () => CLAY.rbox(0.42, 0.3, 0.32, 0.03, 0.003, 360)), M(i % 2 ? '#6a3a24' : '#8a5a2a', { rough: 0.55 }), [x + ((i % 2) - 0.5) * 0.45, y + 0.15 + Math.floor(i / 4) * 0.3, z + ((i % 4) - 1.5) * 0.4]);
      for (let i = 0; i < 2; i++) bt.add(cacheG('jar', () => CLAY.rcyl(0.3, 0.24, 0.6, 0.14, 16, 0.01, 361)), M('#5a3420', { rough: 0.25 }), [x - s * 0.1, 0.3, z + 1.3 + i * 0.6 - 0.3]);
    } else if (kind === 'sq') {
      tray('#e8d8b0');
      for (let i = 0; i < 5; i++) bt.add(cacheG('cup', () => CLAY.rcyl(0.07, 0.06, 0.14, 0.02, 10, 0.002, 370)), M('#ffffff', { rough: 0.4 }), [x, y + 0.2, z + (i - 2) * 0.3]);
    }
  }

  // ---------- 가게 한 칸 ----------
  function stall(bt, z, s, zone, idx, signG, atlasIdx) {
    const X = s * (W.HW + 1.4); // 가게 가운데 x
    const wallM = M('#d9cdb4', { rough: 0.8 }), darkM = M('#4a3a2c', { rough: 0.8 }), postM = M('#6a6e74', { rough: 0.45 });
    // 뒤 벽 + 안쪽 어둠
    bt.add(cacheG('backwall', () => CLAY.rbox(0.3, 4.2, 4.0, 0.05, 0.004, 400)), wallM, [s * (W.HW + 3.2), 2.1, z]);
    bt.add(cacheG('inner', () => CLAY.rbox(2.2, 2.6, 3.6, 0.04, 0.003, 401)), darkM, [s * (W.HW + 2.0), 1.3, z]);
    // 칸막이 기둥
    bt.add(cacheG('post', () => CLAY.rcyl(0.07, 0.07, 3.6, 0.03, 8, 0.002, 402)), postM, [s * (W.HW + 0.1), 1.8, z + 2.0]);
    // 진열대
    bt.add(cacheG('counter', () => CLAY.rbox(1.3, 0.85, 3.4, 0.06, 0.006, 403)), M(zone.key === 'meat' ? '#f0f0f0' : '#a87a4a', { rough: 0.6 }), [s * (W.HW + 0.75), 0.42, z]);
    goods(bt, zone.key, s * (W.HW + 0.75), 0.85, z, -s, idx * 31 + 7);
    // 줄무늬 차양: 두 색 띠를 번갈아
    const a = zone.awn, tilt = 0.32 * s;
    for (let k = 0; k < 6; k++) bt.add(cacheG('awn', () => CLAY.rbox(1.6, 0.05, 0.62, 0.02, 0.004, 404)), M(a[k % 2], { rough: 0.55 }), [s * (W.HW + 0.5), 2.75, z - 1.55 + k * 0.62], [0, 0, tilt]);
    bt.add(cacheG('awnEdge', () => CLAY.rcyl(0.05, 0.05, 3.7, 0.02, 8, 0.002, 405)), M(a[0], { rough: 0.5 }), [s * (W.HW - 0.25), 2.5, z], [Math.PI / 2, 0, 0]);
    // 간판(묶음 판, 길 쪽을 봄)
    const u = (atlasIdx % 2) * 0.5, v = 1 - (Math.floor(atlasIdx / 2) + 1) * 0.1;
    const sg = plane(3.4, 0.74, u, v, u + 0.5, v + 0.1); sg.rotateY(-s * Math.PI / 2);
    signG.push({ g: sg, x: s * (W.HW + 1.05), y: 3.55, z });
    bt.add(cacheG('signbox', () => CLAY.rbox(0.16, 0.86, 3.55, 0.03, 0.002, 406)), M('#3a3430', { rough: 0.5 }), [s * (W.HW + 1.15), 3.55, z]);
    // 전구(번짐용 밝은 점)
    bt.add(cacheG('bulb', () => CLAY.ball(0.09, 10, 0, 407)), M('#fff2c0', { emis: '#ffd88a', ei: 2.2, ns: 0 }), [s * (W.HW + 0.2), 2.35, z + 0.8]);
    bt.add(cacheG('cord', () => CLAY.rcyl(0.008, 0.008, 0.4, 0.004, 4, 0, 408)), M('#222222', { rough: 0.5 }), [s * (W.HW + 0.2), 2.6, z + 0.8]);
    // 바닥 다라이·상자(길 가장자리, 부딪히는 장애물은 아님)
    if (idx % 3 === 0) bt.add(cacheG('dara', () => CLAY.rcyl(0.5, 0.42, 0.28, 0.05, 18, 0.004, 409)), M('#d8342a', { rough: 0.4 }), [s * (W.HW - 0.35), 0.14, z - 1.2]);
    if (idx % 3 === 1) { bt.add(cacheG('crate', () => CLAY.rbox(0.6, 0.4, 0.5, 0.03, 0.004, 410)), M('#3a7a4a', { rough: 0.5 }), [s * (W.HW - 0.3), 0.2, z + 1.1]); bt.add(cacheG('crate', () => CLAY.rbox(0.6, 0.4, 0.5, 0.03, 0.004, 410)), M('#3a7a4a', { rough: 0.5 }), [s * (W.HW - 0.3), 0.6, z + 1.15], [0, 0.2, 0]); }
  }

  // ---------- 지붕 ----------
  function roof(bt, z0, z1, hw) {
    const trussM = M('#7a8088', { rough: 0.4 }), panelM = new THREE.MeshStandardMaterial({ color: '#f4f0e0', transparent: true, opacity: 0.18, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false });
    for (let z = z0 - 4; z > z1; z -= 8) {
      const arch = new THREE.TorusGeometry(hw + 3.6, 0.09, 6, 24, Math.PI);
      bt.add(arch, trussM, [0, 5.4, z], [0, 0, 0], [1, 0.35, 1]);
      [-1, 1].forEach((s) => bt.add(cacheG('rpost', () => CLAY.rcyl(0.12, 0.12, 5.4, 0.04, 8, 0.002, 420)), trussM, [s * (hw + 3.6), 2.7, z]));
    }
    const len = z0 - z1, cyl = new THREE.CylinderGeometry(hw + 3.6, hw + 3.6, len, 24, 1, true, -Math.PI / 2, Math.PI);
    cyl.rotateX(Math.PI / 2); cyl.scale(1, 0.35, 1);
    const m = new THREE.Mesh(cyl, panelM); m.position.set(0, 5.4, (z0 + z1) / 2); m.castShadow = false; m.receiveShadow = false; m.renderOrder = 5;
    return m;
  }

  // ---------- 셔터 ----------
  function shutter(z, hw) {
    const g = new THREE.Group(); g.position.z = z;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const c = cv.getContext('2d');
    for (let y = 0; y < 256; y += 16) { const gr = c.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#b8bcc2'); gr.addColorStop(0.5, '#8a9098'); gr.addColorStop(1, '#5a6068'); c.fillStyle = gr; c.fillRect(0, y, 256, 16); }
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 5); t.colorSpace = THREE.SRGBColorSpace;
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2 + 0.6, 5.0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.45, metalness: 0.4, side: THREE.DoubleSide }));
    sh.position.y = 2.5; sh.castShadow = true; sh.receiveShadow = true; g.add(sh);
    // 낙서 같은 글: "영업 끝" 대신 "할인 없음"
    const lc = document.createElement('canvas'); lc.width = 512; lc.height = 160; const l = lc.getContext('2d');
    const nd = T('할인 없음'); let lf = 110; l.font = lf + 'px Butpen, sans-serif'; while (l.measureText(nd).width > 480 && lf > 40) { lf -= 4; l.font = lf + 'px Butpen, sans-serif'; } l.textAlign = 'center'; l.textBaseline = 'middle'; l.fillStyle = '#d8342a'; l.fillText(nd, 256, 84);
    const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace;
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(4, 1.25), new THREE.MeshBasicMaterial({ map: lt, transparent: true, side: THREE.DoubleSide }));
    lab.position.set(0, 2.2, 0.02); g.add(lab);
    const box = new THREE.Mesh(CLAY.rbox(hw * 2 + 1.2, 0.6, 0.6, 0.1, 0.004, 430), M('#6a7078', { rough: 0.4 }));
    box.position.set(0, 5.2, 0); box.castShadow = true; g.userData.sh = [sh, lab];
    g.add(box);
    return g;
  }

  // ---------- 들썩이는 소품(맞으면 날아감) ----------
  W.props = [];
  function prop(scene, kind, x, z) {
    const P = new DOLL.Parts();
    if (kind === 0) { P.add(CLAY.rcyl(0.36, 0.3, 0.3, 0.04, 16, 0.004, 440), '#d8342a', 0, 0.15, 0); for (let i = 0; i < 5; i++) P.add(CLAY.ball(0.13, 10, 0.02, 441), '#cfe6a0', (i - 2) * 0.1, 0.33, (i % 2) * 0.1 - 0.05); }
    else if (kind === 1) { P.add(CLAY.rbox(0.6, 0.45, 0.45, 0.03, 0.004, 442), '#c89a5a', 0, 0.225, 0); P.add(CLAY.rbox(0.62, 0.06, 0.1, 0.02, 0.002, 443), '#8a6a3a', 0, 0.45, 0); }
    else if (kind === 2) { P.add(CLAY.ball(0.24, 14, 0.04, 444), '#cfe6a0', 0, 0.24, 0); P.add(CLAY.ball(0.2, 12, 0.03, 445), '#6aa83a', 0.04, 0.3, 0, 0, 0, 0, 1.1, 0.7, 1); }
    else { P.add(CLAY.rbox(0.5, 0.36, 0.4, 0.03, 0.004, 446), '#3a7a4a', 0, 0.18, 0); P.add(CLAY.ball(0.08, 8, 0.01, 447), '#f08a2a', 0.1, 0.4, 0); P.add(CLAY.ball(0.08, 8, 0.01, 447), '#f08a2a', -0.1, 0.4, 0.05); }
    const m = new THREE.Mesh(P.build(), DOLL.vmat()); m.castShadow = true; m.receiveShadow = true; m.position.set(x, 0, z); m.rotation.y = Math.random() * 6;
    scene.add(m);
    W.props.push({ m, v: new THREE.Vector3(), w: 0, ax: new THREE.Vector3(1, 0, 0), air: false, r: 0.35 });
  }

  // ---------- 광장 무대 ----------
  function plaza(bt, scene) {
    const P = W.PLAZA, zc = (P.z0 + P.z1) / 2;
    const stage = new THREE.Mesh(CLAY.rbox(12, 1.0, 5, 0.1, 0.006, 450), M('#8a5a3a', { rough: 0.6 })); stage.position.set(0, 0.5, P.z1 + 4); stage.castShadow = stage.receiveShadow = true; scene.add(stage);
    bt.add(CLAY.rbox(12.4, 0.15, 5.4, 0.05, 0.004, 451), M('#d8342a', { rough: 0.5 }), [0, 1.05, P.z1 + 4]);
    [-1, 1].forEach((s) => bt.add(cacheG('spost', () => CLAY.rcyl(0.15, 0.15, 5.5, 0.05, 10, 0.003, 452)), M('#d8d8d8', { rough: 0.4 }), [s * 6, 2.75, P.z1 + 2]));
    const bn = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 1.6), new THREE.MeshStandardMaterial({ map: bannerTex('대박시장 김장 대잔치', '#d8342a', '#ffe14a'), roughness: 0.7, side: THREE.DoubleSide }));
    bn.position.set(0, 4.6, P.z1 + 2); scene.add(bn);
    // 천막 몇 개
    for (let i = 0; i < 6; i++) {
      const s = i < 3 ? -1 : 1, z = P.z0 - 8 - (i % 3) * 10;
      const x = s * 11.5;
      bt.add(cacheG('tentTop', () => new THREE.ConeGeometry(2.6, 1.2, 4, 1)), M(i % 2 ? '#2a6ad8' : '#f4efe0', { rough: 0.6, side: 1 }), [x, 3.0, z], [0, Math.PI / 4, 0]);
      [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]].forEach((p) => bt.add(cacheG('tpost', () => CLAY.rcyl(0.05, 0.05, 2.4, 0.02, 6, 0, 453)), M('#cccccc', { rough: 0.4 }), [x + p[0], 1.2, z + p[1]]));
      bt.add(cacheG('ttable', () => CLAY.rbox(2.6, 0.08, 1.2, 0.03, 0.003, 454)), M('#f4f4f4', { rough: 0.5 }), [x, 0.8, z]);
      goods(bt, ['snack', 'tteok', 'veg', 'fish', 'dry', 'hlth'][i], x, 0.84, z, -s, 900 + i);
    }
    // 광장 둘레 벽(건물 아래층)
    [-1, 1].forEach((s) => bt.add(CLAY.rbox(0.6, 6, 44, 0.1, 0.006, 455), M('#d9cdb4', { rough: 0.8 }), [s * (P.hw + 1), 3, zc]));
    bt.add(CLAY.rbox(32, 6, 0.6, 0.1, 0.006, 456), M('#d9cdb4', { rough: 0.8 }), [0, 3, P.z1 - 0.5]);
  }

  // ---------- 짓기 ----------
  W.build = function (scene) {
    W.root = new THREE.Group(); scene.add(W.root);
    W.shutters = [];
    const ZS = DATA.ZONES;
    for (let i = 0; i < 7; i++) {
      const zone = ZS[i], [z0, z1] = W.zoneZ(i);
      const bt = new CLAY.Batch();
      // 바닥
      const ft = floorTex(zone.floor); ft.repeat.set((W.HW * 2 + 1) / 4, W.L / 4);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(W.HW * 2 + 1, W.L), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.85 }));
      fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (z0 + z1) / 2); fl.receiveShadow = true; W.root.add(fl);
      // 가게
      const names = NAMES[zone.key], signG = [];
      const cols = [[zone.awn[0], '#ffffff'], ['#ffd23a', '#c8281e'], ['#ffffff', '#1d3a8a'], ['#1d3a8a', '#ffe14a'], ['#c8281e', '#ffffff']];
      let ai = 0;
      [-1, 1].forEach((s) => {
        for (let k = 0; k < 10; k++) { const z = z0 - 2 - k * 4; stall(bt, z, s, zone, k + (s > 0 ? 10 : 0), signG, ai % 20); ai++; }
      });
      const atlas = signAtlas(names.concat(names.slice().reverse()), cols);
      const sbt = new CLAY.Batch(), sm = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.55, emissive: '#ffffff', emissiveMap: atlas, emissiveIntensity: 0.25 });
      signG.forEach((o) => sbt.addM(o.g, sm, new THREE.Matrix4().makeTranslation(o.x, o.y, o.z)));
      sbt.build(W.root, false, true);
      // 길 위 현수막 두 개
      [0.3, 0.7].forEach((f, j) => {
        const t = BANNERS[(i * 2 + j) % BANNERS.length];
        const bn = new THREE.Mesh(new THREE.PlaneGeometry(W.HW * 2 - 0.5, 0.9), new THREE.MeshStandardMaterial({ map: bannerTex(t, j ? '#ffffff' : '#ffe14a', j ? '#d8342a' : '#1d3a8a'), roughness: 0.7, side: THREE.DoubleSide }));
        bn.position.set(0, 7.2, z0 - W.L * f); bn.castShadow = false; W.root.add(bn);
        bt.add(cacheG('rope', () => CLAY.rcyl(0.015, 0.015, W.HW * 2, 0.005, 4, 0, 460)), M('#eeeeee', { rough: 0.5 }), [0, 7.65, z0 - W.L * f], [0, 0, Math.PI / 2]);
      });
      bt.build(W.root);
      W.root.add(roof(new CLAY.Batch(), z0, z1, W.HW));
      // 셔터(골목 끝)
      const sh = shutter(z1, W.HW); W.root.add(sh); W.shutters.push(sh);
      // 들썩 소품
      for (let k = 0; k < 10; k++) prop(scene, (k + i) % 4, (k % 2 ? 1 : -1) * (2.5 + Math.random() * 2.3), z0 - 4 - k * 3.4);
    }
    // 시장 입구 문(뒤쪽)
    const gbt = new CLAY.Batch();
    [-1, 1].forEach((s) => gbt.add(CLAY.rcyl(0.35, 0.35, 6, 0.1, 12, 0.004, 470), M('#c8281e', { rough: 0.45 }), [s * (W.HW + 0.5), 3, 8.5]));
    gbt.add(CLAY.rbox(W.HW * 2 + 2.6, 1.3, 0.5, 0.15, 0.006, 471), M('#1d3a8a', { rough: 0.45 }), [0, 6.2, 8.5]);
    const gt = new THREE.Mesh(new THREE.PlaneGeometry(W.HW * 2 + 2, 1.1), new THREE.MeshStandardMaterial({ map: bannerTex('대박시장', '#1d3a8a', '#ffe14a'), roughness: 0.6 }));
    gt.position.set(0, 6.2, 8.24); gt.rotation.y = Math.PI; W.root.add(gt);
    gbt.add(CLAY.rbox(W.HW * 2 + 2, 6, 0.4, 0.1, 0.004, 472), M('#d9cdb4', { rough: 0.8 }), [0, 3, 9.3]);
    { const ef = new THREE.Mesh(new THREE.PlaneGeometry(W.HW * 2 + 1, 9.5), new THREE.MeshStandardMaterial({ map: floorTex('#b0a894'), roughness: 0.85 })); ef.material.map.repeat.set((W.HW * 2 + 1) / 4, 9.5 / 4); ef.rotation.x = -Math.PI / 2; ef.position.set(0, 0, 4.75); ef.receiveShadow = true; W.root.add(ef);
      [-1, 1].forEach((s) => gbt.add(CLAY.rbox(0.6, 6, 9.5, 0.1, 0.004, 474), M('#d9cdb4', { rough: 0.8 }), [s * (W.HW + 0.8), 3, 4.75])); }
    // 광장
    const P = W.PLAZA;
    const pft = floorTex(DATA.ZONES[7].floor); pft.repeat.set(P.hw * 2 / 4, 44 / 4);
    const pfl = new THREE.Mesh(new THREE.PlaneGeometry(P.hw * 2 + 2, 46), new THREE.MeshStandardMaterial({ map: pft, roughness: 0.85 }));
    pfl.rotation.x = -Math.PI / 2; pfl.position.set(0, 0, (P.z0 + P.z1) / 2); pfl.receiveShadow = true; W.root.add(pfl);
    plaza(gbt, W.root);
    gbt.build(W.root);
    // 광장 들어가는 양옆 벽(골목 끝과 광장 사이 틈 막기)
    const wbt = new CLAY.Batch();
    [-1, 1].forEach((s) => wbt.add(CLAY.rbox((P.hw - W.HW - 3.2), 6, 0.6, 0.1, 0.004, 473), M('#d9cdb4', { rough: 0.8 }), [s * (W.HW + 3.2 + (P.hw - W.HW - 3.2) / 2), 3, P.z0 + 0.3]));
    wbt.build(W.root);
    for (let k = 0; k < 12; k++) prop(scene, k % 4, (Math.random() - 0.5) * 20, P.z0 - 5 - Math.random() * 30);
  };

  // 걸을 수 있는 곳으로 밀어 넣기. open = 열린 골목 수(0..8). 반환: 고친 x,z
  W.clamp = function (p, open, r) {
    r = r || 0.35;
    const P = W.PLAZA;
    const zMax = 0.6 - r;
    const lastZ = open >= 7 ? P.z1 + 6.5 + r : W.zoneZ(Math.min(open, 6))[1] + r + 0.4;
    if (p.z > zMax) p.z = zMax;
    if (p.z < lastZ) p.z = lastZ;
    const inPlaza = p.z < P.z0;
    const hw = inPlaza ? P.hw - r : W.WALK - r;
    if (inPlaza && p.z > P.z0 - 1.2 && Math.abs(p.x) > W.WALK - r) p.x = Math.sign(p.x) * (W.WALK - r); // 광장 입구
    if (p.x > hw) p.x = hw; if (p.x < -hw) p.x = -hw;
    return p;
  };
  W.zoneOf = function (z) { if (z < W.PLAZA.z0) return 7; return Math.max(0, Math.min(6, Math.floor(-z / W.L))); };
})();
