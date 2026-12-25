#!/usr/bin/env python3
"""
Soru sayfası üretici — her uygun soruyu /soru/{slug}/index.html olarak üretir.
Çalıştırmak için: python3 tools/soru-sayfa-uret.py
"""

import os
import re
import shutil
import html
import json
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORU_DIR = os.path.join(ROOT, "soru")
JS_DIR = os.path.join(ROOT, "assets", "js")
DOMAIN = "https://ehliyet.digital"

SECTION_URL = {
    "İlk Yardım": "/dersler/ilk-yardim/",
    "Trafik ve Çevre": "/dersler/trafik-ve-cevre/",
    "Araç Tekniği": "/dersler/arac-teknigi/",
    "Trafik Adabı": "/dersler/trafik-adabi/",
}
# Konu bazlı soru dizini sayfaları (tools/konu-sayfa-uret.py üretir)
TOPIC_URL = {
    "İlk Yardım": "/ehliyet-sinav-sorulari/ilk-yardim/",
    "Trafik ve Çevre": "/ehliyet-sinav-sorulari/trafik-ve-cevre/",
    "Araç Tekniği": "/ehliyet-sinav-sorulari/arac-teknigi/",
    "Trafik Adabı": "/ehliyet-sinav-sorulari/trafik-adabi/",
}

# Arama Konsolu'nda gösterimi yüksek ama tıklanmayan sorular için elle yazılmış
# <title> ve meta açıklaması: slug -> (başlık, açıklama). Diğerleri soru kökünden üretilir.
SEO_OZEL = {
    "aksine-bir-isaret-bulunmadikca-otoyolda-minibus-ve": (
        "Otoyolda Minibüs ve Otobüs Azami Hızı Kaç km? (Çıkmış Soru)",
        "Çıkmış soru: aksine bir işaret yoksa otoyolda minibüs ve otobüslerin azami hızı kaç km/sa? Şıkları gör, cevabını kontrol et, benzerlerini deneme sınavında çöz.",
    ),
    "hangisi-servis-veya-tamir-atolyeleri-tarafindan-yapilmalidir": (
        "Hangisi Servis veya Tamir Atölyesinde Yapılmalı? (Çıkmış Soru)",
        "Çıkmış Araç Tekniği sorusu: silecek, antifriz, lastik basıncı, motor yağı; hangisi servise bırakılır? Cevabını kontrol et, benzerlerini deneme sınavında çöz.",
    ),
    # Sınav 1 ve 4'te ilk iki ifadesi aynı, III. ifadesi ve cevabı farklı iki soru:
    # ikisi de ayrı sayfa olarak kalır, başlık ve açıklama farkı gösterir.
    "i-trafikteki-butun-kurallarin-nedenini-ogrenir-ii-arac": (
        "Trafik Adabı: Kural İhlalinin Riskinin Farkındadır (Çıkmış Soru)",
        "Trafik adabına sahip sürücü kuralların nedenini öğrenir ve bir ihlalde canını tehlikeye attığının farkındadır. Hangi ifadeler doğru? Cevap ve açıklaması.",
    ),
    "i-trafikteki-butun-kurallarin-nedenini-ogrenir-ii-arac-2": (
        "Trafik Adabı: Kural İhlalinin Riskinin Farkında Değildir (Çıkmış Soru)",
        "Sürücü kuralların nedenini öğrenir ama ihlalin canını tehlikeye attığının farkında değildir. Hangisi trafik adabına uyar? Cevap ve açıklaması.",
    ),
}

# Aynı sorunun başka bir sınavda tekrar çıkmış hali: sayfası üretilmez, vercel.json asıl
# sayfaya 301 verir. (Eskiden sayfa canonical ile kalıyordu; Google canonical'ı yok sayıp
# kopyayı gösterdi, Ekim 2026.) Yeni bir slug çakışması çıkarsa üretici uyarır: aynı
# soruysa buraya ve vercel.json'a, farklı soruysa SEO_OZEL'e ayırt edici başlıkla eklenir.
KOPYA = {
    "araclarda-emniyet-kemeri-kullaniminin-zorunlu-olmasi-ile-2": "araclarda-emniyet-kemeri-kullaniminin-zorunlu-olmasi-ile",
    "i-orta-refujlere-ve-yol-kenarlarina-dikilen-agaclarin-zarar-2": "i-orta-refujlere-ve-yol-kenarlarina-dikilen-agaclarin-zarar",
    "seyir-halindeyken-aractan-surekli-yakit-kokusu-alinmasi-2": "seyir-halindeyken-aractan-surekli-yakit-kokusu-alinmasi",
    "surucunun-trafik-ortaminda-yaptigi-davranislardan-hangisi-2": "surucunun-trafik-ortaminda-yaptigi-davranislardan-hangisi",
}

