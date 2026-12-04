/* 대문·게임 소개 페이지: 홈리스 1999 스팀 가로 배너. 머리말 빈칸에 자리가 있으면 그 안, 없으면 메뉴 아래 한 줄 */
(function () {
  var home = /^\/((en|ja|zh|pt|ru)\/)?(index\.html)?$/.test(location.pathname);
  if (!(home || document.querySelector('.gp-cta')) || document.getElementById('hlSteamTop')) return;
  var inner = document.querySelector('.site-header .header-inner'), nav = inner && inner.querySelector('.nav');
  if (!nav) return;
  var p = location.pathname, L = 'ko';
  ['en', 'ja', 'zh', 'pt', 'ru'].forEach(function (k) { if (p.indexOf('/' + k + '/') === 0) L = k; });
  var T = {
    ko: ['', '출시 예정', '1999년 서울역, 바닥에서 다시 시작한다', '2026년 12월 17일 스팀 출시', '찜 목록에 추가'],
    en: ['english', 'Coming Soon', 'Seoul Station, 1999. Starting from the bottom.', '', 'Add to your wishlist'],
    ja: ['japanese', '近日登場', '1999年ソウル駅、どん底からもう一度', '', 'ウィッシュリストに追加'],
    zh: ['schinese', '即将推出', '1999年首尔站，从最底层重新开始', '', '添加至您的愿望单'],
    pt: ['brazilian', 'Em breve', 'Estação de Seul, 1999. Recomeçando do fundo do poço', '', 'Adicionar à lista de desejos'],
    ru: ['russian', 'Скоро', 'Сеульский вокзал, 1999 год. Начать с самого дна', '', 'Добавить в желаемое']
  }[L];
  var url = 'https://store.steampowered.com/app/5484800/HOMELESS_1999/?' + (T[0] ? 'l=' + T[0] + '&' : '') + 'utm_source=oreumgames&utm_medium=banner';
  var css =
    '#hlSteamTop{flex:1 1 0;min-width:0;max-width:760px;margin:8px auto;padding:7px 14px 7px 7px;border-radius:12px;display:flex;gap:14px;align-items:center;color:#fff;text-decoration:none;background:linear-gradient(135deg,#1b2838,#2a475e)}' +
    '#hlSteamTop:hover{filter:brightness(1.08)}' +
    '#hlSteamTop .hs-v{flex:0 0 150px;aspect-ratio:16/10;border-radius:8px;overflow:hidden;background:#000 url(/assets/hl1999-steam-poster.jpg) center/cover}' +
    '#hlSteamTop video{display:block;width:100%;height:100%;object-fit:cover}' +
    '#hlSteamTop .hs-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}' +
    '#hlSteamTop .hs-t>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#hlSteamTop .hs-k{font-size:11px;letter-spacing:.08em;color:#9fc3dd;font-weight:700}' +
    '#hlSteamTop .hs-n{font-size:20px;font-weight:800;line-height:1.15}' +
    '#hlSteamTop .hs-l{font-size:13px;color:#dbe6ee}' +
    '#hlSteamTop .hs-d{font-size:13px;color:#ffd36b;font-weight:700}' +
    '#hlSteamTop .hs-b{flex:none;padding:9px 14px;border-radius:8px;background:linear-gradient(90deg,#75b022,#588a1b);color:#fff;font-weight:800;font-size:14px;white-space:nowrap}' +
    '#hlSteamTop.nl{display:grid;grid-template-columns:150px 1fr;column-gap:12px;row-gap:6px;align-items:center}' +
    '#hlSteamTop.nl .hs-v{grid-row:1/3}#hlSteamTop.nl .hs-t{align-self:end}#hlSteamTop.nl .hs-b{grid-column:2;justify-self:start;align-self:start;padding:6px 12px;font-size:13px}' +
    '#hlSteamTop.nl .hs-l,#hlSteamTop.nl .hs-k{display:none}' +
    '#hlSteamTop.row{flex:0 0 100%;order:99;margin:0 auto 10px}' +
    '@media(max-width:720px){#hlSteamTop.row{margin:6px auto 4px}#hlSteamTop.row .hs-v{flex-basis:112px}#hlSteamTop.row.nl{grid-template-columns:120px 1fr}#hlSteamTop.row .hs-n{font-size:17px}#hlSteamTop.row .hs-d{font-size:12px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var a = document.createElement('a');
  a.id = 'hlSteamTop'; a.href = url; a.target = '_blank'; a.rel = 'noopener';
  a.innerHTML = '<span class="hs-v"><video muted loop playsinline preload="none" poster="/assets/hl1999-steam-poster.jpg"></video></span>' +
    '<span class="hs-t"><span class="hs-k">STEAM · ' + T[1] + '</span><span class="hs-n">HOMELESS 1999</span>' +
    '<span class="hs-l">' + T[2] + '</span>' + (T[3] ? '<span class="hs-d">' + T[3] + '</span>' : '') + '</span>' +
    '<span class="hs-b">' + T[4] + '</span>';
  inner.insertBefore(a, nav);
  var v = a.querySelector('video');
  function go() { if (!v.src) v.src = '/assets/hl1999-steam.mp4?v=1'; var q = v.play(); if (q && q.catch) q.catch(function () {}); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) go(); else if (v.src) v.pause(); }); }, { rootMargin: '200px' }).observe(a);
  } else go();
  a.addEventListener('click', function () { try { if (window.gtag) gtag('event', 'hl_steam_banner', { lang: L }); } catch (e) {} });
  function fit() {
    a.className = '';
    var w = a.offsetWidth;
    if (w < 300 || a.offsetTop > nav.offsetTop + 20) { a.className = 'row'; w = a.offsetWidth; }
    if (w < 480) a.classList.add('nl');
  }
  fit(); window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
