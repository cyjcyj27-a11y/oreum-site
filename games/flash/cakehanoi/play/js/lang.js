// 언어: 주소에 ?lang=en 일 때만 영어, ?lang=zh·ja·pt·ru 는 중국어·일본어·포르투갈어(브라질)·러시아어.
// 영어 밖의 언어는 한국어 문장을 열쇠로 찾고, 없으면 영어로.
(function () {
  const Q = new URLSearchParams(location.search).get('lang');
  const LG = (window.LANG = ['en', 'zh', 'ja', 'pt', 'ru'].includes(Q) ? Q : 'ko');
  const EN = (window.EN = LG === 'en');
  const S = ['딸기 생크림', '레몬 머랭', '초코 퍼지', '민트 초코', '체리 쇼콜라', '말차 팥', '티라미수', '망고 요거트', '블루베리 요거트', '레드벨벳',
    '흑임자', '고구마 무스', '무지개 스프링클', '벚꽃', '솔티드 캐러멜', '복숭아 요거트', '초코 딸기 타워', '크리스마스', '별밤 블루', '웨딩 케이크'];
  const K = ['케이크쌓기', '이동', '최소', '되돌리기', '다시', '시작', '받침을 눌러 맨 위 케이크를 들고, 다른 받침을 눌러 내려놔요', '큰 케이크는 작은 케이크 위에 못 올려요',
    '케이크를 통째로 3번 받침에 옮기면 CLEAR, 최소 이동이면 별 셋', '시간', '다시 하기', '저장', '공유', '처음 화면', '1 · 2 · 3 받침 고르기 / Z 되돌리기 · R 다시 / M 음악 · K 효과음',
    '앞 케이크를 먼저 완성해요', ' · 흐트러진 케이크', '앗!', '최소 이동! 완벽한 케이크', '조금만 줄이면 별 셋', '완성! 더 적게 옮겨 볼까요',
    '전설의 파티시에', '케이크 장인', '동네 빵집 사장님', '끝까지 쌓은 사람', '별', '최소 기록 합', '시간 합', '너는 별 몇 개로 웨딩 케이크를 옮길까?', '케이크쌓기 ', '주소 복사됨'];
  const V = {
    zh: [['草莓奶油', '柠檬蛋白霜', '巧克力软糖', '薄荷巧克力', '樱桃巧克力', '抹茶红豆', '提拉米苏', '芒果酸奶', '蓝莓酸奶', '红丝绒',
      '黑芝麻', '红薯慕斯', '彩虹糖粒', '樱花', '海盐焦糖', '蜜桃酸奶', '巧克力草莓塔', '圣诞节', '星空蓝', '婚礼蛋糕'],
      ['蛋糕叠叠乐', '步数', '最少', '撤销', '重来', '开始', '点一个底座拿起最上面的蛋糕，再点另一个底座放下', '大蛋糕不能放在小蛋糕上',
      '把整座蛋糕移到3号底座就 CLEAR，步数最少得三颗星', '时间', '再来一次', '保存', '分享', '返回标题', '1 · 2 · 3 选底座 / Z 撤销 · R 重来 / M 音乐 · K 音效',
      '先完成前面的蛋糕', ' · 打乱的蛋糕', '哎呀！', '最少步数！完美的蛋糕', '再少几步就是三颗星', '完成！试试用更少的步数？',
      '传奇甜点师', '蛋糕大师', '街角面包店老板', '坚持到底的人', '星星', '最佳步数合计', '总时间', '你能拿几颗星搬完婚礼蛋糕？', '蛋糕叠叠乐 ', '链接已复制']],
    ja: [['いちご生クリーム', 'レモンメレンゲ', 'チョコファッジ', 'チョコミント', 'チェリーショコラ', '抹茶あずき', 'ティラミス', 'マンゴーヨーグルト', 'ブルーベリーヨーグルト', 'レッドベルベット',
      '黒ごま', 'さつまいもムース', 'レインボースプリンクル', '桜', '塩キャラメル', 'ピーチヨーグルト', 'チョコいちごタワー', 'クリスマス', '星空ブルー', 'ウェディングケーキ'],
      ['ケーキ積み', '手数', '最少', 'もどす', 'やり直し', 'スタート', '台をタップして一番上のケーキを持ち上げ、別の台をタップして置こう', '大きいケーキは小さいケーキの上に置けないよ',
      'ケーキを全部3番の台に移せばCLEAR、最少手数なら星3つ', 'タイム', 'もう一度', '保存', 'シェア', 'タイトルへ', '1 · 2 · 3 台を選ぶ / Z もどす · R やり直し / M 音楽 · K 効果音',
      '前のケーキを先に完成させよう', ' · バラバラのケーキ', 'おっと！', '最少手数！完璧なケーキ', 'あと少し減らせば星3つ', '完成！もっと少ない手数でやってみよう',
      '伝説のパティシエ', 'ケーキ職人', '町のパン屋さん', '最後まで積んだ人', '星', 'ベスト手数合計', '合計タイム', 'キミは星いくつでウェディングケーキを運べる？', 'ケーキ積み ', 'リンクをコピーしました']],
    pt: [['Morango com Chantilly', 'Merengue de Limão', 'Fudge de Chocolate', 'Menta com Chocolate', 'Chocolate com Cereja', 'Matchá com Feijão Doce', 'Tiramisu', 'Iogurte de Manga', 'Iogurte de Mirtilo', 'Red Velvet',
      'Gergelim Preto', 'Mousse de Batata-doce', 'Granulado Arco-íris', 'Flor de Cerejeira', 'Caramelo Salgado', 'Iogurte de Pêssego', 'Torre de Chocolate e Morango', 'Natal', 'Noite Estrelada', 'Bolo de Casamento'],
      ['Torre de Bolos', 'LANCES', 'MÍN', 'VOLTAR', 'REINICIAR', 'JOGAR', 'Toque num suporte para pegar o bolo de cima e toque em outro para soltar', 'Bolo grande não vai em cima de bolo pequeno',
      'Leve o bolo inteiro para o suporte 3 para dar CLEAR, com o mínimo de lances ganha 3 estrelas', 'TEMPO', 'DE NOVO', 'SALVAR', 'ENVIAR', 'INÍCIO', '1 · 2 · 3 escolher suporte / Z voltar · R reiniciar / M música · K sons',
      'Termine o bolo anterior primeiro', ' · BOLO BAGUNÇADO', 'OPA!', 'Mínimo de lances! Bolo perfeito', 'Mais alguns lances a menos e são 3 estrelas', 'Pronto! Tente com menos lances',
      'Confeiteiro Lendário', 'Mestre dos Bolos', 'Padeiro do Bairro', 'Quem Foi Até o Fim', 'ESTRELAS', 'MELHORES LANCES', 'TEMPO TOTAL', 'Com quantas estrelas você leva o bolo de casamento?', 'Torre de Bolos ', 'Link copiado']],
    ru: [['Клубника со сливками', 'Лимонная меренга', 'Шоколадный фадж', 'Мятный шоколад', 'Вишнёвый шоколад', 'Матча и красная фасоль', 'Тирамису', 'Манго-йогурт', 'Черничный йогурт', 'Красный бархат',
      'Чёрный кунжут', 'Мусс из батата', 'Радужная посыпка', 'Сакура', 'Солёная карамель', 'Персиковый йогурт', 'Шоколадно-клубничная башня', 'Рождество', 'Звёздная ночь', 'Свадебный торт'],
      ['Башня из тортов', 'ХОДЫ', 'МИН', 'НАЗАД', 'ЗАНОВО', 'ИГРАТЬ', 'Нажми на подставку, чтобы взять верхний торт, и на другую, чтобы поставить', 'Большой торт нельзя ставить на маленький',
      'Перенеси весь торт на подставку 3 — CLEAR, минимум ходов — 3 звезды', 'ВРЕМЯ', 'ЕЩЁ РАЗ', 'СОХРАНИТЬ', 'ПОДЕЛИТЬСЯ', 'В МЕНЮ', '1 · 2 · 3 выбрать подставку / Z назад · R заново / M музыка · K звуки',
      'Сначала закончи предыдущий торт', ' · РАЗБРОСАННЫЙ ТОРТ', 'ОЙ!', 'Минимум ходов! Идеальный торт', 'Чуть меньше ходов — и будет 3 звезды', 'Готово! Попробуй меньше ходов',
      'Легендарный кондитер', 'Мастер тортов', 'Пекарь с соседней улицы', 'Дошедший до конца', 'ЗВЁЗДЫ', 'ЛУЧШИЕ ХОДЫ', 'ОБЩЕЕ ВРЕМЯ', 'Сколько звёзд соберёшь ты?', 'Башня из тортов ', 'Ссылка скопирована']],
  };
  let D = null;
  if (V[LG]) { D = {}; S.forEach((k, i) => { D[k] = V[LG][0][i]; }); K.forEach((k, i) => { D[k] = V[LG][1][i]; }); }
  window.L = (ko, en) => (LG === 'ko' ? ko : EN ? en : D[ko] != null ? D[ko] : en);
  // 층 수: 4층 / 4 TIERS / 4层 / 4段 / 4 ANDARES / 4 ЯРУСА
  const ruN = (n, a, b, c) => { const m = n % 100, k = n % 10; return m >= 11 && m <= 14 ? c : k === 1 ? a : k >= 2 && k <= 4 ? b : c; };
  window.TIERS = (n) => ({ ko: n + '층', en: n + ' TIERS', zh: n + '层', ja: n + '段', pt: n + ' ANDARES', ru: n + ' ' + ruN(n, 'ЯРУС', 'ЯРУСА', 'ЯРУСОВ') })[LG];
  if (LG === 'ko') return;
  document.documentElement.lang = { en: 'en', zh: 'zh-CN', ja: 'ja', pt: 'pt-BR', ru: 'ru' }[LG];
  if (EN) return;
  // 게임 글꼴(Ttl·Ui)엔 한자·가나·라틴 확장·키릴 글자가 없다 → 같은 이름에 기기 글꼴을 그 범위로만 덧붙인다
  let src, ur;
  if (LG === 'zh') {
    src = "local('PingFang SC Semibold'),local('PingFangSC-Semibold'),local('Microsoft YaHei Bold'),local('Microsoft YaHei UI Bold'),local('PingFang SC'),local('Microsoft YaHei'),local('Noto Sans SC'),local('Noto Sans CJK SC'),local('Source Han Sans SC')";
    ur = 'U+2E80-2FFF,U+3000-303F,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF';
  } else if (LG === 'ja') {
    src = "local('Hiragino Sans'),local('Hiragino Kaku Gothic ProN'),local('Yu Gothic UI'),local('Yu Gothic'),local('Yu Gothic Bold'),local('YuGothic-Bold'),local('Meiryo'),local('Noto Sans JP'),local('Noto Sans CJK JP'),local('Source Han Sans JP')";
    ur = 'U+2E80-2FFF,U+3000-30FF,U+31F0-31FF,U+3400-4DBF,U+4E00-9FFF,U+F900-FAFF,U+FF00-FFEF';
  } else {
    src = "local('Segoe UI Black'),local('Arial Black'),local('Roboto Black'),local('Arial Bold'),local('Roboto'),local('Arial')";
    ur = 'U+00A0-024F,U+0400-04FF,U+1E00-1EFF,U+2010-2027';
  }
  const st = document.createElement('style');
  st.textContent = "@font-face{font-family:'Ttl';src:" + src + ';unicode-range:' + ur + "}@font-face{font-family:'Ui';src:" + src + ';unicode-range:' + ur + '}html:not([lang=ko]) *{word-break:normal!important}';
  document.head.appendChild(st);
})();
