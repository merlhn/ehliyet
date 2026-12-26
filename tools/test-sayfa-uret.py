#!/usr/bin/env python3
"""Kendi hazırladığımız testlerin (5 ve sonrası) sayfalarını üretir.

1. /ehliyet-sinav-sorulari/test-N/  — herkese açık: 50 soru, cevaplar ve açıklamalar.
2. /panel/sinav-N/ ve kılavuzu (N >= 7) — panel/sinav-6'nın kopyası, süreli deneme.
3. /ehliyet-sinav-sorulari/ sayfasındaki "cevaplı testler" bağlantıları.

Bu sorular "çıkmış soru" değildir; sayfada öyle adlandırılmaz.

Kullanım (depo kökünden):  python3 tools/test-sayfa-uret.py
Soru bankası değişince çalıştırılır; ardından mini-test-ekle ve sitemap-uret.
"""
import html as H
import importlib.util
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://ehliyet.digital"
YIL = 2026
ILK = 5
HARF = "ABCD"
BOLUMLER = [("İlk Yardım", "ilk-yardim"), ("Trafik ve Çevre", "trafik-ve-cevre"),
            ("Araç Tekniği", "arac-teknigi"), ("Trafik Adabı", "trafik-adabi")]
# Her testin açıklaması farklı olsun diye içinde geçen konular.
KONU = {
    5: "hız sınırları, takip mesafesi, kavşaklar, ışıklar ve temel yaşam desteği",
    6: "geçiş üstünlüğü, otoyol kuralları, kaza sonrası, turnike ve frenler",
    7: "işaret levhaları, fren mesafesi, otoyola giriş, yanıklar ve lastikler",
    8: "dar yolda geçiş, sürücü belgesi, tünel, zehirlenmeler ve motorun parçaları",
    9: "geçme yasağı, sürüş süreleri, alkol sınırı, vücut sistemleri ve akü",
    10: "DUR levhası, sis, bisikletli güvenliği, boğulma ve direksiyon arızaları",
}

spec = importlib.util.spec_from_file_location("konu_sayfa", ROOT / "tools/konu-sayfa-uret.py")
konu_sayfa = importlib.util.module_from_spec(spec)
spec.loader.exec_module(konu_sayfa)


def oku(no):
    metin = (ROOT / f"assets/js/questions-{no}.js").read_text(encoding="utf-8")
    sorular = []
    for blok in re.split(r"\n\s*\{\s*n:", metin)[1:]:
        g = re.search(r'media:\{type:"image", file:"([^"]+)"', blok)
        sorular.append({
            "n": int(re.match(r"\s*(\d+)", blok)[1]),
            "bolum": re.search(r'section:"([^"]+)"', blok)[1],
            "kok": re.search(r"stem:`(.*?)`", blok, re.S)[1].strip(),
            "sik": re.findall(r"`(.*?)`", re.search(r"options:\[(.*?)\]\s*,\s*correct", blok, re.S)[1], re.S),
            "dogru": int(re.search(r"correct:(\d)", blok)[1]),
            "not": re.search(r"note:`(.*?)`", blok, re.S)[1].strip(),
            "gorsel": g and g[1],
        })
    assert len(sorular) == 50, (no, len(sorular))
    return sorular


