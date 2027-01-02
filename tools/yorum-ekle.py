#!/usr/bin/env python3
"""
Öğretici içerik sayfalarının sonuna puan ve yorum alanını ekler (assets/js/yorum.js).

Kapsam: bilgi sayfaları (<article class="doc">; gizlilik, hakkında, iletişim ve kullanım şartları hariç)
ve ders konu sayfaları (dersler/<ders>/<konu>/). Panel sayfalarına eklenmez.
Bilgi sayfasında </article> kapanışından, ders sayfasında </main> kapanışından hemen önce durur.
Tekrar çalıştırılabilir: eski blok silinip yeniden yazılır.

Kullanım (depo kökünden):  python3 tools/yorum-ekle.py
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SURUM = "1"
HARIC = {"gizlilik", "hakkinda", "iletisim", "kullanim-sartlari", "ehliyet-sinavi-uygulamasi"}
BLOK = re.compile(r"[ \t]*<!-- yorum -->.*?<!-- /yorum -->\n", re.S)


def blok(yol, girinti):
    return (f'{girinti}<!-- yorum -->\n'
            f'{girinti}<section class="yorum-alan" data-sayfa="{yol}" aria-label="Puan ve yorumlar"></section>\n'
            f'{girinti}<script src="/assets/js/yorum.js?v={SURUM}" defer></script>\n'
            f'{girinti}<!-- /yorum -->\n')


def kapsamda(goreli):
    p = goreli.split("/")
    if p[-1] != "index.html" or p[0] in HARIC or p[0] == "panel":
        return None
    if p[0] == "dersler":
        return "ders" if len(p) == 4 else None
    return "doc"


def ekle(metin, goreli):
    """Sayfa metnine bloğu ekler; kapsam dışıysa ya da yeri yoksa metni olduğu gibi döndürür."""
    tur = kapsamda(goreli)
    if not tur or (tur == "doc" and '<article class="doc"' not in metin):
        return metin
    metin = BLOK.sub("", metin)
    yol = "/" + goreli[: -len("index.html")]
    kapanis, girinti = ("    </article>\n", "      ") if tur == "doc" else ("  </main>\n", "    ")
    if metin.count(kapanis) != 1:
        return metin
    return metin.replace(kapanis, blok(yol, girinti) + kapanis)


if __name__ == "__main__":
    n = 0
    for f in sorted(ROOT.rglob("index.html")):
        goreli = f.relative_to(ROOT).as_posix()
        if goreli.startswith((".git/", "docs/", "ios/", "node_modules/", ".claude/")):
            continue
        eski = f.read_text(encoding="utf-8")
        yeni = ekle(eski, goreli)
        if yeni != eski:
            f.write_text(yeni, encoding="utf-8")
            n += 1
    print(f"{n} sayfa güncellendi")
