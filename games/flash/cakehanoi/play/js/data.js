// 판 20개: 판마다 케이크 맛·층 수·벽 색이 다르다. 층 색은 작은 층(0)부터 큰 층 순서.
// mix 가 있는 판은 케이크가 받침 셋에 흐트러진 채로 시작한다(씨앗으로 늘 같은 모양). 목표는 언제나 3번 받침.
(function () {
  const D = (window.DATA = {});
  const T = (ko, en, n, deco, wall, cloth, tiers, o) => Object.assign({ ko, en, n, deco, wall, cloth, tiers, bead: '#fffaf4', drip: null }, o || {});
  D.STAGES = [
    T('딸기 생크림', 'Strawberry Cream', 3, 'berry', ['#ffe3ea', '#ffd0dc'], '#ff9fb8', ['#ffc2d4', '#fff4ec', '#ff9fbd']),
    T('레몬 머랭', 'Lemon Meringue', 3, 'lemon', ['#fffbe0', '#fff2b8'], '#ffe066', ['#fff6c8', '#ffe68a', '#fffaf0'], { mix: 7 }),
    T('초코 퍼지', 'Chocolate Fudge', 4, 'chip', ['#fff0dc', '#ffe0bc'], '#e0a070', ['#f6d2a8', '#a8663c', '#e3b07c', '#7a4228'], { bead: '#fff3e2', drip: '#5a2c18' }),
    T('민트 초코', 'Mint Chocolate', 4, 'chip', ['#e4fbf3', '#c8f2e4'], '#7fd8bc', ['#c8f6e6', '#8a5232', '#9fe6cf', '#6a3a22'], { mix: 3, drip: '#4a2414' }),
    T('체리 쇼콜라', 'Cherry Chocolat', 4, 'cherry', ['#ffe6e6', '#ffd2d2'], '#e87a8a', ['#ffd6dc', '#9a4a34', '#ffe8ec', '#7a3a2a'], { mix: 11 }),
    T('말차 팥', 'Matcha Red Bean', 5, 'bean', ['#eaf6d6', '#d8eebc'], '#9ccc6c', ['#e8f5c8', '#a8d470', '#fff7e6', '#86bf52', '#cfe8a0'], { bead: '#fffbef' }),
    T('티라미수', 'Tiramisu', 5, 'cocoa', ['#f6ece0', '#ead8c4'], '#c8a080', ['#f2e2c8', '#c89a6a', '#fff4e4', '#b08050', '#e8d0a8'], { mix: 5, bead: '#fff6e8' }),
    T('망고 요거트', 'Mango Yogurt', 5, 'cube', ['#fff1dc', '#ffe0b0'], '#ffb44a', ['#ffe8b0', '#ffc860', '#fffaf0', '#ffb030', '#ffdc8a'], { mix: 21, cubeCol: '#ffa21a' }),
    T('블루베리 요거트', 'Blueberry Yogurt', 6, 'blue', ['#e6ecff', '#d4dcff'], '#9aa8f0', ['#f2eeff', '#c8b8ff', '#ffffff', '#a99af0', '#dcd2ff', '#8f86e0'], { bead: '#ffffff', drip: '#6a4cc8' }),
    T('레드벨벳', 'Red Velvet', 6, 'berry', ['#ffe8e8', '#ffd6d6'], '#e86a7a', ['#fff6f0', '#d8404e', '#fff0ea', '#c4303e', '#fff6f0', '#b02838'], { mix: 4, bead: '#fffaf6' }),
    T('흑임자', 'Black Sesame', 6, 'sesame', ['#f0eeea', '#e2ded8'], '#9a9490', ['#e8e4de', '#6a6460', '#f6f2ec', '#504a46', '#d8d2ca', '#3e3834'], { mix: 9, bead: '#fffdf8' }),
    T('고구마 무스', 'Sweet Potato Mousse', 6, 'flower', ['#f6eaff', '#ead6ff'], '#c49ae8', ['#ffe4b0', '#b888e0', '#ffd690', '#a070d0', '#ffeacc', '#8e5ec4'], { mix: 17, flowerCol: '#ffd690' }),
    T('무지개 스프링클', 'Rainbow Sprinkle', 7, 'spr', ['#fff6d0', '#ffeaa8'], '#ffc84a', ['#ff9fc4', '#ffb27a', '#ffe27a', '#a8e88a', '#8ad8f0', '#a8a8ff', '#d49aff']),
    T('벚꽃', 'Cherry Blossom', 7, 'flower', ['#fff0f4', '#ffe0ea'], '#ffb8cc', ['#ffe8ee', '#ffd0dc', '#fff6f8', '#ffc2d2', '#ffeef2', '#ffb4c8', '#fff4f6'], { mix: 6, flowerCol: '#ff9ab8' }),
    T('솔티드 캐러멜', 'Salted Caramel', 7, 'pearl', ['#fff2e0', '#ffe4c4'], '#e8b070', ['#ffe8c8', '#e8b070', '#fff4e4', '#d89a50', '#ffe0b8', '#c88440', '#fff0d8'], { mix: 13, drip: '#b06a20' }),
    T('복숭아 요거트', 'Peach Yogurt', 7, 'cube', ['#fff0ea', '#ffdcd0'], '#ffa890', ['#ffe4d8', '#ffc0a8', '#fffaf4', '#ffac90', '#ffd8c8', '#ff9a7c', '#fff0e8'], { mix: 2, cubeCol: '#ff8a6a' }),
    T('초코 딸기 타워', 'Choco Berry Tower', 8, 'berry', ['#fff0e8', '#ffe0d4'], '#d88a70', ['#ffd6e0', '#8a4a2c', '#ffc2d4', '#7a3e24', '#ffb0c6', '#6a341e', '#ff9eb8', '#5a2a18'], { mix: 8, drip: '#4a2414' }),
    T('크리스마스', 'Christmas', 8, 'cherry', ['#e8f6ec', '#d4eedc'], '#e85a5a', ['#ffffff', '#e84a4a', '#fffaf4', '#4ab86a', '#ffffff', '#d83a3a', '#fffaf4', '#3aa85a'], { mix: 19 }),
    T('별밤 블루', 'Starry Night', 8, 'star', ['#e4e8ff', '#cfd6ff'], '#7a86e0', ['#d6ddff', '#5a68d0', '#e8ecff', '#4a56c0', '#c8d0ff', '#3a46b0', '#dce2ff', '#2e3a9e'], { mix: 12, bead: '#ffffff' }),
    T('웨딩 케이크', 'Wedding Cake', 8, 'pearl', ['#f6eeff', '#ead8ff'], '#d8b8f0', ['#fffaf4', '#ffe8ee', '#fffaf4', '#fff0e0', '#fffaf4', '#ffe8ee', '#fffaf4', '#fff0e0'], { bead: '#ffffff' }),
  ];
  // 흐트러진 시작: 씨앗으로 층마다 받침을 정한다(작은 층부터). 이미 3번에 다 있거나 너무 쉬우면 다음 씨앗.
  function rng(s) { return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  D.dist = function (pos, target) { // 지금 모양에서 모두 target 받침으로 가는 최소 이동(큰 층부터)
    let d = 0, t = target;
    for (let k = pos.length - 1; k >= 0; k--) { if (pos[k] !== t) { d += Math.pow(2, k); t = 3 - pos[k] - t; } }
    return d;
  };
  D.STAGES.forEach((st) => {
    if (st.mix) {
      let s = st.mix * 7919 + st.n * 31, pos;
      const full = Math.pow(2, st.n) - 1;
      for (let tries = 0; tries < 400; tries++) {
        const r = rng(s + tries * 101); pos = [];
        for (let i = 0; i < st.n; i++) pos.push(Math.floor(r() * 3));
        pos[st.n - 1] = r() < 0.5 ? 0 : 1; // 제일 큰 층은 3번이 아닌 곳
        const d = D.dist(pos, 2);
        if (d >= full * 0.55 && d <= full * 0.9) break;
      }
      st.start = pos;
    } else st.start = new Array(st.n).fill(0);
    st.opt = D.dist(st.start, 2);
  });
  // 별: 최소 이동이면 셋, 1.5배 안이면 둘, 그 밖은 하나
  D.stars = (moves, opt) => (moves <= opt ? 3 : moves <= Math.ceil(opt * 1.5) ? 2 : 1);
  D.GAP = 3.55; // 접시 사이
  D.PLATE_Y = 0.78; // 접시 윗면 높이
  D.dims = function (n) {
    const h = Math.min(0.5, 3.3 / n), rMax = 1.42, rMin = n <= 3 ? 0.72 : 0.55;
    const r = []; for (let i = 0; i < n; i++) r.push(n === 1 ? rMax : rMin + (rMax - rMin) * (i / (n - 1)));
    return { h, r };
  };
})();
