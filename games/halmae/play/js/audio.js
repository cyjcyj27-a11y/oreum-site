// 소리: 효과음은 즉석 합성, 전투 음악은 코드 뽕짝(쿵짝 리듬 + 꽹과리 같은 쇳소리 + 가락), 처음 화면·상점은 메이킹김치 곡
(function () {
  const A = (window.SND = { sfxOn: true, bgmOn: true });
  let ac = null, master, sfxG, bgmG, noiseBuf;
  A.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
    sfxG = ac.createGain(); sfxG.gain.value = A.sfxOn ? 0.7 : 0; sfxG.connect(master);
    bgmG = ac.createGain(); bgmG.gain.value = A.bgmOn ? 0.32 : 0; bgmG.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    A.mp3 = new Audio('audio/kimchi.mp3'); A.mp3.loop = true; A.mp3.volume = 0.3;
    // 아이폰: 코드로 만든 소리는 다른 앱 음악 위에 섞이고 무음 스위치에 꺼짐 → 재생 모드로 바꿔 게임 소리로 넘어오게
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (IOS && !navigator.audioSession) {
      const n = 2000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), s = (o, t) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
      s(0, 'RIFF'); v.setUint32(4, 36 + n, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);
      A.keep = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); A.keep.loop = true;
      A.keep.play().catch(() => {});
    }
  };
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  // 화면이 가려지면(다른 앱·다른 탭) 소리를 멈추고, 돌아오면 다시
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) { ac.suspend(); if (A.mp3) A.mp3.pause(); if (A.keep) A.keep.pause(); }
    else { ac.resume(); if (A.keep) A.keep.play().catch(() => {}); if (A.mp3 && A.bgmOn && A.mode === 'calm') A.mp3.play().catch(() => {}); }
  });
  A.setSfx = (on) => { A.sfxOn = on; if (sfxG) sfxG.gain.value = on ? 0.7 : 0; };
  A.setBgm = (on) => { A.bgmOn = on; if (bgmG) bgmG.gain.value = on ? 0.32 : 0; if (A.mp3) { if (!on) A.mp3.pause(); else if (A.mode === 'calm') A.mp3.play().catch(() => {}); } };
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function tone(type, f0, f1, dur, vol, out, when) {
    const t = (when || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, 0.004, vol, dur); o.connect(g); g.connect(out || sfxG); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, fType, f0, f1, out, when, q) {
    const t = (when || ac.currentTime), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = fType || 'bandpass'; f.frequency.setValueAtTime(f0 || 1000, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q || 1;
    env(g, t, 0.003, vol, dur); s.connect(f); f.connect(g); g.connect(out || sfxG); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  A.play = function (n, v) {
    if (!ac || !A.sfxOn) return;
    v = v == null ? 1 : v;
    switch (n) {
      case 'puk': tone('sine', 180, 60, 0.12, 0.6 * v); noise(0.06, 0.35 * v, 'lowpass', 1500, 400); break;
      case 'flap': noise(0.07, 0.65 * v, 'bandpass', 1400, 600, null, null, 1.2); tone('sine', 240, 90, 0.09, 0.45 * v); noise(0.03, 0.3 * v, 'highpass', 3500, null); break;
      case 'mhit': { const r = 0.85 + Math.random() * 0.3; tone('sine', 150 * r, 42, 0.2, 1.0 * v); tone('triangle', 95 * r, 40, 0.14, 0.6 * v); noise(0.14, 0.85 * v, 'lowpass', 2400 * r, 300, null, null, 0.8); noise(0.045, 0.55 * v, 'highpass', 3200, null); tone('square', 520 * r, 160, 0.05, 0.12 * v); break; }
      case 'swish': noise(0.16, 0.3 * v, 'bandpass', 900, 3000, null, null, 2); tone('sine', 150, 70, 0.1, 0.45 * v); break;
      case 'slap': noise(0.05, 0.6 * v, 'highpass', 2500, null); tone('square', 900, 300, 0.05, 0.12 * v); break;
      case 'tok': tone('triangle', 900, 700, 0.06, 0.4 * v); tone('sine', 200, 80, 0.08, 0.4 * v); break;
      case 'rustle': noise(0.22, 0.35 * v, 'highpass', 3000, 6000, null, null, 0.7); tone('sine', 140, 60, 0.1, 0.4 * v); break;
      case 'clang': tone('square', 1200, 1100, 0.25, 0.12 * v); tone('sine', 2350, 2300, 0.4, 0.1 * v); tone('sine', 160, 70, 0.1, 0.4 * v); break;
      case 'boing': tone('sine', 220, 520, 0.18, 0.35 * v); tone('sine', 120, 60, 0.1, 0.4 * v); break;
      case 'clatter': for (let i = 0; i < 3; i++) tone('square', 600 + i * 230, 400, 0.05, 0.08 * v, null, ac.currentTime + i * 0.03); tone('sine', 120, 50, 0.15, 0.5 * v); break;
      case 'whiff': noise(0.12, 0.18 * v, 'bandpass', 600, 1800, null, null, 2); break;
      case 'heavy': noise(0.3, 0.4 * v, 'bandpass', 400, 2500, null, null, 1.5); break;
      case 'ko': tone('sine', 520, 1400, 0.16, 0.12 * v); break;
      case 'land': tone('sine', 110, 50, 0.16, 0.5 * v); noise(0.1, 0.25 * v, 'lowpass', 800, 200); break;
      case 'hurt': tone('sawtooth', 300, 120, 0.18, 0.2 * v); noise(0.1, 0.3 * v, 'lowpass', 1200, 300); break;
      case 'dodge': noise(0.2, 0.2 * v, 'bandpass', 500, 1500, null, null, 1.5); break;
      case 'coin': tone('square', 1320, null, 0.05, 0.06 * v); tone('square', 1980, null, 0.12, 0.06 * v, null, ac.currentTime + 0.05); break;
      case 'eat': tone('sine', 400, 800, 0.1, 0.2 * v); tone('sine', 600, 1000, 0.1, 0.2 * v, null, ac.currentTime + 0.1); break;
      case 'thud': tone('sine', 90, 40, 0.3, 0.7 * v); noise(0.15, 0.3 * v, 'lowpass', 600, 150); break;
      case 'whoosh': noise(0.5, 0.35 * v, 'bandpass', 300, 2000, null, null, 1.2); break;
      case 'boom': tone('sine', 120, 30, 0.7, 0.9 * v); noise(0.6, 0.6 * v, 'lowpass', 2000, 100); break;
      case 'mega': tone('square', 440, 460, 0.6, 0.08 * v); tone('sawtooth', 660, 690, 0.6, 0.05 * v); noise(0.6, 0.1 * v, 'bandpass', 1500, 1500, null, null, 3); break;
      case 'wind': noise(0.25, 0.15 * v, 'bandpass', 500, 1200, null, null, 2); break;
      case 'throw': noise(0.2, 0.25 * v, 'bandpass', 700, 2500, null, null, 2); break;
      case 'gulp': for (let i = 0; i < 4; i++) tone('sine', 300, 150, 0.1, 0.4 * v, null, ac.currentTime + i * 0.18); break;
      case 'gong': tone('sine', 220, 200, 1.6, 0.4 * v); tone('sine', 331, 320, 1.4, 0.2 * v); tone('sine', 587, 560, 1.0, 0.12 * v); noise(0.4, 0.12 * v, 'bandpass', 3000, 2000, null, null, 4); break;
      case 'musou': tone('sawtooth', 110, 55, 1.0, 0.25 * v); noise(1.0, 0.4 * v, 'bandpass', 300, 3000, null, null, 1); tone('sine', 880, 1760, 0.5, 0.1 * v); break;
      case 'click': tone('triangle', 900, 600, 0.05, 0.2 * v); break;
      case 'shutter': for (let i = 0; i < 10; i++) tone('square', 200 + Math.random() * 80, 150, 0.04, 0.05 * v, null, ac.currentTime + i * 0.07); break;
      case 'fanfare': [523, 659, 784, 1047].forEach((f, i) => tone('square', f, null, 0.25, 0.07 * v, null, ac.currentTime + i * 0.12)); break;
    }
  };
  // ---------- 전투 음악: 뽕짝 ----------
  // 150bpm, 2박 쿵짝, 가단조 가락(트로트 5음 + 꾸밈), 꽹과리 같은 쇳소리 엇박
  let seqT = 0, step = 0, timer = null;
  const BPM = 148, S16 = 60 / BPM / 4;
  const ROOT = [57, 57, 62, 62, 64, 64, 57, 57, 57, 57, 62, 62, 64, 64, 57, 52]; // 마디 뿌리(미디)
  const MEL = [69, -1, 72, 71, 69, -1, 67, 69, 64, -1, 67, 69, 72, -1, 71, 69, 74, -1, 72, 71, 72, 74, 76, -1, 71, -1, 69, 67, 69, -1, -1, -1,
    69, -1, 72, 71, 69, -1, 67, 64, 62, -1, 64, 67, 69, -1, 72, 74, 76, -1, 74, 72, 71, -1, 72, 71, 69, -1, 67, 64, 69, -1, -1, -1];
  const mf = (n) => 440 * Math.pow(2, (n - 69) / 12);
  function sched() {
    if (!ac) return;
    while (seqT < ac.currentTime + 0.25) {
      const t = seqT, s = step % 16, bar = Math.floor(step / 16) % 16, r = ROOT[bar];
      if (s % 8 === 0) { tone('sine', 120, 45, 0.18, 0.75, bgmG, t); }
      if (s % 8 === 4) { noise(0.1, 0.45, 'bandpass', 1800, 1200, bgmG, t, 0.8); tone('triangle', 220, 180, 0.06, 0.12, bgmG, t); }
      if (s % 4 === 2) noise(0.03, 0.12, 'highpass', 7000, null, bgmG, t);
      if (s === 6 || s === 14) { tone('square', 2400, 2200, 0.08, 0.035, bgmG, t); tone('square', 3100, 2900, 0.08, 0.025, bgmG, t); }
      if (s % 4 === 0) tone('triangle', mf(r - 24 + (s % 8 === 4 ? 7 : 0)), null, 0.22, 0.32, bgmG, t);
      if (s % 4 === 2) [0, 3, 7].forEach((k) => tone('square', mf(r - 12 + k), null, 0.07, 0.025, bgmG, t));
      const mi = (step % 128) >> 1;
      if (step % 2 === 0) { const n = MEL[mi % MEL.length]; if (n > 0) { tone('sawtooth', mf(n), null, S16 * 1.8, 0.055, bgmG, t); tone('sine', mf(n) * 2, null, S16 * 1.4, 0.03, bgmG, t); } }
      seqT += S16; step++;
    }
  }
  A.battle = function () {
    if (!ac) return; A.mode = 'battle';
    if (A.mp3) A.mp3.pause();
    if (timer) return;
    seqT = ac.currentTime + 0.1; step = 0;
    timer = setInterval(sched, 60);
  };
  A.calm = function () {
    if (!ac) return; A.mode = 'calm';
    if (timer) { clearInterval(timer); timer = null; }
    if (A.mp3 && A.bgmOn) A.mp3.play().catch(() => {});
  };
  A.stop = function () { A.mode = ''; if (timer) { clearInterval(timer); timer = null; } if (A.mp3) A.mp3.pause(); };
})();
