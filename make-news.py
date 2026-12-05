# -*- coding: utf-8 -*-
"""
개발뉴스 페이지 생성기 — oreum-site (2026-09-22, 영문판 추가)

쓰는 법 (이 폴더에서):
    python make-news.py

news/posts/*.md      → news/<slug>/index.html + news/index.html      (한국어)
news/posts-en/*.md   → en/news/<slug>/index.html + en/news/index.html (영어)
news/posts-ja|zh|pt|ru/*.md → ja|zh|pt|ru/news/… (원고가 있는 글만, 2026-12-06)
같은 slug 가 여러 언어에 있으면 서로 hreflang 짝으로 잇는다. 그다음 python make-sitemap.py 를 돌리고 커밋하면 끝.

원고 파일 꼴 (news/posts/2026-09-22-indiegame.md):
    ---
    slug: indiegame
    date: 2026-09-22
    title: 설치 없이 하는 인디게임, 한국의 작은 스튜디오가 웹에서 50개를 낸 이유
    sub: "다운로드 버튼이 없는 인디게임" 오름게임즈, 방치형게임부터 어드벤처게임까지
    desc: 검색 설명문 한두 문장
    keywords: 인디게임, 인디게임 뜻, …
    ---
    본문. 빈 줄로 문단을 나눈다.
    ## 소제목
    링크는 [알까기](/games/flash/alkkagi/), 굵게는 **이렇게**.
    사진은 한 줄에 ![설명](/assets/news/파일.webp) — 작게 줄인 webp 를 assets/news/ 에(2026-09-25).
    머리말 필수 cover: /assets/news/파일.webp — 가로 1200px 이상 대표 사진(구글 디스커버·SNS 미리보기, 2026-11-28).
      없거나 작으면 이 도구가 멈춘다. 선택: seo_title: 브라우저 탭·검색 결과 제목(70자 안팎, 2026-11-28 Bing 긴 제목), updated: YYYY-MM-DD (발행일 아래 최종 업데이트 줄), 본문 "* " 줄 묶음은 점 목록.

규칙: 제목·본문에 # 기호가 남지 않게 여기서 전부 HTML 로 바꾼다. 꼭지 이름은 "오름게임즈 인디게임 개발뉴스"(사장님 2026-09-22).
목록 페이지에는 글 본문을 다 펼치고 글 끝에 게임 목록 단추(사장님 2026-09-22).
"""
import io, os, re, glob, json, html

ROOT = os.path.dirname(os.path.abspath(__file__))
SITE = "https://oreumgames.com"

