// 엔딩 결과 카드: 1080x1350, 게임 장면을 깔고 달력 종이에 매직 글씨
(function () {
  const C = (window.CARD = {});
  let url = null, txt = '';
  const fmt = (n) => Math.floor(n).toLocaleString('ko-KR');
  function title(S) {
    if (S.ko >= 4200) return T('시장의 전설');
    if (S.ko >= 3400) return T('대박시장 필살기 할매');
    if (S.ko >= 2900) return T('번영회가 무서워하는 할매');
    return T('동네 깐깐한 할매');
  }
  C.title = title;
  C.make = function (S) {
    return new Promise((res) => {
      // 장면 한 장
      const cam = GAME.cam();
      RND.render();
      const shot = new Image();
      shot.onload = () => {
        const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
        g.fillStyle = '#2a2420'; g.fillRect(0, 0, W, H);
        const sw = shot.width, sh = shot.height, k = Math.max(W / sw, 760 / sh);
        g.drawImage(shot, (W - sw * k) / 2, 0, sw * k, sh * k);
        const gr = g.createLinearGradient(0, 520, 0, 780); gr.addColorStop(0, 'rgba(42,36,32,0)'); gr.addColorStop(1, 'rgba(42,36,32,1)'); g.fillStyle = gr; g.fillRect(0, 520, W, 260);
        // 제목
        g.save(); g.translate(70, 150); g.rotate(-0.06);
        g.font = '170px Butpen'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#1d1a18'; g.fillStyle = '#d8241e'; const TT = T('시장바닥'); let tf = 170; g.font = tf + 'px Butpen'; while (g.measureText(TT).width > 900 && tf > 60) { tf -= 6; g.font = tf + 'px Butpen'; } g.fillText(TT, 0, 16); g.strokeText(TT, 0, 0); g.fillStyle = '#ffe92e'; g.fillText(TT, 0, 0);
        g.restore();
        // 달력 종이
        g.save(); g.translate(W / 2, 1000); g.rotate(-0.012);
        g.fillStyle = '#fbfaf4'; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 24; g.fillRect(-470, -250, 940, 520); g.shadowBlur = 0;
        g.fillStyle = '#3a3a3e'; for (let x = -440; x <= 440; x += 40) { g.beginPath(); g.arc(x, -246, 8, 0, 7); g.fill(); }
        g.textAlign = 'center';
        const fit = (t, px, max) => { let f = px; g.font = f + 'px Butpen'; while (g.measureText(t).width > max && f > 24) { f -= 2; g.font = f + 'px Butpen'; } };
        g.fillStyle = '#1d1a18'; const l1 = TF('김장 재료 {n}원 아끼려고', { n: fmt(S.saved) }); fit(l1, 64, 880); g.fillText(l1, 0, -150);
        g.fillStyle = '#d8241e'; const l2 = TF('상인 {n}명', { n: fmt(S.ko) }); fit(l2, 84, 880); g.fillText(l2, 0, -50);
        g.fillStyle = '#1d1a18'; const l3 = T('쓰러뜨렸다'); fit(l3, 64, 880); g.fillText(l3, 0, 30);
        g.font = '700 36px GSans'; g.fillStyle = '#555';
        const min = Math.round(S.time / 60);
        const l4 = TF('걸린 시간 {m}분 · 최대 {c} HIT · 쓰러진 횟수 {d}', { m: min, c: fmt(S.maxCombo), d: S.deaths }); let f4 = 36; g.font = '700 ' + f4 + 'px GSans'; while (g.measureText(l4).width > 880 && f4 > 18) { f4 -= 2; g.font = '700 ' + f4 + 'px GSans'; } g.fillText(l4, 0, 110);
        g.fillStyle = '#d8241e'; fit(title(S), 58, 880); g.fillText(title(S), 0, 210);
        g.restore();
        g.textAlign = 'center'; g.fillStyle = '#ffe92e'; g.font = '700 38px GSans'; g.fillText('oreumgames.com', W / 2, H - 40);
        url = cv.toDataURL('image/jpeg', 0.9);
        txt = TF('시장바닥 김장 재료 {n}원 아끼려고 상인 {k}명 쓰러뜨림 · {t}', { n: fmt(S.saved), k: fmt(S.ko), t: title(S) });
        res(url);
      };
      shot.src = RND.renderer.domElement.toDataURL('image/jpeg', 0.9);
    });
  };
  C.save = function () { if (!url) return; const a = document.createElement('a'); a.href = url; a.download = 'halmae-result.jpg'; document.body.appendChild(a); a.click(); a.remove(); };
  C.share = function () {
    const link = 'https://oreumgames.com/games/halmae/';
    if (navigator.share) { navigator.share({ title: T('시장바닥'), text: txt, url: link }).catch(() => {}); return; }
    try { navigator.clipboard.writeText(txt + ' ' + link); } catch (e) {}
    UI.toast(T('주소를 복사했습니다'));
  };
})();