CSS = """
  /* Test sayfası */
  .soru-gorsel{display:block;width:120px;height:auto;max-height:140px;object-fit:contain;margin:0 0 14px}
  .soru .sopt{display:block;width:100%;text-align:left;background:none;border:0;font-family:inherit}
  .sopt.dogru{background:#effaf3;color:#0a7f3f;font-weight:500}
  .sopt.yanlis{background:#fdf1f1;color:#c72c2c}
  .sopt.dogru .sl,.sopt.yanlis .sl{color:inherit}
  .soru.bitti .sopt{cursor:default}
  .soru.bitti .sopt:not(.dogru):not(.yanlis):hover{background:none}
  .soru-cevap p+p{background:none;color:#444;padding:0 2px}
  .test-nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}
  .test-nav a{display:inline-flex;align-items:center;min-height:36px;border:1px solid var(--line);border-radius:999px;padding:0 14px;font-size:13.5px;text-decoration:none}
  .test-nav a[aria-current]{background:#08090a;color:#fff;border-color:#08090a}
  .test-skor{position:sticky;bottom:12px;width:max-content;max-width:calc(100% - 32px);margin:0 auto 12px;padding:9px 16px;border-radius:999px;background:#08090a;color:#fff;font-size:13.5px;z-index:10}
  .test-skor[hidden]{display:none}
  /* Telefonda bölümler katlanır: ilki açık gelir, başlığa dokununca açılır (sınıfları sayfa sonundaki betik verir). */
  @media(max-width:720px){
    .soru-grup.katlanir>h2{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0;cursor:pointer;font-size:20px}
    .soru-grup.katlanir>h2::after{content:'';flex-shrink:0;width:9px;height:9px;margin:0 6px 0 0;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-135deg)}
    .soru-grup.kapali>h2::after{transform:rotate(45deg);margin-top:-6px}
    .soru-grup.katlanir>.grup-desc{margin-top:8px}
    .soru-grup.kapali>:not(h2){display:none}
    .soru-grup.katlanir{padding:22px 0}
    .test-skor{bottom:76px}  /* sağ alttaki topluluk butonunun üstünde */
  }
"""

JS = """<script>
(function(){
  var dogru=0,yanlis=0,skor=document.getElementById('testSkor');
  // Telefonda bölümler katlanır: ilki (ya da adresteki #hedefin bölümü) açık gelir, bölüm bitince sıradaki açılır.
  var gruplar=[].slice.call(document.querySelectorAll('.icerik .soru-grup'));
  function ac(g,acik){g.classList.toggle('kapali',!acik);g.querySelector('h2').setAttribute('aria-expanded',acik)}
  function hedefGrup(){var h=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));return h&&h.closest('.soru-grup')}
  if(window.matchMedia('(max-width:720px)').matches){
    var hg=hedefGrup();
    gruplar.forEach(function(g,i){
      var b=g.querySelector('h2');
      g.classList.add('katlanir');b.setAttribute('role','button');b.tabIndex=0;
      ac(g,hg?g===hg:i===0);
      b.addEventListener('click',function(){ac(g,g.classList.contains('kapali'))});
      b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();b.click()}});
    });
    if(hg)document.getElementById(decodeURIComponent(location.hash.slice(1))).scrollIntoView();
    window.addEventListener('hashchange',function(){var g=hedefGrup();if(g&&g.classList.contains('kapali')){ac(g,true);document.getElementById(decodeURIComponent(location.hash.slice(1))).scrollIntoView()}});
  }
  document.addEventListener('click',function(e){
    var o=e.target.closest('.soru .sopt');if(!o)return;
    var s=o.closest('.soru');if(s.classList.contains('bitti'))return;
    s.classList.add('bitti');
    var iyi=o.hasAttribute('data-d');
    s.querySelector('.sopt[data-d]').classList.add('dogru');
    if(iyi)dogru++;else{yanlis++;o.classList.add('yanlis')}
    s.querySelector('.soru-cevap').open=true;
    skor.hidden=false;skor.textContent=(dogru+yanlis)+' / 50 soru · '+dogru+' doğru, '+yanlis+' yanlış';
    var g=s.closest('.soru-grup'),n=gruplar[gruplar.indexOf(g)+1];
    if(n&&g.classList.contains('katlanir')&&!g.querySelector('.soru:not(.bitti)'))ac(n,true);
  });
})();
</script>
"""


