// 엔딩 결과 카드(1080x1350): 완성한 웨딩 케이크 장면 + 기록. 저장·공유.
(function () {
  const C = (window.CARD = {});
  let url = null, blob = null;
  C.title = function (s) {
    const m = s.max || 60;
    if (s.stars >= m) return L('전설의 파티시에', 'Legendary Pâtissier');
    if (s.stars >= m * 0.85) return L('케이크 장인', 'Cake Master');
    if (s.stars >= m * 0.6) return L('동네 빵집 사장님', 'Neighborhood Baker');
    return L('끝까지 쌓은 사람', 'Never Gave Up');
  };
  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
  C.make = async function () {
    const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), s = GAME.S.stats, ink = '#6a3a4a';
    try { await document.fonts.load('80px Ttl'); } catch (e) {}
    // 바탕: 케이크 상자 줄무늬
    g.fillStyle = '#fff4f7'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffd3df'; for (let x = -H; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 40 + H * 0.3, H); g.lineTo(x + H * 0.3, H); g.fill(); }
    // 장면 사진: 완성한 케이크를 가까이 한 장 따로 그린다
    const r = RND.renderer, cam = RND.camera, keep = { p: cam.position.clone(), q: cam.quaternion.clone(), a: cam.aspect, size: r.getSize(new THREE.Vector2()), pr: r.getPixelRatio() };
    r.setPixelRatio(1); r.setSize(960, 820, false); cam.aspect = 960 / 820; cam.updateProjectionMatrix();
    const T = GAME.S.tiers, topY = T.length ? T[0].y + T[0].h + 0.9 : 4, cx = window.DATA.GAP;
    const d = (topY + 0.4) / 2 / Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) * 1.25 + 2;
    cam.position.set(cx - d * 0.25, topY * 0.5 + d * 0.3, d * 0.92); cam.lookAt(cx, topY * 0.47, 0);
    r.render(RND.scene, cam);
    const src = r.domElement, sw = src.width, sh = src.height, a = 960 / 820;
    let cw = sw, ch = sw / a; if (ch > sh) { ch = sh; cw = sh * a; }
    g.save(); rr(g, 60, 150, 960, 820, 44); g.clip();
    g.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 60, 150, 960, 820); g.restore();
    rr(g, 60, 150, 960, 820, 44); g.lineWidth = 10; g.strokeStyle = ink; g.stroke();
    r.setPixelRatio(keep.pr); r.setSize(keep.size.x, keep.size.y, false); cam.aspect = keep.a; cam.updateProjectionMatrix(); cam.position.copy(keep.p); cam.quaternion.copy(keep.q);
    // 제목
    g.textAlign = 'center'; g.lineJoin = 'round';
    g.font = '400 96px Ttl, sans-serif'; g.lineWidth = 18; g.strokeStyle = ink; g.strokeText(L('케이크쌓기', 'CAKE STACK'), W / 2, 118); g.fillStyle = '#ff7aa8'; g.fillText(L('케이크쌓기', 'CAKE STACK'), W / 2, 118);
    // 칭호
    g.font = '400 64px Ttl, sans-serif'; g.lineWidth = 14; g.strokeText(C.title(s), W / 2, 1060); g.fillStyle = '#ffd23a'; g.fillText(C.title(s), W / 2, 1060);
    // 기록 세 칸
    const items = [[L('별', 'STARS'), s.stars + ' / ' + (s.max || 60)], [L('최소 기록 합', 'BEST MOVES'), String(s.moves)], [L('시간 합', 'TIME'), UI.fmt(s.time)]];
    items.forEach(([k, v], i) => {
      const x = 60 + i * 330; rr(g, x, 1100, 300, 150, 30); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = ink; g.stroke();
      g.fillStyle = ink; g.font = '400 34px Ui, sans-serif'; g.fillText(k, x + 150, 1150);
      g.font = '400 56px Ttl, sans-serif'; g.fillText(v, x + 150, 1222);
    });
    g.font = '400 34px Ui, sans-serif'; g.fillStyle = ink; g.fillText(L('너는 별 몇 개로 웨딩 케이크를 옮길까?', 'How many stars can you get?'), W / 2, 1310);
    return new Promise((res) => cv.toBlob((b) => { blob = b; if (url) URL.revokeObjectURL(url); url = b ? URL.createObjectURL(b) : null; res(url); }, 'image/png'));
  };
  C.save = function () { if (!url) return; const a = document.createElement('a'); a.href = url; a.download = 'cakestack.png'; document.body.appendChild(a); a.click(); a.remove(); };
  C.share = async function () {
    const link = location.href.split('#')[0];
    try {
      if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], 'cakestack.png', { type: 'image/png' })] })) {
        await navigator.share({ files: [new File([blob], 'cakestack.png', { type: 'image/png' })], text: L('케이크쌓기 ', 'Cake Stack ') + link }); return;
      }
      if (navigator.share) { await navigator.share({ title: L('케이크쌓기', 'Cake Stack'), url: link }); return; }
    } catch (e) { return; }
    try { await navigator.clipboard.writeText(link); UI.toast(L('주소 복사됨', 'Link copied')); } catch (e) {}
  };
})();
