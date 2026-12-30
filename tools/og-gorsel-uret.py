#!/usr/bin/env python3
"""og-image.png (1200x630) uretir — WhatsApp, Facebook, LinkedIn onizlemesi.

Kullanim (depo kokunden):  python3 tools/og-gorsel-uret.py
Gereksinim:                Google Chrome (gorunmez pencerede cizer)

Tasarim siteyle ayni: Onest, siyah (#202123), dugmede sari (#fed60b).

Metin 80px kenar boslugunun icinde tutuluyor: WhatsApp ve bazi istemciler
onizlemeyi kirpabiliyor, kritik icerik kenara yaslanirsa kesiliyor.
Buradaki ifadeler sitenin kendi metinlerinden dogrulanabilir olmali.
"""
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
EN, BOY = 1200, 630
CIKTI = ROOT / "og-image.png"

HTML = f"""<!doctype html><meta charset="utf-8"><style>
@font-face{{font-family:Onest;font-weight:100 900;src:url({(ROOT / 'assets/fonts/onest.woff2').as_uri()})}}
*{{box-sizing:border-box;margin:0}}
body{{width:{EN}px;height:{BOY}px;overflow:hidden;background:#fff;color:#202123;font-family:Onest;position:relative}}
.marka{{position:absolute;left:80px;top:66px;display:flex;align-items:center;gap:16px;font-size:32px;font-weight:600;letter-spacing:-.02em}}
.marka img{{width:68px;height:68px;object-fit:contain}}
h1{{position:absolute;left:80px;top:176px;font-size:84px;line-height:1.1;font-weight:700;letter-spacing:-.035em}}
p{{position:absolute;left:80px;top:384px;font-size:31px;line-height:1.42;color:#6f7785;letter-spacing:-.01em}}
.alt{{position:absolute;left:0;right:0;bottom:0;height:126px;padding:0 80px;background:#202123;color:#fff;display:flex;align-items:center;justify-content:space-between;font-size:28px;font-weight:500}}
.alt b{{padding:15px 28px;border-radius:14px;background:#fed60b;color:#18181a;font-weight:600}}
</style>
<div class="marka"><img src="{(ROOT / 'assets/img/marka/logo.png').as_uri()}">ehliyet.digital</div>
<h1>Ehliyet sınavına<br>ücretsiz hazırlan</h1>
<p>Gerçek sınavı önceden yaşa, eksiğini gör,<br>sınava hazır olduğunu bilerek gir.</p>
<div class="alt"><span>Ücretsiz Ehliyet Sınavı Denemesi</span><b>Hemen çöz →</b></div>"""

with tempfile.TemporaryDirectory() as gecici:
    sayfa = pathlib.Path(gecici) / "og.html"
    sayfa.write_text(HTML, encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                    "--allow-file-access-from-files", "--force-device-scale-factor=1",
                    f"--user-data-dir={gecici}/profil", f"--window-size={EN},{BOY}",
                    "--virtual-time-budget=3000", f"--screenshot={CIKTI}", sayfa.as_uri()],
                   check=True, capture_output=True)

print(f"uretildi: og-image.png  {EN}x{BOY}  {CIKTI.stat().st_size / 1024:.0f} KB")