def soru_html(s):
    d = s["dogru"]
    gorsel = (f'          <img class="soru-gorsel" src="{s["gorsel"]}" alt="{s["n"]}. sorudaki trafik işareti" width="120" height="120" loading="lazy">\n'
              if s["gorsel"] else "")
    siklar = "\n".join(
        f'            <button type="button" class="sopt"{" data-d" if i == d else ""}><span class="sl">{HARF[i]})</span> {H.escape(x, quote=False)}</button>'
        for i, x in enumerate(s["sik"]))
    return f"""        <div class="soru" id="soru-{s['n']}">
          <h3 class="soru-stem"><span class="soru-no">{s['n']}.</span> {H.escape(s['kok'], quote=False)}</h3>
{gorsel}          <div class="soru-opts">
{siklar}
          </div>
          <details class="soru-cevap"><summary>Cevabı Gör</summary><p><b>Doğru cevap: {HARF[d]})</b> {H.escape(s['sik'][d], quote=False)}</p><p>{H.escape(s['not'], quote=False)}</p></details>
        </div>"""


def sayfa(no, sorular, testler, kabuk, banner_css):
    stil, header, footer, ga = kabuk
    url = f"{BASE}/ehliyet-sinav-sorulari/test-{no}/"
    title = f"Ehliyet Sınav Soruları Test {no}: 50 Soru ve Cevapları ({YIL})"
    desc = f"Ehliyet sınavı test {no}: {KONU[no]}. 50 soru, cevapları ve açıklamaları; ücretsiz, girişsiz çöz."
    assert len(desc) <= 165, (no, len(desc))
    h1 = f"Ehliyet Sınav Soruları: Test {no}"
    sema = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": h1, "description": desc, "url": url, "inLanguage": "tr-TR",
         "isPartOf": {"@type": "WebSite", "name": "ehliyet.digital", "url": BASE + "/"}},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Ana Sayfa", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Ehliyet Sınav Soruları", "item": BASE + "/ehliyet-sinav-sorulari/"},
            {"@type": "ListItem", "position": 3, "name": f"Test {no}", "item": url}]}]}
    bolum_html = []
    for ad, slug in BOLUMLER:
        liste = [s for s in sorular if s["bolum"] == ad]
        bolum_html.append(f"""      <section class="soru-grup" id="{slug}">
        <h2>{ad} soruları ({len(liste)})</h2>
        <p class="grup-desc">Konuyu tekrar etmek için: <a href="/dersler/{slug}/">{ad} ders notları</a> · <a href="/ehliyet-sinav-sorulari/{slug}/">çıkmış {ad} soruları</a></p>
""" + "\n".join(map(soru_html, liste)) + "\n      </section>")
    nav = "\n".join(f'        <a href="/ehliyet-sinav-sorulari/test-{t}/"{" aria-current=\"page\"" if t == no else ""}>Test {t}</a>' for t in testler)
    sonraki = testler[(testler.index(no) + 1) % len(testler)]
    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<link rel="preconnect" href="https://www.gstatic.com" crossorigin>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<!-- Open Graph -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="ehliyet.digital">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="tr_TR">
