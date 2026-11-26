#!/usr/bin/env python3
"""
Soru bankalarını (assets/js/questions-N.js) yayından önce denetler.

Kontroller:
- 50 soru, n alanı 1..50 sıralı
- 5 ve sonraki sınavlarda bölüm dağılımı MEB e-sınavıyla aynı: İlk Yardım 12,
  Trafik ve Çevre 23, Araç Tekniği 9, Trafik Adabı 6 (1-4 MEB'in gerçek sınavlarıdır,
  dağılımları birkaç soru oynar)
- her soruda 4 farklı seçenek, correct 0..3
- cevap harflerinin dağılımı dengeli (her harf 8..18)
- 5 ve sonraki sınavlarda (kendi ürettiğimiz sorular) her soruda açıklama ("note") var
- yeni sınavlarda başka bir soruyla hem kökü çok benzeyen (≥ 0.9) hem cevabı aynı soru yok

Hata varsa çıkış kodu 1'dir. Kullanım (depo kökünden):  python3 tools/soru-kontrol.py
"""
import collections
import difflib
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DAGILIM = {"İlk Yardım": 12, "Trafik ve Çevre": 23, "Araç Tekniği": 9, "Trafik Adabı": 6}


def oku(yol):
    metin = yol.read_text(encoding="utf-8")
    sorular = []
    for blok in re.split(r"\n\s*\{\s*n:", metin)[1:]:
        secenek_blok = re.search(r"options:\[(.*?)\]\s*,\s*correct", blok, re.S).group(1)
        sorular.append({
            "n": int(re.match(r"\s*(\d+)", blok).group(1)),
            "bolum": re.search(r'section:"([^"]+)"', blok).group(1),
            "kok": re.search(r"stem:`(.*?)`", blok, re.S).group(1).strip(),
            "secenek": re.findall(r"`(.*?)`", secenek_blok, re.S),
            "dogru": int(re.search(r"correct:(\d)", blok).group(1)),
            "aciklama": bool(re.search(r"note:`[^`]+`", blok)),
        })
    return sorular


def main():
    hatalar = []
    bankalar = {int(re.search(r"(\d+)", p.name).group(1)): oku(p)
                for p in sorted(ROOT.glob("assets/js/questions-*.js"))}
    for no, sorular in sorted(bankalar.items()):
        ad = f"questions-{no}.js"
        if [s["n"] for s in sorular] != list(range(1, 51)):
            hatalar.append(f"{ad}: soru numaraları 1..50 değil ({len(sorular)} soru)")
        dag = collections.Counter(s["bolum"] for s in sorular)
        if no >= 5 and dag != collections.Counter(DAGILIM):
            hatalar.append(f"{ad}: bölüm dağılımı {dict(dag)}")
        harf = collections.Counter("ABCD"[s["dogru"]] for s in sorular if 0 <= s["dogru"] < 4)
        if no >= 5 and any(not 8 <= harf[h] <= 18 for h in "ABCD"):
            hatalar.append(f"{ad}: cevap dağılımı dengesiz {dict(harf)}")
        for s in sorular:
            yer = f"{ad} soru {s['n']}"
            if len(s["secenek"]) != 4 or len(set(s["secenek"])) != 4:
                hatalar.append(f"{yer}: 4 farklı seçenek yok")
            if not 0 <= s["dogru"] < 4:
                hatalar.append(f"{yer}: correct {s['dogru']}")
            if no >= 5 and not s["aciklama"]:
                hatalar.append(f"{yer}: açıklama yok")
        print(f"{ad}: {len(sorular)} soru, cevaplar {dict(sorted(harf.items()))}")

    tum = [(no, s["n"], s["kok"], s["secenek"][s["dogru"]] if 0 <= s["dogru"] < len(s["secenek"]) else "")
           for no, ss in bankalar.items() for s in ss]
    for i, (no1, n1, k1, c1) in enumerate(tum):
        for no2, n2, k2, c2 in tum[i + 1:]:
            if max(no1, no2) < 5 or c1 != c2:
                continue
            if difflib.SequenceMatcher(None, k1, k2).ratio() >= 0.9:
                hatalar.append(f"benzer soru: {no1}-{n1} ve {no2}-{n2}")

    for h in hatalar:
        print("HATA", h)
    print(f"{len(hatalar)} hata")
    sys.exit(1 if hatalar else 0)


if __name__ == "__main__":
    main()