TR_MAP = str.maketrans({
    "ş": "s", "Ş": "s",
    "ç": "c", "Ç": "c",
    "ğ": "g", "Ğ": "g",
    "ı": "i", "İ": "i",
    "ö": "o", "Ö": "o",
    "ü": "u", "Ü": "u",
})

LETTER = ["A", "B", "C", "D"]


# ---------------------------------------------------------------------------
# Parsing
# ---------------------------------------------------------------------------

def read_js_file(path):
    """Read a questions JS file and return the raw JS array text."""
    with open(path, "r", encoding="utf-8") as f:
        src = f.read()
    # Strip everything before the opening bracket
    m = re.search(r"window\.QUESTIONS\s*=\s*\[", src)
    if not m:
        return ""
    start = m.end() - 1  # include the [
    return src[start:]


def extract_questions(js_text):
    """Parse JS object array into list of dicts using regex extraction."""
    questions = []
    # Split by top-level object boundaries: { n:...
    # Find each object block
    obj_pattern = re.compile(r"\{\s*n\s*:\s*(\d+)", re.DOTALL)
    positions = [m.start() for m in obj_pattern.finditer(js_text)]

    for i, pos in enumerate(positions):
        end = positions[i + 1] if i + 1 < len(positions) else len(js_text)
        block = js_text[pos:end]

        q = {}

        # n
        m = re.search(r"n\s*:\s*(\d+)", block)
        q["n"] = int(m.group(1)) if m else 0

        # section
        m = re.search(r'section\s*:\s*"([^"]*)"', block)
        q["section"] = m.group(1) if m else ""

        # stem — backtick delimited
        m = re.search(r"stem\s*:\s*`((?:[^`\\]|\\[`\\])*)`", block, re.DOTALL)
        q["stem"] = m.group(1).replace("\\`", "`").replace("\\\\", "\\") if m else ""

        # options — array of backtick strings
        opts_match = re.search(r"options\s*:\s*\[((?:[^\]]*?))\]", block, re.DOTALL)
        if opts_match:
            raw = opts_match.group(1)
            q["options"] = re.findall(r"`((?:[^`\\]|\\[`\\])*)`", raw)
            q["options"] = [o.replace("\\`", "`").replace("\\\\", "\\") for o in q["options"]]
        else:
            q["options"] = []

        # correct
        m = re.search(r"correct\s*:\s*(\d+)", block)
        q["correct"] = int(m.group(1)) if m else 0

        # optionImages
        q["has_option_images"] = "optionImages" in block

        # media: görsel ya da video; sayfada gösterilir (Arama Konsolu'nda en çok
        # tıklanan sorular bunlar, Google görseli sonuç sayfasında veremiyor)
        q["has_media"] = "media:" in block or "media :" in block
        m = re.search(r'media\s*:\s*\{\s*type\s*:\s*"(\w+)"\s*,\s*file\s*:\s*"([^"]+)"', block)
        q["media"] = {"type": m.group(1), "file": m.group(2)} if m else None
        m = re.search(r"caption\s*:\s*`((?:[^`\\]|\\.)*)`", block)
        q["caption"] = m.group(1).strip() if m else ""

        # Mevzuatı değişen çıkmış soruların altında gösterilen açıklama
        m = re.search(r"note\s*:\s*`(Güncel kural:[^`]*)`", block)
        q["guncel"] = m.group(1).strip() if m else ""

        questions.append(q)

    return questions


def should_skip(q):
    """Skip questions where options are just A/B/C/D with optionImages."""
    if not q["has_option_images"]:
        return False
    labels = {"A", "B", "C", "D"}
    if all(o.strip() in labels for o in q["options"]):
        return True
    return False


# ---------------------------------------------------------------------------
# Slug
# ---------------------------------------------------------------------------

