#!/usr/bin/env python3
"""/panel/konu-denemesi/index.html'i panel/sinav-1'deki sınav motorundan üretir.

?k=<kategori> ile tüm sınavların o konudaki soruları tek denemede toplanır (süre soru
başına 54 sn, geçme %70). Giriş gerektirir (panel-kabuk.js); sonuç "<Konu> Denemesi"
adıyla panele kaydedilir (?n=10 kısa turu "<Konu> 10 Soru" adıyla), yanlış soruları "Yanlışlarım"a düşer (puan yüzdedir).

Kullanım (depo kökünden):  python3 tools/konu-deneme-uret.py
panel/sinav-1/index.html değiştiğinde tekrar çalıştırılır.
"""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
html = (ROOT / 'panel/sinav-1/index.html').read_text(encoding='utf-8')

def degistir(metin, eski, yeni, adet=1):
    if metin.count(eski) != adet:
        sys.exit(f'BEKLENEN {adet} ESLESME, BULUNAN {metin.count(eski)}: {eski[:70]!r}')
    return metin.replace(eski, yeni)

html = degistir(html, '<title>MTSK E-Sınav Denemesi — Sınav 1</title>', '<title>Konu Denemesi — ehliyet.digital</title>')
html = degistir(html, '<div class="h-title">Sınav 1</div>', '<div class="h-title"></div>')
html = degistir(html, ": '/panel/'\">‹ Çıkış</button>", ": '/panel/?g=sinavlar'\">‹ Çıkış</button>")

# Dört soru dosyası sırayla yüklenir; her biri window.QUESTIONS'ı ezdiği için arada toplanır.
yukle = ''.join(
    f'<script src="/assets/js/questions-{n}.js"></script>\n'
    f'<script>{"window.TUM_SORULAR = [];" if n == 1 else ""}window.TUM_SORULAR.push(...window.QUESTIONS.map(q => ({{...q, sn: {n}}})));</script>\n'
    for n in range(1, 1 + len(list(ROOT.glob("assets/js/questions-*.js")))))
html = degistir(html, '<script src="/assets/js/questions-1.js"></script>\n', yukle)

html = degistir(html, "const Q = window.QUESTIONS;", """const KONULAR = {'ilk-yardim':'İlk Yardım','trafik-ve-cevre':'Trafik ve Çevre','arac-teknigi':'Araç Tekniği','trafik-adabi':'Trafik Adabı'};
const KONU = KONULAR[new URLSearchParams(location.search).get('k')] ? new URLSearchParams(location.search).get('k') : null;
if (!KONU) location.replace('/panel/?g=sinavlar');
// ?n=10: sonraki adım kartının kısa turu. x=1-2: soruları alınmayacak sınavlar.
const TUR = new URLSearchParams(location.search).get('n') === '10';
const SINAV_ADI = KONU ? KONULAR[KONU] + (TUR ? ' 10 Soru' : ' Denemesi') : '';
const Q = KONU ? sorulariSec(window.TUM_SORULAR.filter(q => q.section === KONULAR[KONU])) : [];
function sorulariSec(havuz){
  if (!TUR) return havuz;
  const kimlik = q => q.sn + '-' + q.n, anahtar = 'ehliyet-tur-sorular:' + KONU;
  // Yarım kalan tur aynı sorularla açılır (cevapları sinav-kayit.js saklar).
  try {
    if (localStorage.getItem('ehliyet-suren-sinav:' + SINAV_ADI)) {
      const eski = JSON.parse(localStorage.getItem(anahtar) || '[]').map(k => havuz.find(q => kimlik(q) === k)).filter(Boolean);
      if (eski.length === 10) return eski;
      localStorage.removeItem('ehliyet-suren-sinav:' + SINAV_ADI);
    }
  } catch(_){}
  const haric = (new URLSearchParams(location.search).get('x') || '').split('-').map(Number);
  const secim = havuz.filter(q => !haric.includes(q.sn));
  for (let i = secim.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [secim[i], secim[j]] = [secim[j], secim[i]]; }
  const on = secim.slice(0, 10);
  try { localStorage.setItem(anahtar, JSON.stringify(on.map(kimlik))); } catch(_){}
  return on;
}""")
html = degistir(html, "const PASS_CORRECT = 35;         // 50 soruda geçme (≈70 puan)",
                      "const PASS_CORRECT = Math.ceil(Q.length * 0.7); // yüzde 70")
html = degistir(html, "const SINAV_ADI = 'Sınav 1';", """if (KONU) { document.title = SINAV_ADI + ' — ehliyet.digital'; document.querySelector('.h-title').textContent = SINAV_ADI; }""")
html = degistir(html, "const DURATION = 45*60;          // 45 dakika", "const DURATION = Q.length * 54;  // soru başına 54 sn")
html = degistir(html, "return {correct,wrong,empty,points:correct*2};",
                      "return {correct,wrong,empty,points:Math.round(correct/Q.length*100)};")
html = degistir(html, '<span class="qno">Soru ${q.n}</span>', '<span class="qno">Soru ${cur+1}</span>')

# "50 soru, her soru 2 puan" anlatımı konu denemesine uymaz.
i = html.index('      <p style="color:#444;max-width:660px')
j = html.index('</p>\n', i) + len('</p>\n')
html = html[:i] + html[j:]


html = degistir(html, "kaynak:'panel', konu:''});\n", "kaynak:'panel', konu:KONU});\n")
html = degistir(html, "          kaynak: 'panel',\n          konu: ''\n", "          kaynak: 'panel',\n          konu: KONU\n")
html = degistir(html, "      kaynak: 'panel',\n      konu: ''\n", "      kaynak: 'panel',\n      konu: KONU\n")
html = degistir(html, "  location.href='index.html';\n", "  location.href='/panel/?g=sinavlar';\n")
html = degistir(html, "\nwindow.surenYukle?.();\nstartTimer();\nrender();\n", "\nif (KONU) { window.surenYukle?.(); startTimer(); render(); }\n")

# Kısa turda "Tekrar Başla" yeni 10 soru getirir.
html = degistir(html, "function restart(){\n  window.surenSil?.();\n",
                      "function restart(){\n  window.surenSil?.();\n  if (TUR) { window.SINAV_DEVAM_EDIYOR = false; location.reload(); return; }\n")

hedef = ROOT / 'panel/konu-denemesi/index.html'
hedef.parent.mkdir(exist_ok=True)
hedef.write_text(html, encoding='utf-8')
print('yazildi', hedef.relative_to(ROOT), len(html.splitlines()), 'satir')
