#!/usr/bin/env python3
"""Giris gerektiren hicbir sayfanin indekslenmedigini dogrular.

Kullanim (depo kokunden):  python3 tools/index-kontrol.py
Cikis kodu 1 ise ihlal var; yayina alinmadan once duzeltilmeli.

Kural: kullanici giris yaptiktan sonra gordugu hicbir sayfa arama
sonuclarinda yer almaz. Uc katman birden saglanmali:

  1. sayfada  <meta name="robots" content="noindex">
  2. robots.txt dizini ENGELLEMEMELI
  3. sitemap.xml icinde adresi bulunmamali

Indekslemeyi durduran sey noindex etiketidir. robots.txt yalnizca taramayi
engeller: engellenen sayfada Google noindex'i goremez ve adresi yine
listeler. Aralik 2026'da 7 panel adresi bu yuzden dizine girdi.
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

# Sayfanin giris gerektirdigini gosteren isaretler. Yeni bir yetki mekanizmasi
# eklenirse buraya da eklenmeli, yoksa kontrol o sayfayi gozden kacirir.
#
# kullaniciDinle tek basina kapi degildir: /deneme-sinavi/ gibi herkese acik
# sayfalar oturumu yalnizca "sonucu kaydet" daveti icin dinler. Kapi, oturum
# yoksa ana sayfaya atan yonlendirmedir; bu yuzden ikisi birlikte aranir.
KAPI_ISARETLERI = ("panel-kabuk.js",)
KAPI_DINLEYICI = "kullaniciDinle"
KAPI_YONLENDIRME = "location.replace('/')"
KAPILI_DIZINLER = ("panel",)

ihlaller = []


def kapili_mi(yol: pathlib.Path, metin: str) -> bool:
    if any(d in yol.relative_to(ROOT).parts for d in KAPILI_DIZINLER):
        return True
    if any(isaret in metin for isaret in KAPI_ISARETLERI):
        return True
    return KAPI_DINLEYICI in metin and KAPI_YONLENDIRME in metin


robots = (ROOT / "robots.txt").read_text(encoding="utf-8")
sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")

kapili_sayfalar = []
for p in sorted(ROOT.rglob("index.html")):
    if ".git" in p.parts or ".claude" in p.parts:
        continue
    metin = p.read_text(encoding="utf-8")
    if not kapili_mi(p, metin):
        continue

    rel = p.relative_to(ROOT)
    kapili_sayfalar.append(rel)

    # 1. noindex etiketi
    if not re.search(r'<meta\s+name="robots"[^>]*noindex', metin):
        ihlaller.append(f"{rel}: noindex etiketi yok")

    # 2. sitemap'te yer almamali
    dizin = rel.parent.as_posix()
    url_yolu = "/" if dizin == "." else f"/{dizin}/"
    if f"<loc>https://ehliyet.digital{url_yolu}</loc>" in sitemap:
        ihlaller.append(f"{rel}: sitemap.xml icinde listelenmis")

# 3. robots.txt kapili dizini engellememeli, yoksa noindex gorulmez
for d in KAPILI_DIZINLER:
    if re.search(rf"^Disallow:\s*/{d}\b", robots, re.M):
        ihlaller.append(f"robots.txt: /{d}/ engelli, Google noindex etiketini goremez")

print(f"giris gerektiren sayfa: {len(kapili_sayfalar)}")
for rel in kapili_sayfalar:
    print(f"  {rel}")

if ihlaller:
    print(f"\n{len(ihlaller)} IHLAL:", file=sys.stderr)
    for i in ihlaller:
        print(f"  - {i}", file=sys.stderr)
    sys.exit(1)

print("\nsorun yok: kapili sayfalarin tamami indekslemeye kapali.")
