#!/usr/bin/env python3
"""Ortak tasarım dilini (assets/css/tasarim.css) sayfalara bağlar.

Her sayfada: stil bağlantısı head'in sonunda, üst menü ikonlu ve sayılı, bulunulan bölüm
aria-current ile işaretli, body'de şablon sınıfı. Üretici zincirinin EN SONUNDA çalışır:
  … → footer-ekle → menu-ekle → banner-ekle → tasarim-ekle

İdempotent. Kullanım (depo kökünden):  python3 tools/tasarim-ekle.py
"""
import hashlib, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
HARIC = (".git", ".claude", "node_modules", "tools", "mcp", "docs", "worker")
SURUM = hashlib.md5((ROOT / "assets/css/tasarim.css").read_bytes()).hexdigest()[:8]
LINK = f'<link rel="stylesheet" href="/assets/css/tasarim.css?v={SURUM}">\n'
# mobile-nav.js sürümle bağlanır: tarayıcı /assets/ dosyalarını 24 saat sakladığından, sürümsüz bağlantıda
# değişiklik (ör. oyun düğmesi) geri dönen ziyaretçiye geç ulaşır.
NAV = hashlib.md5((ROOT / "assets/js/mobile-nav.js").read_bytes()).hexdigest()[:8]

svg = lambda ic: f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ic}</svg>'
# (adres, ad, ikon, o bölüme sayılan yollar)
MENU = [
    ("/", "Ana Sayfa", '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>', ()),
    ("/deneme-sinavi/", "Deneme Sınavı", '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', ("deneme-sinavi",)),
    ("/ehliyet-sinav-sorulari/", "Soru Çöz", '<circle cx="12" cy="12" r="9"/><path d="M9.2 9.2a2.9 2.9 0 0 1 5.6.9c0 1.9-2.8 2.5-2.8 2.5"/><path d="M12 16.6h.01"/>', ("ehliyet-sinav-sorulari", "soru")),
    ("/dersler/", "Ders Notları", '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>', ("dersler",)),
    ("/hap-bilgiler/", "Hap Bilgiler", '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', ("hap-bilgiler",)),
]
MARKA = '<a class="marka" href="/" aria-label="ehliyet.digital"><img src="/assets/img/marka/logo.png" alt="ehliyet.digital" width="26" height="26"><span>ehliyet.digital</span></a>'


def menu(ilk):
    satir = []
    for adres, ad, ikon, yollar in MENU:
        bu = ilk in yollar or (adres == "/" and ilk == "index.html")
        satir.append(f'      <a href="{adres}"{" aria-current=\"page\"" if bu else ""}>{svg(ikon)}{ad}</a>')
    return '<nav class="nav" aria-label="Ana navigasyon">\n' + "\n".join(satir) + "\n    </nav>"


def sinif(yol, t):
    if yol.parts[0] == "panel":
        return "t-panel" if len(yol.parts) == 2 else "" if "kilavuz" in yol.parts else "t-sinav"
    m = re.search(r"(?:^|[\s}])main\{([^}]*)\}", t, re.M)
    return "t-dar" if m and "max-width:760px" in m[1] else "t-ders" if m and "max-width:960px" in m[1] else ""


n = 0
for p in sorted(ROOT.rglob("*.html")):
    yol = p.relative_to(ROOT)
    if any(x in yol.parts for x in HARIC):
        continue
    t = eski = p.read_text(encoding="utf-8")
    if "</head>" not in t or "<body" not in t:
        continue
    t = re.sub(r'<link rel="stylesheet" href="/assets/css/tasarim\.css[^>]*>\n?', "", t)
    t = t.replace("</head>", LINK + "</head>", 1)
    t = re.sub(r'/assets/js/mobile-nav\.js(?:\?v=[0-9a-f]+)?"', f'/assets/js/mobile-nav.js?v={NAV}"', t)
    t = re.sub(r'<nav class="nav"[^>]*>.*?</nav>', lambda _: menu(yol.parts[0]), t, count=1, flags=re.S)
    t = re.sub(r'(<header>\s*)<a (?:class="marka"|href="/" aria-label="ehliyet\.digital" style=)[^>]*>.*?</a>', lambda m: m[1] + MARKA, t, count=1, flags=re.S)
    s = sinif(yol, t)
    t = re.sub(r'<body(?: class="t-[a-z]+")?', f'<body class="{s}"' if s else "<body", t, count=1)
    if t != eski:
        p.write_text(t, encoding="utf-8")
        n += 1
print(f"{n} sayfa güncellendi (tasarim.css {SURUM})")