LANG = {
    "ko": dict(
        posts="posts", out="news", section="오름게임즈 인디게임 개발뉴스", lang="ko", locale="ko_KR",
        template=os.path.join(ROOT, "games", "flash", "yut", "index.html"),
        back_href="/games/", back="← 게임 목록", cta="🎮 게임 목록 보기", cta_href="/games/", by="오름게임즈", more="더 읽기 →",
        list_title="오름게임즈 인디게임 개발뉴스 — 설치 없이 하는 인디게임을 만드는 이야기",
        list_desc="한국의 작은 인디게임 스튜디오 오름게임즈의 개발뉴스. 설치 없이 브라우저에서 바로 하는 인디게임을 어떻게 만들고, 무엇을 배우고, 어디에 내는지 기록합니다.",
        list_keywords="인디게임, 인디게임 개발, 인디게임 뉴스, 인디게임 사이트, 웹게임 개발, 오름게임즈",
        home="/", hreflang="ko", upd="최종 업데이트",
    ),
    "en": dict(
        posts="posts-en", out="en/news", section="Oreum Games Indie Dev News", lang="en", locale="en_US",
        template=os.path.join(ROOT, "en", "games", "flash", "yut", "index.html"),
        back_href="/en/games/", back="← All games", cta="🎮 See all games", cta_href="/en/games/", by="Oreum Games", more="Read more →",
        list_title="Oreum Games Indie Dev News — making indie games you play with no install",
        list_desc="Dev news from Oreum Games, a very small indie studio in Korea: how we make browser games that start with no install, what we learn, and where we put them.",
        list_keywords="indie game, indie game dev, indie dev news, browser games, web game development, Oreum Games",
        home="/en/", hreflang="en", upd="Last updated",
    ),
    # 일본어·중국어·포르투갈어·러시아어는 원고가 있는 글만 만든다 (2026-12-06)
    "ja": dict(
        posts="posts-ja", out="ja/news", section="Oreum Games インディーゲーム開発ニュース", lang="ja", locale="ja_JP",
        template=os.path.join(ROOT, "ja", "games", "flash", "yut", "index.html"),
        back_href="/ja/", back="← すべてのゲーム", cta="🎮 ゲーム一覧を見る", cta_href="/ja/", by="Oreum Games", more="続きを読む →",
        list_title="Oreum Games インディーゲーム開発ニュース — インストール不要のインディーゲームを作る話",
        list_desc="韓国の小さなインディーゲームスタジオ Oreum Games の開発ニュース。インストール不要でブラウザですぐ遊べるインディーゲームをどう作り、何を学び、どこに出しているかを記録します。",
        list_keywords="インディーゲーム, インディーゲーム開発, 個人開発, ブラウザゲーム, Oreum Games",
        home="/ja/", hreflang="ja", upd="最終更新",
    ),
    "zh": dict(
        posts="posts-zh", out="zh/news", section="Oreum Games 独立游戏开发新闻", lang="zh-Hans", locale="zh_CN",
        template=os.path.join(ROOT, "zh", "games", "flash", "yut", "index.html"),
        back_href="/zh/", back="← 全部游戏", cta="🎮 查看全部游戏", cta_href="/zh/", by="Oreum Games", more="阅读全文 →",
        list_title="Oreum Games 独立游戏开发新闻 — 做免安装独立游戏的故事",
        list_desc="韩国小型独立游戏工作室 Oreum Games 的开发新闻。记录我们怎么做免安装、打开浏览器就能玩的独立游戏，学到了什么，发布在哪里。",
        list_keywords="独立游戏, 独立游戏开发, 网页游戏, 浏览器游戏, Oreum Games",
        home="/zh/", hreflang="zh-Hans", upd="最后更新",
    ),
    "pt": dict(
        posts="posts-pt", out="pt/news", section="Oreum Games Notícias de Desenvolvimento Indie", lang="pt-BR", locale="pt_BR",
        template=os.path.join(ROOT, "pt", "games", "flash", "yut", "index.html"),
        back_href="/pt/", back="← Todos os jogos", cta="🎮 Ver todos os jogos", cta_href="/pt/", by="Oreum Games", more="Ler mais →",
        list_title="Oreum Games Notícias de Desenvolvimento Indie — como fazemos jogos indie sem instalação",
        list_desc="Notícias de desenvolvimento da Oreum Games, um estúdio indie bem pequeno da Coreia: como fazemos jogos de navegador que abrem sem instalar, o que aprendemos e onde publicamos.",
        list_keywords="jogo indie, desenvolvimento de jogos indie, jogos de navegador, Oreum Games",
        home="/pt/", hreflang="pt-BR", upd="Última atualização",
    ),
    "ru": dict(
        posts="posts-ru", out="ru/news", section="Oreum Games Новости инди-разработки", lang="ru", locale="ru_RU",
        template=os.path.join(ROOT, "ru", "games", "flash", "yut", "index.html"),
        back_href="/ru/", back="← Все игры", cta="🎮 Все игры", cta_href="/ru/", by="Oreum Games", more="Читать дальше →",
        list_title="Oreum Games Новости инди-разработки — как мы делаем инди-игры без установки",
        list_desc="Новости разработки Oreum Games, очень маленькой инди-студии из Кореи: как мы делаем браузерные игры без установки, чему учимся и где их выпускаем.",
        list_keywords="инди-игра, разработка инди-игр, браузерные игры, Oreum Games",
        home="/ru/", hreflang="ru", upd="Последнее обновление",
    ),
}
HREFLANGS = [(k, v["hreflang"]) for k, v in LANG.items()]


