# -*- coding: utf-8 -*-
"""
상단 메뉴 SEARCH 목록 생성기 — oreum-site

쓰는 법 (이 폴더에서):
    python make-search.py

게임·앱 목록 페이지(한·영)의 카드를 읽어 assets/search-index.js 를 만든다.
새 게임 카드를 목록에 넣었으면 이걸 다시 돌리고, assets/search.js 안의 IDX_V 를 하나 올린다(캐시 때문).

한국어 페이지에서는 한국어 카드, 영어 페이지에서는 영어 카드를 보여 준다.
같은 게임의 다른 언어 이름으로도 찾히게 짝(o)을 붙인다. (사장님 2026-09-30 "게임즈 앞에 메뉴로 넣어")
"""
import io, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))

# 목록 페이지, 카드를 읽을 구역(None 이면 페이지 전체)
SOURCES = {
    "ko": [("games/index.html", ["CARDS", "FLASH", "MINI"]), ("apps/index.html", None)],
    "en": [("en/games/index.html", ["CARDS", "FLASH", "MINI"]), ("en/apps/index.html", None)],
    # 중국어·일본어·포르투갈어·러시아어: 그 언어 대문의 게임 카드 + 영어 앱 카드(앱은 번역판이 없다) (2026-11-29)
    "zh": [("zh/index.html", None), ("en/apps/index.html", None)],
    "ja": [("ja/index.html", None), ("en/apps/index.html", None)],
    "pt": [("pt/index.html", None), ("en/apps/index.html", None)],
    "ru": [("ru/index.html", None), ("en/apps/index.html", None)],
}
OTHER = ("zh", "ja", "pt", "ru")

CARD = re.compile(
    r'<a class="mini" href="(?P<u>[^"]+)"[^>]*>.*?<img src="(?P<img>[^"]+)".*?'   # [^>]*: NEW 표시(data-new="…")가 붙은 카드도 읽는다(10/7 피아노 카드가 빠졌다)
    r'<b>(?P<n>.*?)</b>(?:<i>(?P<t>.*?)</i>)?', re.S)


# 카드 이름이 영어뿐이라 한글로 치면 안 나오는 게임에 붙이는 한글 이름. 검색 결과에 이름 옆에 같이 보인다
# (사장님 2026-09-30 "오름길이 검색에 안나오니까 한글이름 오름길로 붙이자")
ALIASES = {
    "/games/oreumkil/": "오름길",
    # 사장님 2026-09-30 "페어붐 슬립캣, 라이프로지스틱스,픽셀,크리스피,싸브도 한글로 소제목에 추가해줘"
    "/games/mini/pairboom/": "페어붐",
    "/games/mini/slip-cat/": "슬립캣",
    "/games/mini/life-logistics/": "라이프로지스틱스",
    "/games/mini/pixl/": "픽셀",
    "/games/mini/crispy/": "크리스피",
    "/games/saab/": "싸브",
    "/games/mini/skijump/": "스키점프",  # 사장님 2026-09-30 "스키점프만 붙여"
}


# 목록에선 한 카드로 묶였지만 검색에선 따로 찾혀야 하는 페이지(2026-10-11, 「각종 서식」 카드에 묶인 계약서·거래명세서)
EXTRA = {"ko": [
    {"u": "/apps/contract/", "n": "계약서 양식", "t": "표준근로계약서 · 부동산 매매계약서", "i": "/assets/contract-cover.webp?v=1"},
    {"u": "/apps/invoice/", "n": "거래명세서", "t": "거래명세표 양식 · 자동 계산 · 두 부 인쇄", "i": "/assets/invoice-cover.webp?v=1"},
    # 「심리테스트」 카드에 묶인 테스트 넷(2026-10-11)
    {"u": "/apps/simri/mbti/", "n": "MBTI테스트", "t": "60문항 · 16가지 성격유형", "i": "/assets/simri-mbti-og.webp?v=1"},
    {"u": "/apps/simri/age/", "n": "정신연령테스트", "t": "20문항으로 보는 내 마음 나이", "i": "/assets/simri-age-og.webp?v=1"},
    {"u": "/apps/simri/love/", "n": "연애테스트", "t": "애착 유형 연애심리테스트", "i": "/assets/simri-love-og.webp?v=1"},
    {"u": "/apps/simri/job/", "n": "직업적성테스트", "t": "홀랜드 6유형 · 나에게 맞는 직업", "i": "/assets/simri-job-og.webp?v=1"},
], "en": [], "zh": [], "ja": [], "pt": [], "ru": []}


def read(path):
    with io.open(os.path.join(HERE, path), encoding="utf-8") as f:
        return f.read()


def block(html, mark):
    m = re.search(r"<!-- %s:start -->(.*?)<!-- %s:end -->" % (mark, mark), html, re.S)
    if not m:
        raise SystemExit("표식을 못 찾음: %s" % mark)
    return m.group(1)


def strip(s):
    return re.sub(r"<[^>]+>", "", s or "").replace("&amp;", "&").strip()


def cards(lang):
    out, seen = [], set()
    for path, marks in SOURCES[lang]:
        html = read(path)
        parts = [block(html, m) for m in marks] if marks else [html]
        for part in parts:
            for m in CARD.finditer(part):
                u = m.group("u")
                if u in seen:
                    continue
                seen.add(u)
                c = {"u": u, "n": strip(m.group("n")), "t": strip(m.group("t")), "i": m.group("img")}
                if lang == "ko" and u in ALIASES:
                    c["a"] = ALIASES[u]
                out.append(c)
    out += [dict(c) for c in EXTRA[lang] if c["u"] not in seen]
    return out


def pair_key(u):
    # 한·영 짝 맞추기: /en 을 떼고, 사주는 한국어가 /saju/ 영어가 /apps/saju/
    k = u.split("?")[0]
    k = re.sub(r"^/(en|zh|ja|pt|ru)/", "/", k)
    k = k.split("play/")[0]
    return "/saju/" if k == "/apps/saju/" else k


def main():
    data = {lang: cards(lang) for lang in SOURCES}
    names = {lang: {pair_key(c["u"]): c["n"] for c in data[lang]} for lang in data}
    for lang, other in (("ko", "en"), ("en", "ko")):
        for c in data[lang]:
            o = names[other].get(pair_key(c["u"]))
            if o and o != c["n"]:
                c["o"] = o
    # 다른 네 언어: 영어·한국어 이름으로 쳐도 찾히게 o 에 둘 다 붙인다(화면엔 안 보임)
    for lang in OTHER:
        for c in data[lang]:
            k = pair_key(c["u"])
            o = " ".join(x for x in (names["en"].get(k), names["ko"].get(k)) if x and x != c["n"])
            if o:
                c["o"] = o
    js = "/* make-search.py 가 만든 파일. 손으로 고치지 말 것 */\nwindow.OREUM_SEARCH=" + \
        json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    tmp = os.path.join(HERE, "assets", "search-index.js.tmp")
    with io.open(tmp, "w", encoding="utf-8", newline="\n") as f:
        f.write(js)
    os.replace(tmp, os.path.join(HERE, "assets", "search-index.js"))
    for lang in data:
        print(lang, len(data[lang]))
        for c in data[lang]:
            print("  ", c["u"], "|", c["n"], "|", c.get("o", ""))


if __name__ == "__main__":
    main()
