#!/usr/bin/env python3
"""
Ehliyet alma bilgi sayfalarını üretir: yaş hesaplama, sınav puanı hesaplama,
ehliyet sınıfları (hub + sınıf sayfaları) ve gerekli belgeler.

Sayfa iskeleti (head stilleri, header, footer, analytics) /ehliyet-fiyatlari/
sayfasından alınır; içerik bu dosyadaki SAYFALAR listesindedir. Yaş ve deneyim
şartları Karayolları Trafik Yönetmeliği md. 76'dan, harçlar NVİ 2026 başvuru
ücretleri tablosundan alınmıştır (bkz. /ehliyet-fiyatlari/).

Üretimden sonra schema-uret, sitemap-uret, mini-test-ekle ve banner-ekle çalıştırılır.

Kullanım (depo kökünden):  python3 tools/bilgi-sayfa-uret.py
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://ehliyet.digital"
GUNCELLEME = "Kasım 2026"

iskelet = (ROOT / "ehliyet-fiyatlari/index.html").read_text(encoding="utf-8")
# Fiyat sayfasına özgü SSS yapısal verisi, schema-uret bloğu ve banner üretim sırasında çıkarılır;
# schema-uret ve banner-ekle yeni sayfalara kendileri ekler.
iskelet = re.sub(r'<script type="application/ld\+json">\s*\{\s*"@context": "https://schema.org",\s*"@type": "FAQPage".*?</script>\n', "", iskelet, flags=re.S)
iskelet = re.sub(r"<!-- schema.org — .*?<!-- /schema.org -->\n", "", iskelet, flags=re.S)
iskelet = re.sub(r'<style id="ust-banner-css">.*?</style>\n', "", iskelet, flags=re.S)
iskelet = re.sub(r"<!-- ust-banner -->.*?<!-- /ust-banner -->\n", "", iskelet, flags=re.S)
EK_CSS = """  /* Bilgi sayfaları: araç kartı, sonuç kutusu */
  .arac{margin:18px 0 22px;padding:20px;border:1px solid var(--line);border-radius:14px;background:#fafafa}
  .arac label{display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:500;color:var(--fg);max-width:320px}
  .arac input,.arac select{font:inherit;font-size:15px;padding:9px 10px;border:1px solid #d6d8db;border-radius:9px;background:#fff;color:var(--fg)}
  .arac-satir{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px}
  .arac-sonuc{margin-top:16px}
  .arac-sonuc .buyuk{font-size:26px;font-weight:600;letter-spacing:-.02em;color:var(--fg);margin:0 0 4px}
  .durum-evet{color:#166534;font-weight:600}.durum-hayir{color:#9a3412;font-weight:600}
  .ozet{margin:24px 0 8px;padding:18px 22px;border:1px solid var(--line);border-radius:14px;background:#fafafa}
"""
iskelet = iskelet.replace("  /* Özet kutusu ve kaydırılabilir tablo */", EK_CSS + "  /* Özet kutusu ve kaydırılabilir tablo */", 1)

ESKI_T = re.search(r"<title>([^<]*)</title>", iskelet).group(1)
ESKI_D = re.search(r'<meta name="description" content="([^"]*)"', iskelet).group(1)


def tablo(baslik, satirlar):
    h = "<tr>" + "".join(f"<th>{b}</th>" for b in baslik) + "</tr>"
    h += "".join("<tr>" + "".join(f"<td>{h_}</td>" for h_ in s) + "</tr>" for s in satirlar)
    return f'<div class="tbl-kap"><table class="tbl">{h}</table></div>'


SINIFLAR = [  # sınıf, araç, yaş, deneyim, sayfa
    ("M", "Motorlu bisiklet (moped)", "16", "—", None),
    ("A1", "Silindir hacmi 125 cm³'e, gücü 11 kW'a kadar motosiklet", "16", "—", "a1-ehliyet"),
    ("A2", "Gücü 35 kW'ı geçmeyen motosiklet", "18", "—", "a2-ehliyet"),
    ("A", "Tüm motosikletler", "20 (A2 ile 2 yıl) ya da 24", "20 yaşında 2 yıllık A2", "motor-ehliyeti"),
    ("B1", "Dört tekerlekli motosiklet", "16", "—", None),
    ("B", "Otomobil ve kamyonet (azami yüklü ağırlığı 3.500 kg'a kadar)", "18", "—", "b-sinifi-ehliyet"),
    ("BE", "B sınıfı araç ve römork", "18", "B", None),
    ("C1", "Azami yüklü ağırlığı 3.500 – 7.500 kg arası kamyon", "18", "B", None),
    ("C1E", "C1 sınıfı araç ve römork", "18", "C1", None),
    ("C", "Kamyon ve çekici", "21", "B", "c-sinifi-ehliyet"),
    ("CE", "C sınıfı araç ve römork", "21", "C", None),
    ("D1", "Minibüs", "21", "B", None),
    ("D1E", "D1 sınıfı araç ve römork", "21", "D1", None),
    ("D", "Otobüs", "24", "B", None),
    ("DE", "D sınıfı araç ve römork", "24", "D", None),
    ("F", "Lastik tekerlekli traktör", "18", "—", None),
    ("G", "İş makinesi", "18", "—", None),
]


def sinif_hucre(s, sayfa):
    return f'<a class="inline" href="/ehliyet-siniflari/{sayfa}/">{s}</a>' if sayfa else s


SSS_KALIP = '      <h3>{}</h3>\n      <p>{}</p>\n'


def sss(*ciftler):
    return '      <h2>Sık sorulan sorular</h2>\n' + "".join(SSS_KALIP.format(s, c) for s, c in ciftler)


YAS_JS = """      <script>
      (function(){
        var S=[['M',16],['A1',16],['B1',16],['A2',18],['B',18],['BE',18,'B'],['C1',18,'B'],['C1E',18,'C1'],['F',18],['G',18],
               ['A',24,'A2 ile 20'],['C',21,'B'],['CE',21,'C'],['D1',21,'B'],['D1E',21,'D1'],['D',24,'B'],['DE',24,'D']];
        var g=document.getElementById('yDogum'), t=document.getElementById('yTablo'), o=document.getElementById('yOzet');
        function tarih(d){return d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'})}
        function hesapla(){
          if(!g.value){t.innerHTML='';o.textContent='Doğum tarihini gir, her sınıf için ehliyet alabileceğin tarihi gösterelim.';return}
          var d=new Date(g.value+'T00:00:00'), bugun=new Date(); bugun.setHours(0,0,0,0);
          var h='<tr><th>Sınıf</th><th>Yaş şartı</th><th>Bu yaşı dolduracağın tarih</th><th>Durum</th></tr>';
          S.forEach(function(s){
            var y=new Date(d); y.setFullYear(d.getFullYear()+s[1]);
            var kalan=Math.ceil((y-bugun)/864e5);
            var durum=kalan<=0?'<span class="durum-evet">Yaş şartını sağlıyorsun</span>':'<span class="durum-hayir">'+kalan+' gün kaldı</span>';
            var not=s[2]?(s[0]==='A'?' (A2 ile 2 yıl sonra 20)':' + '+s[2]+' sınıfı'):'';
            h+='<tr><td><b>'+s[0]+'</b></td><td>'+s[1]+not+'</td><td>'+tarih(y)+'</td><td>'+durum+'</td></tr>';
          });
          t.innerHTML=h;
          var b=new Date(d); b.setFullYear(d.getFullYear()+18); var kb=Math.ceil((b-bugun)/864e5);
          o.innerHTML=kb<=0?'<span class="durum-evet">B sınıfı (otomobil) ehliyet için yaş şartını sağlıyorsun.</span>'
            :'B sınıfı (otomobil) ehliyet için <b>'+tarih(b)+'</b> tarihinde 18 yaşını dolduruyorsun: <b>'+kb+' gün</b> kaldı.';
        }
        g.addEventListener('input',hesapla); hesapla();
      })();
      </script>"""

PUAN_JS = """      <script>
      (function(){
        var alanlar=['pIlk','pTrafik','pArac','pAdab'], f=document.getElementById('pForm'), s=document.getElementById('pSonuc');
        function hesapla(){
          var d=0; alanlar.forEach(function(id){var e=document.getElementById(id),v=Math.max(0,Math.min(+e.max,parseInt(e.value)||0));d+=v});
          var puan=d*2, gecti=puan>=70;
          s.innerHTML='<p class="buyuk">'+puan+' puan</p><p>'+d+' doğru, '+(50-d)+' yanlış ya da boş. '+
            (gecti?'<span class="durum-evet">Sınavı geçtin.</span>':'<span class="durum-hayir">Geçmek için '+(35-d)+' doğru daha gerekiyor.</span>')+'</p>';
        }
        f.addEventListener('input',hesapla); hesapla();
      })();
      </script>"""


def harc_satiri(sinif):
    return {"A": ("2.239,90 TL", "≈ 2.863 TL"), "B": ("6.754,60 TL", "≈ 8.634 TL"), "C": ("11.271,20 TL", "≈ 14.408 TL")}[sinif]


SAYFALAR = [
    {
        "yol": "ehliyet-yas-hesaplama",
        "baslik": "Ehliyet Yaş Hesaplama 2026: Hangi Ehliyeti Ne Zaman Alırım?",
        "aciklama": "Doğum tarihini gir, B, A1, A2, A, C ve D sınıfı ehliyet için yaş şartını ne zaman dolduracağını gör. Sınıflara göre ehliyet yaşı tablosu ve şartlar.",
        "h1": "Ehliyet Yaş Hesaplama",
        "kirinti": [],
        "govde": f"""      <p class="lead">Doğum tarihini gir; her ehliyet sınıfı için yaş şartını hangi tarihte dolduracağını ve kaç gün kaldığını anında göster. Hesap, Karayolları Trafik Yönetmeliği'ndeki yaş şartlarına göre yapılır.</p>
      <div class="arac">
        <label for="yDogum">Doğum tarihin<input id="yDogum" type="date" max="2026-12-31"></label>
        <div class="arac-sonuc"><p id="yOzet"></p><div class="tbl-kap"><table class="tbl" id="yTablo"></table></div></div>
      </div>
{YAS_JS}
      <h2>Sınıflara göre ehliyet yaşı</h2>
      {tablo(["Sınıf", "Kullanabileceği araç", "Asgari yaş", "Ayrıca gereken belge"], [(sinif_hucre(s, p), a, y, d) for s, a, y, d, p in SINIFLAR])}
      <p>A sınıfı (tüm motosikletler) için iki yol var: en az iki yıldır A2 ehliyeti olanlar 20 yaşında, A2 ehliyeti olmayanlar 24 yaşında alabilir. Römorklu sınıflar (BE, C1E, CE, D1E, DE) ve ağır vasıtalar (C1, C, D1, D) için önce tabloda yazan sınıfın ehliyeti gerekir.</p>
      <h2>Yaş dışındaki şartlar</h2>
      <ul>
        <li><b>Öğrenim:</b> En az ilkokul mezunu olmak.</li>
        <li><b>Sağlık:</b> "Sürücü olur" sağlık raporu almak.</li>
        <li><b>Eğitim ve sınav:</b> Sürücü kursunda teorik ve direksiyon eğitimini tamamlayıp MEB'in e-sınavını ve direksiyon sınavını geçmek.</li>
        <li><b>Adli sicil:</b> Kanunda sayılan suçlardan hüküm giymiş olmamak.</li>
      </ul>
      <p>Belgelerin tam listesi <a class="inline" href="/ehliyet-icin-gerekli-belgeler/">ehliyet için gerekli belgeler</a> sayfasında, sınıfların ayrıntısı <a class="inline" href="/ehliyet-siniflari/">ehliyet sınıfları</a> sayfasında.</p>
      <div class="cta-box">
        <p>Yaşın tutuyorsa sınava şimdiden hazırlan</p>
        <a class="btn btn-primary" href="/deneme-sinavi/?basla=1">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Kaç yaşında ehliyet alınır?", "Otomobil (B sınıfı) ehliyeti için 18 yaşını doldurmak gerekir. Motorlu bisiklet (M), 125 cc'ye kadar motosiklet (A1) ve dört tekerlekli motosiklet (B1) için 16, kamyon (C) ve minibüs (D1) için 21, otobüs (D) için 24 yaş şartı vardır."),
    ("16 yaşında hangi ehliyet alınır?", "16 yaşını dolduran biri M (motorlu bisiklet), A1 (125 cc ve 11 kW'a kadar motosiklet) ve B1 (dört tekerlekli motosiklet) sınıfı ehliyet alabilir."),
    ("A sınıfı motosiklet ehliyeti kaç yaşında alınır?", "En az iki yıldır A2 ehliyeti olanlar 20 yaşında, A2 ehliyeti olmayanlar 24 yaşında A sınıfı ehliyet alabilir."),
    ("Ehliyet yaşı gün olarak mı hesaplanır?", "Evet. Yaş şartı, doğum gününde ilgili yaşın doldurulmasıyla sağlanır. Hesaplayıcı her sınıf için bu tarihi ve kalan gün sayısını gösterir."),
)}""",
    },
    {
        "yol": "ehliyet-sinavi-puan-hesaplama",
        "baslik": "Ehliyet Sınavı Puan Hesaplama: Kaç Doğru ile Geçilir?",
        "aciklama": "Ehliyet e-sınavında doğru sayılarını gir, puanını ve geçip geçmediğini hemen gör. 50 soru, her doğru 2 puan, geçme notu 70: en az 35 doğru gerekir.",
        "h1": "Ehliyet Sınavı Puan Hesaplama",
        "kirinti": [],
        "govde": f"""      <p class="lead">Ehliyet e-sınavında her dersten kaç doğru yaptığını gir; puanını ve sınavı geçip geçmediğini göster. Sınav 50 sorudur, her doğru 2 puandır, yanlış cevap doğruyu götürmez ve geçme notu 70'tir.</p>
      <form class="arac" id="pForm" onsubmit="return false">
        <div class="arac-satir">
          <label for="pIlk">İlk Yardım (12 soru)<input id="pIlk" type="number" inputmode="numeric" min="0" max="12" value="9"></label>
          <label for="pTrafik">Trafik ve Çevre (23 soru)<input id="pTrafik" type="number" inputmode="numeric" min="0" max="23" value="17"></label>
          <label for="pArac">Araç Tekniği (9 soru)<input id="pArac" type="number" inputmode="numeric" min="0" max="9" value="6"></label>
          <label for="pAdab">Trafik Adabı (6 soru)<input id="pAdab" type="number" inputmode="numeric" min="0" max="6" value="5"></label>
        </div>
        <div class="arac-sonuc" id="pSonuc" aria-live="polite"></div>
      </form>
{PUAN_JS}
      <h2>Ehliyet sınavı puanı nasıl hesaplanır?</h2>
      {tablo(["Kural", "Değer"], [("Soru sayısı", "50"), ("Süre", "45 dakika"), ("Her doğru", "2 puan"), ("Yanlış ve boş", "Puan düşürmez"), ("Geçme notu", "70 puan (en az 35 doğru)")])}
      <p>Puan yalnızca toplam doğru sayısına bakılarak hesaplanır; derslere göre ayrı baraj yoktur. Yine de soruların neredeyse yarısı Trafik ve Çevre dersinden geldiği için bu dersteki eksik sonucu en çok etkiler. Soru dağılımı ve konular <a class="inline" href="/ehliyet-sinav-konulari/">ehliyet sınav konuları</a> sayfasında.</p>
      {tablo(["Doğru sayısı", "Puan", "Sonuç"], [(str(d), str(d * 2), "Geçti" if d >= 35 else "Kaldı") for d in (30, 33, 34, 35, 36, 40, 45, 50)])}
      <div class="cta-box">
        <p>Gerçek puanını öğrenmenin en iyi yolu bir deneme çözmek</p>
        <a class="btn btn-primary" href="/deneme-sinavi/?basla=1">50 Soruluk Testi Çöz</a>
        <a class="btn btn-outline" href="/ehliyet-sinav-sorulari/">Tüm Testler</a>
      </div>
{sss(
    ("Ehliyet sınavı kaç doğru ile geçilir?", "50 sorudan en az 35 doğru gerekir. Her doğru 2 puan olduğu için 35 doğru 70 puan eder ve geçme notu 70'tir."),
    ("Yanlış cevap doğruyu götürür mü?", "Hayır. Ehliyet e-sınavında yanlış ve boş cevaplar puanı düşürmez; yalnızca doğru sayısı sayılır."),
    ("Derslere göre baraj var mı?", "Hayır. Sınavda ders bazında baraj yoktur; toplam 70 puan yeterlidir."),
    ("Sınavdan kalırsam ne olur?", "E-sınava yeniden girmek için sınav ücretini tekrar ödersin. Tutarlar ve sınav hakları ehliyet fiyatları sayfasında anlatılıyor."),
)}""",
    },
    {
        "yol": "ehliyet-siniflari",
        "baslik": "Ehliyet Sınıfları 2026: Hangi Ehliyet Hangi Aracı Kullanır?",
        "aciklama": "Ehliyet sınıfları ve kullanabildiği araçlar: M, A1, A2, A, B1, B, BE, C1, C, D1, D, F, G. Her sınıf için yaş şartı, harç ve hangi ehliyetin gerektiği.",
        "h1": "Ehliyet Sınıfları",
        "kirinti": [],
        "govde": f"""      <p class="lead">Türkiye'de 17 sürücü belgesi sınıfı var. Her sınıf belirli araçları kullanma yetkisi verir; yaş şartı, gereken önceki ehliyet ve harç sınıfa göre değişir. En çok alınan sınıf otomobil için <a class="inline" href="/ehliyet-siniflari/b-sinifi-ehliyet/">B sınıfı ehliyettir</a>.</p>
      <h2>Ehliyet sınıfları tablosu</h2>
      {tablo(["Sınıf", "Kullanabileceği araç", "Asgari yaş", "Önce gereken ehliyet"], [(sinif_hucre(s, p), a, y, d) for s, a, y, d, p in SINIFLAR])}
      <p>Yaş ve deneyim şartları Karayolları Trafik Yönetmeliği'nin 76. maddesine göredir. Doğum tarihine göre hesap için <a class="inline" href="/ehliyet-yas-hesaplama/">ehliyet yaş hesaplama</a> aracını kullan.</p>
      <h2>Motosiklet ehliyetleri: M, A1, A2, A</h2>
      <p>Motosiklet sınıfları motor gücüne göre ayrılır. 125 cc'ye kadar motosiklet için A1, 35 kW'a kadar motosiklet için A2, tüm motosikletler için A sınıfı gerekir. Karşılaştırma ve fiyatlar <a class="inline" href="/ehliyet-siniflari/motor-ehliyeti/">motor ehliyeti</a> sayfasında.</p>
      <h2>Otomobil ve hafif ticari: B, BE, B1</h2>
      <p>B sınıfı, azami yüklü ağırlığı 3.500 kg'ı geçmeyen otomobil ve kamyonetleri kapsar. Ağır römork çekmek için BE gerekir. B1 dört tekerlekli motosikletler içindir.</p>
      <h2>Ağır vasıta: C1, C, D1, D</h2>
      <p>Kamyon için C1 (3.500 – 7.500 kg) ya da <a class="inline" href="/ehliyet-siniflari/c-sinifi-ehliyet/">C sınıfı</a>, minibüs için D1, otobüs için D sınıfı gerekir. Bu sınıflar için önce B ehliyeti şarttır. Ticari amaçla kullanımda ayrıca mesleki yeterlilik belgesi istenir.</p>
      <h2>Sınıfa göre harç (2026)</h2>
      {tablo(["Sınıf grubu", "Harç 2026", "Harç 2027"], [("A1, A2, A, F", *harc_satiri("A")), ("B", *harc_satiri("B")), ("B1, BE, C1, C1E, C, CE, D1, D1E, D, DE, G, M", *harc_satiri("C"))])}
      <p>Değerli kağıt ve vakıf bedeliyle birlikte tüm kalemler <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a> sayfasında.</p>
      <div class="cta-box">
        <p>Hangi sınıfı alırsan al, teorik sınav aynı: 50 soru</p>
        <a class="btn btn-primary" href="/deneme-sinavi/?basla=1">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-sinav-sorulari/">Soru Çöz</a>
      </div>
{sss(
    ("Kaç çeşit ehliyet var?", "Türkiye'de 17 sürücü belgesi sınıfı vardır: M, A1, A2, A, B1, B, BE, C1, C1E, C, CE, D1, D1E, D, DE, F ve G."),
    ("B sınıfı ehliyet hangi araçları kullanır?", "B sınıfı ehliyet, azami yüklü ağırlığı 3.500 kg'ı geçmeyen otomobil ve kamyonetleri kullanma yetkisi verir."),
    ("Motor ehliyeti hangi sınıf?", "Motosiklet için A1 (125 cc'ye kadar), A2 (35 kW'a kadar) ve A (tüm motosikletler) sınıfları vardır. Motorlu bisiklet (moped) için M sınıfı yeterlidir."),
    ("Kamyon ehliyeti için önce B ehliyeti gerekir mi?", "Evet. C1, C, D1 ve D sınıfı ehliyet almak için önce B sınıfı ehliyet sahibi olmak gerekir."),
)}""",
    },
    {
        "yol": "ehliyet-siniflari/b-sinifi-ehliyet",
        "baslik": "B Sınıfı Ehliyet 2026: Hangi Araçlar, Yaş, Fiyat ve Sınav",
        "aciklama": "B sınıfı ehliyet nedir, hangi araçları kullanır? 18 yaş şartı, 2026 harcı 6.754,60 TL, toplam fiyat, e-sınav ve direksiyon sınavı, ehliyetin geçerlilik süresi.",
        "h1": "B Sınıfı Ehliyet",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">B sınıfı ehliyet, Türkiye'de en çok alınan sürücü belgesidir: otomobil ve hafif ticari araç kullanmak için gerekir. Bu sayfada B ehliyetinin kapsadığı araçlar, şartlar, 2026 ve 2027 ücretleri ve sınav süreci var.</p>
      <h2>B sınıfı ehliyet hangi araçları kullanır?</h2>
      <p>B sınıfı, azami yüklü ağırlığı <b>3.500 kg'ı geçmeyen</b> otomobil ve kamyonetleri kullanma yetkisi verir. Daha ağır römork çekmek için BE, kamyon için C1 ya da C sınıfı gerekir.</p>
      <h2>B sınıfı ehliyet şartları</h2>
      <ul>
        <li><b>Yaş:</b> 18 yaşını doldurmuş olmak (<a class="inline" href="/ehliyet-yas-hesaplama/">yaş hesaplama</a>).</li>
        <li><b>Öğrenim:</b> En az ilkokul mezunu olmak.</li>
        <li><b>Sağlık:</b> "Sürücü olur" sağlık raporu.</li>
        <li><b>Kurs ve sınav:</b> Sürücü kursunda eğitimi tamamlayıp e-sınavı ve direksiyon sınavını geçmek.</li>
      </ul>
      <h2>B sınıfı ehliyet fiyatı</h2>
      {tablo(["Kalem", "2026", "2027"], [("Harç", "6.754,60 TL", "≈ 8.634 TL"), ("Değerli kağıt bedeli", "1.690 TL", "2.159,20 TL"), ("Vakıf hizmet bedeli", "425 TL", "Açıklanmadı"), ("Yazılı sınav (e-sınav)", "1.250 TL", "Açıklanmadı"), ("Direksiyon sınavı", "2.000 TL", "Açıklanmadı"), ("<b>Resmi toplam</b>", "<b>12.119,60 TL</b>", "<b>≈ 14.470 TL</b>"), ("Sürücü kursu", "18.000 – 30.000 TL", "İl komisyonu belirler")])}
      <p>Kurs dahil toplam 2026'da yaklaşık 30.000 – 42.000 TL'dir. Hesaplayıcı ve sınavda kalınca ödenenler <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a> sayfasında.</p>
      <h2>B sınıfı ehliyet sınavı</h2>
      <p>Önce MEB e-sınavına girersin: <b>50 soru, 45 dakika</b>, geçme notu 70. Sorular İlk Yardım (12), Trafik ve Çevre (23), Araç Tekniği (9) ve Trafik Adabı (6) derslerinden gelir. E-sınavı geçince direksiyon eğitimi ve <a class="inline" href="/direksiyon-sinavi/">direksiyon sınavı</a> gelir.</p>
      <h2>B sınıfı ehliyet kaç yıl geçerli?</h2>
      <p>2016 sonrası verilen yeni tip B sınıfı belge 10 yıl geçerlidir. Süre dolunca yenilemede harç alınmaz; yalnızca değerli kağıt ve vakıf bedeli ödenir.</p>
      <div class="cta-box">
        <p>B sınıfı e-sınavını ilk seferde geç</p>
        <a class="btn btn-primary" href="/deneme-sinavi/?basla=1">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/dersler/">Ders Notları</a>
      </div>
{sss(
    ("B sınıfı ehliyet kaç yaşında alınır?", "B sınıfı ehliyet için 18 yaşını doldurmak gerekir."),
    ("B sınıfı ehliyet ne kadar?", "2026'da resmi ücretler 12.119,60 TL'dir: harç 6.754,60 TL, değerli kağıt 1.690 TL, vakıf 425 TL, e-sınav 1.250 TL ve direksiyon sınavı 2.000 TL. Kurs ücretiyle toplam yaklaşık 30.000 – 42.000 TL tutar."),
    ("B ehliyetiyle kamyonet kullanılır mı?", "Evet, azami yüklü ağırlığı 3.500 kg'ı geçmeyen kamyonetler B sınıfı ehliyetle kullanılabilir."),
    ("B sınıfı ehliyet kaç yıl geçerli?", "Yeni tip B sınıfı sürücü belgesi 10 yıl geçerlidir; süre dolunca harç ödenmeden yenilenir."),
)}""",
    },
    {
        "yol": "ehliyet-siniflari/motor-ehliyeti",
        "baslik": "Motor Ehliyeti 2026: A1, A2, A Sınıfları, Yaş ve Fiyat",
        "aciklama": "Motor ehliyeti sınıfları: 125 cc için A1 (16 yaş), 35 kW'a kadar A2 (18 yaş), tüm motosikletler için A (20/24 yaş). 2026 harç 2.239,90 TL, kurs ve toplam fiyat.",
        "h1": "Motor Ehliyeti: A1, A2 ve A Sınıfı",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">Motosiklet kullanmak için hangi ehliyetin gerektiği motorun gücüne bağlıdır. Bu sayfada M, A1, A2 ve A sınıflarının farkı, yaş şartları ve 2026 fiyatları var.</p>
      <h2>Motor ehliyeti sınıfları karşılaştırması</h2>
      {tablo(["Sınıf", "Kullanabileceği araç", "Asgari yaş"], [("M", "Motorlu bisiklet (moped)", "16"), ('<a class="inline" href="/ehliyet-siniflari/a1-ehliyet/">A1</a>', "125 cm³'e ve 11 kW'a kadar motosiklet", "16"), ('<a class="inline" href="/ehliyet-siniflari/a2-ehliyet/">A2</a>', "Gücü 35 kW'ı geçmeyen motosiklet", "18"), ("A", "Tüm motosikletler", "20 (2 yıllık A2 ile) ya da 24")])}
      <p><b>125 cc motor ehliyeti</b> A1 sınıfıdır. Daha güçlü motosikletler için A2, güç sınırı olmayan motosikletler için A sınıfı gerekir. A sınıfına iki yoldan ulaşılır: en az iki yıldır A2 ehliyeti olanlar 20 yaşında, olmayanlar 24 yaşında başvurabilir.</p>
      <h2>Motor ehliyeti fiyatı</h2>
      {tablo(["Kalem", "2026", "2027"], [("Harç (A1, A2, A)", "2.239,90 TL", "≈ 2.863 TL"), ("Değerli kağıt bedeli", "1.690 TL", "2.159,20 TL"), ("Vakıf hizmet bedeli", "425 TL", "Açıklanmadı"), ("Yazılı sınav + direksiyon sınavı", "3.250 TL", "Açıklanmadı"), ("<b>Resmi toplam</b>", "<b>7.604,90 TL</b>", ""), ("Kurs (A2)", "12.000 – 18.000 TL", ""), ("Kurs (A1)", "10.000 – 15.000 TL", "")])}
      <p>B ehliyeti olan biri motosiklet sınıfı eklerse sınıf harcını yeniden öder; teorik derslerden muaf olup olmadığını kursa sor. Tüm kalemler <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a> sayfasında.</p>
      <h2>Motor ehliyeti sınavı</h2>
      <p>Motosiklet adayları da otomobil adaylarıyla aynı e-sınava girer: 50 soru, 45 dakika, geçme notu 70. Ardından motosikletle uygulamalı direksiyon sınavı yapılır. Motor ve araç tekniği soruları için <a class="inline" href="/ehliyet-sinav-sorulari/arac-teknigi/">araç tekniği soruları</a> sayfasına bak.</p>
      <div class="cta-box">
        <p>Motor ehliyeti e-sınavına hazırlan</p>
        <a class="btn btn-primary" href="/deneme-sinavi/?basla=1">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-yas-hesaplama/">Yaş Hesaplama</a>
      </div>
{sss(
    ("125 cc motor için hangi ehliyet gerekir?", "125 cm³'e ve 11 kW'a kadar motosikletler için A1 sınıfı ehliyet gerekir; 16 yaşında alınabilir."),
    ("Motor ehliyeti kaç yaşında alınır?", "A1 ve M için 16, A2 için 18 yaş gerekir. A sınıfı için iki yıllık A2 ile 20, A2 olmadan 24 yaş şartı vardır."),
    ("Motor ehliyeti ne kadar?", "2026'da A1, A2 ve A sınıfı için resmi ücretler 7.604,90 TL'dir. Kurs ücretiyle birlikte A2 için toplam yaklaşık 19.600 – 25.600 TL tutar."),
)}""",
    },
    {
        "yol": "ehliyet-siniflari/a1-ehliyet",
        "baslik": "A1 Ehliyet: 125 cc Motor Ehliyeti, 16 Yaş, Fiyat 2026",
        "aciklama": "A1 ehliyet 125 cm³ ve 11 kW'a kadar motosiklet içindir, 16 yaşında alınır. 2026 harcı 2.239,90 TL, resmi toplam 7.604,90 TL, kurs ücreti 10.000 – 15.000 TL.",
        "h1": "A1 Ehliyet (125 cc Motor)",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">A1 sınıfı ehliyet, silindir hacmi 125 cm³'e ve gücü 11 kW'a kadar motosikletleri kullanma yetkisi verir. 16 yaşında alınabilen motosiklet ehliyetidir.</p>
      <h2>A1 ehliyet şartları</h2>
      <ul><li><b>Yaş:</b> 16 yaşını doldurmak.</li><li><b>Öğrenim:</b> En az ilkokul mezunu olmak.</li><li><b>Sağlık:</b> "Sürücü olur" sağlık raporu.</li><li><b>Kurs ve sınav:</b> A1 kursu, e-sınav ve motosikletle direksiyon sınavı.</li></ul>
      <h2>A1 ehliyet fiyatı (2026)</h2>
      {tablo(["Kalem", "Tutar"], [("Harç", "2.239,90 TL (2027: ≈ 2.863 TL)"), ("Değerli kağıt + vakıf", "2.115 TL"), ("E-sınav + direksiyon sınavı", "3.250 TL"), ("<b>Resmi toplam</b>", "<b>7.604,90 TL</b>"), ("Kurs ücreti", "10.000 – 15.000 TL")])}
      <p>Daha güçlü motosikletler için <a class="inline" href="/ehliyet-siniflari/a2-ehliyet/">A2 ehliyet</a> gerekir. Tüm motosiklet sınıfları <a class="inline" href="/ehliyet-siniflari/motor-ehliyeti/">motor ehliyeti</a> sayfasında karşılaştırılıyor.</p>
{sss(("A1 ehliyet kaç yaşında alınır?", "A1 sınıfı ehliyet 16 yaşını dolduranlara verilir."), ("A1 ehliyetle hangi motor kullanılır?", "Silindir hacmi 125 cm³'e ve gücü 11 kW'a kadar motosikletler A1 ehliyetle kullanılır."))}""",
    },
    {
        "yol": "ehliyet-siniflari/a2-ehliyet",
        "baslik": "A2 Ehliyet: 35 kW'a Kadar Motosiklet, 18 Yaş, Fiyat 2026",
        "aciklama": "A2 ehliyet gücü 35 kW'ı geçmeyen motosikletler içindir, 18 yaşında alınır. 2026 harcı 2.239,90 TL, resmi toplam 7.604,90 TL, kurs 12.000 – 18.000 TL.",
        "h1": "A2 Ehliyet",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">A2 sınıfı ehliyet, gücü 35 kW'ı geçmeyen motosikletleri kullanma yetkisi verir. 18 yaşında alınır; iki yıl A2 kullanan sürücü 20 yaşında A sınıfına geçebilir.</p>
      <h2>A2 ehliyet şartları</h2>
      <ul><li><b>Yaş:</b> 18 yaşını doldurmak.</li><li><b>Öğrenim:</b> En az ilkokul mezunu olmak.</li><li><b>Sağlık:</b> "Sürücü olur" sağlık raporu.</li><li><b>Kurs ve sınav:</b> A2 kursu, e-sınav ve motosikletle direksiyon sınavı.</li></ul>
      <h2>A2 ehliyet fiyatı (2026)</h2>
      {tablo(["Kalem", "Tutar"], [("Harç", "2.239,90 TL (2027: ≈ 2.863 TL)"), ("Değerli kağıt + vakıf", "2.115 TL"), ("E-sınav + direksiyon sınavı", "3.250 TL"), ("<b>Resmi toplam</b>", "<b>7.604,90 TL</b>"), ("Kurs ücreti", "12.000 – 18.000 TL")])}
      <p>125 cc'ye kadar motosiklet için <a class="inline" href="/ehliyet-siniflari/a1-ehliyet/">A1 ehliyet</a> yeterlidir. Tüm motosiklet sınıfları <a class="inline" href="/ehliyet-siniflari/motor-ehliyeti/">motor ehliyeti</a> sayfasında.</p>
{sss(("A2 ehliyet kaç yaşında alınır?", "A2 sınıfı ehliyet için 18 yaşını doldurmak gerekir."), ("A2'den A sınıfına nasıl geçilir?", "En az iki yıldır A2 ehliyeti olan sürücü 20 yaşını doldurunca A sınıfı ehliyet alabilir."))}""",
    },
    {
        "yol": "ehliyet-siniflari/c-sinifi-ehliyet",
        "baslik": "C Sınıfı Ehliyet: Kamyon Ehliyeti, 21 Yaş, Şartlar 2026",
        "aciklama": "C sınıfı ehliyet kamyon ve çekici kullanmak içindir. 21 yaş ve B sınıfı ehliyet şartı, 2026 harcı 11.271,20 TL, C1 ile farkı ve gerekli belgeler.",
        "h1": "C Sınıfı Ehliyet (Kamyon)",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">C sınıfı ehliyet, kamyon ve çekici kullanma yetkisi verir. Almak için 21 yaşını doldurmuş olmak ve önce B sınıfı ehliyete sahip olmak gerekir.</p>
      <h2>C ve C1 farkı</h2>
      {tablo(["Sınıf", "Araç", "Yaş", "Önce gereken"], [("C1", "Azami yüklü ağırlığı 3.500 – 7.500 kg arası kamyon", "18", "B"), ("C", "Kamyon ve çekici", "21", "B"), ("CE", "C sınıfı araç ve römork", "21", "C")])}
      <h2>C sınıfı ehliyet fiyatı (2026)</h2>
      {tablo(["Kalem", "Tutar"], [("Harç", "11.271,20 TL (2027: ≈ 14.408 TL)"), ("Değerli kağıt + vakıf", "2.115 TL"), ("E-sınav + direksiyon sınavı", "3.250 TL"), ("<b>Resmi toplam</b>", "<b>16.636,20 TL</b>"), ("Kurs ücreti", "Kursa göre değişir")])}
      <p>Kamyonla ticari taşımacılık yapacaklar için ehliyete ek olarak mesleki yeterlilik belgesi (SRC) istenir. C ve D sınıfı belgeler 5 yılda bir yenilenir.</p>
{sss(("C sınıfı ehliyet kaç yaşında alınır?", "C sınıfı ehliyet için 21 yaşını doldurmak ve B sınıfı ehliyet sahibi olmak gerekir."), ("C1 ile C arasındaki fark nedir?", "C1, azami yüklü ağırlığı 3.500 – 7.500 kg arası kamyonlar içindir ve 18 yaşında alınabilir; C sınıfında ağırlık sınırı yoktur ve 21 yaş gerekir."))}""",
    },
    {
        "yol": "ehliyet-icin-gerekli-belgeler",
        "baslik": "Ehliyet İçin Gerekli Belgeler 2026: Kurs Kaydı ve Başvuru",
        "aciklama": "Ehliyet için gerekli belgeler: kurs kaydında kimlik, öğrenim belgesi, sağlık raporu, fotoğraf; Nüfus Müdürlüğü başvurusunda harç ve değerli kağıt ödemesi.",
        "h1": "Ehliyet İçin Gerekli Belgeler",
        "kirinti": [],
        "govde": f"""      <p class="lead">Ehliyet sürecinde belgeler iki aşamada istenir: önce sürücü kursuna kayıt olurken, sonra sınavları geçip Nüfus Müdürlüğüne ehliyet başvurusu yaparken. Bu sayfada iki aşamanın belge listesi var.</p>
      <h2>1. Sürücü kursu kaydı için gerekli belgeler</h2>
      <ul>
        <li><b>Kimlik kartı</b></li>
        <li><b>Öğrenim belgesi:</b> En az ilkokul mezunu olduğunu gösteren belge (çoğu kurs e-Devlet'ten kontrol eder).</li>
        <li><b>"Sürücü olur" sağlık raporu:</b> Aile hekimi ya da hastaneden alınır.</li>
        <li><b>Biyometrik fotoğraf</b></li>
      </ul>
      <p>Kurs, adli sicil ve yaş şartını kayıt sırasında kontrol eder. Yaş şartları için <a class="inline" href="/ehliyet-yas-hesaplama/">ehliyet yaş hesaplama</a> aracına bak.</p>
      <h2>2. Ehliyet başvurusu için gerekli belgeler</h2>
      <p>E-sınavı ve direksiyon sınavını geçince Nüfus Müdürlüğünden randevu alıp ehliyet başvurusu yaparsın. Başvuruda:</p>
      <ul>
        <li><b>Kimlik kartı</b></li>
        <li><b>Sürücü sertifikası:</b> Sınavları geçince MEB sisteminde oluşur, ayrıca kağıt istenmez.</li>
        <li><b>Sağlık raporu</b></li>
        <li><b>Biyometrik fotoğraf</b></li>
        <li><b>Harç, değerli kağıt ve vakıf bedeli ödemeleri:</b> B sınıfı için 2026'da 6.754,60 + 1.690 + 425 TL.</li>
      </ul>
      <p>Ücretlerin tamamı <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a> sayfasında. Belge, başvurudan sonra adrese gönderilir.</p>
      <h2>Yenileme ve kayıp için gerekli belgeler</h2>
      <p>Yeni tip ehliyetin süresi dolduğunda, kaybolduğunda ya da yıprandığında yine Nüfus Müdürlüğünden randevu alınır. Kimlik kartı, değerli kağıt ve vakıf bedeli ödemesi gerekir; harç alınmaz. Süresi dolan belgede güncel sağlık raporu da istenir.</p>
      <div class="cta-box">
        <p>Belgeler hazırsa sıra sınavda</p>
        <a class="btn btn-primary" href="/deneme-sinavi/?basla=1">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Ehliyet için hangi belgeler gerekir?", "Kurs kaydında kimlik kartı, öğrenim belgesi, sürücü olur sağlık raporu ve biyometrik fotoğraf; sınavlardan sonra Nüfus Müdürlüğü başvurusunda kimlik, sağlık raporu, fotoğraf ve harç, değerli kağıt ve vakıf bedeli ödemeleri gerekir."),
    ("Ehliyet için sağlık raporu nereden alınır?", "Sürücü olur sağlık raporu aile hekiminden ya da hastaneden alınır."),
    ("Ehliyet için en az hangi okul mezunu olmak gerekir?", "Sürücü belgesi için en az ilkokul düzeyinde eğitim almış olmak gerekir."),
)}""",
    },
]


def sayfa_uret(p):
    yol = p["yol"]
    url = f"{BASE}/{yol}/"
    s = iskelet
    s = s.replace(ESKI_T, p["baslik"]).replace(ESKI_D, p["aciklama"])
    s = s.replace(f"{BASE}/ehliyet-fiyatlari/", url)
    s = re.sub(r'<meta property="article:published_time" content="[^"]*">', '<meta property="article:published_time" content="2026-11-26">', s)
    kirinti = '      <nav class="breadcrumb" aria-label="Gezinme"><a href="/">Ana Sayfa</a>'
    for ad, href in p["kirinti"]:
        kirinti += f' <span class="sep">›</span> <a href="{href}">{ad}</a>'
    kirinti += f' <span class="sep">›</span> <span>{html.escape(p["h1"])}</span></nav>\n'
    ust = f'      <span class="eyebrow">Faydalı Bilgiler · Güncelleme: {GUNCELLEME}</span>\n      <h1>{html.escape(p["h1"])}</h1>\n'
    bas, son = s.index('      <nav class="breadcrumb"'), s.index("    </article>")
    s = s[:bas] + kirinti + ust + p["govde"] + "\n" + s[son:]
    hedef = ROOT / yol / "index.html"
    hedef.parent.mkdir(parents=True, exist_ok=True)
    hedef.write_text(s, encoding="utf-8")
    print("yazildi", yol, len(p["baslik"]), len(p["aciklama"]))


for p in SAYFALAR:
    sayfa_uret(p)
