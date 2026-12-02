// 골목·상인·보스·상점 표
(function () {
  const S = (window.DATA = {});
  const SK = ['#f2c49b', '#e8b48a', '#f5cfaa', '#dba67c'];
  // 상인 겉모습(각 골목 남·여 둘)
  S.MOB = {
    veg_m: { shirt: '#e9e2cf', apron: 'full', apronC: '#3f8a3a', pants: '#3b4a6a', skin: SK[1], hair: '#2a1d16', hs: 'short', hat: 'cap', hatC: '#3f8a3a', shoe: '#2a2a2a', gloveC: '#f0d03a' },
    veg_f: { shirt: '#f0a0b0', apron: 'full', apronC: '#3f8a3a', pants: '#6a4a8a', skin: SK[2], hair: '#2a1d16', hs: 'perm', hat: 'visor', hatC: '#ffd23a', shoe: '#ffffff' },
    fish_m: { shirt: '#3a6ab8', apron: 'full', apronC: '#f2d23a', pants: '#2a2f3a', skin: SK[3], hair: '#2a2420', hs: 'short', hat: 'band', hatC: '#ffffff', shoe: '#e8d23a', boots: true, gloveC: '#e85a3a', must: true },
    fish_f: { shirt: '#9ac8e8', apron: 'full', apronC: '#3a6ab8', pants: '#3a3a4a', skin: SK[0], hair: '#3a2a20', hs: 'bob', hat: 'bandana', hatC: '#e85a3a', shoe: '#e8d23a', boots: true, gloveC: '#e85a3a' },
    snack_m: { shirt: '#ffffff', apron: 'full', apronC: '#d8342a', pants: '#2a2a2a', skin: SK[1], hair: '#2a1d16', hs: 'short', hat: 'bandana', hatC: '#d8342a', shoe: '#2a2a2a' },
    snack_f: { shirt: '#ffe08a', apron: 'full', apronC: '#d8342a', pants: '#5a3a3a', skin: SK[2], hair: '#3a2018', hs: 'perm', hat: '', shoe: '#d8342a', towel: '#ffffff' },
    dry_m: { shirt: '#8aa0c8', apron: 'vest', apronC: '#5a6a3a', pants: '#4a4030', skin: SK[3], hair: '#8a8a8a', hs: 'bald', hat: '', shoe: '#3a2a20', must: true, belly: 1.15 },
    dry_f: { shirt: '#b8d8a0', apron: 'half', apronC: '#6a4a3a', pants: '#3a3a4a', skin: SK[0], hair: '#4a3020', hs: 'perm', hat: 'visor', hatC: '#ff8a2a', shoe: '#2a2a2a' },
    meat_m: { shirt: '#ffffff', apron: 'full', apronC: '#f6f6f6', pants: '#2a2a3a', skin: SK[1], hair: '#2a1d16', hs: 'short', hat: 'chef', hatC: '#ffffff', shoe: '#ffffff', boots: true, belly: 1.2, gloveC: '#ffffff' },
    meat_f: { shirt: '#d84a4a', apron: 'full', apronC: '#ffffff', pants: '#4a3a4a', skin: SK[2], hair: '#2a1d16', hs: 'bob', hat: 'bandana', hatC: '#ffffff', shoe: '#ffffff', boots: true },
    tteok_m: { shirt: '#f4eee0', apron: 'half', apronC: '#8a5a3a', pants: '#4a4a4a', skin: SK[3], hair: '#d8d8d8', hs: 'short', hat: 'band', hatC: '#f4eee0', shoe: '#2a2a2a', must: true },
    tteok_f: { shirt: '#e870a0', apron: 'full', apronC: '#f4eee0', pants: '#6a5a4a', skin: SK[0], hair: '#2a1d16', hs: 'perm', hat: 'bandana', hatC: '#f8a0b8', shoe: '#8a5a3a' },
    hlth_m: { shirt: '#e9dcc0', apron: 'vest', apronC: '#6a3a24', pants: '#3a2a20', skin: SK[3], hair: '#2a2420', hs: 'short', hat: 'cap', hatC: '#6a3a24', shoe: '#2a2a2a', belly: 1.1, must: true },
    hlth_f: { shirt: '#5a7ab8', apron: 'half', apronC: '#3a2a20', pants: '#3a3a3a', skin: SK[1], hair: '#1a1410', hs: 'bob', hat: '', shoe: '#6a3a24' },
    sq_m: { shirt: '#3a5a8a', apron: 'vest', apronC: '#e8e0c0', pants: '#2a2a2a', skin: SK[1], hair: '#2a2420', hs: 'short', hat: 'cap', hatC: '#d8342a', shoe: '#2a2a2a', sash: '#d8342a' },
    sq_f: { shirt: '#e8869a', apron: 'vest', apronC: '#e8e0c0', pants: '#3a3a4a', skin: SK[2], hair: '#3a2018', hs: 'perm', hat: 'visor', hatC: '#d8342a', shoe: '#2a2a2a', sash: '#d8342a' },
  };
  // 보스 겉모습(키 1.5배)
  S.BOSSSPEC = {
    vegboss: { shirt: '#ffffff', apron: 'full', apronC: '#2f7a2a', pants: '#3b4a6a', skin: SK[1], hair: '#1a1410', hs: 'short', hat: 'band', hatC: '#ff5a2a', shoe: '#ffffff', h: 1.45, open: true },
    fishboss: { shirt: '#2a4a8a', apron: 'full', apronC: '#ffd23a', pants: '#1a1f2a', skin: SK[3], hair: '#1a1410', hs: 'bald', hat: '', shoe: '#ffd23a', boots: true, gloveC: '#e85a3a', must: true, belly: 1.25, h: 1.5, open: true },
    hotteok: { shirt: '#ff9ab0', apron: 'full', apronC: '#d8342a', pants: '#5a3a5a', skin: SK[2], hair: '#2a1410', hs: 'perm', hat: 'visor', hatC: '#ffffff', shoe: '#d8342a', belly: 1.15, h: 1.5, open: true },
    ppeong: { shirt: '#f2f2f2', apron: 'vest', apronC: '#3a6a3a', pants: '#3a3a3a', skin: SK[3], hair: '#b8b8b8', hs: 'bald', hat: 'cap', hatC: '#d8a020', shoe: '#2a2a2a', must: true, belly: 1.2, h: 1.5, open: true, towel: '#ffd23a' },
    butcher: { shirt: '#ffffff', apron: 'full', apronC: '#ffffff', pants: '#2a2a3a', skin: SK[1], hair: '#1a1410', hs: 'short', hat: 'chef', hatC: '#ffffff', shoe: '#ffffff', boots: true, belly: 1.4, h: 1.6, must: true, gloveC: '#ffffff' },
    tteokboss: { shirt: '#f4eee0', apron: 'half', apronC: '#8a5a3a', pants: '#3a3a3a', skin: SK[3], hair: '#eeeeee', hs: 'short', hat: 'band', hatC: '#d8342a', shoe: '#2a2a2a', must: true, brow: '#eeeeee', h: 1.5, open: true },
    health: { shirt: '#f0e6cc', apron: 'vest', apronC: '#5a2a18', pants: '#2a1f18', skin: SK[3], hair: '#1a1410', hs: 'short', hat: '', shoe: '#2a2a2a', belly: 1.3, must: true, h: 1.55, open: true, towel: '#ffffff' },
    chair: { shirt: '#2a2a3a', apron: 'vest', apronC: '#e8e0c0', pants: '#2a2a3a', skin: SK[1], hair: '#2a2420', hs: 'bald', hat: '', shoe: '#5a3a20', sash: '#d8342a', belly: 1.25, must: true, h: 1.65, open: true },
  };
  // 골목 8개
  S.ZONES = [
    { key: 'veg', val: 500, name: '야채골목', mobs: ['veg_m', 'veg_f'], quota: 150, boss: 'vegboss', bossName: '야채가게 총각', bossLine: '할매요, 배추 한 포기 2만원!', prize: '배추 500원 할인', wep: 'pa', hp: 450, floor: '#bdb39c', awn: ['#3f8a3a', '#f4efe0'] },
    { key: 'fish', val: 200, name: '수산골목', mobs: ['fish_m', 'fish_f'], quota: 200, boss: 'fishboss', bossName: '생선가게 아저씨', bossLine: '새우젓 덤? 그런 거 없어요!', prize: '새우젓 한 숟갈 덤', wep: 'swat', hp: 750, floor: '#a9b2b0', awn: ['#2a5aa8', '#f4efe0'] },
    { key: 'snack', val: 1000, name: '분식골목', mobs: ['snack_m', 'snack_f'], quota: 250, boss: 'hotteok', bossName: '호떡 아주머니', bossLine: '호떡 하나 더? 꿈도 꾸지 마요!', prize: '호떡 하나 덤', wep: 'scratch', hp: 1050, floor: '#c2b29a', awn: ['#d8342a', '#f4efe0'] },
    { key: 'dry', val: 300, name: '건어물골목', mobs: ['dry_m', 'dry_f'], quota: 300, boss: 'ppeong', bossName: '뻥튀기 아저씨', bossLine: '뻥이요오오!', prize: '멸치 한 줌 덤', wep: 'bag', hp: 1400, floor: '#c4b48e', awn: ['#d8a020', '#5a4a3a'] },
    { key: 'meat', val: 800, name: '정육골목', mobs: ['meat_m', 'meat_f'], quota: 350, boss: 'butcher', bossName: '정육점 사장', bossLine: '수육용은 비싼 부위요!', prize: '수육 고기 한 점 덤', wep: 'ladle', hp: 1800, floor: '#b8a8a0', awn: ['#c8282a', '#ffffff'] },
    { key: 'tteok', val: 500, name: '떡집골목', mobs: ['tteok_m', 'tteok_f'], quota: 400, boss: 'tteokboss', bossName: '떡집 할아버지', bossLine: '가래떡은 한 줄에 만 원!', prize: '가래떡 한 줄 덤', wep: 'tteok', hp: 2200, floor: '#c8bca4', awn: ['#f8a0b8', '#f4efe0'] },
    { key: 'hlth', val: 500, name: '건강원골목', mobs: ['hlth_m', 'hlth_f'], quota: 450, boss: 'health', bossName: '건강원 아저씨', bossLine: '흑염소 한 사발 원샷!', prize: '양파즙 한 봉지 덤', wep: 'cart', hp: 2700, floor: '#a8987e', awn: ['#6a3a24', '#e8d8b0'] },
    { key: 'sq', val: 500, name: '중앙 광장', mobs: ['sq_m', 'sq_f', 'veg_m', 'fish_f', 'snack_m', 'meat_m'], quota: 500, boss: 'chair', bossName: '시장 번영회장', bossLine: '오늘은 할인 행사 없습니다!', prize: '고춧가루 500원 할인', wep: null, hp: 3500, floor: '#c8b898', awn: ['#d8342a', '#ffd23a'] },
  ];
  // 상점: 5종 × 5단계
  S.SHOP = [
    { id: 'pow', name: '손힘', desc: '공격 +15%', cost: [300, 700, 1300, 2200, 3500] },
    { id: 'hp', name: '허리', desc: '기력 +25', cost: [300, 700, 1300, 2200, 3500] },
    { id: 'spd', name: '걸음', desc: '빠르기 +7%', cost: [250, 600, 1100, 1900, 3000] },
    { id: 'mus', name: '잔소리', desc: '필살기 충전 +20%', cost: [300, 700, 1300, 2200, 3500] },
    { id: 'coin', name: '장바구니', desc: '동전 +20%', cost: [200, 500, 1000, 1700, 2700] },
  ];
  S.FOODS = [{ name: '시식 떡', heal: 18, c: '#f6f2e6' }, { name: '귤', heal: 12, c: '#f08a2a' }, { name: '김밥 한 줄', heal: 30, c: '#2a3a2a' }];
  S.FOODS.forEach((f) => { f.ko = f.name; });
  // 다른 언어면 화면에 나오는 이름을 바꿔 둔다
  if (window.LG && LG !== 'ko') {
    S.ZONES.forEach((z) => { z.name = T(z.name); z.bossName = T(z.bossName); z.bossLine = T(z.bossLine); z.prize = T(z.prize); });
    S.SHOP.forEach((it) => { it.name = T(it.name); it.desc = T(it.desc); });
    S.FOODS.forEach((f) => { f.name = T(f.name); });
  }
})();
