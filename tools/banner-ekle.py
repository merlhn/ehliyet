#!/usr/bin/env python3
"""Tüm public sayfalara header'ın üstünde sırayla dönen iki banner, sağ alta sabit topluluk butonu ekler.

İlki Sınav 1'i başlatır (/deneme-sinavi/#basla), ikincisi WhatsApp topluluğuna
davet eder (/topluluk; asıl bağlantı worker/index.js'te). /deneme-sinavi/ ve
/panel/ (girişli alan) hariç tutulur.

İdempotent: önceki banner ve stili silinip yeniden eklenir. Üreticiler sayfaları
banner'sız yazar ya da başka sayfanın header'ını kopyalar; bu yüzden zincirin EN
SONUNDA çalışır:  üreticiler → feed-uret → schema-uret → footer-ekle → menu-ekle → banner-ekle

Kullanım (depo kökünden):  python3 tools/banner-ekle.py
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
HARIC = (".git", ".claude", "node_modules", "panel", "tools", "mcp", "docs", "worker", "deneme-sinavi")

# Topluluk banner'ı deneme banner'ının üstünde durur; 10 saniyelik döngünün yarısında
# görünür, yarısında gizlenir (gizliyken tıklanmaz). Üzerine gelince dönüş durur.
CSS = ('<style id="ust-banner-css">'
       '.ust-bannerlar{display:grid;background:#08090a}'
       '.ust-banner{grid-area:1/1;display:flex;align-items:center;justify-content:center;gap:10px;min-height:40px;padding:8px 16px;box-sizing:border-box;'
       'background:#08090a;color:#fff;font-size:13.5px;line-height:1.35;text-decoration:none;text-align:center}'
       '.ust-banner-topluluk{background:#166534;animation:ust-banner-don 10s infinite}'
       '.ust-bannerlar:hover .ust-banner-topluluk,.ust-banner-topluluk:focus-visible{animation-play-state:paused}'
       '.ust-banner:focus-visible{outline:2px solid #fff;outline-offset:-4px}'
       '.ust-banner:focus-visible+.ust-banner-topluluk{animation:none;visibility:hidden}'
       '@keyframes ust-banner-don{0%,47%{opacity:0;visibility:hidden}50%,97%{opacity:1;visibility:visible}100%{opacity:0;visibility:hidden}}'
       '.ust-banner:hover b{text-decoration:underline}'
       '.ust-banner-rozet{background:#16a34a;border-radius:999px;padding:2px 8px;font-size:11.5px;font-weight:600;letter-spacing:.02em;flex-shrink:0}'
       '.ust-banner-topluluk .ust-banner-rozet{background:#fff;color:#166534}'
       '.ust-banner b{font-weight:600;white-space:nowrap}'
       '.ust-banner-kisa{display:none}'
       '@media(max-width:640px){.ust-banner{font-size:12.5px;gap:8px;padding:8px 12px}.ust-banner-uzun{display:none}.ust-banner-kisa{display:inline}}'
       '.topluluk-buton{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:40;'
       'display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 18px 0 14px;box-sizing:border-box;border-radius:999px;'
       'background:#166534;color:#fff;font-size:14.5px;font-weight:600;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.22)}'
       '.topluluk-buton:hover{background:#14532d}'
       '.topluluk-buton:focus-visible{outline:2px solid #fff;outline-offset:-4px}'
       '.site-footer{padding-bottom:88px}'
       '@media print{.ust-bannerlar,.topluluk-buton{display:none!important}}'
       '</style>')

BANNER = ('<!-- ust-banner -->\n'
          '<div class="ust-bannerlar">'
          '<a class="ust-banner" href="/deneme-sinavi/#basla">'
          '<span class="ust-banner-rozet">Ücretsiz</span>'
          '<span class="ust-banner-uzun">Ehliyet deneme sınavı: 50 soru, 45 dakika, gerçek sınav formatı.</span>'
          '<span class="ust-banner-kisa">50 soruluk deneme sınavı.</span>'
          '<b>Hemen çöz →</b></a>'
          '<a class="ust-banner ust-banner-topluluk" href="/topluluk" target="_blank" rel="nofollow noopener">'
          '<span class="ust-banner-rozet">WhatsApp</span>'
          '<span class="ust-banner-uzun">Senin gibi sınava hazırlananlarla tanış, sorunu sor.</span>'
          '<span class="ust-banner-kisa">Sınava birlikte hazırlan.</span>'
          '<b>Topluluğa katıl →</b></a>'
          '</div>\n'
          '<a class="topluluk-buton" href="/topluluk" target="_blank" rel="nofollow noopener">'
          '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
          '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>'
          'Topluluğa katıl</a>\n'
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