def slugify(text, max_len=60):
    """Turkish-safe kebab-case slug."""
    s = text.translate(TR_MAP).lower()
    s = unicodedata.normalize("NFKD", s)
    s = re.sub(r"[^\w\s-]", "", s)
    s = re.sub(r"[\s_]+", "-", s.strip())
    s = re.sub(r"-{2,}", "-", s)
    s = s.strip("-")
    # Truncate at max_len on word boundary
    if len(s) > max_len:
        s = s[:max_len]
        last_dash = s.rfind("-")
        if last_dash > max_len // 2:
            s = s[:last_dash]
    return s


# ---------------------------------------------------------------------------
# HTML generation
# ---------------------------------------------------------------------------

def esc(text):
    return html.escape(text, quote=True)


# <title> en fazla 70 karakter (Bing "Title too long" esigi). Marka eki
# sigiyorsa eklenir, sigmiyorsa atilir; Google site adini zaten ayri gosterir.
MARKA = " | ehliyet.digital"
BASLIK_SINIRI = 70


def sayfa_basligi(metin):
    return metin + MARKA if len(metin + MARKA) <= BASLIK_SINIRI else metin


# Meta açıklaması 70-155 karakter: kısa soru kökü tek başına zayıf bir açıklama
# olduğundan sınav ve konu bilgisiyle tamamlanır; uzun kök kelime sınırında kesilir.
ACIKLAMA_SINIRI = 155


def soru_aciklamasi(kok, konu):
    ek = f" Ehliyet sınavında çıkmış {konu} sorusu: şıklar, doğru cevap ve açıklaması."
    if len(kok) < 70 and len(kok + ek) <= ACIKLAMA_SINIRI:
        return kok + ek
    return truncate(kok, ACIKLAMA_SINIRI)


def truncate(text, max_len):
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= max_len:
        return text
    return text[:max_len - 1].rsplit(" ", 1)[0] + "..."


def generate_page(q, slug, exam_num, prev_slug=None, next_slug=None):
    stem_text = re.sub(r"\s+", " ", q["stem"]).strip()
    section = q["section"]
    title_text = sayfa_basligi(truncate(stem_text, 60))
    desc_text = soru_aciklamasi(stem_text, section)
    if slug in SEO_OZEL:
        title_text = sayfa_basligi(SEO_OZEL[slug][0])
        desc_text = SEO_OZEL[slug][1]
    canonical = f"{DOMAIN}/soru/{KOPYA.get(slug, slug)}/"
    section_url = SECTION_URL.get(section, "/dersler/")
    topic_url = TOPIC_URL.get(section, "/ehliyet-sinav-sorulari/")
    nav_items = ""
    if prev_slug:
        nav_items += f'      <a class="prev" href="/soru/{prev_slug}/">&larr; Önceki soru</a>\n'
    else:
        nav_items += '      <span></span>\n'
    if next_slug:
        nav_items += f'      <a class="next" href="/soru/{next_slug}/">Sonraki soru &rarr;</a>\n'
    correct_idx = q["correct"]
    correct_letter = LETTER[correct_idx] if correct_idx < len(LETTER) else "A"
    guncel_html = f"      <p>{esc(q['guncel'])}</p>\n" if q.get("guncel") else ""
    correct_text = q["options"][correct_idx] if correct_idx < len(q["options"]) else ""

    # Build options HTML
    opts_html = ""
    for i, opt in enumerate(q["options"]):
        letter = LETTER[i] if i < len(LETTER) else str(i + 1)
        cls = ' correct' if i == correct_idx else ''
        opts_html += f'            <div class="sopt{cls}"><span class="sl">{letter})</span> {esc(opt)}</div>\n'

    # JSON-LD
    jsonld = json.dumps({
        "@context": "https://schema.org",
        "@type": "Question",
        "name": truncate(stem_text, 200),
        "text": stem_text,
        "acceptedAnswer": {
            "@type": "Answer",
            "text": correct_text
        },
        "inLanguage": "tr",
        "about": {
            "@type": "Thing",
            "name": section
        },
        **({"image": DOMAIN + q["media"]["file"]} if q.get("media") and q["media"]["type"] == "image" else {}),
    }, ensure_ascii=False, indent=2)

    breadcrumb_ld = json.dumps({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Ana Sayfa", "item": f"{DOMAIN}/"},
            {"@type": "ListItem", "position": 2, "name": "Soru Çöz", "item": f"{DOMAIN}/ehliyet-sinav-sorulari/"},
            {"@type": "ListItem", "position": 3, "name": truncate(stem_text, 60)},
        ]
    }, ensure_ascii=False, indent=2)

    # Stem HTML: preserve line breaks
    stem_html = esc(q["stem"]).replace("\n", "<br>")

    # Soru görseli / videosu
    medya_html = ""
    medya = q.get("media")
    if medya and os.path.exists(os.path.join(ROOT, medya["file"].lstrip("/"))):
        aciklama = re.sub(r"^\[Video\]\s*", "", q.get("caption", "")).strip()
        if medya["type"] == "video":
            medya_html = (f'    <figure class="soru-medya">\n'
                          f'      <video src="{medya["file"]}" controls playsinline preload="metadata" aria-label="{esc(aciklama or stem_text)}"></video>\n'
                          + (f'      <figcaption>Videoda: {esc(aciklama)}</figcaption>\n' if aciklama else "")
                          + '    </figure>\n\n')
        else:
            medya_html = (f'    <figure class="soru-medya">\n'
                          f'      <img src="{medya["file"]}" alt="{esc(aciklama or stem_text)}" decoding="async">\n'
                          + (f'      <figcaption>Görselde: {esc(aciklama)}</figcaption>\n' if aciklama else "")
                          + '    </figure>\n\n')

    return f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="UTF-8">