def chrome(L):
    s = io.open(L["template"], encoding="utf-8").read()
    header = re.search(r"<header.*?</header>", s, re.S).group(0)
    # 지구본 언어 목록의 주소는 글마다 바꾼다 — 자리표시자로
    for k, hl in HREFLANGS:
        header = re.sub(r'<a href="[^"]*" (lang="[^"]*") hreflang="%s"[^>]*>' % re.escape(hl),
                        lambda m, k=k, hl=hl: '<a href="{HREF_%s}" %s hreflang="%s"{CUR_%s}>' % (k, m.group(1), hl, k), header)
    apps = '<a href="/apps/">APPS</a>' if L["lang"] == "ko" else '<a href="/en/apps/">APPS</a>'
    news = '<a href="/%s/">NEWS</a>' % L["out"]
    if L["lang"] not in ("ko", "en"):   # 다른 언어 틀은 NEWS 가 영문 뉴스로 가 있다 — 뉴스 페이지에서는 그 언어 뉴스로
        header = header.replace('<a href="/en/news/">NEWS</a>', news, 1)
    if news not in header:
        header = header.replace(apps, apps + "\n      " + news, 1)
    footer = re.search(r"<footer.*?</footer>", s, re.S).group(0)
    scripts = "\n".join(re.findall(r'<script[^>]+src="[^"]+"[^>]*></script>', s))
    verif = "\n".join(re.findall(r'<meta name="(?:naver|google)-site-verification"[^>]*/?>', s))
    css = "\n".join(re.findall(r'<link rel="stylesheet" href="[^"]+">', s))
    # 틀 페이지의 style.css 번호가 묵을 수 있어 대문 번호를 따른다
    cur = re.search(r'style\.css\?v=(\d+)', io.open(os.path.join(ROOT, "index.html"), encoding="utf-8").read())
    if cur:
        css = re.sub(r'style\.css\?v=\d+', 'style.css?v=' + cur.group(1), css)
    return header, footer, scripts, verif, css


def langfill(header, L, hrefs):
    # hrefs: 언어 열쇠 → 지구본에서 그 언어를 골랐을 때 갈 주소
    for k, hl in HREFLANGS:
        header = header.replace("{HREF_%s}" % k, hrefs[k]).replace("{CUR_%s}" % k, ' aria-current="page"' if LANG[k] is L else "")
    return header


def lang_hrefs(slug, slugs):
    # 그 글이 있는 언어는 글로, 없으면 그 언어 뉴스 목록으로, 뉴스가 없는 언어는 그 언어 대문으로
    out = {}
    for k, v in LANG.items():
        if slug and slug in slugs[k]:
            out[k] = "/%s/%s/" % (v["out"], slug)
        elif slugs[k]:
            out[k] = "/%s/" % v["out"]
        else:
            out[k] = v["home"]
    return out


