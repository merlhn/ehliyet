#!/usr/bin/env python3
"""
Ders, hap, soru ve konu soru sayfalarına o konudan 5 soruluk mini test ekler.

1. assets/js/questions-*.js içindeki görselsiz/videosuz soruları konuya göre
   assets/data/mini-test.json'a, tüm soruları "<sınav>-<no>" anahtarıyla
   assets/data/sorular.json'a yazar (panel "Yanlışlarım" bu dosyayı okur).
2. Hedef sayfalara </main> öncesine işaretli bir blok koyar; blok varsa yeniler
   (idempotent). Sorular istemcide assets/js/mini-test.js ile yüklenir.

Hedefler: dersler/<konu>/ ve altındaki dersler, hap-bilgiler/<konu>/ ve altındaki haplar, ehliyet-sinav-sorulari/<konu>/
ve soru/<slug>/ (konusu sayfadaki /ehliyet-sinav-sorulari/<konu>/ bağlantısından okunur).

soru-sayfa-uret, hap-sayfa-uret gibi üreticiler sayfaları yeniden yazdığı için
zincirde onlardan sonra, banner-ekle'den önce çalıştırılır.

Kullanım (depo kökünden):  python3 tools/mini-test-ekle.py
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
KONULAR = {"İlk Yardım": "ilk-yardim", "Trafik ve Çevre": "trafik-ve-cevre",
           "Araç Tekniği": "arac-teknigi", "Trafik Adabı": "trafik-adabi"}
BAS, SON = "<!-- mini-test -->", "<!-- /mini-test -->"
BLOK_DESEN = re.compile(r"[ \t]*" + re.escape(BAS) + r".*?" + re.escape(SON) + r"\n", re.S)


def sorulari_topla():
    veri = {k: [] for k in KONULAR.values()}
    tum = {}
    for yol in sorted(ROOT.glob("assets/js/questions-*.js"), key=lambda p: int(re.search(r"(\d+)", p.name).group(1))):
        n = int(re.search(r"(\d+)", yol.name).group(1))
        metin = yol.read_text(encoding="utf-8")
        for blok in re.split(r"\n\s*\{\s*n:", metin)[1:]:
            no = int(re.match(r"\s*(\d+)", blok).group(1))
            bolum = re.search(r'section:"([^"]+)"', blok).group(1)
            kok = re.search(r"stem:`(.*?)`", blok, re.S).group(1).strip()
            secenek = re.findall(r"`(.*?)`", re.search(r"options:\[(.*?)\]\s*,\s*correct", blok, re.S).group(1), re.S)
            dogru = int(re.search(r"correct:(\d)", blok).group(1))
            assert len(secenek) == 4 and 0 <= dogru < 4, (n, kok[:40])
            gorsel = re.search(r'media:\{type:"image", file:"([^"]+)"', blok)
            tum[f"{n}-{no}"] = {"k": KONULAR[bolum], "s": kok, "o": secenek, "c": dogru, **({"g": gorsel.group(1)} if gorsel else {})}
            # Mevzuatı değişen soru ("Güncel kural:" notu) mini testte açıklamasız görüneceği için alınmaz
            if "media:" not in blok and "optionImages:" not in blok and "Güncel kural:" not in blok:  # şıkları görsel olan soru metinle çözülemez
                veri[KONULAR[bolum]].append({"s": kok, "o": secenek, "c": dogru})
    return veri, tum


def konu_bul(yol, html):
    parca = yol.relative_to(ROOT).parts
    if parca[0] in ("dersler", "hap-bilgiler") and len(parca) in (3, 4) and parca[1] in KONULAR.values():
        return parca[1]
    if parca[0] == "ehliyet-sinav-sorulari" and len(parca) == 3 and parca[1] in KONULAR.values():
        return parca[1]
    if parca[0] == "soru" and len(parca) == 3:
        m = re.search(r'href="/ehliyet-sinav-sorulari/(ilk-yardim|trafik-ve-cevre|arac-teknigi|trafik-adabi)/"', html)
        return m.group(1) if m else None
    return None


def main():
    veri, tum = sorulari_topla()
    hedef = ROOT / "assets/data/mini-test.json"
    hedef.parent.mkdir(exist_ok=True)
    hedef.write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (ROOT / "assets/data/sorular.json").write_text(json.dumps(tum, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("sorular.json:", len(tum), "soru")
    print("mini-test.json:", {k: len(v) for k, v in veri.items()})

    sayac = 0
    for yol in sorted(ROOT.glob("*/**/index.html")):
        html = yol.read_text(encoding="utf-8")
        konu = konu_bul(yol, html)
        if not konu or html.count("</main>") != 1:
            continue
        blok = (f'{BAS}\n    <section class="mini-test" data-konu="{konu}" aria-label="Mini test"></section>\n'
                f'    <script src="/assets/js/mini-test.js" defer></script>\n  {SON}\n  ')
        yeni = BLOK_DESEN.sub("", html).replace("</main>", blok + "</main>", 1)
        if yeni != html:
            yol.write_text(yeni, encoding="utf-8")
        sayac += 1
    print(f"{sayac} sayfada mini test var")


if __name__ == "__main__":
    main()