<link rel="preconnect" href="https://www.gstatic.com" crossorigin>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<title>{esc(title_text)}</title>
<meta name="description" content="{esc(desc_text)}">
<link rel="canonical" href="{canonical}">

<!-- Open Graph -->
<meta property="og:type" content="article">
<meta property="og:site_name" content="Ehliyet Sınavı">
<meta property="og:title" content="{esc(truncate(stem_text, 60))}">
<meta property="og:description" content="{esc(desc_text)}">
<meta property="og:url" content="{canonical}">
<meta property="og:locale" content="tr_TR">
<meta property="og:image" content="{DOMAIN}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="ehliyet.digital — Ehliyet sınavına hazırlık platformu">

<!-- Twitter / X -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(truncate(stem_text, 60))}">
<meta name="twitter:description" content="{esc(desc_text)}">
<meta name="twitter:image" content="{DOMAIN}/og-image.png">
<meta name="twitter:image:alt" content="ehliyet.digital — Ehliyet sınavına hazırlık platformu">

<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin-ext.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/css/fonts.css" as="style" onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="/assets/css/fonts.css"></noscript>
<style>
  :root{{--fg:#08090a;--muted:#6a6f76;--line:#ececec;--bg:#fff}}
  *{{box-sizing:border-box}}
  html{{scroll-behavior:smooth}}
  body{{margin:0;font-family:'Inter','Inter-fallback',-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;
    color:var(--fg);background:#fff;-webkit-font-smoothing:antialiased;display:flex;flex-direction:column;min-height:100vh;letter-spacing:-.011em;line-height:1.75}}
  a{{color:inherit}}

  header{{display:flex;align-items:center;gap:26px;height:64px;
    padding:0 max(28px, calc((100% - 1100px) / 2));border-bottom:1px solid var(--line);
    position:sticky;top:0;background:rgba(255,255,255,.8);backdrop-filter:saturate(180%) blur(10px);z-index:20}}
  .nav{{display:flex;gap:24px}}
  .nav a{{color:var(--muted);text-decoration:none;font-size:14px;font-weight:450;white-space:nowrap}}
  .nav a:hover{{color:var(--fg)}}

  main{{flex:1;max-width:760px;margin:0 auto;padding:52px 24px 96px;width:100%}}

  .breadcrumb{{font-size:13px;color:var(--muted);display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 24px}}
  .breadcrumb a{{color:var(--muted);text-decoration:none}}
  .breadcrumb a:hover{{color:var(--fg);text-decoration:underline;text-underline-offset:3px}}
  .breadcrumb .sep{{color:var(--muted);font-size:11px}}

  h1{{font-size:clamp(22px,4vw,32px);font-weight:600;letter-spacing:-.025em;line-height:1.35;margin:0 0 28px;white-space:pre-line}}

  .soru-opts{{display:flex;flex-direction:column;gap:6px;margin-bottom:16px}}
  .soru-medya{{margin:0 0 24px}}
  .soru-medya img,.soru-medya video{{display:block;max-width:100%;height:auto;max-height:520px;border:1px solid var(--line);border-radius:12px;background:#fafafa}}
  .soru-medya figcaption{{margin-top:8px;font-size:13.5px;color:var(--muted);line-height:1.5}}
  .sopt{{font-size:15px;line-height:1.55;color:#444;padding:6px 10px;border-radius:8px;transition:.12s}}
  .sopt .sl{{font-family:'Geist Mono',monospace;color:var(--muted);margin-right:6px}}
  .sopt.correct{{background:#effaf3;color:#0a7f3f;font-weight:500}}
  .sopt.correct .sl{{color:#0a7f3f}}

  .soru-cevap{{margin:0 0 32px}}
  .soru-cevap summary{{display:inline-block;background:none;border:1px solid var(--line);font-family:inherit;font-size:13px;font-weight:500;color:var(--fg);padding:8px 16px;border-radius:999px;cursor:pointer;list-style:none}}
  .soru-cevap summary::-webkit-details-marker{{display:none}}
  .soru-cevap summary:hover{{border-color:#c8c8c8;background:#fafafa}}
  .soru-cevap p{{margin:10px 0 0;font-size:14px;line-height:1.5;color:#0a7f3f;background:#effaf3;padding:10px 14px;border-radius:10px}}

  .ilgili{{margin-top:8px;padding-top:24px;border-top:1px solid var(--line);font-size:14px;line-height:1.6}}
  .ilgili a{{font-weight:500;text-decoration:none}}
  .ilgili a:hover{{text-decoration:underline;text-underline-offset:3px}}
  .ilgili p{{margin:0 0 8px}}
  .deneme-cta a{{display:inline-block;margin-top:6px;background:#08090a;color:#fff;border-radius:999px;padding:9px 16px;font-size:13.5px;font-weight:500}}
  .deneme-cta a:hover{{background:#26282c;text-decoration:none}}
  .soru-nav{{display:flex;justify-content:space-between;gap:12px;margin-top:24px;padding-top:20px;border-top:1px solid var(--line)}}
  .soru-nav a{{font-size:14px;font-weight:500;text-decoration:none}}
  .soru-nav a:hover{{text-decoration:underline;text-underline-offset:3px}}

  .kaynak{{margin-top:24px;font-size:13px;color:var(--muted);line-height:1.6}}

  .marka{{display:flex;align-items:center;flex-shrink:0;text-decoration:none}}
  .marka img{{width:26px;height:26px;object-fit:contain;display:block}}

  .site-footer{{border-top:1px solid var(--line);background:#fafafa;margin-top:auto;padding:0}}
  .foot-wrap{{max-width:1100px;margin:0 auto;padding:44px 28px 40px;display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr 1fr;gap:40px;align-items:start}}
  .foot-hakkinda{{display:flex;flex-direction:column;align-items:flex-start;gap:16px}}
  .foot-hakkinda p{{margin:0;font-size:14px;color:var(--muted);line-height:1.55;max-width:270px}}
  .foot-col{{display:flex;flex-direction:column;gap:10px}}
  .foot-label{{display:block;margin:0 0 4px;font-family:'Geist Mono',monospace;font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}}
  .foot-col a{{color:var(--fg);font-size:14px;text-decoration:none}}
  .foot-col a:hover{{text-decoration:underline;text-underline-offset:3px}}
  @media(max-width:860px){{.foot-wrap{{grid-template-columns:1fr 1fr;gap:30px}}.foot-hakkinda{{grid-column:1/-1}}}}
  .foot-feedback{{display:inline-flex;align-items:center;gap:9px;border:1px solid var(--line);background:#fff;border-radius:10px;padding:11px 18px;font-size:14px;font-weight:500;color:var(--fg);text-decoration:none;transition:.15s;white-space:nowrap}}
  .foot-feedback:hover{{border-color:#c8c8c8}}
  .foot-feedback svg{{color:var(--muted)}}
  .foot-marka{{display:flex;align-items:center;gap:9px;text-decoration:none;color:var(--fg);font-size:14.5px;font-weight:600;letter-spacing:-.02em;flex-shrink:0}}
  .foot-marka img{{width:22px;height:22px;object-fit:contain;display:block}}

  @media(max-width:640px){{
    header{{padding:0 16px;gap:12px;height:58px}}
    .nav{{gap:14px}}
    .nav a{{font-size:11px}}
    main{{padding:40px 20px 64px}}
    .marka img{{width:22px;height:22px}}
    .foot-wrap{{gap:26px}}
  }}
</style>

<link rel="alternate" type="application/rss+xml" title="ehliyet.digital RSS" href="/feed.xml">
<script type="application/ld+json">
{jsonld}
</script>
<script type="application/ld+json">
{breadcrumb_ld}
</script>
</head>
<body>

  <header>
    <a class="marka" href="/" aria-label="ehliyet.digital"><img src="/assets/img/marka/logo.png" alt="ehliyet.digital" width="26" height="26"></a>
    <nav class="nav" aria-label="Ana navigasyon">
      <a href="/">Ana Sayfa</a>
      <a href="/ehliyet-sinav-sorulari/">Soru Çöz</a>
      <a href="/dersler/">Ders Notları</a>
      <a href="/hap-bilgiler/">Hap Bilgiler</a>
    </nav>
  </header>

  <main>
    <nav class="breadcrumb" aria-label="Gezinme">
      <a href="/">Ana Sayfa</a> <span class="sep">›</span> <a href="/ehliyet-sinav-sorulari/">Soru Çöz</a> <span class="sep">›</span> <span>{esc(truncate(stem_text, 60))}</span>
    </nav>

    <h1>{stem_html}</h1>

{medya_html}    <div class="soru-opts">
{opts_html}    </div>

    <details class="soru-cevap">
      <summary>Cevabı Gör</summary>
      <p><b>Doğru cevap: {correct_letter})</b> {esc(correct_text)}</p>
{guncel_html}    </details>

    <div class="ilgili">
      <p>Bu soru <b>{esc(section)}</b> konusuna aittir.
        <a href="{section_url}">{esc(section)} ders notlarına git &rarr;</a></p>
      <p><a href="{topic_url}">Tüm {esc(section)} soruları &rarr;</a></p>
      <p class="deneme-cta"><a href="/deneme-sinavi/#basla">Gerçek sınav formatında kendini dene: 50 soruluk ücretsiz deneme sınavına başla &rarr;</a></p>
    </div>

    <nav class="soru-nav" aria-label="Önceki / sonraki soru">
{nav_items}    </nav>

    <div class="kaynak">
      <p>Kaynak: MEB MTSK e-sınavı</p>
    </div>
  </main>

  <footer class="site-footer">
    <div class="foot-wrap">
      <div class="foot-hakkinda">
        <a class="foot-marka" href="/">
          <img src="/assets/img/marka/logo.png" alt="ehliyet.digital" width="22" height="22" loading="lazy">
          ehliyet.digital
        </a>
        <p>Sınavdan önce ders notlarını incele, hap bilgileri al ve deneme sınavları ile kendini test et. Ehliyet sınavına kolaylıkla hazırlan.</p>
        <a class="foot-feedback" href="mailto:omerlhn@gmail.com?subject=Ehliyet%20Deneme%20—%20Geri%20Bildirim">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          Geri bildirim gönder
        </a>
        <a class="foot-feedback" href="/topluluk" target="_blank" rel="nofollow noopener" style="margin-top:10px">WhatsApp topluluğuna katıl</a>
      </div>
      <nav class="foot-col" aria-label="Hap Bilgiler">
        <span class="foot-label">Hap Bilgiler</span>
        <a href="/hap-bilgiler/ilk-yardim/">İlk Yardım</a>
        <a href="/hap-bilgiler/trafik-ve-cevre/">Trafik ve Çevre</a>
        <a href="/hap-bilgiler/arac-teknigi/">Araç Tekniği</a>
        <a href="/hap-bilgiler/trafik-adabi/">Trafik Adabı</a>
      </nav>
      <nav class="foot-col" aria-label="Ders Notları">
        <span class="foot-label">Ders Notları</span>
        <a href="/dersler/ilk-yardim/">İlk Yardım</a>
        <a href="/dersler/trafik-ve-cevre/">Trafik ve Çevre</a>
        <a href="/dersler/arac-teknigi/">Araç Tekniği</a>
        <a href="/dersler/trafik-adabi/">Trafik Adabı</a>
      </nav>
      <nav class="foot-col" aria-label="Faydalı Bilgiler">
        <span class="foot-label">Faydalı Bilgiler</span>
        <a href="/ehliyet-sinav-sorulari/">Soru Çöz</a>
        <a href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
        <a href="/ehliyet-sinav-konulari/">Sınav Konuları</a>
        <a href="/direksiyon-sinavi/">Direksiyon Sınavı</a>
        <a href="/ehliyet-fiyatlari/">Ehliyet Fiyatları</a>
        <a href="/direksiyon-sinavi-ucreti/">Direksiyon Sınavı Ücreti</a>
        <a href="/ehliyet-sinav-tarihleri/">Sınav Tarihleri</a>
        <a href="/ehliyet-sinav-sonucu/">Sınav Sonucu</a>
        <a href="/ehliyet-yenileme/">Ehliyet Yenileme</a>
        <a href="/surucu-kursu-fiyatlari/">Kurs Fiyatları</a>
        <a href="/dijital-ehliyet/">Dijital Ehliyet</a>
        <a href="/ehliyet-siniflari/">Ehliyet Sınıfları</a>
        <a href="/ehliyet-yas-hesaplama/">Ehliyet Yaş Hesaplama</a>
        <a href="/ehliyet-sinavi-puan-hesaplama/">Sınav Puanı Hesaplama</a>
        <a href="/ehliyet-icin-gerekli-belgeler/">Gerekli Belgeler</a>
        <a href="/trafik-isaretleri/">Trafik İşaretleri</a>
      </nav>
      <nav class="foot-col" aria-label="Sayfalar">
        <span class="foot-label">Sayfalar</span>
        <a href="/hakkinda/">Hakkında</a>
        <a href="/iletisim/">İletişim</a>
        <a href="/gizlilik/">Gizlilik Politikası</a>
        <a href="/kullanim-sartlari/">Kullanım Şartları</a>
      </nav>
    </div>
  </footer>

  <script src="/assets/js/mobile-nav.js" defer></script>
<!-- Google tag (gtag.js) -->
<script>
window.dataLayer=window.dataLayer||[];function g(){{dataLayer.push(arguments)}}window.gtag=g;g('js',new Date());g('config','G-34HL041XN0');
function loadGA(){{var s=document.createElement('script');s.src='https://www.googletagmanager.com/gtag/js?id=G-34HL041XN0';s.async=true;document.head.appendChild(s)}}
if(typeof requestIdleCallback==='function'){{requestIdleCallback(loadGA)}}else{{setTimeout(loadGA,2500)}}
</script>
</body>
</html>'''


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def main():
    # Delete and recreate /soru/
    if os.path.exists(SORU_DIR):
        shutil.rmtree(SORU_DIR)
    os.makedirs(SORU_DIR, exist_ok=True)

    all_questions = []
    for i in range(1, 5):
        path = os.path.join(JS_DIR, f"questions-{i}.js")
        if not os.path.exists(path):
            print(f"  Uyari: {path} bulunamadi, atlaniyor.")
            continue
        js_text = read_js_file(path)
        questions = extract_questions(js_text)
        for q in questions:
            q["exam"] = i
        all_questions.extend(questions)
        print(f"  questions-{i}.js: {len(questions)} soru okundu")

    # Track slugs to avoid duplicates
    used_slugs = set()
    generated = 0
    skipped = 0

    secilen = []  # (soru, slug) — sıra: sınav 1..4, soru numarası
    for q in all_questions:
        if should_skip(q):
            skipped += 1
            continue

        if not q["stem"].strip():
            skipped += 1
            continue

        if len(q["options"]) < 2:
            skipped += 1
            continue

        slug = slugify(q["stem"])
        if not slug:
            skipped += 1
            continue

        # Handle duplicate slugs
        base_slug = slug
        counter = 2
        while slug in used_slugs:
            slug = f"{base_slug}-{counter}"
            counter += 1
        if slug != base_slug and slug not in KOPYA and slug not in SEO_OZEL:
            print(f"  UYARI: yeni slug cakismasi {slug} — KOPYA ya da SEO_OZEL'e ekle")
        used_slugs.add(slug)
        if slug in KOPYA:
            skipped += 1
            continue
        secilen.append((q, slug))

    for i, (q, slug) in enumerate(secilen):
        prev_slug = secilen[i - 1][1] if i > 0 else None
        next_slug = secilen[i + 1][1] if i + 1 < len(secilen) else None

        # Generate page
        page_html = generate_page(q, slug, q["exam"], prev_slug, next_slug)
        page_dir = os.path.join(SORU_DIR, slug)
        os.makedirs(page_dir, exist_ok=True)
        with open(os.path.join(page_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(page_html)

        generated += 1

    print(f"\n  Toplam soru: {len(all_questions)}")
    print(f"  Atlanan (gorsel tabanli): {skipped}")
    print(f"  Uretilen sayfa: {generated}")


if __name__ == "__main__":
    main()