def parse(path):
    s = io.open(path, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---\n(.*)", s, re.S)
    meta = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(":")
        meta[k.strip()] = v.strip()
    meta["body"] = m.group(2).strip()
    return meta


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', t)
    return t


def body_html(md):
    out = []
    for block in re.split(r"\n\s*\n", md):
        b = block.strip()
        if not b:
            continue
        m = re.fullmatch(r"!\[([^\]]*)\]\(([^)]+)\)", b)
        if m:   # 사진 한 장 — 가로세로를 적어 두고 늦게 읽는다(글 첫 화면이 가볍게)
            src, wh = m.group(2), ""
            try:
                from PIL import Image
                w, h = Image.open(os.path.join(ROOT, src.split("?")[0].lstrip("/"))).size
                wh = ' width="%d" height="%d"' % (w, h)
            except Exception:
                pass
            out.append('      <figure class="note-fig"><img src="%s" alt="%s"%s loading="lazy" decoding="async"></figure>' % (html.escape(src), html.escape(m.group(1)), wh))
        elif b.startswith("> "):   # 10/20 크게 박는 한 줄(개발일지 2 첫 줄 "개같은 게임 누가 만들었냐")
            out.append('      <p class="note-big">%s</p>' % inline(" ".join(l.strip().lstrip(">").strip() for l in b.splitlines())))
        elif all(l.strip().startswith("* ") for l in b.splitlines()):   # 점 목록
            out.append('      <ul class="note-list">\n%s\n      </ul>' % "\n".join('        <li>%s</li>' % inline(l.strip()[2:].strip()) for l in b.splitlines()))
        elif b.startswith("## "):
            out.append("      <h2>%s</h2>" % inline(b[3:].strip()))
        else:
            out.append('      <p class="gp-body">%s</p>' % inline(" ".join(l.strip() for l in b.splitlines())))
    return "\n".join(out)


HEAD = """<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="keywords" content="{keywords}">
<link rel="canonical" href="{url}">
{alternates}
{verif}
<meta name="theme-color" content="#f8f5ec">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/assets/icon-512.png" type="image/png" sizes="512x512">
<link rel="apple-touch-icon" href="/assets/icon-180.png">
<link rel="manifest" href="/manifest.webmanifest">

<meta property="og:type" content="{ogtype}">
<meta property="og:site_name" content="{site_name}">
<meta property="og:title" content="{ogtitle}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
{ogimage}
<meta property="og:locale" content="{locale}">
<meta name="twitter:card" content="summary_large_image">

{css}
<style>
{style}
</style>
{ld}
</head>

<body>

{header}
"""

ARTICLE_STYLE = """.note-page h1{ font-size:clamp(18px,2.4vw,24px); line-height:1.4; margin:22px 0 0; letter-spacing:-.02em; }
@media (min-width:900px){ .note-page h1{ white-space:nowrap; } }
.note-kicker{ margin:22px 0 0; font-size:clamp(28px,4.6vw,44px); line-height:1.2; letter-spacing:-.01em; color:var(--ink); font-weight:900; padding-bottom:12px; border-bottom:3px solid var(--ink); }
.note-kicker a{ color:inherit; text-decoration:none; }
.note-sub{ margin:10px 0 0; font-size:17px; line-height:1.6; color:var(--ink-2); }
.note-date{ margin:8px 0 22px; font-size:13px; color:var(--muted); }
.note-date.note-upd{ margin-top:-18px; }
.note-page h2{ font-size:21px; margin:30px 0 4px; }
.note-page p > strong:only-child{ font-size:calc(1em + 2pt); }
.note-page .note-big{ margin:26px 0 22px; font-size:clamp(30px,5.2vw,48px); line-height:1.25; font-weight:900; letter-spacing:-.02em; color:var(--ink); }
.note-page .gp-body a{ text-decoration:underline; text-underline-offset:3px; }
.note-page .gp-body a > strong{ color:#2e7d32; font-weight:900; }
.note-page .gp-body a:has(> strong){ color:#2e7d32; }
.note-page .gp-cta{ margin-top:30px; }
.note-page .note-list{ margin:12px 0 14px; padding-left:1.3em; font-size:17px; line-height:1.75; }
.note-page .note-list li{ margin:4px 0; }
.note-fig{ margin:18px 0 4px; }
.note-fig img{ display:block; width:auto; max-width:100%; max-height:560px; height:auto; border-radius:12px; }"""

LIST_STYLE = """.news-h1{ font-size:clamp(30px,5vw,48px); line-height:1.2; font-weight:900; padding-bottom:12px; border-bottom:3px solid var(--ink); }
.news-list{ list-style:none; margin:0; padding:0; }
.news-item{ padding:26px 0 34px; border-bottom:1px solid var(--line); }
.news-item time{ font-size:13px; color:var(--muted); }
.news-title{ font-size:clamp(18px,2.4vw,24px); line-height:1.4; margin:6px 0 0; letter-spacing:-.02em; }
.news-title a{ color:var(--ink); text-decoration:none; }
.news-item .note-sub{ margin:8px 0 14px; font-size:17px; line-height:1.6; color:var(--ink-2); }
.news-item h2:not(.news-title){ font-size:21px; margin:30px 0 4px; }
.news-item .gp-body a{ text-decoration:underline; text-underline-offset:3px; }
.news-item .gp-cta{ margin-top:26px; }
.news-lead{ margin:14px 0 6px; font-size:16px; line-height:1.7; color:var(--ink-2); }
.news-item{ display:flex; gap:22px; align-items:flex-start; }
.news-txt{ flex:1; min-width:0; }
.news-pic{ flex:0 0 200px; margin-top:26px; }
.news-pic img{ display:block; width:200px; height:150px; object-fit:cover; border-radius:10px; }
.news-ex{ margin:0; font-size:16px; line-height:1.75; color:var(--ink-2); }
.news-more{ margin:10px 0 0; font-weight:700; }
.news-more a{ color:var(--ink); text-underline-offset:3px; }
@media (max-width:640px){ .news-item{ flex-direction:column; gap:0; } .news-pic{ flex-basis:auto; width:100%; margin-top:22px; } .news-pic img{ width:100%; height:auto; aspect-ratio:4/3; } }
.note-fig{ margin:18px 0 4px; }
.note-fig img{ display:block; width:auto; max-width:100%; max-height:560px; height:auto; border-radius:12px; }"""

MONTHS_PT = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
MONTHS_RU = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"]
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def kdate(d, lang):
    y, m, dd = d.split("-")
    if lang == "en":
        return "%s %d, %s" % (MONTHS[int(m) - 1], int(dd), y)
    if lang in ("ja", "zh-Hans"):
        return "%s年%d月%d日" % (y, int(m), int(dd))
    if lang == "pt-BR":
        return "%d de %s de %s" % (int(dd), MONTHS_PT[int(m) - 1], y)
    if lang == "ru":
        return "%d %s %s г." % (int(dd), MONTHS_RU[int(m) - 1], y)
    return "%s년 %d월 %d일" % (y, int(m), int(dd))


def alternates(urls):
    # urls: 언어 열쇠 → 그 언어판 주소(있는 것만)
    out = ['<link rel="alternate" hreflang="%s" href="%s">' % (hl, urls[k]) for k, hl in HREFLANGS if k in urls]
    out.append('<link rel="alternate" hreflang="x-default" href="%s">' % (urls.get("ko") or urls.get("en") or list(urls.values())[0]))
    return "\n".join(out)


def updated_line(meta, L):
    # 원고 머리말에 updated: 가 있으면 발행일 아래에 최종 업데이트 줄
    u = meta.get("updated")
    if not u:
        return ""
    word = L["upd"]
    return '\n      <p class="note-date note-upd">%s <time datetime="%s">%s</time></p>' % (word, u, kdate(u, L["lang"]))


DEFAULT_OG = '<meta property="og:image" content="%s/assets/og-image.jpg?v=4">'


def cover_tags(meta):
    # 원고 머리말 cover: 가 있으면 그 사진을 대표 사진으로, 큰 사진 미리보기 허락까지(디스커버용, 2026-11-28)
    c = meta.get("cover")
    if not c:
        return DEFAULT_OG % SITE, SITE + "/assets/og-image.jpg?v=4"
    url = SITE + c
    wh = ""
    try:
        from PIL import Image
        w, h = Image.open(os.path.join(ROOT, c.lstrip("/"))).size
        wh = '\n<meta property="og:image:width" content="%d">\n<meta property="og:image:height" content="%d">' % (w, h)
    except Exception:
        pass
    return ('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">\n'
            '<meta property="og:image" content="%s">%s' % (url, wh)), url


def render_article(meta, L, ch, slugs):
    header, footer, scripts, verif, css = ch
    url = "%s/%s/%s/" % (SITE, L["out"], meta["slug"])
    title_full = meta.get("seo_title") or "%s — %s" % (meta["title"], L["section"])
    urls = {k: "%s/%s/%s/" % (SITE, v["out"], meta["slug"]) for k, v in LANG.items() if meta["slug"] in slugs[k]}
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": meta["title"], "description": meta["desc"],
          "datePublished": meta["date"], "dateModified": meta.get("updated", meta["date"]), "inLanguage": L["lang"], "mainEntityOfPage": url,
          "image": cover_tags(meta)[1],
          "author": {"@type": "Organization", "name": L["by"], "url": SITE + L["home"]},
          "publisher": {"@type": "Organization", "name": L["by"], "url": SITE + "/", "logo": {"@type": "ImageObject", "url": SITE + "/assets/icon-512.png"}}}
    head = HEAD.format(ogimage=cover_tags(meta)[0], lang=L["lang"], title=html.escape(title_full, quote=True), desc=html.escape(meta["desc"], quote=True), keywords=html.escape(meta.get("keywords", ""), quote=True),
                       url=url, alternates=alternates(urls), verif=verif, ogtype="article", site_name=L["by"], ogtitle=html.escape(meta["title"], quote=True), SITE=SITE, locale=L["locale"],
                       css=css, style=ARTICLE_STYLE, ld='<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False),
                       header=langfill(header, L, lang_hrefs(meta["slug"], slugs)))
    body = """
<main id="main">
  <section class="showcase">
    <div class="wrap game-page note-page">
      <a class="backlink" href="%s">%s</a>
      <p class="note-kicker"><a href="/%s/">%s</a></p>
      <h1>%s</h1>
      <p class="note-sub">%s</p>
      <p class="note-date"><time datetime="%s">%s</time> · %s</p>%s

%s
      <p class="gp-cta"><a class="btn btn-primary" href="%s">%s</a></p>
    </div>
  </section>
</main>
""" % (L["back_href"], L["back"], L["out"], L["section"], html.escape(meta["title"], quote=False), inline(meta.get("sub", "")),
       meta["date"], kdate(meta["date"], L["lang"]), L["by"], updated_line(meta, L), body_html(meta["body"]), L["cta_href"], L["cta"])
    return head + body + "\n" + footer + "\n\n" + scripts + "\n</body>\n</html>\n"


