// 상인 떼: 종류마다 인스턴스 5묶음(몸·팔둘·다리둘). 걷기·때리기·맞기·날아가기·납작.
(function () {
  const MB = (window.MOBS = { list: [], kinds: {}, busy: 0, maxBusy: 3 });
  const CAP = 44;
  const _m = new THREE.Matrix4(), _b = new THREE.Matrix4(), _l = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
  const PARTS = ['body', 'armL', 'armR', 'legL', 'legR'];
  MB.init = function (scene) { MB.scene = scene; };
  function kind(key) {
    if (MB.kinds[key]) return MB.kinds[key];
    const d = DOLL.merchant(DATA.MOB[key]);
    const K = { key, d, im: {}, used: 0 };
    PARTS.forEach((p) => {
      const im = new THREE.InstancedMesh(d[p], DOLL.vmat(), CAP);
      im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0;
      for (let i = 0; i < CAP; i++) im.setColorAt(i, _c.setRGB(1, 1, 1));
      MB.scene.add(im); K.im[p] = im;
    });
    MB.kinds[key] = K;
    return K;
  }
  MB.prepare = function (keys) { keys.forEach(kind); };
  MB.clear = function () { MB.list.length = 0; };
  MB.alive = function () { let n = 0; for (const m of MB.list) if (m.st !== 'fly' && m.st !== 'flat' && m.st !== 'gone') n++; return n; };
  MB.spawn = function (key, x, z, tx, tz, lvl) {
    kind(key);
    const m = { key, x, z, vx: 0, vz: 0, yaw: Math.atan2(tx - x, tz - z), st: 'walk', t: 0, ph: Math.random() * 6, hp: 1, maxhp: 1, y: 0, vy: 0, spin: 0, spinAx: 1, flash: 0, cd: 0.8 + Math.random() * 1.5, sp: 2.1 + Math.random() * 0.7, lvl: lvl || 0, sink: 0, rage: 0 };
    m.hp = m.maxhp = 13 + (lvl || 0) * 4;
    MB.list.push(m);
    return m;
  };
  // 할매 공격: 부채꼴 안 상인에게 피해. 반환 맞은 수
  MB.hitArc = function (x, z, yaw, reach, arc, dmg, kb, launch, cb) {
    let n = 0;
    for (const m of MB.list) {
      if (m.st === 'fly' || m.st === 'flat' || m.st === 'gone') continue;
      const dx = m.x - x, dz = m.z - z, d = Math.hypot(dx, dz);
      if (d > reach + 0.35) continue;
      let a = Math.atan2(dx, dz) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
      if (d > 0.6 && Math.abs(a) > arc / 2) continue;
      MB.damage(m, dmg, dx / (d || 1), dz / (d || 1), kb, launch);
      n++; if (cb) cb(m);
    }
    return n;
  };
  MB.hitRadius = function (x, z, r, dmg, kb, launch, cb) {
    let n = 0;
    for (const m of MB.list) {
      if (m.st === 'fly' || m.st === 'flat' || m.st === 'gone') continue;
      const dx = m.x - x, dz = m.z - z, d = Math.hypot(dx, dz);
      if (d > r) continue;
      MB.damage(m, dmg, dx / (d || 1), dz / (d || 1), kb, launch); n++; if (cb) cb(m);
    }
    return n;
  };
  MB.damage = function (m, dmg, nx, nz, kb, launch) {
    m.hp -= dmg; m.flash = 1;
    if (m.hp <= 0 || launch) {
      m.st = 'fly'; m.t = 0;
      const up = launch ? 7 + Math.random() * 3 : 5 + Math.random() * 2;
      const out = (launch ? 7 : 4.5) * (0.8 + Math.random() * 0.5) * (kb || 1);
      m.vx = nx * out; m.vz = nz * out; m.vy = up; m.spinAx = Math.random() < 0.5 ? 1 : -1; m.spin = 0;
      if (m.hp > 0) m.hp = Math.max(1, m.hp); // 띄우기만 하고 안 죽음
      m.dead = m.hp <= 0;
      if (m.dead && MB.onKO) MB.onKO(m);
    } else {
      m.st = 'stun'; m.t = 0; m.vx = nx * 4.2 * (kb || 1); m.vz = nz * 4.2 * (kb || 1);
    }
  };
  // 매 프레임: hx,hz = 할매 자리. hurt(dmg, x, z) 로 할매를 때림
  MB.update = function (dt, hx, hz, hurt, open) {
    const L = MB.list;
    MB.busy = 0; for (const o of L) if (o.st === 'wind' || o.st === 'strike') MB.busy++;
    for (let i = 0; i < L.length; i++) {
      const m = L[i];
      m.t += dt; m.flash = Math.max(0, m.flash - dt * 5);
      const dx = hx - m.x, dz = hz - m.z, d = Math.hypot(dx, dz);
      if (m.st === 'walk') {
        m.cd -= dt;
        const want = Math.atan2(dx, dz); let da = want - m.yaw; da = Math.atan2(Math.sin(da), Math.cos(da)); m.yaw += da * Math.min(1, dt * 8);
        const stop = 0.95 + (i % 4) * 0.3;
        let sp = d > stop ? m.sp : 0;
        if (d > 16) sp *= 1.6;
        m.vx = Math.sin(m.yaw) * sp; m.vz = Math.cos(m.yaw) * sp;
        m.ph += dt * sp * 4.2;
        if (d < stop + 0.35 && m.cd <= 0 && Math.abs(da) < 0.6 && MB.busy < MB.maxBusy) { MB.busy++; m.st = 'wind'; m.t = 0; m.vx = m.vz = 0; }
        else if (d < stop + 0.4 && m.cd <= 0) m.cd = 0.3 + Math.random() * 0.6;
      } else if (m.st === 'wind') {
        m.vx = m.vz = 0;
        if (d > 1.0) { m.x += dx / d * dt * 2.6; m.z += dz / d * dt * 2.6; }
        if (m.t > 0.5) { m.st = 'strike'; m.t = 0; if (d < 1.5) { let a = Math.atan2(dx, dz) - m.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) < 0.9) hurt(3 + m.lvl * 0.6, m.x, m.z, m); } }
      } else if (m.st === 'strike') { if (m.t > 0.18) { m.st = 'rec'; m.t = 0; } }
      else if (m.st === 'rec') { if (m.t > 0.5) { m.st = 'walk'; m.t = 0; m.cd = 1.4 + Math.random() * 2.2; } }
      else if (m.st === 'stun') { m.vx *= Math.pow(0.02, dt); m.vz *= Math.pow(0.02, dt); if (m.t > 0.38) { m.st = 'walk'; m.t = 0; m.cd = Math.max(m.cd, 0.6); } }
      else if (m.st === 'fly') {
        m.vy -= 22 * dt; m.y += m.vy * dt; m.spin += dt * 11 * m.spinAx;
        if (m.y <= 0 && m.vy < 0) {
          m.y = 0;
          if (m.dead) { m.st = 'flat'; m.t = 0; m.vx = m.vz = 0; if (MB.onLand) MB.onLand(m); }
          else { m.st = 'stun'; m.t = 0; m.spin = 0; m.vx *= 0.3; m.vz *= 0.3; if (MB.onLand) MB.onLand(m); }
        }
      } else if (m.st === 'flat') { m.vx = m.vz = 0; if (m.t > 0.9) m.sink = Math.min(1, (m.t - 0.9) / 0.5); if (m.t > 1.4) m.st = 'gone'; }
      // 서로 밀기
      if (m.st === 'walk' || m.st === 'wind' || m.st === 'rec' || m.st === 'stun') {
        for (let j = i + 1; j < L.length; j++) {
          const o = L[j]; if (o.st === 'fly' || o.st === 'flat' || o.st === 'gone') continue;
          const ex = o.x - m.x, ez = o.z - m.z, ed = ex * ex + ez * ez;
          if (ed < 0.64 && ed > 1e-6) { const e = Math.sqrt(ed), push = (0.8 - e) * 0.5; m.x -= ex / e * push; m.z -= ez / e * push; o.x += ex / e * push; o.z += ez / e * push; }
        }
        if (d < 0.75 && d > 1e-4) { m.x -= dx / d * (0.75 - d); m.z -= dz / d * (0.75 - d); }
      }
      m.x += m.vx * dt; m.z += m.vz * dt;
      const p = MKT.clamp({ x: m.x, z: m.z }, open + 1, 0.3); m.x = p.x; m.z = p.z;
    }
    for (let i = L.length - 1; i >= 0; i--) if (L[i].st === 'gone') L.splice(i, 1);
    draw();
  };
  function draw() {
    for (const k in MB.kinds) MB.kinds[k].used = 0;
    for (const m of MB.list) {
      const K = MB.kinds[m.key]; if (K.used >= CAP) continue;
      const i = K.used++, d = K.d;
      // 몸 자세
      let lean = 0, armR = 0, armL = 0, leg = Math.sin(m.ph), sq = 1, bob = Math.abs(Math.cos(m.ph)) * 0.05, y = m.y - m.sink * 0.6;
      if (m.st === 'walk') { armR = -leg * 0.5; armL = leg * 0.5; }
      else if (m.st === 'wind') { armR = -2.6 * Math.min(1, m.t / 0.35); lean = -0.12; leg = 0; }
      else if (m.st === 'strike') { armR = -0.3; lean = 0.25; leg = 0; }
      else if (m.st === 'rec') { armR = -0.5; lean = 0.05; leg = 0; }
      else if (m.st === 'stun') { lean = -0.45; armR = -1.2; armL = -1.2; leg = 0; bob = 0; }
      else if (m.st === 'fly') { armR = -2.8; armL = -2.8; leg = 0.6; bob = 0; }
      else if (m.st === 'flat') { leg = 0; bob = 0; sq = 0.28; }
      _e.set(lean, m.yaw, 0, 'YXZ'); _q.setFromEuler(_e);
      _b.compose(_v.set(m.x, y + bob, m.z), _q, _s.set(1, 1, 1));
      if (m.st === 'fly') { _l.makeTranslation(0, 0.8, 0); _b.multiply(_l); _l.makeRotationX(-m.spin); _b.multiply(_l); _l.makeTranslation(0, -0.8, 0); _b.multiply(_l); }
      if (m.st === 'flat') { _l.makeRotationX(-Math.PI / 2); _b.multiply(_l); _l.makeScale(1.25, 1.25, sq); _b.multiply(_l); _l.makeTranslation(0, 0, 0.3); _b.premultiply(_l.makeTranslation(0, 0.06, 0)); }
      K.im.body.setMatrixAt(i, _b);
      const set = (im, x, yy, rx, rz) => { _m.copy(_b); _l.makeTranslation(x, yy, 0); _m.multiply(_l); _e.set(rx, 0, rz); _l.makeRotationFromEuler(_e); _m.multiply(_l); im.setMatrixAt(i, _m); };
      const sx = d.sh[0], sy = d.sh[1];
      set(K.im.armL, -sx, sy, armL, -0.12 - (m.st === 'fly' ? 0.5 : 0));
      set(K.im.armR, sx, sy, armR, 0.12 + (m.st === 'fly' ? 0.5 : 0));
      set(K.im.legL, -d.hip[0], d.hip[1], leg * 0.6, 0);
      set(K.im.legR, d.hip[0], d.hip[1], -leg * 0.6, 0);
      const f = 1 + m.flash * 1.6, r = m.rage ? 1 + m.rage * 0.3 : 1;
      _c.setRGB(f * r, f, f);
      PARTS.forEach((p) => K.im[p].setColorAt(i, _c));
    }
    for (const k in MB.kinds) {
      const K = MB.kinds[k];
      PARTS.forEach((p) => { const im = K.im[p]; im.count = K.used; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.visible = K.used > 0; });
    }
  }
  MB.draw = draw;
})();
