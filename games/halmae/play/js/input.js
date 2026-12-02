// 입력: PC 키보드·마우스(포인터 잠금), 폰 패드·화면 끌기·단추. 게임은 IN 값만 읽는다.
(function () {
  const I = (window.IN = { mx: 0, mz: 0, look: [0, 0], touch: false, locked: false, q: {} });
  const keys = {};
  I.keys = keys;
  const isPlay = () => document.body.classList.contains('playing') && !document.body.classList.contains('paused');
  const press = (n) => { I.q[n] = true; };
  I.take = (n) => { const v = !!I.q[n]; I.q[n] = false; return v; };
  I.clear = () => { I.q = {}; I.atkHeld = false; I.mAtk = false; I.pAtk = false; };
  window.addEventListener('keydown', (e) => {
    if (keys[e.code] && !['KeyJ'].includes(e.code)) { if (isPlay() && ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); return; }
    keys[e.code] = true;
    if (!isPlay()) return;
    if (e.code === 'KeyJ') press('atk');
    if (e.code === 'KeyK') press('heavy');
    if (e.code === 'Space' || e.code === 'KeyL') press('dodge');
    if (e.code === 'KeyQ' || e.code === 'KeyI') press('musou');
    if (e.code === 'Tab' || e.code === 'KeyE') press('wep');
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; I.mAtk = false; });
  const cv = () => document.getElementById('cv');
  window.addEventListener('mousedown', (e) => {
    if (I.touch || !isPlay() || e.target !== cv()) return;
    if (!I.locked) { try { cv().requestPointerLock(); } catch (er) {} }
    if (e.button === 0) { press('atk'); I.mAtk = true; }
    if (e.button === 2) press('heavy');
  });
  window.addEventListener('mouseup', (e) => { if (e.button === 0) I.mAtk = false; });
  window.addEventListener('contextmenu', (e) => { if (isPlay()) e.preventDefault(); });
  document.addEventListener('pointerlockchange', () => { I.locked = document.pointerLockElement === cv(); });
  window.addEventListener('mousemove', (e) => {
    if (I.touch || !isPlay()) return;
    if (I.locked) { I.look[0] += e.movementX * 0.0024; I.look[1] += e.movementY * 0.0024; }
    else if (e.buttons & 2) { I.look[0] += e.movementX * 0.004; I.look[1] += e.movementY * 0.004; }
  });
  window.addEventListener('touchstart', () => { if (!I.touch) { I.touch = true; document.body.classList.add('touch'); } }, { passive: true });
  I.bindTouch = function () {
    const pad = document.getElementById('pad'), knob = document.getElementById('knob');
    let pid = null, cx = 0, cy = 0, R = 1;
    const setK = (dx, dy) => { knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; };
    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); pid = e.pointerId; pad.setPointerCapture(pid); const r = pad.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; R = r.width / 2; move(e); });
    const move = (e) => {
      if (e.pointerId !== pid) return;
      let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), m = R * 0.62;
      if (d > m) { dx *= m / d; dy *= m / d; }
      setK(dx, dy);
      const nx = dx / m, ny = dy / m, dd = Math.hypot(nx, ny);
      if (dd < 0.12) { I.mx = 0; I.mz = 0; return; }
      I.mx = nx; I.mz = ny;
    };
    pad.addEventListener('pointermove', move);
    const end = (e) => { if (e.pointerId !== pid) return; pid = null; I.mx = I.mz = 0; setK(0, 0); };
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
    let lid = null, lx = 0, ly = 0;
    cv().addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; if (lid != null) return; lid = e.pointerId; lx = e.clientX; ly = e.clientY; });
    window.addEventListener('pointermove', (e) => { if (e.pointerId !== lid) return; I.look[0] += (e.clientX - lx) * 0.006; I.look[1] += (e.clientY - ly) * 0.006; lx = e.clientX; ly = e.clientY; });
    const lend = (e) => { if (e.pointerId === lid) lid = null; };
    window.addEventListener('pointerup', lend); window.addEventListener('pointercancel', lend);
    const btn = (id, on, off) => {
      const b = document.getElementById(id); let bid = null, bx = 0, by = 0;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); bid = e.pointerId; b.setPointerCapture(bid); bx = e.clientX; by = e.clientY; b.classList.add('on'); on(); });
      b.addEventListener('pointermove', (e) => { if (e.pointerId !== bid) return; I.look[0] += (e.clientX - bx) * 0.006; I.look[1] += (e.clientY - by) * 0.006; bx = e.clientX; by = e.clientY; });
      const up = (e) => { if (e.pointerId !== bid) return; bid = null; b.classList.remove('on'); if (off) off(); };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    };
    btn('bAtk', () => { press('atk'); I.pAtk = true; }, () => { I.pAtk = false; });
    btn('bHeavy', () => press('heavy'));
    btn('bDodge', () => press('dodge'));
    btn('bMusou', () => press('musou'));
    btn('bWep', () => press('wep'));
  };
  I.read = function () {
    let x = 0, z = 0;
    if (keys.KeyA) x -= 1; if (keys.KeyD) x += 1;
    if (keys.KeyW || keys.ArrowUp) z -= 1; if (keys.KeyS || keys.ArrowDown) z += 1;
    if (x || z) { const d = Math.hypot(x, z); I.mx = x / d; I.mz = z / d; I.kb = true; } else if (I.kb) { I.mx = I.mz = 0; I.kb = false; }
    if (keys.ArrowLeft) I.look[0] -= 0.04; if (keys.ArrowRight) I.look[0] += 0.04;
    I.atkHeld = !!(I.mAtk || I.pAtk || keys.KeyJ);
  };
  I.lock = function () { if (I.touch) return; try { const c = cv(); if (c && document.pointerLockElement !== c) c.requestPointerLock(); } catch (e) {} };
  I.takeLook = function () { const v = [I.look[0], I.look[1]]; I.look[0] = I.look[1] = 0; return v; };
})();
