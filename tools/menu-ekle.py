#!/usr/bin/env python3
"""Bütün public sayfaların üst menüsüne "Deneme Sınavı" bağlantısını ekler ("Ana Sayfa"dan hemen sonra).

Menü her sayfanın kendi HTML'inde durur; üreticiler ya kendi başlıklarını yazar ya da
başka bir sayfanınkini kopyalar. Bağlantı bu yüzden tek yerden, zincirin sonunda eklenir:
  üreticiler → feed-uret → schema-uret → footer-ekle → menu-ekle → banner-ekle

İdempotent: bağlantı zaten varsa sayfaya dokunulmaz. /panel/ (girişli alan) hariç.

Kullanım (depo kökünden):  python3 tools/menu-ekle.py
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
HARIC = (".git", ".claude", "node_modules", "panel", "tools", "mcp", "docs", "worker")
BAGLANTI = '<a href="/deneme-sinavi/">Deneme Sınavı</a>'
# Menünün ilk bağlantısı ile ikincisi arasındaki boşluk (satır sonu + girinti ya da hiç) korunur.
ILK = re.compile(r'(<nav class="nav"[^>]*>\s*<a href="/">Ana Sayfa</a>)(\s*)(?=<a )')

eklenen = var = 0
for p in sorted(ROOT.rglob("*.html")):
    if any(x in p.relative_to(ROOT).parts for x in HARIC):
        continue
    t = p.read_text(encoding="utf-8")
    m = ILK.search(t)
    if not m:
        continue
    if t.startswith(BAGLANTI, m.end()):
        var += 1
        continue
    p.write_text(t[:m.end()] + BAGLANTI + m.group(2) + t[m.end():], encoding="utf-8")
    eklenen += 1

print(f"{eklenen} sayfaya eklendi, {var} sayfada zaten vardı")
