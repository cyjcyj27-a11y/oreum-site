// 화면 글·단추: 타이틀, 판 고르기, HOW TO PLAY, 상단바, 아래 단추, 앗!, 판 알림, CLEAR, 엔딩.
(function () {
  const U = (window.UI = {});
  const $ = (id) => document.getElementById(id);
  const D = window.DATA;
  const show = (el, on) => { el.hidden = !on; };
  const STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17l-5.9 3.3 1.3-6.6L2.5 9.1l6.6-.8z"/></svg>';
  const LOCK = '<svg viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="11" rx="3"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke-width="2.6"/></svg>';
  U.paused = false;
  U.init = function () {
    document.querySelectorAll('[data-ko]').forEach((el) => { el.textContent = L(el.dataset.ko, el.dataset.en || el.dataset.ko); });
    document.title = L('케이크쌓기', 'Cake Stack');
    // 제목 글자: 다른 언어는 그 언어 이름으로(라틴·키릴은 낱말마다, 한자·가나는 글자마다 한 덩이)
    if (window.LANG !== 'ko') {
      const nm = L('케이크쌓기', 'CAKE STACK').toUpperCase(), parts = /[　-鿿]/.test(nm) ? [...nm] : nm.split(' ');
      $('logo').innerHTML = parts.map((w) => '<i>' + w + '</i>').join('');
      $('logo').classList.toggle('words', parts.length < 5);
    }
    $('bStart').onclick = () => { SND.unlock(); SND.click(); openStages(); };
    $('stages').addEventListener('pointerdown', (e) => { if (e.target.id === 'stages') { show($('stages'), false); if (GAME.S.mode === 'play') U.paused = false; } });
    $('bHowOk').onclick = () => { SND.click(); show($('how'), false); HOW.close(); GAME.S.save.how = 1; GAME.store(); U.paused = false; if (U.afterHow) { const f = U.afterHow; U.afterHow = null; f(); } };
    $('tHelp').onclick = (e) => { e.stopPropagation(); SND.click(); openHow(null); };
    const tb = $('tBgm'), ts = $('tSfx');
    tb.classList.toggle('off', !SND.bgm); ts.classList.toggle('off', !SND.sfx);
    tb.onclick = (e) => { e.stopPropagation(); SND.setBgm(!SND.bgm); tb.classList.toggle('off', !SND.bgm); };
    ts.onclick = (e) => { e.stopPropagation(); SND.setSfx(!SND.sfx); ts.classList.toggle('off', !SND.sfx); SND.click(); };
    $('bUndo').onclick = (e) => { e.stopPropagation(); GAME.undo(); };
    $('bReset').onclick = (e) => { e.stopPropagation(); SND.click(); GAME.restart(); };
    $('bMenu').onclick = (e) => { e.stopPropagation(); SND.click(); U.paused = true; openStages(); };
    $('bNext').onclick = () => { SND.click(); show($('clear'), false); begin(Math.min(D.STAGES.length - 1, GAME.S.si + 1)); };
    $('bAgain').onclick = () => { SND.click(); show($('clear'), false); begin(GAME.S.si); };
    $('bPick').onclick = () => { SND.click(); show($('clear'), false); openStages(); };
    $('bEndHome').onclick = () => { SND.click(); show($('end'), false); toTitle(); };
    $('bSave').onclick = () => { SND.click(); CARD.save(); };
    $('bShare').onclick = () => { SND.click(); CARD.share(); };
    // 누르기: 단추·창 밖 아무 데나 → 가장 가까운 받침
    const cv = $('cv');
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) {} GAME.down(e.clientX, e.clientY); }, { passive: false });
    cv.addEventListener('pointermove', (e) => GAME.move(e.clientX, e.clientY));
    cv.addEventListener('pointerup', (e) => GAME.up(e.clientX, e.clientY));
    cv.addEventListener('pointercancel', (e) => GAME.up(e.clientX, e.clientY));
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      SND.unlock();
      if (e.code === 'Space' || e.code === 'Enter') {
        if (!$('how').hidden) { $('bHowOk').click(); e.preventDefault(); return; }
        if (!$('clear').hidden) { $('bNext').click(); e.preventDefault(); return; }
        if (GAME.S.mode === 'title' && !$('title').hidden && $('stages').hidden) { $('bStart').click(); e.preventDefault(); return; }
      }
      const k = { Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2 }[e.code];
      if (k != null) GAME.tapPeg(k);
      if (e.code === 'KeyZ' || e.code === 'Backspace') GAME.undo();
      if (e.code === 'KeyR') GAME.restart();
      if (e.code === 'KeyM') $('tBgm').click();
      if (e.code === 'KeyK') $('tSfx').click();
    });
  };
  // 판 고르기: 케이크 여섯 칸, 별, 잠금
  function openStages() {
    const box = $('stageGrid'), sv = GAME.S.save; box.innerHTML = '';
    D.STAGES.forEach((st, i) => {
      const b = document.createElement('button'), lock = i >= sv.un;
      b.className = 'scard' + (lock ? ' lock' : '') + (GAME.S.mode === 'play' && GAME.S.si === i ? ' cur' : '');
      b.style.setProperty('--c1', st.tiers[st.n - 1]); b.style.setProperty('--c2', st.tiers[Math.floor(st.n / 2)]); b.style.setProperty('--c3', st.tiers[0]); b.style.setProperty('--w', st.wall[1]);
      let stars = ''; for (let k = 0; k < 3; k++) stars += '<i class="' + (k < sv.st[i] ? 'on' : '') + '">' + STAR + '</i>';
      b.innerHTML = '<span class="sno">' + (i + 1) + '</span><span class="mini' + (st.mix ? ' mix' : '') + '"><b></b><b></b><b></b></span><span class="snm">' + L(st.ko, st.en) + '</span><span class="sn">' + TIERS(st.n) + '</span><span class="sst">' + (lock ? '<em class="lk">' + LOCK + '</em>' : stars) + '</span>';
      b.onclick = () => { if (lock) { SND.nope(); U.toast(L('앞 케이크를 먼저 완성해요', 'Finish the cake before it')); return; } SND.click(); show($('stages'), false); begin(i); };
      box.appendChild(b);
    });
    show($('stages'), true);
    const fit = () => box.querySelectorAll('.snm').forEach(n => { n.style.fontSize = ''; let f = parseFloat(getComputedStyle(n).fontSize); while (n.scrollWidth > n.clientWidth + 1 && f > 9) { f -= .5; n.style.fontSize = f + 'px'; } });
    fit(); requestAnimationFrame(fit); if (document.fonts) document.fonts.ready.then(fit);
    const cur = box.querySelector('.cur') || box.children[Math.min(D.STAGES.length, sv.un) - 1];
    if (cur) cur.scrollIntoView({ block: 'center' });
  }
  function openHow(then) { U.paused = true; U.afterHow = then; show($('how'), true); HOW.open(); }
  function begin(si) {
    show($('title'), false); U.paused = false;
    const go = () => { document.body.classList.add('playing'); show($('hud'), true); show($('ctrl'), true); GAME.start(si); };
    if (!GAME.S.save.how) openHow(go); else go();
  }
  function toTitle() {
    document.body.classList.remove('playing');
    show($('hud'), false); show($('ctrl'), false); show($('banner'), false);
    GAME.toTitle(); show($('title'), true);
  }
  const fmt = (s) => { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  U.fmt = fmt;
  U.stageStart = function (si) {
    const st = D.STAGES[si];
    $('sNum').textContent = 'STAGE ' + (si + 1);
    $('sName').textContent = L(st.ko, st.en);
    banner('STAGE ' + (si + 1), L(st.ko, st.en) + ' · ' + TIERS(st.n) + (st.mix ? L(' · 흐트러진 케이크', ' · SCATTERED') : ''), 1700, 'st');
  };
  let lastT = -1;
  U.time = function (t) { const s = Math.floor(t); if (s !== lastT) { lastT = s; $('sTime').textContent = fmt(s); } };
  U.hud = function () {
    const S = GAME.S, m = D.STAGES[S.si].opt;
    $('sMove').textContent = S.moves; $('sMin').textContent = m;
    $('sMoveBox').classList.toggle('over', S.moves > m);
    const b = $('sMove'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  };
  U.oops = function () { const p = $('pop'); p.textContent = L('앗!', 'OOPS!'); p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); show(p, true); };
  let bt = 0;
  function banner(a, b, ms, cls) {
    const el = $('banner'); el.className = cls || '';
    $('bnA').textContent = a; $('bnB').textContent = b || '';
    show(el, true); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
    clearTimeout(bt); bt = setTimeout(() => show(el, false), ms);
  }
  U.clear = function (r) {
    $('cMove').textContent = r.moves; $('cMin').textContent = r.min; $('cTime').textContent = fmt(r.time);
    $('cMsg').textContent = r.stars === 3 ? L('최소 이동! 완벽한 케이크', 'Minimum moves! Perfect cake') : r.stars === 2 ? L('조금만 줄이면 별 셋', 'A few fewer moves for 3 stars') : L('완성! 더 적게 옮겨 볼까요', 'Done! Try fewer moves');
    const box = $('cStars'); box.innerHTML = '';
    for (let k = 0; k < 3; k++) { const i = document.createElement('i'); i.innerHTML = STAR; box.appendChild(i); if (k < r.stars) setTimeout(() => { i.classList.add('on'); SND.star(k); }, 350 + k * 260); }
    $('bNext').hidden = GAME.S.si >= D.STAGES.length - 1;
    show($('clear'), true);
  };
  U.ending = async function () {
    const url = await CARD.make();
    $('endImg').src = url || '';
    $('endName').textContent = CARD.title(GAME.S.stats);
    show($('hud'), false); show($('ctrl'), false);
    show($('end'), true);
    document.body.classList.remove('playing');
  };
  let tt = 0;
  U.toast = function (s) { const t = $('toast'); t.textContent = s; show(t, true); clearTimeout(tt); tt = setTimeout(() => show(t, false), 1600); };
})();
