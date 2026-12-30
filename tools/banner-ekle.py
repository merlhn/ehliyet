#!/usr/bin/env python3
"""Tüm public sayfalara header'ın üstünde deneme sınavı banner'ı ekler.

Banner Sınav 1'i başlatır (/deneme-sinavi/#basla) ve kaydırınca da üstte sabit kalır. /deneme-sinavi/ ve /panel/
(girişli alan) hariç tutulur.

İdempotent: önceki banner ve stili silinip yeniden eklenir. Üreticiler sayfaları
banner'sız yazar ya da başka sayfanın header'ını kopyalar; bu yüzden zincirin EN
SONUNDA çalışır:  üreticiler → feed-uret → schema-uret → footer-ekle → menu-ekle → banner-ekle → tasarim-ekle

Kullanım (depo kökünden):  python3 tools/banner-ekle.py
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
HARIC = (".git", ".claude", "node_modules", "panel", "tools", "mcp", "docs", "worker", "deneme-sinavi")

# Banner 40px ve sabit; altındaki sabit header, ders sayfasının konu listesi (.toc) ve çapa
# bağlantıları bu pay kadar aşağıda durur.
CSS = ('<style id="ust-banner-css">'
       '.ust-banner{position:sticky;top:0;z-index:30;display:flex;align-items:center;justify-content:center;gap:12px;height:40px;padding:0 16px;box-sizing:border-box;flex-shrink:0;'
       'background:#08090a;color:#fff;font-size:11.9px;line-height:1.35;text-decoration:none;white-space:nowrap}'
       '.ust-banner:focus-visible{outline:2px solid #fff;outline-offset:-4px}'
       '.ust-banner:hover b{text-decoration:underline}'
       '.ust-banner-rozet{background:#16a34a;border-radius:999px;padding:2px 7px;font-size:9.8px;font-weight:600;letter-spacing:.02em}'
       '.ust-banner b{font-weight:600}'
       'html{scroll-padding-top:40px}'
       '@media(min-width:861px){header{top:40px}}'
       '@media(min-width:981px){body .toc{top:104px;max-height:calc(100vh - 104px)}}'
       '@media print{.ust-banner{display:none!important}}'
       '</style>')

BANNER = ('<!-- ust-banner -->\n'
          '<a class="ust-banner" href="/deneme-sinavi/#basla">'
          '<span class="ust-banner-rozet">Ücretsiz</span>'
          '<span>Ehliyet Sınavı Denemesi</span>'
          '<b>Hemen çöz →</b></a>\n'
          '<!-- /ust-banner -->\n')

ESKI_CSS = re.compile(r'<style id="ust-banner-css">.*?</style>\n?', re.S)
ESKI_BANNER = re.compile(r'[ \t]*<!-- ust-banner -->.*?<!-- /ust-banner -->\n?', re.S)
BODY = re.compile(r'<body[^>]*>\n?')

eklenen = temizlenen = 0
for p in sorted(ROOT.rglob("*.html")):
    if any(x in p.relative_to(ROOT).parts for x in HARIC):
        continue
    t = p.read_text(encoding="utf-8")
    yeni = ESKI_BANNER.sub("", ESKI_CSS.sub("", t))
    if "<header" in yeni and "</head>" in yeni and BODY.search(yeni):
        yeni = yeni.replace("</head>", CSS + "\n</head>", 1)
        yeni = BODY.sub(lambda m: m.group(0) + BANNER, yeni, count=1)
        eklenen += 1
    if yeni != t:
        p.write_text(yeni, encoding="utf-8")

# /deneme-sinavi/ header'ı ehliyet-sinav-sorulari'dan kopyalar; kopyalanan banner silinir.
for p in (ROOT / "deneme-sinavi").rglob("*.html"):
    t = p.read_text(encoding="utf-8")
    yeni = ESKI_BANNER.sub("", ESKI_CSS.sub("", t))
    if yeni != t:
        p.write_text(yeni, encoding="utf-8"); temizlenen += 1

print(f"{eklenen} sayfada banner var; deneme-sinavi'dan {temizlenen} kopya temizlendi")
