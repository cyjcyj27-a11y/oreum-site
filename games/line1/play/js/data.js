// 1호선 빌런 데이터: 객차 지도 7개, 장비 8, 빌런 15 + 보스 7, 70판, 카드 24
(function () {
  'use strict';
  // 지도 20x12. W 위 벽(창), # 벽, S 문(빌런이 타는 곳), E 연결문(빌런이 나가는 곳), B 좌석, O 노약자석, P 기둥, K 짐,
  // . 바닥(설치 가능), , 바닥(설치 불가: 문 앞·연결 통로)
  var TOPW = '#WWSWWWWWSWWWWWSWWW#', SEAT = '#OO,BBBBB,BBBBB,BBO#';
  var TOP2 = '#WWSWWWSWW#WWSWWWWW#', SEAT2 = '#OO,BBB,BO#OB,BBBBB#';
  var MAPS = [
    { name: '소요산~동두천', g: [TOPW, SEAT,
      '#..................#',
      '#..................#',
      '#.....P......P.....#',
      '#..................E',
      '#..................E',
      '#.....P......P.....#',
      '#..................#',
      '#..................#',
      SEAT, TOPW] },
    { name: '의정부~도봉산', g: [TOPW, SEAT,
      '#..................#',
      '#...KK.............#',
      '#.........P.....P..#',
      '#..................E',
      '#..................E',
      '#.........P.....P..#',
      '#..........KK......#',
      '#..................#',
      SEAT, TOPW] },
    { name: '청량리~종로', g: [TOP2, SEAT2,
      '#.........#........#',
      '#.........#........#',
      '#....P....#....P...#',
      '#.........,........E',
      '#.........,........E',
      '#....P....#....P...#',
      '#.........#........#',
      '#.........#........#',
      SEAT2, TOP2] },
    { name: '서울역', g: [TOPW, SEAT,
      '#..................#',
      '#..K.....K.....K...#',
      '#.....P......P.....#',
      '#..................E',
      '#..................E',
      '#.....P......P.....#',
      '#...K.....K.....K..#',
      '#..................#',
      SEAT, TOPW] },
    { name: '구로~영등포', g: [TOP2, SEAT2,
      '#.........,........#',
      '#.........,........#',
      '#...P.....#.....P..#',
      '#.........#........E',
      '#.........#........E',
      '#...P.....#.....P..#',
      '#.........#........#',
      '#.........#........#',
      SEAT2, TOP2] },
    { name: '수원~병점', night: 1, g: [TOPW, SEAT,
      '#..................#',
      '#....P....P....P...#',
      '#..................#',
      '#..P....P....P.....E',
      '#..................E',
      '#....P....P....P...#',
      '#..................#',
      '#.....P.....P......#',
      SEAT, TOPW] },
    { name: '천안~신창', night: 1, g: [TOP2, SEAT2,
      '#.........,........#',
      '#....P....#....K...#',
      '#.........#........#',
      '#..K......#....P...E',
      '#.........#........E',
      '#....P....#........#',
      '#.........,....K...#',
      '#.........,........#',
      SEAT2, TOP2] }
  ];
  var STATIONS = [
    ['소요산', '동두천', '보산', '동두천중앙', '지행', '덕정', '덕계', '양주', '녹양', '가능'],
    ['의정부', '회룡', '망월사', '도봉산', '도봉', '방학', '창동', '녹천', '월계', '광운대'],
    ['석계', '신이문', '외대앞', '회기', '청량리', '제기동', '신설동', '동묘앞', '동대문', '종로5가', '종로3가', '종각'],
    ['시청', '서울역', '남영', '용산', '노량진', '대방', '신길', '영등포'],
    ['신도림', '구로', '가산디지털단지', '독산', '금천구청', '석수', '관악', '안양', '명학', '금정'],
    ['군포', '당정', '의왕', '성균관대', '화서', '수원', '세류', '병점', '세마', '오산'],
    ['진위', '송탄', '서정리', '평택', '성환', '직산', '두정', '천안', '봉명', '쌍용', '아산', '배방', '온양온천', '신창']
  ];

  // 장비. r 사거리(칸), cd 재사용(초), dmg. st = 열리는 판
  var TOWERS = {
    gongik:   { name: '사회복무요원', cost: 30, r: 2.0, cd: 0.9, dmg: 7, up: [40, 70], st: 1, spr: 'g_gongik' },
    staff:    { name: '역무원', cost: 50, r: 2.6, cd: 0.8, dmg: 14, up: [70, 110], st: 1, spr: 'g_staff' },
    fence:    { name: '안전펜스', cost: 12, r: 0, cd: 0, dmg: 0, hp: 3, up: [20, 30], st: 1 },
    announce: { name: '안내방송', cost: 60, r: 2.6, cd: 0, dmg: 0, slow: 0.4, up: [50, 80], st: 3 },
    guard:    { name: '보안관', cost: 110, r: 1.8, cd: 1.0, dmg: 42, up: [100, 150], st: 6, spr: 'g_guard' },
    cctv:     { name: 'CCTV', cost: 55, r: 3.4, cd: 0, dmg: 0, mark: 0.35, up: [50, 80], st: 13 },
    cleaner:  { name: '청소 여사님', cost: 130, r: 2.4, cd: 1.4, dmg: 17, area: 1.3, up: [110, 160], st: 21, spr: 'g_cleaner' },
    police:   { name: '철도경찰', cost: 170, r: 2.4, cd: 1.3, dmg: 66, boss: 2, up: [140, 200], st: 31, spr: 'g_police' }
  };
  var TORDER = ['gongik', 'staff', 'fence', 'announce', 'guard', 'cctv', 'cleaner', 'police'];

  // 빌런. hp 기세, sp 칸/초, pay 붙잡으면 받는 코인
  var ENEMIES = {
    preacher:  { name: '예수천국 전도사', hp: 48, sp: 0.75, pay: 8, spr: 'v_preacher', aura: 'hush', ar: 1.8 },
    vendor:    { name: '잡상인', hp: 40, sp: 1.0, pay: 8, spr: 'v_vendor', stall: 1 },
    hiker:     { name: '등산객', hp: 34, sp: 1.0, pay: 6, spr: 'v_hikers', hiker: 1 },
    drunk:     { name: '등산복 취객', hp: 44, sp: 0.9, pay: 7, spr: 'v_drunk', zig: 1 },
    spread:    { name: '쩍벌남', hp: 110, sp: 0.6, pay: 14, spr: 'v_spread', wall: 1 },
    trot:      { name: '트로트 할아버지', hp: 50, sp: 0.85, pay: 10, spr: 'v_trot', aura: 'haste', ar: 2.0 },
    sleep:     { name: '드러누운 아저씨', hp: 70, sp: 0.8, pay: 10, spr: 'v_sleep', nap: 1 },
    phone:     { name: '스피커폰 아줌마', hp: 42, sp: 1.0, pay: 8, spr: 'v_phone', aura: 'noise', ar: 2.0 },
    pigeon:    { name: '비둘기', hp: 18, sp: 1.45, pay: 4, spr: 'v_pigeon', fly: 1, bird: 1 },
    chicken:   { name: '치킨 청년', hp: 52, sp: 0.9, pay: 9, spr: 'v_chicken', smell: 1 },
    sashimi:   { name: '회에 소주 아저씨', hp: 60, sp: 0.8, pay: 10, spr: 'v_sashimi', eat: 1, smell: 1 },
    lecture:   { name: '훈계 할아버지', hp: 90, sp: 0.7, pay: 12, spr: 'v_lecture', rage: 1 },
    shirtless: { name: '웃통 아저씨', hp: 55, sp: 1.05, pay: 9, spr: 'v_shirtless', slip: 0.35 },
    bar:       { name: '철봉남', hp: 46, sp: 1.35, pay: 9, spr: 'v_bar', fly: 1 },
    trunk:     { name: '트렁크 팬티 아저씨', hp: 64, sp: 0.85, pay: 10, spr: 'v_trunk', faint: 1 },
    dog:       { name: '강아지 승객', hp: 50, sp: 0.95, pay: 9, spr: 'v_dog', poop: 1, side: 1 },
    // 보스(10판째마다). 놓치면 민원 한도만큼(등산 동호회는 한 명당 2)
    b_hiker:   { name: '등산 동호회', hp: 170, sp: 0.7, pay: 40, spr: 'v_hikers', hiker: 1, boss: 1, group: 4, picnic: 1, bw: 2 },
    b_armor:   { name: '황금 갑옷 장군', hp: 600, sp: 0.55, pay: 120, spr: 'b_armor', boss: 1, smash: 1 },
    b_preacher:{ name: '전도대장', hp: 700, sp: 0.6, pay: 120, spr: 'b_preacher', boss: 1, aura: 'hush', ar: 3.0 },
    b_vendor:  { name: '잡상인 왕', hp: 760, sp: 0.65, pay: 130, spr: 'b_vendor', boss: 1, smash: 1, aura: 'haste', ar: 2.5 },
    b_pigeon:  { name: '비둘기 왕', hp: 520, sp: 0.9, pay: 130, spr: 'b_pigeon', boss: 1, fly: 1, bird: 1, summon: 1 },
    b_danso:   { name: '단소살인마', hp: 650, sp: 1.25, pay: 150, spr: 'b_danso', boss: 1, stun: 1 },
    b_demon:   { name: '1호선 대악마', hp: 1700, sp: 0.6, pay: 300, spr: 'b_demon', boss: 1, smash: 1, demon: 1 }
  };
  var VILLAINS = ['vendor', 'preacher', 'hiker', 'drunk', 'spread', 'trot', 'sleep', 'phone', 'pigeon', 'chicken', 'sashimi', 'lecture', 'shirtless', 'bar', 'trunk', 'dog'];
  var BOSSES = ['b_hiker', 'b_armor', 'b_preacher', 'b_vendor', 'b_pigeon', 'b_danso', 'b_demon'];
  var FIRST = { vendor: 1, preacher: 2, hiker: 3, drunk: 5, spread: 8, trot: 12, sleep: 15, phone: 18, pigeon: 22, chicken: 25, sashimi: 28, lecture: 32, shirtless: 36, bar: 42, trunk: 46, dog: 52 };

  var STAGES = 70;
  function zoneOf(s) { return Math.min(6, Math.floor((s - 1) / 10)); }
  // 70판을 교도관24시의 30일 곡선에 얹는다(그쪽은 봇으로 맞춘 값). 시험 뒤 따로 맞춘다
  function eq(s) { return 1 + (s - 1) * 29 / 69; }
  function rnd(seed) { var a = seed >>> 0; return function () { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

  // 그 판 물결 목록: [[종류, 수, 간격(초)], ...] 묶음 여러 개
  function waves(s) {
    var r = rnd(s * 7919 + 13), out = [], l = (s - 1) % 10 + 1, d = eq(s);
    var n = l <= 3 ? 4 : l <= 7 ? 5 : 6;
    var pool = VILLAINS.filter(function (k) { return FIRST[k] <= s; });
    var light = pool.filter(function (k) { var e = ENEMIES[k]; return e.hp <= 52 && !e.fly && !e.aura && !e.smell && !e.poop; });
    for (var w = 0; w < n; w++) {
      var grp = [], base = 4 + Math.floor(d * 0.3) + Math.floor(w * 0.7);
      var src = light.length ? light : pool, fill = src[(r() * src.length) | 0];
      grp.push([fill, base, 1.05]);
      pool.forEach(function (k) { if (FIRST[k] === s && w >= 1 && k !== fill) grp.push([k, ENEMIES[k].hp > 80 ? 2 : ENEMIES[k].fly ? 3 : 4, k === 'pigeon' ? 0.5 : 1.3]); });
      var extra = pool.filter(function (k) { return k !== fill && FIRST[k] !== s; });
      var picks = Math.min(extra.length, 1 + Math.floor(d / 12));
      for (var i = 0; i < picks && extra.length; i++) {
        var k = extra.splice(Math.floor(r() * extra.length), 1)[0], e = ENEMIES[k];
        var cnt = e.hp > 80 ? 1 + Math.floor(d / 12) : k === 'pigeon' ? Math.min(6, 3 + Math.floor(d / 10)) : 2 + Math.floor(d / 10);
        grp.push([k, cnt, k === 'pigeon' ? 0.4 : 1.2]);
      }
      if (l === 10 && w === n - 1) grp.push([BOSSES[zoneOf(s)], 1, 0]);
      out.push(grp);
    }
    return out;
  }
  var LATE = 0.06, ZONEHP = [1, 1, 1, 1, 1.05, 1.1, 1.15], HPB = 1, BB = 1, EARLY = 0;
  // 판별 기세 배율: 봇 자동 맞춤(tools/bot.js __bot.tune) 결과를 [판, 배율] 점으로 두고 사이는 잇는다
  var HPK = [[1, 1]];
  // 1~9판은 처음 하는 사람용으로 한 번 더 깎음(1판 x0.6 → 9판 x0.96)
  // 2026-10-09 봇 맞춤(tools/bot.js tune·tuneBoss, 목표 f 0.55→0.90)에 사람 보정(1판 x0.6 → 70판 x0.8)을 곱한 값. 일반 판은 같은 구간 앞뒤 판과 가운데값
  // 2026-10-09 사장님 "난이도가 너무 완만해서 지루하다" → 다시 맞춤. 잘 두는 봇이 이기는 최소 코인 비율(mf)을 1판 0.29·2판 0.35 → 구간 기준 0.48/0.65/0.72/0.78/0.83/0.87/0.91, 구간 안에서 앞판 -0.06 ~ 뒤판 +0.06, 보스판 +0.08 로 오르게 판마다 재고 고침(전에는 1판 0.18, 5~14판 0.41~0.5 로 평평)
  // 같은 날 "아직도 너무 쉬움" → 한 번 더: 1판 0.42·2판 0.5, 구간 기준 0.62/0.74/0.80/0.84/0.87/0.90/0.93, 구간 안 ±0.05, 보스판 +0.05. 37·40판은 배율을 조금만 올려도 봇이 못 이기는 벼랑이라 목표보다 낮게 둠
  // 같은 날 RUN 28 "너무 쉬워"(보안관 11명+코인 499) → 봇이 카드 없이 쟀던 것이 원인(28판: 카드 없이 0.96, 그때까지 모을 카드 27장 들고 0.29). 판마다 그 판까지 모았을 카드(시드 고정 뽑기, 좋은 카드 먼저)를 들고 같은 목표로 다시 맞춤. 보스판은 BBZ 도 같은 배율. 48·58·59·62·66·69·70판은 조금만 올려도 못 이기는 벼랑이라 목표보다 낮음
  // 같은 날 RUN 28 GAME OVER, 사장님 "내가 처음이라 못하는거지?" → 목표가 너무 높았음(28판 0.84). 목표를 낮춰 다시 맞춤: 1판 0.35·2판 0.40, 구간 기준 0.48/0.53/0.57/0.63/0.68/0.74/0.80, 구간 안 ±0.05, 보스판 +0.05(카드 든 봇). 잰 값 28판 0.55, 40판 0.70, 70판 0.87
  var HPT = {"1": 4.9, "2": 2.72, "3": 2.02, "4": 3.2, "5": 3.46, "6": 3.77, "7": 3.26, "8": 2.72, "9": 4.26, "10": 3.94, "11": 4.38, "12": 3.34, "13": 5.54, "14": 6.62, "15": 4.44, "16": 7.3, "17": 7.69, "18": 6.92, "19": 8.43, "20": 7.77, "21": 10.75, "22": 11.56, "23": 11.18, "24": 10.56, "25": 7.54, "26": 11.72, "27": 12.1, "28": 7.52, "29": 10.99, "30": 10.24, "31": 10.55, "32": 9.11, "33": 12.47, "34": 15.46, "35": 15.09, "36": 8.79, "37": 10.26, "38": 14.92, "39": 10.99, "40": 12.26, "41": 15.81, "42": 11.8, "43": 13.64, "44": 13, "45": 17.41, "46": 8.92, "47": 10.55, "48": 8.6, "49": 10.19, "50": 8.74, "51": 12.42, "52": 11.39, "53": 15.31, "54": 12.16, "55": 15.12, "56": 14.87, "57": 10.91, "58": 11.98, "59": 13.91, "60": 12.65, "61": 13.43, "62": 16.39, "63": 17.49, "64": 13.64, "65": 14.61, "66": 15.02, "67": 18.7, "68": 14.81, "69": 12.77, "70": 13.31};
  var BBZ = [0.72, 4.69, 3.12, 2.2, 8.89, 4.55, 3.87];
  function kAt(s) { var k = (window.L1_DATA ? window.L1_DATA.HPK : HPK); if (s <= k[0][0]) return k[0][1]; for (var i = 1; i < k.length; i++) if (s <= k[i][0]) { var a = k[i - 1], b = k[i]; return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); } return k[k.length - 1][1]; }
  function hpMul(s) { var d = eq(s), Dd = window.L1_DATA; return (1 + (d - 1) * 0.08 + Math.max(0, d - 15) * (Dd ? Dd.LATE : LATE)) * (Dd ? Dd.ZONEHP : ZONEHP)[zoneOf(s)] * (Dd ? Dd.HPB : HPB) * (1 + (Dd ? Dd.EARLY : EARLY) * Math.max(0, 1 - (s - 1) / 30)) * (Dd && Dd.HPT && Dd.HPT[s] ? Dd.HPT[s] : kAt(s)); }
  var KZ = 0.15;
  function bossMul(s) { return (1 + (eq(s) - 1) * 0.08) * (1 + zoneOf(s) * (window.L1_DATA ? window.L1_DATA.KZ : KZ)) * (window.L1_DATA ? window.L1_DATA.BB * window.L1_DATA.BBZ[zoneOf(s)] : BB); }
  function startCoins(s) { return Math.round(260 + eq(s) * 32); }
  var RANKS = ['순경', '경장', '경사', '경위', '경감', '경정', '총경'];

  // 카드: 판을 깨면 셋 중 하나. g 금테. max 겹치는 수
  var CARDS = [
    { id: 'coin', name: '출근 수당', v: '시작 코인 +40', max: 5 },
    { id: 'staff', name: '호루라기 교체', v: '역무원 +12%', max: 4 },
    { id: 'gongik', name: '공익 간식', v: '사회복무요원 +15%', max: 4 },
    { id: 'guard', name: '무술 단련', v: '보안관 +12%', max: 4 },
    { id: 'fence', name: '튼튼한 펜스', v: '펜스 체력 +1', max: 3 },
    { id: 'range', name: '확성기', v: '사거리 +6%', max: 3 },
    { id: 'rate', name: '믹스커피', v: '공격 속도 +6%', max: 4 },
    { id: 'refund', name: '정산 서류', v: '판매 +10%', max: 2 },
    { id: 'stop', name: '정차 수당', v: '정차 +10 코인', max: 4 },
    { id: 'slow', name: '또렷한 방송', v: '안내방송 감속 +8%', max: 3 },
    { id: 'cctv', name: '고화질 CCTV', v: 'CCTV 표식 +10%', max: 3 },
    { id: 'mop', name: '새 대걸레', v: '청소 범위 +10%', max: 3 },
    { id: 'police', name: '철도경찰 지원', v: '철도경찰 +12%', max: 3 },
    { id: 'upg', name: '예산 절감', v: '업그레이드 -8%', max: 3 },
    { id: 'cheap', name: '공익 충원', v: '사회복무요원 -5 코인', max: 2 },
    { id: 'catch', name: '검거 포상', v: '검거 코인 +10%', max: 3 },
    { id: 'life', name: '민원 담당관', v: '민원 한도 +1', max: 1, g: 1 },
    { id: 'bonus', name: '특별 상여금', v: '시작 코인 +150', max: 2, g: 1 },
    { id: 'boss', name: '보스 전담반', v: '보스에게 +25%', max: 2, g: 1 },
    { id: 'all', name: '사기 충천', v: '모든 공격 +15%', max: 2, g: 1 },
    { id: 'free', name: '펜스 지원', v: '안전펜스 공짜', max: 1, g: 1 },
    { id: 'crit', name: '결정적 한 방', v: '10% 두 배 공격', max: 2, g: 1 },
    { id: 'vet', name: '베테랑', v: '처음 업그레이드 공짜', max: 1, g: 1 },
    { id: 'night', name: '야간 수당', v: '정차 +30 코인', max: 1, g: 1 }
  ];
  var LIVES = 5;
  try { var lq = new URLSearchParams(location.search).get('lang'); window.L1_LANG = ['en', 'zh', 'ja', 'pt', 'ru'].indexOf(lq) >= 0 ? lq : 'ko'; } catch (e) { window.L1_LANG = 'ko'; }
  // 중국어판: 한글 글꼴에 중국어 시스템 글꼴을 덧대고 낱말 끊기를 풀어 준다
  if (window.L1_LANG === 'zh') {
    try {
      document.documentElement.lang = 'zh-CN';
      var zf = "local('PingFang SC'),local('PingFangSC-Regular'),local('Microsoft YaHei'),local('Microsoft YaHei UI'),local('Noto Sans SC'),local('Noto Sans CJK SC'),local('Source Han Sans SC')";
      var ur = 'U+2E80-2FFF,U+3000-303F,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF';
      var zs = document.createElement('style');
      zs.textContent = ['DOSSaemmul', 'DOSGothic'].map(function (fm) { return "@font-face{font-family:'" + fm + "';src:" + zf + ';unicode-range:' + ur + '}'; }).join('') + 'html[lang=zh-CN] *{word-break:normal!important}';
      document.head.appendChild(zs);
    } catch (e) {}
  }
  // 일본어판: 한글 글꼴에 일본어 시스템 글꼴을 덧대고 낱말 끊기를 풀어 준다. 포르투갈어·러시아어판: 악센트 라틴·키릴 글자를 시스템 글꼴로 채운다
  if (window.L1_LANG === 'ja' || window.L1_LANG === 'pt' || window.L1_LANG === 'ru') {
    try {
      var lja = window.L1_LANG === 'ja';
      document.documentElement.lang = lja ? 'ja' : window.L1_LANG === 'pt' ? 'pt-BR' : 'ru';
      var jf = lja ? "local('Hiragino Sans'),local('Hiragino Kaku Gothic ProN'),local('Yu Gothic UI'),local('Yu Gothic'),local('Yu Gothic Medium'),local('YuGothic-Medium'),local('Yu Gothic Regular'),local('YuGothic-Regular'),local('Yu Gothic Bold'),local('YuGothic-Bold'),local('MS PGothic'),local('MS Gothic'),local('Meiryo'),local('Noto Sans JP'),local('Noto Sans CJK JP'),local('Source Han Sans JP')" : "local('Segoe UI'),local('Roboto'),local('Arial'),local('Helvetica Neue'),local('Helvetica')";
      var jr = lja ? 'U+2E80-2FFF,U+3000-30FF,U+31F0-31FF,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF' : 'U+00A0-024F,U+0400-04FF,U+1E00-1EFF,U+2010-2027';
      var js = document.createElement('style');
      js.textContent = ['DOSSaemmul', 'DOSGothic'].map(function (fm) { return "@font-face{font-family:'" + fm + "';src:" + jf + ';unicode-range:' + jr + '}'; }).join('') + (lja ? 'html[lang=ja] *{word-break:normal!important}' : '');
      document.head.appendChild(js);
    } catch (e) {}
  }
  var EN = {
    '1호선 빌런': 'LINE 1 VILLAINS', '가로로 보기': 'LANDSCAPE', '민원': 'Complaint', '검거': 'Caught', '도감': 'BOOK', '노선도': 'ROUTE', '카드': 'CARDS', '빌런': 'VILLAINS',
    '소요산~동두천': 'Soyosan~Dongducheon', '의정부~도봉산': 'Uijeongbu~Dobongsan', '청량리~종로': 'Cheongnyangni~Jongno', '서울역': 'Seoul Station', '구로~영등포': 'Guro~Yeongdeungpo', '수원~병점': 'Suwon~Byeongjeom', '천안~신창': 'Cheonan~Sinchang',
    '사회복무요원': 'Social Worker', '역무원': 'Station Staff', '안전펜스': 'Barrier', '안내방송': 'Announcer', '보안관': 'Security', '청소 여사님': 'Cleaner', '철도경찰': 'Rail Police',
    '예수천국 전도사': 'Street Preacher', '잡상인': 'Peddler', '등산객': 'Hiker', '등산복 취객': 'Drunk Hiker', '쩍벌남': 'Manspreader', '트로트 할아버지': 'Trot Grandpa', '드러누운 아저씨': 'Seat Sleeper', '스피커폰 아줌마': 'Speakerphone Auntie', '비둘기': 'Pigeon', '치킨 청년': 'Chicken Guy', '회에 소주 아저씨': 'Sashimi & Soju', '훈계 할아버지': 'Lecturing Grandpa', '웃통 아저씨': 'Shirtless Uncle', '철봉남': 'Pull-up Guy', '트렁크 팬티 아저씨': 'Boxer Shorts Uncle', '강아지 승객': 'Dog Walker',
    '등산 동호회': 'Hiking Club', '황금 갑옷 장군': 'Golden General', '전도대장': 'Preacher Boss', '잡상인 왕': 'Peddler King', '비둘기 왕': 'Pigeon King', '단소살인마': 'Danso Slayer', '1호선 대악마': 'Line 1 Archfiend',
    '순경': 'Officer', '경장': 'Sr. Officer', '경사': 'Sergeant', '경위': 'Lieutenant', '경감': 'Captain', '경정': 'Major', '총경': 'Chief',
    '출근 수당': 'Commute Pay', '호루라기 교체': 'New Whistle', '공익 간식': 'Snack Run', '무술 단련': 'Martial Arts', '튼튼한 펜스': 'Sturdy Barrier', '확성기': 'Megaphone', '믹스커피': 'Instant Coffee', '정산 서류': 'Paperwork', '정차 수당': 'Stop Pay', '또렷한 방송': 'Clear Voice', '고화질 CCTV': 'HD CCTV', '새 대걸레': 'New Mop', '철도경찰 지원': 'Police Backup', '예산 절감': 'Budget Cut', '공익 충원': 'More Workers', '검거 포상': 'Arrest Bonus', '민원 담당관': 'Complaint Desk', '특별 상여금': 'Special Bonus', '보스 전담반': 'Boss Squad', '사기 충천': 'High Morale', '펜스 지원': 'Free Barriers', '결정적 한 방': 'Critical Hit', '베테랑': 'Veteran', '야간 수당': 'Night Pay',
    '시작 코인 +40': 'Start coins +40', '역무원 +12%': 'Staff +12%', '사회복무요원 +15%': 'Worker +15%', '보안관 +12%': 'Security +12%', '펜스 체력 +1': 'Barrier HP +1', '사거리 +6%': 'Range +6%', '공격 속도 +6%': 'Attack speed +6%', '판매 +10%': 'Sell +10%', '정차 +10 코인': 'Stop +10 coins', '안내방송 감속 +8%': 'Announcer slow +8%', 'CCTV 표식 +10%': 'CCTV mark +10%', '청소 범위 +10%': 'Mop area +10%', '철도경찰 +12%': 'Rail Police +12%', '업그레이드 -8%': 'Upgrade -8%', '사회복무요원 -5 코인': 'Worker -5 coins', '검거 코인 +10%': 'Catch coins +10%', '민원 한도 +1': 'Complaint limit +1', '시작 코인 +150': 'Start coins +150', '보스에게 +25%': 'vs Boss +25%', '모든 공격 +15%': 'All attacks +15%', '안전펜스 공짜': 'Free barriers', '10% 두 배 공격': '10% double hit', '처음 업그레이드 공짜': 'First upgrade free', '정차 +30 코인': 'Stop +30 coins',
    '70판 근무 완료': '70 runs on duty',
    '빌런은 문으로 타서 오른쪽 연결문으로 가요': 'Villains board and walk to the end door',
    '연결문을 넘으면 민원, 빨간 램프가 다 켜지면 GAME OVER': 'Each escape = complaint. All lamps red = GAME OVER',
    '오른쪽 칸에서 장비를 고르고 바닥을 눌러 놓아요': 'Pick a unit, then tap the floor',
    '폰은 같은 칸을 한 번 더 눌러요': 'On a phone, tap the same tile twice',
    '놓은 장비를 누르면 UP 하거나 팔 수 있어요': 'Tap a placed unit to UP or sell',
    '역 이름 단추를 누르면 문이 열리고 빌런이 타요': 'Press the station button to open the doors',
    '빌런을 붙잡으면 코인이 쌓여요': 'Catch villains to earn coins',
    '마지막 역까지 지키면 CLEAR': 'Reach the last station to CLEAR',
    '전략 디펜스게임입니다. 인물과 장비를 어디에 놓느냐에 따라 결과가 달라져요. 배치하고 역 이름 단추를 눌러 결과를 본 뒤, 다음 전략을 세워 끝까지 막아 내세요.': 'A strategy defense game. Where you place people and units changes the outcome. Place them, press the station button to see what happens, then plan your next move and hold out to the end.'
  };
  var ENST = { '소요산': 'Soyosan', '동두천': 'Dongducheon', '보산': 'Bosan', '동두천중앙': 'Dongducheon Jungang', '지행': 'Jihaeng', '덕정': 'Deokjeong', '덕계': 'Deokgye', '양주': 'Yangju', '녹양': 'Nogyang', '가능': 'Ganeung', '의정부': 'Uijeongbu', '회룡': 'Hoeryong', '망월사': 'Mangwolsa', '도봉산': 'Dobongsan', '도봉': 'Dobong', '방학': 'Banghak', '창동': 'Chang-dong', '녹천': 'Nokcheon', '월계': 'Wolgye', '광운대': 'Kwangwoon Univ.', '석계': 'Seokgye', '신이문': 'Sinimun', '외대앞': 'HUFS', '회기': 'Hoegi', '청량리': 'Cheongnyangni', '제기동': 'Jegi-dong', '신설동': 'Sinseol-dong', '동묘앞': 'Dongmyo', '동대문': 'Dongdaemun', '종로5가': 'Jongno 5-ga', '종로3가': 'Jongno 3-ga', '종각': 'Jonggak', '시청': 'City Hall', '남영': 'Namyeong', '용산': 'Yongsan', '노량진': 'Noryangjin', '대방': 'Daebang', '신길': 'Singil', '영등포': 'Yeongdeungpo', '신도림': 'Sindorim', '구로': 'Guro', '가산디지털단지': 'Gasan Digital', '독산': 'Doksan', '금천구청': 'Geumcheon-gu Office', '석수': 'Seoksu', '관악': 'Gwanak', '안양': 'Anyang', '명학': 'Myeonghak', '금정': 'Geumjeong', '군포': 'Gunpo', '당정': 'Dangjeong', '의왕': 'Uiwang', '성균관대': 'Sungkyunkwan Univ.', '화서': 'Hwaseo', '수원': 'Suwon', '세류': 'Seryu', '병점': 'Byeongjeom', '세마': 'Sema', '오산': 'Osan', '진위': 'Jinwi', '송탄': 'Songtan', '서정리': 'Seojeong-ri', '평택': 'Pyeongtaek', '성환': 'Seonghwan', '직산': 'Jiksan', '두정': 'Dujeong', '천안': 'Cheonan', '봉명': 'Bongmyeong', '쌍용': 'Ssangyong', '아산': 'Asan', '배방': 'Baebang', '온양온천': 'Onyang Oncheon', '신창': 'Sinchang' };
  var ZH = {
    '1호선 빌런': '1号线恶人', '가로로 보기': '横屏查看', '민원': '投诉', '검거': '抓获', '도감': '图鉴', '노선도': '线路图', '카드': '卡牌', '빌런': '恶人',
    '소요산~동두천': '逍遥山~东豆川', '의정부~도봉산': '议政府~道峰山', '청량리~종로': '清凉里~钟路', '서울역': '首尔站', '구로~영등포': '九老~永登浦', '수원~병점': '水原~饼店', '천안~신창': '天安~新昌',
    '사회복무요원': '社会服务员', '역무원': '站务员', '안전펜스': '安全护栏', '안내방송': '广播员', '보안관': '保安', '청소 여사님': '保洁阿姨', '철도경찰': '铁路警察',
    '예수천국 전도사': '耶稣天国传教士', '잡상인': '小贩', '등산객': '登山客', '등산복 취객': '登山服醉汉', '쩍벌남': '岔腿男', '트로트 할아버지': '外放老歌大爷', '드러누운 아저씨': '躺座大叔', '스피커폰 아줌마': '外放电话大妈', '비둘기': '鸽子', '치킨 청년': '炸鸡小伙', '회에 소주 아저씨': '生鱼片烧酒大叔', '훈계 할아버지': '说教大爷', '웃통 아저씨': '光膀子大叔', '철봉남': '吊环引体男', '트렁크 팬티 아저씨': '大裤衩大叔', '강아지 승객': '遛狗乘客',
    '등산 동호회': '登山社团', '황금 갑옷 장군': '黄金铠甲将军', '전도대장': '传教队长', '잡상인 왕': '小贩之王', '비둘기 왕': '鸽子王', '단소살인마': '短箫杀人魔', '1호선 대악마': '1号线大恶魔',
    '순경': '巡警', '경장': '警长', '경사': '警士', '경위': '警卫', '경감': '警监', '경정': '警正', '총경': '总警',
    '출근 수당': '通勤补贴', '호루라기 교체': '换新哨子', '공익 간식': '公益零食', '무술 단련': '武术修炼', '튼튼한 펜스': '结实护栏', '확성기': '扩音器', '믹스커피': '速溶咖啡', '정산 서류': '结算文件', '정차 수당': '停站补贴', '또렷한 방송': '清晰广播', '고화질 CCTV': '高清 CCTV', '새 대걸레': '新拖把', '철도경찰 지원': '铁警支援', '예산 절감': '预算节省', '공익 충원': '公益增员', '검거 포상': '抓获奖金', '민원 담당관': '投诉专员', '특별 상여금': '特别奖金', '보스 전담반': 'BOSS 专案组', '사기 충천': '士气高涨', '펜스 지원': '护栏支援', '결정적 한 방': '致命一击', '베테랑': '老手', '야간 수당': '夜班补贴',
    '시작 코인 +40': '初始金币 +40', '역무원 +12%': '站务员 +12%', '사회복무요원 +15%': '社会服务员 +15%', '보안관 +12%': '保安 +12%', '펜스 체력 +1': '护栏耐久 +1', '사거리 +6%': '射程 +6%', '공격 속도 +6%': '攻速 +6%', '판매 +10%': '出售 +10%', '정차 +10 코인': '停站 +10 金币', '안내방송 감속 +8%': '广播减速 +8%', 'CCTV 표식 +10%': 'CCTV 标记 +10%', '청소 범위 +10%': '清扫范围 +10%', '철도경찰 +12%': '铁路警察 +12%', '업그레이드 -8%': '升级 -8%', '사회복무요원 -5 코인': '社会服务员 -5 金币', '검거 코인 +10%': '抓获金币 +10%', '민원 한도 +1': '投诉上限 +1', '시작 코인 +150': '初始金币 +150', '보스에게 +25%': '对 BOSS +25%', '모든 공격 +15%': '全部攻击 +15%', '안전펜스 공짜': '安全护栏免费', '10% 두 배 공격': '10% 双倍攻击', '처음 업그레이드 공짜': '首次升级免费', '정차 +30 코인': '停站 +30 金币',
    '70판 근무 완료': '70 关执勤完成',
    '빌런은 문으로 타서 오른쪽 연결문으로 가요': '恶人从车门上车，走向右边的连接门',
    '연결문을 넘으면 민원, 빨간 램프가 다 켜지면 GAME OVER': '走过连接门就是投诉，红灯全亮就 GAME OVER',
    '오른쪽 칸에서 장비를 고르고 바닥을 눌러 놓아요': '在右边选好设备，再点地板放下',
    '폰은 같은 칸을 한 번 더 눌러요': '手机上要在同一格再点一次',
    '놓은 장비를 누르면 UP 하거나 팔 수 있어요': '点已放的设备可以 UP 或卖掉',
    '역 이름 단추를 누르면 문이 열리고 빌런이 타요': '按站名按钮，车门打开，恶人上车',
    '빌런을 붙잡으면 코인이 쌓여요': '抓住恶人就能得到金币',
    '마지막 역까지 지키면 CLEAR': '守到最后一站就 CLEAR',
    '전략 디펜스게임입니다. 인물과 장비를 어디에 놓느냐에 따라 결과가 달라져요. 배치하고 역 이름 단추를 눌러 결과를 본 뒤, 다음 전략을 세워 끝까지 막아 내세요.': '这是一款策略防御游戏。人物和设备放在哪里，结果就会不同。布置好后按站名按钮看结果，再想好下一步策略，一直守到最后。'
  };
  var ZHST = { '소요산': '逍遥山', '동두천': '东豆川', '보산': '保山', '동두천중앙': '东豆川中央', '지행': '智行', '덕정': '德亭', '덕계': '德溪', '양주': '杨州', '녹양': '绿杨', '가능': '佳陵', '의정부': '议政府', '회룡': '回龙', '망월사': '望月寺', '도봉산': '道峰山', '도봉': '道峰', '방학': '放鹤', '창동': '仓洞', '녹천': '鹿川', '월계': '月溪', '광운대': '光云大学', '석계': '石溪', '신이문': '新里门', '외대앞': '外大前', '회기': '回基', '청량리': '清凉里', '제기동': '祭基洞', '신설동': '新设洞', '동묘앞': '东庙前', '동대문': '东大门', '종로5가': '钟路5街', '종로3가': '钟路3街', '종각': '钟阁', '시청': '市厅', '남영': '南营', '용산': '龙山', '노량진': '鹭梁津', '대방': '大方', '신길': '新吉', '영등포': '永登浦', '신도림': '新道林', '구로': '九老', '가산디지털단지': '加山数码园区', '독산': '秃山', '금천구청': '衿川区厅', '석수': '石水', '관악': '冠岳', '안양': '安养', '명학': '鸣鹤', '금정': '衿井', '군포': '军浦', '당정': '堂井', '의왕': '义王', '성균관대': '成均馆大学', '화서': '华西', '수원': '水原', '세류': '细柳', '병점': '饼店', '세마': '洗马', '오산': '乌山', '진위': '振威', '송탄': '松炭', '서정리': '西井里', '평택': '平泽', '성환': '成欢', '직산': '稷山', '두정': '斗井', '천안': '天安', '봉명': '凤鸣', '쌍용': '双龙', '아산': '牙山', '배방': '排芳', '온양온천': '温阳温泉', '신창': '新昌' };
  var JA = {
    '1호선 빌런': '1号線ヴィラン', '가로로 보기': '横画面で見る', '민원': '苦情', '검거': '逮捕', '도감': '図鑑', '노선도': '路線図', '카드': 'カード', '빌런': 'ヴィラン',
    '소요산~동두천': 'ソヨサン~トンドゥチョン', '의정부~도봉산': 'ウィジョンブ~トボンサン', '청량리~종로': 'チョンニャンニ~チョンノ', '서울역': 'ソウル駅', '구로~영등포': 'クロ~ヨンドゥンポ', '수원~병점': 'スウォン~ピョンジョム', '천안~신창': 'チョナン~シンチャン',
    '사회복무요원': '公益要員', '역무원': '駅員', '안전펜스': '安全フェンス', '안내방송': '車内放送', '보안관': '保安官', '청소 여사님': '清掃のおばさん', '철도경찰': '鉄道警察',
    '예수천국 전도사': 'イエス天国の伝道師', '잡상인': '物売り', '등산객': '登山客', '등산복 취객': '登山服の酔っぱらい', '쩍벌남': '大股開き男', '트로트 할아버지': 'トロットじいさん', '드러누운 아저씨': '寝そべりおじさん', '스피커폰 아줌마': 'スピーカー通話おばさん', '비둘기': 'ハト', '치킨 청년': 'チキン青年', '회에 소주 아저씨': '刺身と焼酎おじさん', '훈계 할아버지': '説教じいさん', '웃통 아저씨': '上半身裸おじさん', '철봉남': '懸垂男', '트렁크 팬티 아저씨': 'トランクスおじさん', '강아지 승객': '犬連れの乗客',
    '등산 동호회': '登山サークル', '황금 갑옷 장군': '黄金の鎧の将軍', '전도대장': '伝道隊長', '잡상인 왕': '物売りの王', '비둘기 왕': 'ハトの王', '단소살인마': 'タンソ殺人鬼', '1호선 대악마': '1号線の大悪魔',
    '순경': '巡査', '경장': '巡査長', '경사': '巡査部長', '경위': '警部補', '경감': '警部', '경정': '警視', '총경': '警視正',
    '출근 수당': '通勤手当', '호루라기 교체': '新しいホイッスル', '공익 간식': '公益のおやつ', '무술 단련': '武術の鍛錬', '튼튼한 펜스': '頑丈なフェンス', '확성기': '拡声器', '믹스커피': 'スティックコーヒー', '정산 서류': '精算書類', '정차 수당': '停車手当', '또렷한 방송': 'はっきり放送', '고화질 CCTV': '高画質CCTV', '새 대걸레': '新しいモップ', '철도경찰 지원': '鉄道警察の応援', '예산 절감': '予算削減', '공익 충원': '公益要員の増員', '검거 포상': '逮捕報奨', '민원 담당관': '苦情担当官', '특별 상여금': '特別ボーナス', '보스 전담반': 'ボス専従班', '사기 충천': '士気爆上がり', '펜스 지원': 'フェンス支給', '결정적 한 방': '決定的な一撃', '베테랑': 'ベテラン', '야간 수당': '夜勤手当',
    '시작 코인 +40': '開始コイン +40', '역무원 +12%': '駅員 +12%', '사회복무요원 +15%': '公益要員 +15%', '보안관 +12%': '保安官 +12%', '펜스 체력 +1': 'フェンス耐久 +1', '사거리 +6%': '射程 +6%', '공격 속도 +6%': '攻撃速度 +6%', '판매 +10%': '売却 +10%', '정차 +10 코인': '停車 +10コイン', '안내방송 감속 +8%': '放送の減速 +8%', 'CCTV 표식 +10%': 'CCTVマーク +10%', '청소 범위 +10%': '清掃範囲 +10%', '철도경찰 +12%': '鉄道警察 +12%', '업그레이드 -8%': 'アップグレード -8%', '사회복무요원 -5 코인': '公益要員 -5コイン', '검거 코인 +10%': '逮捕コイン +10%', '민원 한도 +1': '苦情上限 +1', '시작 코인 +150': '開始コイン +150', '보스에게 +25%': 'ボスに +25%', '모든 공격 +15%': '全攻撃 +15%', '안전펜스 공짜': '安全フェンス無料', '10% 두 배 공격': '10%で2倍攻撃', '처음 업그레이드 공짜': '最初のアップグレード無料', '정차 +30 코인': '停車 +30コイン',
    '70판 근무 완료': '70回の勤務完了',
    '빌런은 문으로 타서 오른쪽 연결문으로 가요': 'ヴィランはドアから乗って右の連結ドアへ向かう',
    '연결문을 넘으면 민원, 빨간 램프가 다 켜지면 GAME OVER': '連結ドアを越えると苦情。赤ランプが全部つくと GAME OVER',
    '오른쪽 칸에서 장비를 고르고 바닥을 눌러 놓아요': '右の枠で装備を選び、床をタップして置く',
    '폰은 같은 칸을 한 번 더 눌러요': 'スマホは同じマスをもう一度タップ',
    '놓은 장비를 누르면 UP 하거나 팔 수 있어요': '置いた装備をタップすると UP か売却',
    '역 이름 단추를 누르면 문이 열리고 빌런이 타요': '駅名ボタンを押すとドアが開いてヴィランが乗る',
    '빌런을 붙잡으면 코인이 쌓여요': 'ヴィランを捕まえるとコインがたまる',
    '마지막 역까지 지키면 CLEAR': '最後の駅まで守れば CLEAR',
    '전략 디펜스게임입니다. 인물과 장비를 어디에 놓느냐에 따라 결과가 달라져요. 배치하고 역 이름 단추를 눌러 결과를 본 뒤, 다음 전략을 세워 끝까지 막아 내세요.': '戦略ディフェンスゲームです。人や装備をどこに置くかで結果が変わります。配置して駅名ボタンを押し、結果を見たら次の作戦を立てて最後まで守り抜こう。'
  };
  var JAST = { '소요산': 'ソヨサン', '동두천': 'トンドゥチョン', '보산': 'ポサン', '동두천중앙': 'トンドゥチョン中央', '지행': 'チヘン', '덕정': 'トクチョン', '덕계': 'トッケ', '양주': 'ヤンジュ', '녹양': 'ノギャン', '가능': 'カヌン', '의정부': 'ウィジョンブ', '회룡': 'フェリョン', '망월사': 'マンウォルサ', '도봉산': 'トボンサン', '도봉': 'トボン', '방학': 'パンハク', '창동': 'チャンドン', '녹천': 'ノクチョン', '월계': 'ウォルゲ', '광운대': 'クァンウン大', '석계': 'ソッケ', '신이문': 'シニムン', '외대앞': '外大前', '회기': 'フェギ', '청량리': 'チョンニャンニ', '제기동': 'チェギドン', '신설동': 'シンソルドン', '동묘앞': 'トンミョ前', '동대문': 'トンデムン', '종로5가': 'チョンノ5街', '종로3가': 'チョンノ3街', '종각': 'チョンガク', '시청': '市庁', '남영': 'ナミョン', '용산': 'ヨンサン', '노량진': 'ノリャンジン', '대방': 'テバン', '신길': 'シンギル', '영등포': 'ヨンドゥンポ', '신도림': 'シンドリム', '구로': 'クロ', '가산디지털단지': 'カサンデジタル団地', '독산': 'トクサン', '금천구청': 'クムチョン区庁', '석수': 'ソクス', '관악': 'クァナク', '안양': 'アニャン', '명학': 'ミョンハク', '금정': 'クムジョン', '군포': 'クンポ', '당정': 'タンジョン', '의왕': 'ウィワン', '성균관대': '成均館大', '화서': 'ファソ', '수원': 'スウォン', '세류': 'セリュ', '병점': 'ピョンジョム', '세마': 'セマ', '오산': 'オサン', '진위': 'チヌィ', '송탄': 'ソンタン', '서정리': 'ソジョンニ', '평택': 'ピョンテク', '성환': 'ソンファン', '직산': 'チクサン', '두정': 'トゥジョン', '천안': 'チョナン', '봉명': 'ポンミョン', '쌍용': 'サンヨン', '아산': 'アサン', '배방': 'ペバン', '온양온천': 'オニャン温泉', '신창': 'シンチャン' };
  var PT = {
    '1호선 빌런': 'Vilões da Linha 1', '가로로 보기': 'Modo paisagem', '민원': 'Queixas', '검거': 'Presos', '도감': 'Coleção', '노선도': 'Mapa da linha', '카드': 'Cartas', '빌런': 'Vilões',
    '소요산~동두천': 'Soyosan~Dongducheon', '의정부~도봉산': 'Uijeongbu~Dobongsan', '청량리~종로': 'Cheongnyangni~Jongno', '서울역': 'Estação Seul', '구로~영등포': 'Guro~Yeongdeungpo', '수원~병점': 'Suwon~Byeongjeom', '천안~신창': 'Cheonan~Sinchang',
    '사회복무요원': 'Agente Social', '역무원': 'Funcionário', '안전펜스': 'Barreira', '안내방송': 'Locutor', '보안관': 'Segurança', '청소 여사님': 'Tia da limpeza', '철도경찰': 'Polícia Ferroviária',
    '예수천국 전도사': 'Pregador de rua', '잡상인': 'Camelô', '등산객': 'Trilheiro', '등산복 취객': 'Trilheiro bêbado', '쩍벌남': 'Espaçoso', '트로트 할아버지': 'Vovô do trot', '드러누운 아저씨': 'Tio deitado', '스피커폰 아줌마': 'Tia do viva-voz', '비둘기': 'Pombo', '치킨 청년': 'Cara do frango', '회에 소주 아저씨': 'Tio do sashimi e soju', '훈계 할아버지': 'Vovô do sermão', '웃통 아저씨': 'Tio sem camisa', '철봉남': 'Cara da barra', '트렁크 팬티 아저씨': 'Tio de cueca', '강아지 승객': 'Passageiro com cão',
    '등산 동호회': 'Clube de trilha', '황금 갑옷 장군': 'General Dourado', '전도대장': 'Chefe dos pregadores', '잡상인 왕': 'Rei dos camelôs', '비둘기 왕': 'Rei dos pombos', '단소살인마': 'Assassino da flauta', '1호선 대악마': 'Arquidemônio da Linha 1',
    '순경': 'Soldado', '경장': 'Cabo', '경사': 'Sargento', '경위': 'Tenente', '경감': 'Capitão', '경정': 'Major', '총경': 'Comandante',
    '출근 수당': 'Vale-transporte', '호루라기 교체': 'Apito novo', '공익 간식': 'Lanchinho', '무술 단련': 'Artes marciais', '튼튼한 펜스': 'Barreira firme', '확성기': 'Megafone', '믹스커피': 'Café solúvel', '정산 서류': 'Papelada', '정차 수당': 'Bônus de parada', '또렷한 방송': 'Voz clara', '고화질 CCTV': 'CCTV em HD', '새 대걸레': 'Esfregão novo', '철도경찰 지원': 'Reforço policial', '예산 절감': 'Corte de gastos', '공익 충원': 'Mais agentes', '검거 포상': 'Prêmio por prisão', '민원 담당관': 'Ouvidoria', '특별 상여금': 'Bônus especial', '보스 전담반': 'Esquadrão anti-chefe', '사기 충천': 'Moral lá em cima', '펜스 지원': 'Barreiras grátis', '결정적 한 방': 'Golpe crítico', '베테랑': 'Veterano', '야간 수당': 'Adicional noturno',
    '시작 코인 +40': 'Moedas iniciais +40', '역무원 +12%': 'Funcionário +12%', '사회복무요원 +15%': 'Agente Social +15%', '보안관 +12%': 'Segurança +12%', '펜스 체력 +1': 'Vida da barreira +1', '사거리 +6%': 'Alcance +6%', '공격 속도 +6%': 'Vel. de ataque +6%', '판매 +10%': 'Venda +10%', '정차 +10 코인': 'Parada +10 moedas', '안내방송 감속 +8%': 'Lentidão do locutor +8%', 'CCTV 표식 +10%': 'Marca da CCTV +10%', '청소 범위 +10%': 'Área do esfregão +10%', '철도경찰 +12%': 'Polícia Ferroviária +12%', '업그레이드 -8%': 'Melhoria -8%', '사회복무요원 -5 코인': 'Agente Social -5 moedas', '검거 코인 +10%': 'Moedas por prisão +10%', '민원 한도 +1': 'Limite de queixas +1', '시작 코인 +150': 'Moedas iniciais +150', '보스에게 +25%': 'Contra chefes +25%', '모든 공격 +15%': 'Todos os ataques +15%', '안전펜스 공짜': 'Barreira grátis', '10% 두 배 공격': '10% de golpe duplo', '처음 업그레이드 공짜': '1ª melhoria grátis', '정차 +30 코인': 'Parada +30 moedas',
    '70판 근무 완료': '70 turnos cumpridos',
    '빌런은 문으로 타서 오른쪽 연결문으로 가요': 'Os vilões entram e vão até a porta do fundo',
    '연결문을 넘으면 민원, 빨간 램프가 다 켜지면 GAME OVER': 'Passou = queixa. Todas as luzes acesas = GAME OVER',
    '오른쪽 칸에서 장비를 고르고 바닥을 눌러 놓아요': 'Escolha uma unidade e toque no chão',
    '폰은 같은 칸을 한 번 더 눌러요': 'No celular, toque duas vezes no mesmo quadrado',
    '놓은 장비를 누르면 UP 하거나 팔 수 있어요': 'Toque na unidade para UP ou vender',
    '역 이름 단추를 누르면 문이 열리고 빌런이 타요': 'Aperte o botão da estação para abrir as portas',
    '빌런을 붙잡으면 코인이 쌓여요': 'Prenda vilões para ganhar moedas',
    '마지막 역까지 지키면 CLEAR': 'Chegue à última estação para CLEAR',
    '전략 디펜스게임입니다. 인물과 장비를 어디에 놓느냐에 따라 결과가 달라져요. 배치하고 역 이름 단추를 눌러 결과를 본 뒤, 다음 전략을 세워 끝까지 막아 내세요.': 'Um jogo de defesa estratégica. Onde você coloca pessoas e unidades muda o resultado. Posicione, aperte o botão da estação para ver o que acontece, planeje a próxima jogada e resista até o fim.'
  };
  var PTST = { '소요산': 'Soyosan', '동두천': 'Dongducheon', '보산': 'Bosan', '동두천중앙': 'Dongducheon Jungang', '지행': 'Jihaeng', '덕정': 'Deokjeong', '덕계': 'Deokgye', '양주': 'Yangju', '녹양': 'Nogyang', '가능': 'Ganeung', '의정부': 'Uijeongbu', '회룡': 'Hoeryong', '망월사': 'Mangwolsa', '도봉산': 'Dobongsan', '도봉': 'Dobong', '방학': 'Banghak', '창동': 'Chang-dong', '녹천': 'Nokcheon', '월계': 'Wolgye', '광운대': 'Univ. Kwangwoon', '석계': 'Seokgye', '신이문': 'Sinimun', '외대앞': 'Univ. HUFS', '회기': 'Hoegi', '청량리': 'Cheongnyangni', '제기동': 'Jegi-dong', '신설동': 'Sinseol-dong', '동묘앞': 'Dongmyo', '동대문': 'Dongdaemun', '종로5가': 'Jongno 5-ga', '종로3가': 'Jongno 3-ga', '종각': 'Jonggak', '시청': 'Prefeitura', '남영': 'Namyeong', '용산': 'Yongsan', '노량진': 'Noryangjin', '대방': 'Daebang', '신길': 'Singil', '영등포': 'Yeongdeungpo', '신도림': 'Sindorim', '구로': 'Guro', '가산디지털단지': 'Gasan Digital', '독산': 'Doksan', '금천구청': 'Geumcheon-gu', '석수': 'Seoksu', '관악': 'Gwanak', '안양': 'Anyang', '명학': 'Myeonghak', '금정': 'Geumjeong', '군포': 'Gunpo', '당정': 'Dangjeong', '의왕': 'Uiwang', '성균관대': 'Univ. Sungkyunkwan', '화서': 'Hwaseo', '수원': 'Suwon', '세류': 'Seryu', '병점': 'Byeongjeom', '세마': 'Sema', '오산': 'Osan', '진위': 'Jinwi', '송탄': 'Songtan', '서정리': 'Seojeong-ri', '평택': 'Pyeongtaek', '성환': 'Seonghwan', '직산': 'Jiksan', '두정': 'Dujeong', '천안': 'Cheonan', '봉명': 'Bongmyeong', '쌍용': 'Ssangyong', '아산': 'Asan', '배방': 'Baebang', '온양온천': 'Onyang Oncheon', '신창': 'Sinchang' };
  var RU = {
    '1호선 빌런': 'Злодеи Линии 1', '가로로 보기': 'Повернуть экран', '민원': 'Жалобы', '검거': 'Поймано', '도감': 'Коллекция', '노선도': 'Схема линии', '카드': 'Карты', '빌런': 'Злодеи',
    '소요산~동두천': 'Сойосан~Тондучхон', '의정부~도봉산': 'Ыйджонбу~Тобонсан', '청량리~종로': 'Чхоннянни~Чонно', '서울역': 'Вокзал Сеула', '구로~영등포': 'Куро~Ёндынпхо', '수원~병점': 'Сувон~Пёнджом', '천안~신창': 'Чхонан~Синчхан',
    '사회복무요원': 'Соцработник', '역무원': 'Дежурный', '안전펜스': 'Барьер', '안내방송': 'Диктор', '보안관': 'Охранник', '청소 여사님': 'Уборщица', '철도경찰': 'Ж/д полиция',
    '예수천국 전도사': 'Уличный проповедник', '잡상인': 'Торгаш', '등산객': 'Турист', '등산복 취객': 'Пьяный турист', '쩍벌남': 'Раскоряка', '트로트 할아버지': 'Дед с музыкой', '드러누운 아저씨': 'Лежачий дядя', '스피커폰 아줌마': 'Тётя на громкой', '비둘기': 'Голубь', '치킨 청년': 'Парень с курицей', '회에 소주 아저씨': 'Дядя с сашими и соджу', '훈계 할아버지': 'Дед-нравоучитель', '웃통 아저씨': 'Дядя без майки', '철봉남': 'Турникмен', '트렁크 팬티 아저씨': 'Дядя в трусах', '강아지 승객': 'Пассажир с собакой',
    '등산 동호회': 'Клуб туристов', '황금 갑옷 장군': 'Золотой генерал', '전도대장': 'Главный проповедник', '잡상인 왕': 'Король торгашей', '비둘기 왕': 'Голубиный король', '단소살인마': 'Убийца с флейтой', '1호선 대악마': 'Архидемон Линии 1',
    '순경': 'Рядовой', '경장': 'Ефрейтор', '경사': 'Сержант', '경위': 'Лейтенант', '경감': 'Капитан', '경정': 'Майор', '총경': 'Полковник',
    '출근 수당': 'Проездные', '호루라기 교체': 'Новый свисток', '공익 간식': 'Перекус', '무술 단련': 'Боевые искусства', '튼튼한 펜스': 'Крепкий барьер', '확성기': 'Мегафон', '믹스커피': 'Растворимый кофе', '정산 서류': 'Отчёты', '정차 수당': 'Бонус за стоянку', '또렷한 방송': 'Чёткий голос', '고화질 CCTV': 'CCTV в HD', '새 대걸레': 'Новая швабра', '철도경찰 지원': 'Подмога полиции', '예산 절감': 'Экономия', '공익 충원': 'Новые соцработники', '검거 포상': 'Премия за поимку', '민원 담당관': 'Отдел жалоб', '특별 상여금': 'Особая премия', '보스 전담반': 'Отряд на босса', '사기 충천': 'Боевой дух', '펜스 지원': 'Бесплатные барьеры', '결정적 한 방': 'Решающий удар', '베테랑': 'Ветеран', '야간 수당': 'Ночная надбавка',
    '시작 코인 +40': 'Монеты на старте +40', '역무원 +12%': 'Дежурный +12%', '사회복무요원 +15%': 'Соцработник +15%', '보안관 +12%': 'Охранник +12%', '펜스 체력 +1': 'Прочность барьера +1', '사거리 +6%': 'Дальность +6%', '공격 속도 +6%': 'Скорость атаки +6%', '판매 +10%': 'Продажа +10%', '정차 +10 코인': 'Стоянка +10 монет', '안내방송 감속 +8%': 'Замедление диктора +8%', 'CCTV 표식 +10%': 'Метка CCTV +10%', '청소 범위 +10%': 'Зона уборки +10%', '철도경찰 +12%': 'Ж/д полиция +12%', '업그레이드 -8%': 'Улучшение -8%', '사회복무요원 -5 코인': 'Соцработник -5 монет', '검거 코인 +10%': 'Монеты за поимку +10%', '민원 한도 +1': 'Лимит жалоб +1', '시작 코인 +150': 'Монеты на старте +150', '보스에게 +25%': 'По боссам +25%', '모든 공격 +15%': 'Все атаки +15%', '안전펜스 공짜': 'Барьер бесплатно', '10% 두 배 공격': '10% двойной удар', '처음 업그레이드 공짜': 'Первое улучшение бесплатно', '정차 +30 코인': 'Стоянка +30 монет',
    '70판 근무 완료': '70 смен отработано',
    '빌런은 문으로 타서 오른쪽 연결문으로 가요': 'Злодеи входят и идут к торцевой двери',
    '연결문을 넘으면 민원, 빨간 램프가 다 켜지면 GAME OVER': 'Прошёл — жалоба. Все лампы горят — GAME OVER',
    '오른쪽 칸에서 장비를 고르고 바닥을 눌러 놓아요': 'Выберите юнит и коснитесь пола',
    '폰은 같은 칸을 한 번 더 눌러요': 'На телефоне — дважды по той же клетке',
    '놓은 장비를 누르면 UP 하거나 팔 수 있어요': 'Коснитесь юнита: UP или продать',
    '역 이름 단추를 누르면 문이 열리고 빌런이 타요': 'Кнопка станции открывает двери',
    '빌런을 붙잡으면 코인이 쌓여요': 'Ловите злодеев за монеты',
    '마지막 역까지 지키면 CLEAR': 'Доедьте до последней станции — CLEAR',
    '전략 디펜스게임입니다. 인물과 장비를 어디에 놓느냐에 따라 결과가 달라져요. 배치하고 역 이름 단추를 눌러 결과를 본 뒤, 다음 전략을 세워 끝까지 막아 내세요.': 'Стратегическая защита. Результат зависит от того, где стоят люди и юниты. Расставьте их, нажмите кнопку станции, посмотрите итог, продумайте следующий шаг и держитесь до конца.'
  };
  var RUST = { '소요산': 'Сойосан', '동두천': 'Тондучхон', '보산': 'Посан', '동두천중앙': 'Тондучхон-Чунан', '지행': 'Чихэн', '덕정': 'Токчон', '덕계': 'Токкё', '양주': 'Янджу', '녹양': 'Ногян', '가능': 'Канын', '의정부': 'Ыйджонбу', '회룡': 'Хверён', '망월사': 'Манвольса', '도봉산': 'Тобонсан', '도봉': 'Тобон', '방학': 'Панхак', '창동': 'Чхандон', '녹천': 'Нокчхон', '월계': 'Вольге', '광운대': 'Ун-т Кванун', '석계': 'Сокке', '신이문': 'Синимун', '외대앞': 'Вэдэ-ап', '회기': 'Хвеги', '청량리': 'Чхоннянни', '제기동': 'Чегидон', '신설동': 'Синсольдон', '동묘앞': 'Тонмё-ап', '동대문': 'Тондэмун', '종로5가': 'Чонно 5-га', '종로3가': 'Чонно 3-га', '종각': 'Чонгак', '시청': 'Мэрия', '남영': 'Намён', '용산': 'Ёнсан', '노량진': 'Норянджин', '대방': 'Тэбан', '신길': 'Сингиль', '영등포': 'Ёндынпхо', '신도림': 'Синдорим', '구로': 'Куро', '가산디지털단지': 'Касан Диджитал', '독산': 'Токсан', '금천구청': 'Кымчхон-гу', '석수': 'Соксу', '관악': 'Кванак', '안양': 'Анъян', '명학': 'Мёнхак', '금정': 'Кымджон', '군포': 'Кунпхо', '당정': 'Танджон', '의왕': 'Ыйван', '성균관대': 'Ун-т Сонгюнгван', '화서': 'Хвасо', '수원': 'Сувон', '세류': 'Серю', '병점': 'Пёнджом', '세마': 'Сема', '오산': 'Осан', '진위': 'Чинви', '송탄': 'Сонтхан', '서정리': 'Соджонни', '평택': 'Пхёнтхэк', '성환': 'Сонхван', '직산': 'Чиксан', '두정': 'Туджон', '천안': 'Чхонан', '봉명': 'Понмён', '쌍용': 'Ссанъён', '아산': 'Асан', '배방': 'Пэбан', '온양온천': 'Онян-Ончхон', '신창': 'Синчхан' };
  var LGD = { ja: [JA, JAST], pt: [PT, PTST], ru: [RU, RUST] };
  function L(s) { var g = LGD[window.L1_LANG]; if (g) return g[0][s] || g[1][s] || EN[s] || ENST[s] || s; return window.L1_LANG === 'en' ? (EN[s] || ENST[s] || s) : window.L1_LANG === 'zh' ? (ZH[s] || ZHST[s] || s) : s; }
  window.L1_DATA = { LIVES: LIVES, L: L, HPB: HPB, BB: BB, EARLY: EARLY, HPK: HPK, BBZ: BBZ, HPT: HPT, LATE: LATE, ZONEHP: ZONEHP, KZ: KZ, MAPS: MAPS, STATIONS: STATIONS, TOWERS: TOWERS, TORDER: TORDER, ENEMIES: ENEMIES, VILLAINS: VILLAINS, BOSSES: BOSSES, FIRST: FIRST, STAGES: STAGES, CARDS: CARDS, RANKS: RANKS, zoneOf: zoneOf, eq: eq, waves: waves, hpMul: hpMul, bossMul: bossMul, startCoins: startCoins, rnd: rnd };
})();
