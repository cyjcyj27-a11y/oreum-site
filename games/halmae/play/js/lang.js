// 언어: ?lang=en|zh|ja|pt|ru 일 때만 바꾼다. 사전은 한국어 문장을 열쇠로 쓴다(js/i18n/*.js).
(function () {
  const q = new URLSearchParams(location.search).get('lang');
  const LG = ['en', 'zh', 'ja', 'pt', 'ru'].includes(q) ? q : 'ko';
  window.LG = LG;
  window.I18N = window.I18N || {};
  const dict = () => (window.I18N[LG] || {});
  // 한 문장 바꾸기: 그 언어 → 영어 → 한국어 순
  window.T = function (s) {
    if (LG === 'ko' || s == null) return s;
    const d = dict(), e = window.I18N.en || {};
    return d[s] != null ? d[s] : e[s] != null ? e[s] : s;
  };
  // 틀 문장: T('{n}명', {n: 3})
  window.TF = function (key, v) {
    let s = window.T(key);
    for (const k in v) s = s.split('{' + k + '}').join(v[k]);
    return s;
  };
  // 화면에 박힌 글자 바꾸기
  window.TDOM = function (root) {
    if (LG === 'ko') return;
    const w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach((t) => {
      const k = t.nodeValue.trim(); if (!k || !/[가-힣]/.test(k)) return;
      const v = window.T(k); if (v !== k) t.nodeValue = t.nodeValue.replace(k, v);
    });
  };
  if (LG === 'ko') return;
  const H = { en: 'en', zh: 'zh-CN', ja: 'ja', pt: 'pt-BR', ru: 'ru' };
  document.documentElement.lang = H[LG];
  // 글꼴: 한국어 부분 글꼴에 없는 글자는 기기 글꼴로
  // 글꼴 이름·굵기마다 따로 덧붙여야 브라우저가 같이 쓴다
  let faces;
  if (LG === 'zh' || LG === 'ja') {
    const src = LG === 'zh'
      ? "local('PingFang SC'),local('PingFangSC-Regular'),local('Microsoft YaHei'),local('Microsoft YaHei UI'),local('Noto Sans SC'),local('Noto Sans CJK SC'),local('Source Han Sans SC')"
      : "local('Hiragino Sans'),local('Hiragino Kaku Gothic ProN'),local('Yu Gothic UI'),local('Yu Gothic'),local('Meiryo'),local('Noto Sans JP'),local('Noto Sans CJK JP'),local('Source Han Sans JP')";
    const ur = LG === 'zh' ? 'U+2E80-2FFF,U+3000-303F,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF' : 'U+2E80-2FFF,U+3000-30FF,U+31F0-31FF,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF';
    faces = [['Butpen', 400, src, ur], ['GSans', 400, src, ur], ['GSans', 700, src, ur]];
  } else {
    const ur = 'U+00A0-024F,U+0400-04FF,U+1E00-1EFF,U+2010-2027';
    faces = [['Butpen', 400, "local('Segoe UI Black'),local('Arial Black'),local('Roboto Black'),local('Arial Bold'),local('Arial')", ur],
      ['GSans', 400, "local('Segoe UI'),local('Roboto'),local('Arial'),local('Helvetica Neue'),local('Helvetica')", ur],
      ['GSans', 700, "local('Segoe UI Bold'),local('Roboto Bold'),local('Arial Bold'),local('Helvetica Neue Bold'),local('Arial')", ur]];
  }
  let css = faces.map((f) => "@font-face{font-family:'" + f[0] + "';src:" + f[2] + ';font-weight:' + f[1] + ';unicode-range:' + f[3] + '}').join('');
  css += 'html:not([lang=ko]) *{word-break:normal!important}';
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
