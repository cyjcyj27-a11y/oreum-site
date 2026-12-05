// HOW TO PLAY 그림 세 장: 코드로 그린 작은 케이크 받침 장면(움직임 반복).
(function () {
  const H = (window.HOW = {});
  let raf = 0, t0 = 0;
  const C = ['#ffc2d4', '#fff4ec', '#ff9fbd'];
  function stand(g, x, y) {
    g.fillStyle = '#fffdf8'; g.strokeStyle = '#6a3a4a'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y, 46, 9, 0, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(x - 7, y + 8); g.lineTo(x - 11, y + 30); g.lineTo(x + 11, y + 30); g.lineTo(x + 7, y + 8); g.fill(); g.stroke();
  }
  function tier(g, x, y, w, c, sq) {
    const h = 20 * (sq || 1), ww = w / Math.sqrt(sq || 1);
    g.fillStyle = c; g.strokeStyle = '#6a3a4a'; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x - ww / 2, y - h, ww, h, 7); g.fill(); g.stroke();
    g.fillStyle = '#fffaf4'; for (let k = 0; k < ww / 10; k++) { g.beginPath(); g.arc(x - ww / 2 + 6 + k * 10, y - h + 2, 4, 0, 7); g.fill(); }
  }
  function berry(g, x, y) { g.fillStyle = '#ff2e50'; g.beginPath(); g.ellipse(x, y - 8, 8, 9, 0, 0, 7); g.fill(); g.fillStyle = '#3ab84a'; g.fillRect(x - 5, y - 19, 10, 4); }
  const W = [40, 62, 84];
  function scene(id, t) {
    const cv = document.getElementById(id); if (!cv) return; const g = cv.getContext('2d');
    g.clearRect(0, 0, 240, 200); g.fillStyle = '#ffe9ef'; g.fillRect(0, 0, 240, 200);
    g.fillStyle = '#ffb8cc'; for (let i = 0; i < 12; i++) g.fillRect(i * 20, 170, 10, 30);
    const xs = [48, 120, 192], by = 150;
    xs.forEach((x) => stand(g, x, by));
    if (id === 'hw1') {
      // 왼쪽 맨 위 층을 들어 가운데로
      const u = (t % 2.4) / 2.4;
      tier(g, xs[0], by - 2, W[2], C[2]); tier(g, xs[0], by - 22, W[1], C[1]);
      let x = xs[0], y = by - 42;
      if (u < 0.25) y = by - 42 - (u / 0.25) * 50; else if (u < 0.55) { y = by - 92; x = xs[0] + ((u - 0.25) / 0.3) * (xs[1] - xs[0]); } else if (u < 0.7) { x = xs[1]; y = by - 92 + ((u - 0.55) / 0.15) * 90; } else { x = xs[1]; y = by - 2; }
      const sq = u > 0.7 && u < 0.85 ? 1 - Math.sin((u - 0.7) / 0.15 * Math.PI) * 0.3 : 1;
      tier(g, x, y, W[0], C[0], sq); berry(g, x, y - 20 * sq);
      const pr = u < 0.12 ? u / 0.12 : u > 0.45 && u < 0.57 ? (u - 0.45) / 0.12 : 0; hand(g, u < 0.3 ? xs[0] : xs[1], 34 + (pr ? 6 : 0), pr);
    } else if (id === 'hw2') {
      tier(g, xs[1], by - 2, W[0], C[0]); berry(g, xs[1], by - 22);
      const u = (t % 1.6) / 1.6, sh = Math.sin(u * Math.PI * 6) * (u < 0.5 ? 8 : 0);
      tier(g, xs[1] - 20 + sh, by - 70, W[2], C[2]);
      g.strokeStyle = '#ff3a5a'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(xs[2] - 16, 40); g.lineTo(xs[2] + 16, 72); g.moveTo(xs[2] + 16, 40); g.lineTo(xs[2] - 16, 72); g.stroke();
      tier(g, xs[0], by - 2, W[1], C[1]);
    } else {
      tier(g, xs[2], by - 2, W[2], C[2]); tier(g, xs[2], by - 22, W[1], C[1]); tier(g, xs[2], by - 42, W[0], C[0]); berry(g, xs[2], by - 62);
      const u = (t % 1.2) / 1.2;
      g.fillStyle = '#ffd23a'; g.strokeStyle = '#6a3a4a'; g.lineWidth = 3;
      for (let k = 0; k < 3; k++) { const s = 1 + Math.sin((u + k * 0.2) * Math.PI * 2) * 0.15; star(g, 150 + k * 30, 40 - (k === 1 ? 10 : 0), 12 * s); }
    }
  }
  function star(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke(); }
  // 누르는 자리: 아래를 가리키는 화살표 + 퍼지는 고리
  function hand(g, x, y, press) {
    g.strokeStyle = '#6a3a4a'; g.lineWidth = 3; g.fillStyle = '#ffd23a';
    g.beginPath(); g.moveTo(x - 9, y - 30); g.lineTo(x + 9, y - 30); g.lineTo(x + 9, y - 12); g.lineTo(x + 17, y - 12); g.lineTo(x, y + 4); g.lineTo(x - 17, y - 12); g.lineTo(x - 9, y - 12); g.closePath(); g.fill(); g.stroke();
    if (press) { g.strokeStyle = 'rgba(255,90,138,.8)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, 150, 30 + press * 22, 8 + press * 5, 0, 0, 7); g.stroke(); }
  }
  H.open = function () { t0 = performance.now(); const f = (n) => { const t = (n - t0) / 1000; ['hw1', 'hw2', 'hw3'].forEach((id) => scene(id, t)); raf = requestAnimationFrame(f); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(f); };
  H.close = function () { cancelAnimationFrame(raf); };
})();