def excerpt(md):
    # 목록에 보일 첫 문단(사진·소제목은 건너뛴다)과 첫 사진
    first, img = "", None
    for block in re.split(r"\n\s*\n", md):
        b = block.strip()
        m = re.fullmatch(r"!\[([^\]]*)\]\(([^)]+)\)", b)
        if m:
            img = img or (m.group(2), m.group(1))
        elif b and not b.startswith("## ") and not first:
            first = " ".join(l.strip() for l in b.splitlines())
    first = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", first)   # 목록에서는 링크 없이 글자만
    first = first.replace("**", "")
    return first, img


def render_list(posts, L, ch, slugs):
    # 목록은 제목·날짜·부제·첫 문단·사진 한 장·더 읽기만 — 전문은 글 페이지에만 둔다.
    # 사장님 2026-09-25 "바꿔": 전문을 목록에도 펼치면 같은 글이 두 곳에 있고 목록 주제가 흐려진다(9/22 에는 전문 펼침이었다).
    header, footer, scripts, verif, css = ch
    items, ld_items = [], []
    for i, m in enumerate(posts):
        href = "/%s/%s/" % (L["out"], m["slug"])
        first, img = excerpt(m["body"])
        pic = ('<a class="news-pic" href="%s"><img src="%s" alt="%s" loading="lazy" decoding="async"></a>' % (href, html.escape(img[0]), html.escape(img[1]))) if img else ""
        items.append('        <li class="news-item">%s<div class="news-txt"><time datetime="%s">%s</time><h2 class="news-title"><a href="%s">%s</a></h2><p class="note-sub">%s</p><p class="news-ex">%s</p><p class="news-more"><a href="%s">%s</a></p></div></li>' % (
            pic, m["date"], kdate(m["date"], L["lang"]), href, html.escape(m["title"], quote=False), inline(m.get("sub", "")), html.escape(first, quote=False), href, L["more"]))
        ld_items.append({"@type": "ListItem", "position": i + 1, "url": SITE + href, "name": m["title"]})
    url = "%s/%s/" % (SITE, L["out"])
    urls = {k: "%s/%s/" % (SITE, v["out"]) for k, v in LANG.items() if slugs[k]}
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": L["section"], "description": L["list_desc"], "url": url,
          "mainEntity": {"@type": "ItemList", "itemListElement": ld_items}}
    head = HEAD.format(ogimage=DEFAULT_OG % SITE, lang=L["lang"], title=L["list_title"], desc=L["list_desc"], keywords=L["list_keywords"],
                       url=url, alternates=alternates(urls), verif=verif, ogtype="website", site_name=L["by"], ogtitle=L["section"], SITE=SITE, locale=L["locale"],
                       css=css, style=LIST_STYLE, ld='<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False),
                       header=langfill(header, L, lang_hrefs(None, slugs)))
    body = """
<main id="main">
  <section class="showcase">
    <div class="wrap game-page">
      <a class="backlink" href="%s">%s</a>
      <h1 class="news-h1">%s</h1>
      <ul class="news-list">
%s
      </ul>
      <p class="gp-cta"><a class="btn btn-primary" href="%s">%s</a></p>
    </div>
  </section>
</main>
""" % (L["back_href"], L["back"], L["section"], "\n".join(items), L["cta_href"], L["cta"])
    return head + body + "\n" + footer + "\n\n" + scripts + "\n</body>\n</html>\n"


