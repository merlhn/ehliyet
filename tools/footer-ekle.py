#!/usr/bin/env python3
"""Bütün public sayfaların footer'ını tek kaynaktan yazar. Footer'a bağlantı eklemek ya da
çıkarmak için yalnızca buradaki SUTUNLAR değişir.

İdempotent: eski footer'ı ve stilini silip yeniden yazar. Üreticiler eski footer'ı ya da başka
sayfanınkini kopyalayabilir; bu yüzden zincirin sonunda, banner-ekle ile birlikte çalışır.

Kullanım (depo kökünden):  python3 tools/footer-ekle.py
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
HARIC = (".git", "node_modules", "panel", "tools", "mcp", "docs", "worker")

SUTUNLAR = [
    ("Sınav", [
        ("/ehliyet-sinav-sorulari/", "Soru Çöz"),
        ("/ehliyet-sinav-konulari/", "Sınav Konuları"),
        ("/trafik-isaretleri/", "Trafik İşaretleri"),
        ("/ehliyet-sinav-tarihleri/", "Sınav Tarihleri"),
        ("/ehliyet-sinav-sonucu/", "Sınav Sonucu"),
        ("/ehliyet-sinavi-puan-hesaplama/", "Puan Hesaplama")]),
    ("Ehliyet Alma", [
        ("/ehliyet-nasil-alinir/", "Ehliyet Nasıl Alınır?"),
        ("/ehliyet-icin-gerekli-belgeler/", "Gerekli Belgeler"),
        ("/ehliyet-siniflari/", "Ehliyet Sınıfları"),
        ("/ehliyet-yas-hesaplama/", "Yaş Hesaplama"),
        ("/direksiyon-sinavi/", "Direksiyon Sınavı")]),
    ("Ders Notları", [
        ("/dersler/ilk-yardim/", "İlk Yardım"),
        ("/dersler/trafik-ve-cevre/", "Trafik ve Çevre"),
        ("/dersler/arac-teknigi/", "Araç Tekniği"),
        ("/dersler/trafik-adabi/", "Trafik Adabı")]),
    ("Hap Bilgiler", [
        ("/hap-bilgiler/ilk-yardim/", "İlk Yardım"),
        ("/hap-bilgiler/trafik-ve-cevre/", "Trafik ve Çevre"),
        ("/hap-bilgiler/arac-teknigi/", "Araç Tekniği"),
        ("/hap-bilgiler/trafik-adabi/", "Trafik Adabı")]),
    ("Ücret ve Yenileme", [
        ("/ehliyet-fiyatlari/", "Ehliyet Fiyatları"),
        ("/surucu-kursu-fiyatlari/", "Kurs Fiyatları"),
        ("/direksiyon-sinavi-ucreti/", "Direksiyon Sınavı Ücreti"),
        ("/ehliyet-yenileme/", "Ehliyet Yenileme"),
        ("/dijital-ehliyet/", "Dijital Ehliyet")]),
]
ALT = [("/hakkinda/", "Hakkında"), ("/iletisim/", "İletişim"),
       ("/gizlilik/", "Gizlilik Politikası"), ("/kullanim-sartlari/", "Kullanım Şartları")]

CSS = ('<style id="footer-css">'
       '.site-footer{border-top:1px solid var(--line);background:#fafafa;margin-top:auto;padding:0}'
       '.ft{max-width:1100px;margin:0 auto;padding:36px 28px 24px;font-size:14px;line-height:1.45;color:var(--muted)}'
       '.ft a{color:var(--fg);text-decoration:none}.ft a:hover{text-decoration:underline;text-underline-offset:3px}'
       '.ft-ust{display:flex;align-items:center;gap:16px 24px;padding-bottom:28px}'
       '.ft-ust p{margin:4px 0 0}.ft-ust>div:first-child{margin-right:auto}'
       '.ft .ft-marka{display:inline-flex;align-items:center;gap:9px;font-size:15px;font-weight:600;letter-spacing:-.02em}.ft .ft-marka:hover{text-decoration:none}'
       '.ft-marka img{width:22px;height:22px;object-fit:contain;display:block}'
       '.ft-dugmeler{display:flex;gap:10px;flex-shrink:0}'
       '.ft .ft-dugme{border:1px solid var(--line);background:#fff;border-radius:10px;padding:9px 15px;font-weight:500;white-space:nowrap}.ft .ft-dugme:hover{border-color:#c8c8c8;text-decoration:none}'
       '.ft-sutunlar{display:grid;grid-template-columns:repeat(5,auto);justify-content:space-between;gap:28px 24px;padding:28px 0;border-top:1px solid var(--line)}'
       '.ft-baslik{display:block;margin-bottom:6px;font-size:13px;font-weight:600;color:var(--muted)}'
       '.ft-sutun ul{list-style:none;margin:0;padding:0}.ft-sutun li{margin:0;padding:0}.ft-sutun a{display:inline-block;padding:4px 0}'
       '.ft-alt{display:flex;flex-wrap:wrap;gap:4px 22px;padding-top:18px;border-top:1px solid var(--line);font-size:13px}.ft-alt a{color:var(--muted);padding:4px 0}.ft-alt span{padding:4px 0}'
       '@media(min-width:861px){footer.site-footer{padding-bottom:0}}'
       '@media(max-width:860px){.ft{padding:30px 24px 16px}.ft-ust{flex-direction:column;align-items:flex-start;padding-bottom:24px}'
       '.ft-sutunlar{grid-template-columns:1fr 1fr;justify-content:stretch;padding:24px 0}.ft-sutun:last-child{grid-column:1/-1}.ft-sutun:last-child ul{display:grid;grid-template-columns:1fr 1fr;column-gap:24px}}'
       '@media(max-width:400px){.ft-dugmeler{gap:8px}.ft .ft-dugme{padding:9px 12px;font-size:13.5px}}'
       '</style>')


def sutun(ad, baglar):
    li = "".join(f'<li><a href="{y}">{m}</a></li>' for y, m in baglar)
    return f'        <nav class="ft-sutun" aria-label="{ad}"><span class="ft-baslik">{ad}</span><ul>{li}</ul></nav>\n'


FOOTER = ('<footer class="site-footer">\n    <div class="ft">\n      <div class="ft-ust">\n'
          '        <div><a class="ft-marka" href="/"><img src="/assets/img/marka/logo.png" alt="ehliyet.digital logosu" width="22" height="22" loading="lazy">ehliyet.digital</a>\n'
          '        <p>Ders notları, hap bilgiler ve deneme sınavlarıyla ehliyet sınavına hazırlan.</p></div>\n'
          '        <div class="ft-dugmeler"><a class="ft-dugme" data-feedback href="mailto:omerlhn@gmail.com?subject=Ehliyet%20Deneme%20—%20Geri%20Bildirim">Geri bildirim</a>'
          '<a class="ft-dugme" href="/topluluk" target="_blank" rel="nofollow noopener">WhatsApp topluluğu</a></div>\n      </div>\n'
          '      <div class="ft-sutunlar">\n' + "".join(sutun(a, b) for a, b in SUTUNLAR) + '      </div>\n'
          '      <div class="ft-alt"><span>© ehliyet.digital</span>' + "".join(f'<a href="{y}">{m}</a>' for y, m in ALT) + '</div>\n'
          '    </div>\n  </footer>')

ESKI_FOOTER = re.compile(r'<footer class="site-footer">.*?</footer>', re.S)
ESKI_CSS = re.compile(r'<style id="footer-css">.*?</style>\n?', re.S)
# Önceki tasarımın stilleri (.foot-…) ve onlardan boşalan @media blokları.
FOOT = re.compile(r'[ \t]*\.foot-[^{}<>]*\{[^{}]*\}[ \t]*\n?')
SITE_FOOTER = re.compile(r'[ \t]*\.site-footer\{border-top[^{}]*\}[ \t]*\n?')
BOS_MEDYA = re.compile(r'[ \t]*@media[^{}]*\{\s*\}[ \t]*\n?')

if __name__ == "__main__":
    n = 0
    sayfalar = [p for p in sorted(ROOT.rglob("*.html")) if not any(x in p.relative_to(ROOT).parts for x in HARIC)]
    for p in sayfalar:
        t = p.read_text(encoding="utf-8")
        if not ESKI_FOOTER.search(t):
            continue
        bas, son = ESKI_CSS.sub("", t).split("</head>", 1)
        bas = BOS_MEDYA.sub("", SITE_FOOTER.sub("", FOOT.sub("", bas)))
        # Topluluk butonunun payı (banner-ekle: .site-footer padding-bottom) bu stili ezmeli.
        i = bas.find('<style id="ust-banner-css">')
        i = len(bas) if i < 0 else i
        yeni = bas[:i] + CSS + "\n" + bas[i:] + "</head>" + ESKI_FOOTER.sub(lambda m: FOOTER, son)
        n += 1
        if yeni != t:
            p.write_text(yeni, encoding="utf-8")
    print(f"{n} sayfada footer guncel")
