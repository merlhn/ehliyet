#!/usr/bin/env python3
"""Sınav 7-10: ehliyet.digital'in kendi hazırladığı sorular (çıkmış soru değildir).

Kaynak metinler: sinav-7-8.txt ve sinav-9-10.txt
  #N        sınav no          @IY @TC @AT @TA  bölüm
  ? [t-9] soru metni          köşeli parantez: assets/img/isaretler/<kod>.svg
  + doğru şık   - yanlış şık  (şıklar harflere dengeli dağıtılır)
  = şık / = şık *             sayısal şıklar, sırası korunur; * doğru olan
  ! açıklama

Kullanım: python3 tools/soru-banka/sinav-7-10.py
"""
import json
import pathlib
import random
import re

KOK = pathlib.Path(__file__).resolve().parents[2]
BOLUM = {"IY": ("İlk Yardım", 12), "TC": ("Trafik ve Çevre", 23),
         "AT": ("Araç Tekniği", 9), "TA": ("Trafik Adabı", 6)}


def oku():
    sinav, s, bolum = {}, None, None
    for dosya in ("sinav-7-8.txt", "sinav-9-10.txt"):
        for no, satir in enumerate((KOK / "tools/soru-banka" / dosya).read_text(encoding="utf-8").splitlines(), 1):
            if not satir.strip():
                continue
            tip, metin = satir[0], satir[1:].strip()
            if tip == "#":
                liste = sinav.setdefault(int(metin), [])
            elif tip == "@":
                bolum = BOLUM[metin][0]
            elif tip == "?":
                m = re.match(r"\[([\w-]+)\]\s*(.+)", metin)
                s = {"bolum": bolum, "kok": m[2] if m else metin, "gorsel": m[1] if m else None,
                     "sik": [], "dogru": None, "sirali": False}
                liste.append(s)
            elif tip in "+-":
                if tip == "+":
                    s["dogru"] = len(s["sik"])
                s["sik"].append(metin)
            elif tip == "=":
                s["sirali"] = True
                if metin.endswith("*"):
                    s["dogru"], metin = len(s["sik"]), metin[:-1].strip()
                s["sik"].append(metin)
            elif tip == "!":
                s["not"] = metin
            else:
                raise SystemExit(f"{dosya}:{no} anlaşılmadı: {satir}")
    return sinav


def yaz(no, sorular):
    for ad, adet in BOLUM.values():
        assert sum(s["bolum"] == ad for s in sorular) == adet, (no, ad)
    rnd = random.Random(no * 7919)
    # Sırası sabit şıkların harfleri düşülüp kalanlar dengeli dağıtılır.
    kalan = [13, 13, 12, 12]
    for s in sorular:
        assert len(set(s["sik"])) == 4 and s["dogru"] is not None and s.get("not"), s["kok"]
        if s["sirali"]:
            kalan[s["dogru"]] -= 1
    harfler = [h for h in range(4) for _ in range(kalan[h])]
    rnd.shuffle(harfler)
    out = [f"// Sınav {no} — sorular ehliyet.digital'in kendi hazırladığı sorulardır (çıkmış soru değildir).",
           f"// Üretim: python3 tools/soru-banka/sinav-7-10.py", "// Denetim: python3 tools/soru-kontrol.py", "window.QUESTIONS = ["]
    for n, s in enumerate(sorular, 1):
        sik, d = s["sik"], s["dogru"]
        if not s["sirali"]:
            dogru, diger = sik[d], [x for i, x in enumerate(sik) if i != d]
            rnd.shuffle(diger)
            d = harfler.pop()
            sik = diger[:d] + [dogru] + diger[d:]
        media = ""
        if s["gorsel"]:
            yol = f"assets/img/isaretler/{s['gorsel']}.svg"
            assert (KOK / yol).exists(), yol
            media = f'\n    media:{{type:"image", file:"/{yol}"}}, mediaWidth:"180px",'
        out.append(f'  {{ n:{n}, section:"{s["bolum"]}",{media}\n    stem:`{s["kok"]}`,\n'
                   f'    options:[{", ".join("`"+x+"`" for x in sik)}], correct:{d},\n    note:`{s["not"]}` }},\n')
    out.append("];\n")
    (KOK / f"assets/js/questions-{no}.js").write_text("\n".join(out), encoding="utf-8")


if __name__ == "__main__":
    for no, sorular in oku().items():
        yaz(no, sorular)
        print(f"questions-{no}.js: {len(sorular)} soru")
