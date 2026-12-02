// 화면: 처음 화면·설명·멈춤·골목 끝·상점·GAME OVER·엔딩, HUD 숫자, 큰 글자들
(function () {
  const U = (window.UI = {});
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => Math.floor(n).toLocaleString('ko-KR');
  let last = {};
  function show(id, on) { $(id).classList.toggle('on', !!on); document.body.classList.toggle('ui', !!document.querySelector('.scr.on')); }
  function anim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  U.init = function () {
    // 소리 설정
    const sOn = localStorage.getItem('halmae.snd') !== '0', bOn = localStorage.getItem('halmae.bgm') !== '0';
    SND.sfxOn = sOn; SND.bgmOn = bOn;
    const syncTog = () => { document.querySelectorAll('.tSfx').forEach((b) => b.classList.toggle('off', !SND.sfxOn)); document.querySelectorAll('.tBgm').forEach((b) => b.classList.toggle('off', !SND.bgmOn)); };
    syncTog();
    document.querySelectorAll('.tSfx').forEach((b) => b.onclick = (e) => { e.stopPropagation(); SND.init(); SND.setSfx(!SND.sfxOn); localStorage.setItem('halmae.snd', SND.sfxOn ? '1' : '0'); syncTog(); });
    document.querySelectorAll('.tBgm').forEach((b) => b.onclick = (e) => { e.stopPropagation(); SND.init(); SND.setBgm(!SND.bgmOn); localStorage.setItem('halmae.bgm', SND.bgmOn ? '1' : '0'); syncTog(); if (!document.body.classList.contains('playing') && SND.bgmOn) SND.calm(); });
    document.addEventListener('pointerdown', () => { if (!SND._first) { SND._first = true; SND.init(); if (!document.body.classList.contains('playing')) SND.calm(); } }, { once: false });
    const S = GAME.save;
    if (S && (S.zone > 0 || S.ko > 0)) { $('bStart').textContent = T('이어하기'); $('bNew').classList.remove('hide'); }
    $('bStart').onclick = () => { SND.init(); SND.play('click'); begin(false); };
    $('bNew').onclick = () => { SND.init(); SND.play('click'); begin(true); };
    $('howOk').onclick = () => { SND.play('click'); show('how', false); localStorage.setItem('halmae.how', '1'); if (U._afterHow) { const f = U._afterHow; U._afterHow = null; f(); } else GAME.resumeAfterUI(); };
    $('tHow').onclick = (e) => { e.stopPropagation(); if (!GAME.isRunning() || document.querySelector('.scr.on')) return; SND.play('click'); GAME.holdForUI(); U._afterHow = null; show('how', true); };
    $('tPause').onclick = () => { if (GAME.isRunning()) { GAME.pause(true); show('pauseScr', true); } };
    $('pResume').onclick = () => { show('pauseScr', false); GAME.pause(false); };
    $('pShop').onclick = () => { openShop(() => show('pauseScr', true)); show('pauseScr', false); };
    $('pHow').onclick = () => { show('pauseScr', false); U._afterHow = () => show('pauseScr', true); show('how', true); };
    $('pHome').onclick = () => { show('pauseScr', false); GAME.toTitle(); refreshTitle(); };
    $('clNext').onclick = () => { SND.play('click'); show('clearScr', false); GAME.resumeAfterUI(); GAME.nextZone(); };
    $('clShop').onclick = () => { show('clearScr', false); openShop(() => show('clearScr', true)); };
    $('shopX').onclick = () => $('shopClose').onclick();
    $('shopClose').onclick = () => { SND.play('click'); show('shopScr', false); if (U._afterShop) { const f = U._afterShop; U._afterShop = null; f(); } };
    $('oRetry').onclick = () => { SND.play('click'); show('overScr', false); GAME.retry(); };
    $('oShop').onclick = () => { show('overScr', false); openShop(() => show('overScr', true)); };
    $('oHome').onclick = () => { show('overScr', false); GAME.toTitle(); refreshTitle(); };
    $('eHome').onclick = () => { show('endScr', false); GAME.toTitle(); refreshTitle(); };
    $('eSave').onclick = () => CARD.save();
    $('eShare').onclick = () => CARD.share();
    $('rotBtn').onclick = () => { if (window.OL && OL.go) OL.go(); };
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Escape' && GAME.isRunning()) {
        if ($('pauseScr').classList.contains('on')) { show('pauseScr', false); GAME.pause(false); }
        else if (!document.querySelector('.scr.on')) { GAME.pause(true); show('pauseScr', true); }
      }
      if (e.code === 'Enter') { const on = document.querySelector('.scr.on .btn:not(.bk)'); if (on) on.click(); }
    });
    document.addEventListener('pointerlockchange', () => {
      // 잠금이 풀리면(ESC) 멈춤 창
      if (performance.now() - GAME.selfUnlock < 1500) return;
      if (!document.pointerLockElement && GAME.isRunning() && !document.body.classList.contains('paused') && !IN.touch && !document.querySelector('.scr.on')) { GAME.pause(true); show('pauseScr', true); }
    });
    document.querySelectorAll('.kb').forEach((e) => e.classList.toggle('hide', IN.touch));
    document.querySelectorAll('.tc').forEach((e) => e.classList.toggle('hide', !IN.touch));
    howPics();
  };
  function refreshTitle() { const S = GAME.save; if (S && (S.zone > 0 || S.ko > 0)) { $('bStart').textContent = T('이어하기'); $('bNew').classList.remove('hide'); } }
  function begin(fresh) {
    document.querySelectorAll('.kb').forEach((e) => e.classList.toggle('hide', IN.touch));
    document.querySelectorAll('.tc').forEach((e) => e.classList.toggle('hide', !IN.touch));
    if (fresh && GAME.save && (GAME.save.ko > 0)) { /* 새로 시작: 기록 지움 */ }
    const go = () => GAME.start(fresh);
    if (!localStorage.getItem('halmae.how')) { U._afterHow = go; show('how', true); }
    else go();
  }
  function howPics() { ['howImg1', 'howImg2', 'howImg3'].forEach((id, i) => { $(id).src = 'assets/how' + (i + 1) + '.jpg'; }); }

  // ---------- HUD ----------
  U.hud = function (force) {
    const H = GAME.H, R = GAME.RUN, S = GAME.save; if (!S) return;
    const zone = DATA.ZONES[R.zone];
    const hp = Math.round(H.hp / H.maxhp * 100), mus = Math.floor(H.mus);
    if (force || last.hp !== hp) { $('hpBar').firstElementChild.style.width = hp + '%'; last.hp = hp; }
    if (force || last.mus !== mus) { $('musBar').firstElementChild.style.width = mus + '%'; $('musStat').classList.toggle('full', mus >= 100); $('bMusou').classList.toggle('full', mus >= 100); last.mus = mus; }
    if (force || last.ko !== S.ko) { $('koN').textContent = fmt(S.ko); last.ko = S.ko; }
    const zc = R.phase === 'boss' ? T('주인 등장') : R.phase === 'walk' || R.phase === 'clear' ? T('끝') : Math.min(R.killed, zone.quota) + '/' + zone.quota;
    if (force || last.zc !== zc || last.zn !== zone.name) { $('zoneName').textContent = zone.name; $('zoneCnt').textContent = zc; last.zc = zc; last.zn = zone.name; }
    if (force) { U.hudCoin(); $('wepN').textContent = GAME.wepInfo(S.wep).name; $('bWep').classList.toggle('hide', S.weps.length < 2); }
    document.body.classList.toggle('boss', !!(BOSS.cur && R.phase === 'boss'));
  };
  U.hudCoin = function () { $('coinN').textContent = fmt(GAME.save.coins); };
  U.hudBoss = function () { const b = BOSS.cur; if (!b) return; $('bossNm').textContent = b.zone.bossName; $('bossHp').style.width = Math.max(0, b.hp / b.maxhp * 100) + '%'; };

  // ---------- 큰 글자 ----------
  U.banner = function (s, m, l) { $('banS').textContent = s || ''; $('banM').textContent = m || ''; $('banL').textContent = l || ''; $('banL').classList.toggle('hide', !l); anim($('banner'), 'show'); };
  U.zoneIntro = function (i) { const z = DATA.ZONES[i]; U.banner(i < 7 ? 'STAGE ' + (i + 1) : 'FINAL', z.name); };
  U.bossIntro = function (z) { setTimeout(() => U.banner('', z.bossName, z.bossLine), 300); };
  U.musou = function (t) { $('musouT').textContent = t; anim($('musouBan'), 'show'); };
  U.bigKO = function (n) { $('bigKO').textContent = fmt(n) + ' KO!'; anim($('bigKO'), 'show'); SND.play('fanfare', 0.6); };
  U.say = function (t) { $('say').textContent = t; anim($('say'), 'show'); };
  U.toast = function (t) { $('toast').textContent = t; anim($('toast'), 'show'); };
  let cT = 0;
  U.combo = function (n) { const c = $('combo'); if (n < 3) { c.classList.remove('on'); return; } c.classList.add('on'); $('comboN').textContent = n; anim(c, 'bump'); };
  U.hurtFlash = function () { const h = $('hurt'); h.classList.add('on'); clearTimeout(U._ht); U._ht = setTimeout(() => h.classList.remove('on'), 60); };
  U.arrow = function (on) { $('go').style.display = on ? 'block' : 'none'; };

  // ---------- 골목 끝 ----------
  U.zoneClear = function (i, z) {
    GAME.holdForUI(); SND.play('gong');
    $('clT').textContent = TF('{z} 끝', { z: z.name });
    const R = GAME.RUN, w = z.wep ? GAME.wepInfo(z.wep) : null;
    $('clList').innerHTML =
      '<div class="li"><span>' + z.bossName + '</span><span class="v">' + z.prize + '</span></div>' +
      '<div class="li"><span>' + T('쓰러뜨린 상인') + '</span><span class="v">' + TF('{n}명', { n: fmt(R.killed + 1) }) + '</span></div>' +
      (w ? '<div class="li"><span>' + T('새 무기') + '</span><span class="v">' + w.name + '</span></div>' : '') +
      '<div class="li"><span>' + T('지금까지 아낀 돈') + '</span><span class="v">' + TF('{n}원', { n: fmt(GAME.save.saved) }) + '</span></div>';
    show('clearScr', true);
  };
  U.gameOver = function () {
    GAME.holdForUI();
    $('overT').textContent = T('오늘은 제값 주고 사야겠다');
    show('overScr', true);
  };

  // ---------- 상점 ----------
  function openShop(after) {
    U._afterShop = after || null;
    GAME.holdForUI && document.body.classList.contains('playing') && GAME.holdForUI();
    renderShop(); show('shopScr', true);
  }
  U.openShop = openShop;
  function renderShop() {
    const S = GAME.save; if (!S) return;
    $('coinTop').innerHTML = '<i class="gc"></i>' + fmt(S.coins);
    $('shopList').innerHTML = DATA.SHOP.map((it) => {
      const lv = S.up[it.id] || 0, max = lv >= 5, cost = max ? 0 : it.cost[lv], can = !max && S.coins >= cost;
      return '<div class="shopIt"><span class="nm">' + it.name + '</span><span class="ds">' + it.desc + '<br><span class="pips">' + [0, 1, 2, 3, 4].map((k) => '<i class="' + (k < lv ? 'on' : '') + '"></i>').join('') + '</span></span>' +
        '<button class="btn bk' + (can ? '' : ' no') + '" data-id="' + it.id + '"' + (max ? ' disabled' : '') + '>' + (max ? 'MAX' : '<i class="gc"></i>' + fmt(cost)) + '</button></div>';
    }).join('');
    $('shopList').querySelectorAll('button').forEach((b) => b.onclick = () => {
      const it = DATA.SHOP.find((x) => x.id === b.dataset.id), lv = S.up[it.id] || 0;
      if (lv >= 5) return; const cost = it.cost[lv];
      if (S.coins < cost) { SND.play('click'); b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], { duration: 180 }); return; }
      S.coins -= cost; S.up[it.id] = lv + 1; SND.play('coin'); SND.play('fanfare', 0.4);
      if (it.id === 'hp') { GAME.H.maxhp = 100 + 25 * S.up.hp; GAME.H.hp = Math.min(GAME.H.maxhp, GAME.H.hp + 25); }
      GAME.store(); renderShop(); U.hud(true);
    });
  }

  // ---------- 엔딩 ----------
  U.ending = function () {
    GAME.holdForUI(); SND.calm(); SND.play('gong');
    const S = GAME.save;
    const lines = DATA.ZONES.map((z) => '<div class="li"><span>' + z.prize + '</span><span class="v">' + TF('{n}원', { n: fmt(z.val) }) + '</span></div>').join('');
    $('endH').textContent = T('김장 끝');
    $('endTxt').innerHTML = '<p class="mk">' + TF('김장 재료 {n}원 아끼려고', { n: fmt(S.saved) }) + '</p><p class="mk r">' + TF('상인 {n}명을 쓰러뜨렸다', { n: fmt(S.ko) }) + '</p><div class="list">' + lines + '</div>';
    CARD.make(S).then((url) => { $('cardImg').src = url; });
    show('endScr', true);
    S.zone = 8; GAME.store();
  };
})();