<meta property="og:image" content="{BASE}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="ehliyet.digital — ehliyet sınav soruları test {no}">
<!-- Twitter / X -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{BASE}/og-image.png">
<meta name="twitter:image:alt" content="ehliyet.digital — ehliyet sınav soruları test {no}">
<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin-ext.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/css/fonts.css" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="/assets/css/fonts.css"></noscript>
<link rel="alternate" type="application/rss+xml" title="ehliyet.digital RSS" href="/feed.xml">
{stil.replace("</style>", CSS + "</style>")}
<!-- schema.org — tools/test-sayfa-uret.py tarafından üretilir, elle düzenlenmez -->
<script type="application/ld+json">
{json.dumps(sema, ensure_ascii=False, indent=2)}
</script>
<!-- /schema.org -->
{banner_css}
</head>
<body data-test="{no}">
{header}  <main>
    <div class="hero">
      <nav class="breadcrumb" aria-label="Gezinme">
        <a href="/">Ana Sayfa</a> <span class="sep">›</span> <a href="/ehliyet-sinav-sorulari/">Ehliyet Sınav Soruları</a> <span class="sep">›</span> <span>Test {no}</span>
      </nav>
      <h1>{h1}</h1>
      <p>Gerçek e-sınavın dağılımında 50 soru: 12 İlk Yardım, 23 Trafik ve Çevre, 9 Araç Tekniği, 6 Trafik Adabı. Şıkka dokununca doğru cevap ve açıklaması açılır. Bu testi ehliyet.digital, MEB müfredatına göre hazırladı; sınavda çıkmış sorular için <a href="/ehliyet-sinav-sorulari/">çıkmış sorular</a> sayfasına bak.</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="#ilk-yardim">Teste Başla</a>
        <a class="btn btn-outline btn-lg" href="/panel/sinav-{no}/kilavuz/" rel="nofollow">45 dakika süreyle çöz</a>
      </div>
      <nav class="test-nav" aria-label="Testler">
{nav}
      </nav>
    </div>

    <div class="icerik">
{chr(10).join(bolum_html)}
      <p class="grup-desc" style="margin-top:20px">Trafik işareti görsellerinin kaynağı ve lisansı: <a href="/trafik-isaretleri/">Trafik İşaretleri</a>.</p>
    </div>
    <div class="test-skor" id="testSkor" role="status" hidden></div>

    <section class="cta">
      <div class="cta-inner">
        <h2>Test bitti mi?</h2>
        <p>Sıradaki 50 soruyla devam et ya da gerçek sınav gibi süre tutarak kendini dene.</p>
        <a class="btn btn-primary btn-lg" href="/ehliyet-sinav-sorulari/test-{sonraki}/">Test {sonraki}'{EK[sonraki]} geç</a>
        <p style="margin-top:14px"><a href="/deneme-sinavi/#basla" style="font-size:14px;color:var(--muted)">Süreli deneme sınavına başla →</a></p>
      </div>
    </section>
  </main>
{footer}
  <script src="/assets/js/feedback.js" defer></script>
  <script type="module" src="/assets/js/auth-ui.js"></script>
  <script src="/assets/js/mobile-nav.js" defer></script>
{JS}{ga}</body>
</html>
"""


EK = {5: "e", 6: "ya", 7: "ye", 8: "e", 9: "a", 10: "a"}
BAS, SON = "<!-- CEVAPLI_TESTLER: tools/test-sayfa-uret.py üretir -->", "<!-- /CEVAPLI_TESTLER -->"


def panel(no):
    for alt in ("", "kilavuz/"):
        t = (ROOT / f"panel/sinav-6/{alt}index.html").read_text(encoding="utf-8")
        for eski, yeni in (("Sınav 6", f"Sınav {no}"), ("questions-6.js", f"questions-{no}.js"), ("/panel/sinav-6/", f"/panel/sinav-{no}/")):
            t = t.replace(eski, yeni)
        hedef = ROOT / f"panel/sinav-{no}/{alt}index.html"
        hedef.parent.mkdir(parents=True, exist_ok=True)
        hedef.write_text(t, encoding="utf-8")


def main():
    testler = sorted(n for n in (int(re.search(r"(\d+)", p.name)[1]) for p in ROOT.glob("assets/js/questions-*.js")) if n >= ILK)
    kabuk = konu_sayfa.kabuk()
    pillar = ROOT / "ehliyet-sinav-sorulari/index.html"
    p = pillar.read_text(encoding="utf-8")
    banner_css = re.search(r'<style id="ust-banner-css">.*?</style>', p, re.S)[0]
    for no in testler:
        hedef = ROOT / f"ehliyet-sinav-sorulari/test-{no}/index.html"
        hedef.parent.mkdir(parents=True, exist_ok=True)
        hedef.write_text(sayfa(no, oku(no), testler, kabuk, banner_css), encoding="utf-8")
        if no >= 7:
            panel(no)
        print(f"  test-{no}: tamam")
    blok = (f'{BAS}\n      <p class="grup-desc">Girişsiz, açıklamalı testler: '
            + " · ".join(f'<a href="/ehliyet-sinav-sorulari/test-{t}/">Test {t} soruları ve cevapları</a>' for t in testler)
            + f"</p>\n      {SON}")
    assert BAS in p, "işaretçi yok"
    pillar.write_text(re.sub(re.escape(BAS) + ".*?" + re.escape(SON), lambda m: blok, p, flags=re.S), encoding="utf-8")


if __name__ == "__main__":
    main()