def write(path, s):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    io.open(tmp, "w", encoding="utf-8", newline="").write(s)
    os.replace(tmp, path)


def main():
    all_posts = {}
    for lang, L in LANG.items():
        posts = [parse(p) for p in sorted(glob.glob(os.path.join(ROOT, "news", L["posts"], "*.md")))]
        posts.sort(key=lambda m: m["date"], reverse=True)
        all_posts[lang] = posts
    # 디스커버 규칙(2026-11-28): 모든 글에 가로 1200px 넘는 대표 사진(cover:)이 있어야 만든다. 없으면 아무것도 쓰지 않고 멈춘다
    bad = []
    for lang, ps in all_posts.items():
        for m in ps:
            c = m.get("cover")
            if not c:
                bad.append("%s %s: 머리말에 cover: 가 없음" % (lang, m["slug"])); continue
            try:
                from PIL import Image
                w = Image.open(os.path.join(ROOT, c.lstrip("/").split("?")[0])).size[0]
                if w < 1200:
                    bad.append("%s %s: 대표 사진 가로 %dpx (1200px 이상이어야 함) %s" % (lang, m["slug"], w, c))
            except Exception:
                bad.append("%s %s: 대표 사진 파일을 못 엶 %s" % (lang, m["slug"], c))
    if bad:
        print("멈춤 — 디스커버 대표 사진 규칙에 걸림. 아무 파일도 쓰지 않았다:")
        for b in bad:
            print("  -", b)
        raise SystemExit(1)
    slugs = {lang: {m["slug"] for m in ps} for lang, ps in all_posts.items()}
    for lang, L in LANG.items():
        if not all_posts[lang]:
            continue
        ch = chrome(L)
        for m in all_posts[lang]:
            n = sum(1 for k in LANG if m["slug"] in slugs[k])
            write(os.path.join(ROOT, *L["out"].split("/"), m["slug"], "index.html"), render_article(m, L, ch, slugs))
            print("글:", "/%s/%s/" % (L["out"], m["slug"]), m["title"], "(%d개 언어)" % n)
        if all_posts[lang]:
            write(os.path.join(ROOT, *L["out"].split("/"), "index.html"), render_list(all_posts[lang], L, ch, slugs))
            print("목록: /%s/  (%d편)" % (L["out"], len(all_posts[lang])))
    print("다음: python make-sitemap.py → 커밋 → 푸시. 색인 요청은 글 주소와 목록 주소만.")


if __name__ == "__main__":
    main()
