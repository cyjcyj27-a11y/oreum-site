// 소리: 전부 코드로. 들기 뽁·내려놓기 말랑 퐁(작은 층일수록 높게)·안 될 때 뾰잉·클리어 오르골·초 켜기 딩·배경음(오르골 왈츠).
(function () {
  const A = (window.SND = {});
  let ctx = null, master = null, sfxG = null, bgmG = null;
  A.sfx = localStorage.getItem('cakehanoi.snd') !== '0';
  A.bgm = localStorage.getItem('cakehanoi.bgm') !== '0';
  const MUTE = /[?&]mute\b/.test(location.search);
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = MUTE ? 0 : 0.9; master.connect(ctx.destination);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000; lp.connect(master);
    sfxG = ctx.createGain(); sfxG.gain.value = A.sfx ? 1 : 0; sfxG.connect(lp);
    bgmG = ctx.createGain(); bgmG.gain.value = A.bgm ? 0.3 : 0; bgmG.connect(lp);
    return true;
  }
  A.unlock = function () { if (!ensure()) return; if (A.bgm) startBgm(); };
  A.setSfx = function (on) { A.sfx = on; try { localStorage.setItem('cakehanoi.snd', on ? '1' : '0'); } catch (e) {} if (sfxG) sfxG.gain.value = on ? 1 : 0; };
  A.setBgm = function (on) { A.bgm = on; try { localStorage.setItem('cakehanoi.bgm', on ? '1' : '0'); } catch (e) {} if (on) { ensure(); startBgm(); } if (bgmG) bgmG.gain.setTargetAtTime(on ? 0.3 : 0, ctx.currentTime, 0.1); };
  function noiseBuf() { if (A._nb) return A._nb; const n = ctx.sampleRate * 0.6, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (A._nb = b); }
  function ok() { return A.sfx && ensure(); }
  function tone(f, t, dur, type, vol, to, dest, att) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + (att || 0.006)); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(dest || sfxG); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, f0, f1, q, vol, type) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf();
    const bf = ctx.createBiquadFilter(); bf.type = type || 'bandpass'; bf.frequency.setValueAtTime(f0, t); bf.frequency.exponentialRampToValueAtTime(f1, t + dur); bf.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(bf); bf.connect(g); g.connect(sfxG); s.start(t); s.stop(t + dur + 0.05);
  }
  // 들기: 위로 올라가는 짧은 뽁
  A.lift = function () { if (!ok()) return; const t = ctx.currentTime; tone(380, t, 0.12, 'sine', 0.22, 760); tone(1200, t + 0.01, 0.05, 'sine', 0.05); };
  // 내려놓기: 말랑한 퐁(작은 층일수록 높은 음, 펜타토닉) + 크림 철퍽
  const PEN = [0, 2, 4, 7, 9, 12, 14, 16];
  A.land = function (i, n) {
    if (!ok()) return; const t = ctx.currentTime;
    const f = 392 * Math.pow(2, PEN[Math.max(0, Math.min(7, n - 1 - i))] / 12);
    tone(f * 0.7, t, 0.22, 'sine', 0.3, f * 0.5); tone(f * 1.5, t + 0.005, 0.14, 'triangle', 0.06, f);
    noise(t, 0.09, 900, 260, 1.2, 0.12, 'lowpass');
  };
  // 안 될 때: 뾰잉
  A.nope = function () {
    if (!ok()) return; const t = ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(240, t + 0.35);
    l.frequency.value = 16; lg.gain.value = 40; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o.connect(g); g.connect(sfxG); o.start(t); l.start(t); o.stop(t + 0.45); l.stop(t + 0.45);
  };
  // 오르골 한 음: 사인 + 높은 배음 짧게
  function box(f, t, v, dest) { tone(f, t, 1.1, 'sine', v, null, dest); tone(f * 3, t, 0.25, 'sine', v * 0.18, null, dest); tone(f * 5.4, t, 0.08, 'sine', v * 0.08, null, dest); }
  A.clear = function () { if (!ok()) return; const t = ctx.currentTime; [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => box(523.25 * Math.pow(2, n / 12), t + i * 0.075, 0.2)); };
  A.star = function (k) { if (!ok()) return; const t = ctx.currentTime; box(784 * Math.pow(2, [0, 4, 7][k] / 12), t, 0.25); };
  A.candle = function (k) { if (!ok()) return; const t = ctx.currentTime; box(659.25 * Math.pow(2, [0, 2, 4, 7, 9][k % 5] / 12), t, 0.22); noise(t, 0.12, 3000, 1500, 2, 0.04); };
  A.end = function () {
    if (!ok()) return; const t = ctx.currentTime;
    // 생일 축하 느낌 아닌 우리 가락: 도 미 솔 라 솔 미 도~
    [[0, 0], [4, 0.22], [7, 0.44], [9, 0.66], [7, 0.88], [12, 1.1], [16, 1.5]].forEach(([n, d]) => box(523.25 * Math.pow(2, n / 12), t + d, 0.22));
    [0, 7, 12].forEach((n) => tone(130.8 * Math.pow(2, n / 12), t + 1.5, 2.2, 'triangle', 0.08));
  };
  A.click = function () { if (!ok()) return; const t = ctx.currentTime; tone(520, t, 0.08, 'sine', 0.2, 300); };
  // ---------- 배경음: 오르골 왈츠 3/4, 104 BPM, F-Dm-Bb-C ----------
  let playing = false, nextT = 0, step = 0;
  const BPM = 104, S8 = 60 / BPM / 2;
  const CH = [[5, 9, 12], [2, 5, 9], [-2, 2, 5], [0, 4, 7]];
  const MEL = [ // 마디마다 8분음표 6칸, 숫자 = 화음 안 몇 번째 음(+옥타브)
    [2, null, 1, 2, 3, null], [2, null, 0, 1, 2, null], [1, null, 2, 3, 4, null], [3, 2, 1, null, 0, null],
    [2, 3, 4, null, 3, null], [2, null, 1, 0, 1, null], [1, 2, 3, null, 5, 4], [3, null, null, 2, null, null],
  ];
  function sched() {
    while (nextT < ctx.currentTime + 0.2) {
      const bar = Math.floor(step / 6) % 8, s = step % 6, ch = CH[bar % 4];
      const m = MEL[bar][s];
      if (m != null) { const n = ch[m % 3] + 12 * Math.floor(m / 3) + 12; box(261.63 * Math.pow(2, n / 12), nextT, 0.13, bgmG); }
      if (s === 0) tone(130.81 * Math.pow(2, ch[0] / 12) / 2, nextT, 0.8, 'triangle', 0.22, null, bgmG);
      if (s === 2 || s === 4) ch.forEach((c, i) => tone(261.63 * Math.pow(2, c / 12), nextT + i * 0.01, 0.35, 'sine', 0.035, null, bgmG));
      nextT += S8; step++;
    }
  }
  function startBgm() { if (playing || !ctx) return; playing = true; nextT = ctx.currentTime + 0.1; step = 0; setInterval(sched, 60); }
})();
