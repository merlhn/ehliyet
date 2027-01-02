#!/usr/bin/env python3
"""
Ehliyet alma bilgi sayfalarını üretir: yaş hesaplama, sınav puanı hesaplama,
ehliyet sınıfları (hub + sınıf sayfaları), gerekli belgeler, direksiyon sınav ücreti
ve sınav tarihleri.

Sayfa iskeleti (head stilleri, header, footer, analytics) /ehliyet-fiyatlari/
sayfasından alınır; içerik bu dosyadaki SAYFALAR listesindedir. Yaş ve deneyim
şartları Karayolları Trafik Yönetmeliği md. 76'dan, harçlar NVİ 2026 başvuru
ücretleri tablosundan alınmıştır (bkz. /ehliyet-fiyatlari/). Sınav hakkı, telafi eğitimi,
sınav günleri ve ücretin belirlenme zamanı MEB Özel MTSK Yönetmeliği md. 7, 15, 28, 39 ve
43'ten; e-sınav günleri MEB 2027 Yılı Sınav Uygulama Takvimi'nden alınmıştır.

Üretimden sonra schema-uret, sitemap-uret, mini-test-ekle ve banner-ekle çalıştırılır.

Kullanım (depo kökünden):  python3 tools/bilgi-sayfa-uret.py
"""
import html
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = "https://ehliyet.digital"
GUNCELLEME = "Aralık 2026"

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


ICINDEKILER_CSS = """  .icindekiler{margin:18px 0 8px;border:1px solid var(--line);border-radius:12px;background:#fafafa}
  .icindekiler summary{cursor:pointer;padding:12px 18px;font-size:14.5px;font-weight:600}
  .icindekiler ul{margin:0;padding:0 18px 14px 36px}
  .doc h2[id]{scroll-margin-top:90px}
"""


def icindekiler(govde):
    """id'li h2 başlıklarından kapalı bir içindekiler kutusu üretir, giriş paragrafının altına koyar."""
    ogeler = "".join(f'<li><a class="inline" href="#{i}">{b}</a></li>' for i, b in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', govde))
    kutu = f'      <details class="icindekiler"><summary>İçindekiler</summary><ul>{ogeler}</ul></details>\n'
    bas, ayrac, son = govde.partition('</p>\n')
    return bas + ayrac + kutu + son


def tablo(baslik, satirlar):
    h = "<tr>" + "".join(f"<th>{b}</th>" for b in baslik) + "</tr>"
    h += "".join("<tr>" + "".join(f"<td>{h_}</td>" for h_ in s) + "</tr>" for s in satirlar)
    return f'<div class="tbl-kap"><table class="tbl">{h}</table></div>'


# Kaynak: GİB "Vergi Tahsil Yetkisi Verilen Bankalar" listesi ve TPTGV sürücü belgesi tahsilatı yapan bankalar (28 Aralık 2026)
_IKISI = ["Akbank", "Albaraka Türk", "DenizBank", "Emlak Katılım", "Garanti BBVA", "Halkbank", "Kuveyt Türk", "PTT", "QNB", "Şekerbank", "TEB", "Vakıf Katılım", "VakıfBank", "Yapı Kredi", "Ziraat Bankası", "Ziraat Katılım"]
_YALNIZ_HARC = ["Alternatif Bank", "Anadolubank", "HSBC", "ING", "İş Bankası", "Odeabank", "Türkiye Finans"]
BANKALAR = [(", ".join(_IKISI), "Evet", "Evet"), (", ".join(_YALNIZ_HARC), "Evet", "Hayır"), ("Aktif Bank", "Hayır", "Evet")]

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
    return {"A": ("2.239,90 TL", "2.863,20 TL"), "B": ("6.754,60 TL", "8.634,40 TL"), "C": ("11.271,20 TL", "14.407,90 TL")}[sinif]


# f-string ifadelerinde ters eğik çizgi kullanılamadığı için bağlantılar sabit olarak durur.
HARC_BAG = '<a class="inline" href="/ehliyet-harci/">Harç</a>'
HARC_B_BAG = '<a class="inline" href="/ehliyet-harci/">B sınıfı ehliyet harcı</a>'

SAYFALAR = [
    {
        "yol": "ehliyet-yas-hesaplama",
        "guncelleme": "30.12.2026",
        "baslik": "Ehliyet Yaş Hesaplama 2026-2027: Kaç Yaşında Alınır?",
        "aciklama": "Doğum tarihini gir, hangi ehliyeti hangi gün alabileceğini hemen gör. 16, 18, 21 ve 24 yaşında alınabilen sınıflar ve doğum yılına göre 2027 tablosu.",
        "h1": "Ehliyet Yaş Hesaplama",
        "kirinti": [],
        "govde": f"""      <p class="lead">Doğum tarihini gir; her ehliyet sınıfı için yaş şartını hangi tarihte dolduracağını ve kaç gün kaldığını anında göster. Hesap, Karayolları Trafik Yönetmeliği'ndeki yaş şartlarına göre yapılır.</p>
      <div class="arac">
        <label for="yDogum">Doğum tarihin<input id="yDogum" type="date" max="2027-12-31"></label>
        <div class="arac-sonuc"><p id="yOzet"></p><div class="tbl-kap"><table class="tbl" id="yTablo"></table></div></div>
      </div>
{YAS_JS}
      <h2>Ehliyete kaç gün kaldı?</h2>
      <p>Doğum tarihini yukarıdaki kutuya yaz; B sınıfı (otomobil) için 18 yaşını dolduracağın tarihi ve <b>kalan gün sayısını</b> görürsün. Tablo aynı hesabı motosiklet, kamyon ve otobüs dahil bütün sınıflar için yapar.</p>
      <p>Hesap basittir: doğum gününe sınıfın yaş şartı eklenir. 15 Mart 2009'da doğan biri B sınıfı için 18 yaşını 15 Mart 2027'de, C sınıfı için 21 yaşını 15 Mart 2030'da doldurur.</p>
      <h2>Sınıflara göre ehliyet yaşı</h2>
      {tablo(["Sınıf", "Kullanabileceği araç", "Asgari yaş", "Ayrıca gereken belge"], [(sinif_hucre(s, p), a, y, d) for s, a, y, d, p in SINIFLAR])}
      <p>A sınıfı (tüm motosikletler) için iki yol var: en az iki yıldır A2 ehliyeti olanlar 20 yaşında, A2 ehliyeti olmayanlar 24 yaşında alabilir. Römorklu sınıflar (BE, C1E, CE, D1E, DE) ve ağır vasıtalar (C1, C, D1, D) için önce tabloda yazan sınıfın ehliyeti gerekir.</p>
      <h2>Hangi yaşta hangi ehliyet alınır?</h2>
      {tablo(["Yaşın", "Alabileceğin sınıflar"], [("16", "M, A1 (125 cc motosiklet), B1"), ("18", "16 yaş sınıfları + B (otomobil), A2, F, G; B ehliyeti varsa BE ve C1"), ("20", "18 yaş sınıfları + A (en az 2 yıllık A2 ile)"), ("21", "B ehliyeti varsa C ve D1 (minibüs)"), ("24", "A (A2 olmadan) ve B ehliyeti varsa D (otobüs)")])}
      <h2>Doğum yılına göre ehliyet yaşı: 2026 ve 2027</h2>
      <p>Yaş şartı yıla göre değil, doğum gününe göre dolar. Aşağıdaki tabloda her sınıf için o yıl içinde yaşını dolduranların doğum yılı var:</p>
      {tablo(["Yaş şartı", "2026'da dolduranlar", "2027'de dolduranlar"], [("16 (M, A1, B1)", "2010 doğumlular", "2011 doğumlular"), ("18 (B, A2, F, G)", "2008 doğumlular", "2009 doğumlular"), ("21 (C, D1)", "2005 doğumlular", "2006 doğumlular"), ("24 (A, D)", "2002 doğumlular", "2003 doğumlular")])}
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
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Kaç yaşında ehliyet alınır?", "Otomobil (B sınıfı) ehliyeti için 18 yaşını doldurmak gerekir. Motorlu bisiklet (M), 125 cc'ye kadar motosiklet (A1) ve dört tekerlekli motosiklet (B1) için 16, kamyon (C) ve minibüs (D1) için 21, otobüs (D) için 24 yaş şartı vardır."),
    ("16 yaşında hangi ehliyet alınır?", "16 yaşını dolduran biri M (motorlu bisiklet), A1 (125 cc ve 11 kW'a kadar motosiklet) ve B1 (dört tekerlekli motosiklet) sınıfı ehliyet alabilir."),
    ("A sınıfı motosiklet ehliyeti kaç yaşında alınır?", "En az iki yıldır A2 ehliyeti olanlar 20 yaşında, A2 ehliyeti olmayanlar 24 yaşında A sınıfı ehliyet alabilir."),
    ("2009 doğumlular ne zaman ehliyet alabilir?", "2009 doğumlular 2027 yılında, 18 yaşını doldurdukları günden itibaren B sınıfı (otomobil) ehliyet alabilir."),
    ("Ehliyet yaşı gün olarak mı hesaplanır?", "Evet. Yaş şartı, doğum gününde ilgili yaşın doldurulmasıyla sağlanır. Hesaplayıcı her sınıf için bu tarihi ve kalan gün sayısını gösterir."),
)}""",
    },
    {
        "yol": "ehliyet-sinavi-puan-hesaplama",
        "baslik": "Ehliyet Sınavı Puan Hesaplama: Kaç Doğru Kaç Puan?",
        "aciklama": "35 doğru 70 puan eder ve sınavı geçer. Doğru sayını gir, puanını hemen gör; 0 ile 50 arası doğru ve yanlış sayılarının puan karşılığı tek tabloda.",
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
      <h2>Doğru sayısına göre ehliyet sınavı puan tablosu</h2>
      <p>Sınırda iki satır var: <b>34 doğru 16 yanlış 68 puandır, kalır</b>; <b>35 doğru 15 yanlış 70 puandır, geçer</b>.</p>
      {tablo(["Doğru", "Yanlış ya da boş", "Puan", "Sonuç"], [(str(d), str(50 - d), str(d * 2), "Geçti" if d >= 35 else "Kaldı") for d in range(50, 19, -1)])}
      <p>20'den az doğru için de hesap aynıdır: doğru sayısını 2 ile çarp.</p>
      <div class="cta-box">
        <p>Gerçek puanını öğrenmenin en iyi yolu bir deneme çözmek</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Kaç Alacağını Gör</a>
        <a class="btn btn-outline" href="/ehliyet-sinav-sorulari/">Tüm Testler</a>
      </div>
{sss(
    ("Ehliyet sınavı kaç doğru ile geçilir?", "50 sorudan en az 35 doğru gerekir. Her doğru 2 puan olduğu için 35 doğru 70 puan eder ve geçme notu 70'tir."),
    ("36 doğru 14 yanlış kaç puan?", "36 doğru 72 puan eder ve sınavı geçer. Yanlış sayısı puanı etkilemez."),
    ("30 doğru ile ehliyet sınavı geçilir mi?", "Hayır. 30 doğru 60 puandır; geçmek için 5 doğru daha, yani en az 35 doğru gerekir."),
    ("Direksiyon sınavında puan var mı?", "Hayır. Direksiyon sınavı puanla değil, hata sayısıyla değerlendirilir: bir kırmızı ya da iki sarı hata yapan aday kalır."),
    ("Yanlış cevap doğruyu götürür mü?", "Hayır. Ehliyet e-sınavında yanlış ve boş cevaplar puanı düşürmez; yalnızca doğru sayısı sayılır."),
    ("Derslere göre baraj var mı?", "Hayır. Sınavda ders bazında baraj yoktur; toplam 70 puan yeterlidir."),
    ("Sınavdan kalırsam ne olur?", "Kurs ücreti ödemeden, yalnızca sınav ücretini yatırarak üç kez daha girebilirsin; yani toplam dört hakkın var. Dört hak da biterse kursa yeniden kayıt gerekir."),
)}""",
    },
    {
        "yol": "ehliyet-siniflari",
        "guncelleme": "30.12.2026",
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
      <p>B sınıfı, azami yüklü ağırlığı 3.500 kg'ı geçmeyen otomobil ve kamyonetleri kapsar. Ağır römork çekmek için BE gerekir. B1 dört tekerlekli motosikletler içindir. Yalnızca otomatik araç kullanmak isteyenler için: <a class="inline" href="/ehliyet-siniflari/otomatik-ehliyet/">otomatik ehliyet</a>.</p>
      <h2>Ağır vasıta: C1, C, D1, D</h2>
      <p>Kamyon için C1 (3.500 – 7.500 kg) ya da <a class="inline" href="/ehliyet-siniflari/c-sinifi-ehliyet/">C sınıfı</a>, minibüs için D1, otobüs için D sınıfı gerekir. Bu sınıflar için önce B ehliyeti şarttır. Ticari amaçla kullanımda ayrıca mesleki yeterlilik belgesi istenir.</p>
      <h2 id="romork">Römorklu sınıflar: BE, C1E, CE, D1E, DE</h2>
      <p>Sınıf adının sonundaki E harfi römork demektir. Bu sınıflar tek başına alınmaz; önce römorksuz sınıfın ehliyeti gerekir.</p>
      {tablo(["Sınıf", "Ne çeker?", "Önce gereken"], [("BE", "B sınıfı araca takılan, azami yüklü ağırlığı 3.500 kg'ı geçmeyen römork", "B"), ("C1E", "C1 sınıfı araca takılan 750 kg üstü römork; katar ağırlığı en çok 12.000 kg", "C1"), ("CE", "C sınıfı araca takılan 750 kg üstü römork ya da yarı römork (tır)", "C"), ("D1E", "Minibüse takılan 750 kg üstü römork", "D1"), ("DE", "Otobüse takılan 750 kg üstü römork", "D")])}
      <h2 id="f-g">Traktör ve iş makinesi: F ve G</h2>
      <p><b>F sınıfı</b> lastik tekerlekli traktör, <b>G sınıfı</b> iş makinesi türündeki motorlu araçlar içindir. İkisinde de yaş şartı 18'dir ve önceden başka bir ehliyet istenmez. B sınıfı ehliyet traktörü de kapsar; iş makinesi için ayrıca G sınıfı gerekir.</p>
      <h2 id="gecerlilik">Ehliyet sınıfları kaç yıl geçerli?</h2>
      {tablo(["Ehliyet sınıfı", "Geçerlilik süresi"], [("M, A1, A2, A, B1, B, BE, F, G", "10 yıl"), ("C1, C1E, C, CE, D1, D1E, D, DE", "5 yıl")])}
      <p>Süre dolunca ehliyet sınavsız yenilenir: <a class="inline" href="/ehliyet-yenileme/">ehliyet yenileme</a>. Süresi dolmuş ehliyetle araç kullanmanın cezası: <a class="inline" href="/ehliyet-cezalari/#sure">ehliyet cezaları</a>.</p>
      <h2 id="sinif-ekleme">Ehliyete yeni sınıf ekleme</h2>
      <p>Ehliyetin varsa yeni sınıf için yazılı sınava girmezsin; yalnızca direksiyon eğitimi alır ve direksiyon sınavına girersin. Ders saatleri, belgeler ve ücret: <a class="inline" href="/ehliyet-sinifi-yukseltme/">ehliyet sınıfı yükseltme</a>.</p>
      <h2 id="e-sinifi">E sınıfı ehliyet nedir, yeni karşılığı ne?</h2>
      <p>E sınıfı, eski tip ehliyetlerdeki otobüs, kamyon ve çekici sınıfıdır. <b>Bugün tek başına E sınıfı verilmez</b>; yerini C, CE, D ve DE sınıfları aldı. Yeni sınıflardaki E harfi römork anlamına gelir: CE, römorklu kamyon ya da tır demektir.</p>
      <p>Eski E sınıfı ehliyetin yenilenince hangi sınıflara dönüşeceği alındığı tarihe bağlıdır:</p>
      {tablo(["Eski sınıf", "Yeni ehliyete yazılan sınıflar"], [("<b>E</b> (28 Nisan 1997'den önce alınan)", "M, B1, B, BE, C1, C1E, C, CE, D1, D1E, D, DE, F"), ("<b>E</b> (28 Nisan 1997'den sonra alınan)", "M, B1, B, C1, C, D1, D, F"), ("A1", "M, A1"), ("A2", "M, A1, A2, A, B1"), ("B", "M, B1, B, D1, F"), ("C", "M, B1, B, D1, C1, C, F"), ("D", "M, B1, B, BE, C1, C1E, C, CE, D1, D1E, F"), ("F", "M, F"), ("G", "M, G"), ("H", "Engel durumuna göre A ya da B")])}
      <p>1997'den sonra alınan E sınıfında römork yetkisi (CE, DE) kendiliğinden gelmez. Eski belgende römork takma yetkisi yazıyorsa yeni sınıfına E eklenir.</p>
      <p>Eski tip ehliyetler Kasım 2025'ten beri geçersizdir. E sınıfını yenilemek 2027'de harçla birlikte <b>17.067,90 TL</b> tutar (resmî kaynak: <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a>); sınav ya da kurs gerekmez. Adımlar: <a class="inline" href="/ehliyet-yenileme/">ehliyet yenileme</a>. Kaynak: <a class="inline" href="https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.8182.pdf" target="_blank" rel="noopener">Karayolları Trafik Yönetmeliği</a>, geçici madde 10.</p>
      <h2>Sınıfa göre harç (2026)</h2>
      {tablo(["Sınıf grubu", "Harç 2026", "Harç 2027"], [("A1, A2, A, F", *harc_satiri("A")), ("B", *harc_satiri("B")), ("B1, BE, C1, C1E, C, CE, D1, D1E, D, DE, G, M", *harc_satiri("C"))])}
      <p>Değerli kağıt ve vakıf bedeliyle birlikte tüm kalemler <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a> sayfasında.</p>
      <div class="cta-box">
        <p>Hangi sınıfı alırsan al, yazılı sınavı ilk girişte geç</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-sinav-sorulari/">Soru Çöz</a>
      </div>
{sss(
    ("Kaç çeşit ehliyet var?", "Türkiye'de 17 sürücü belgesi sınıfı vardır: M, A1, A2, A, B1, B, BE, C1, C1E, C, CE, D1, D1E, D, DE, F ve G."),
    ("B sınıfı ehliyet hangi araçları kullanır?", "B sınıfı ehliyet, azami yüklü ağırlığı 3.500 kg'ı geçmeyen otomobil ve kamyonetleri kullanma yetkisi verir."),
    ("Motor ehliyeti hangi sınıf?", "Motosiklet için A1 (125 cc'ye kadar), A2 (35 kW'a kadar) ve A (tüm motosikletler) sınıfları vardır. Motorlu bisiklet (moped) için M sınıfı yeterlidir."),
    ("E sınıfı ehliyet hangi araçları kullanır?", "Eski tip E sınıfı otobüs, kamyon ve çekici ehliyetidir ve artık verilmiyor. Yenilenince C, D ve alındığı tarihe göre CE, DE sınıflarına dönüşür."),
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
      <p>B sınıfı, azami yüklü ağırlığı <b>3.500 kg'ı geçmeyen</b> otomobil ve kamyonetleri kullanma yetkisi verir. Daha ağır römork çekmek için BE, kamyon için C1 ya da C sınıfı gerekir. Sınavı otomatik araçla verirsen yalnızca otomatik kullanabilirsin: <a class="inline" href="/ehliyet-siniflari/otomatik-ehliyet/">otomatik ehliyet</a>.</p>
      <h2>B sınıfı ehliyet şartları</h2>
      <ul>
        <li><b>Yaş:</b> 18 yaşını doldurmuş olmak (<a class="inline" href="/ehliyet-yas-hesaplama/">yaş hesaplama</a>).</li>
        <li><b>Öğrenim:</b> En az ilkokul mezunu olmak.</li>
        <li><b>Sağlık:</b> "Sürücü olur" sağlık raporu.</li>
        <li><b>Kurs ve sınav:</b> Sürücü kursunda eğitimi tamamlayıp e-sınavı ve direksiyon sınavını geçmek.</li>
      </ul>
      <h2>B sınıfı ehliyet fiyatı</h2>
      {tablo(["Kalem", "2026", "2027"], [(HARC_BAG, "6.754,60 TL", "8.634,40 TL"), ("Değerli kağıt bedeli", "1.690 TL", "2.160 TL"), ("Vakıf hizmet bedeli", "425 TL", "500 TL"), ("Yazılı sınav (e-sınav)", "1.250 TL", "Açıklanmadı"), ("Direksiyon sınavı", "2.000 TL", "2.750 TL (MTSK Haber)"), ("<b>Resmi toplam</b>", "<b>12.119,60 TL</b>", "<b>≈ 15.294 TL</b>"), ("Sürücü kursu", "18.000 – 30.000 TL", "İl komisyonu belirler")])}
      <p>Resmî kaynaklar: harç <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a>, değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a> (ikisi de 31 Aralık 2026 tarihli Resmî Gazete); vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. Üç tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>Kurs dahil toplam 2026'da yaklaşık 30.000 – 42.000 TL'dir. Hesaplayıcı ve sınavda kalınca ödenenler <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a> sayfasında.</p>
      <h2>B sınıfı ehliyet sınavı</h2>
      <p>Önce MEB e-sınavına girersin: <b>50 soru, 45 dakika</b>, geçme notu 70. Sorular İlk Yardım (12), Trafik ve Çevre (23), Araç Tekniği (9) ve Trafik Adabı (6) derslerinden gelir. E-sınavı geçince direksiyon eğitimi ve <a class="inline" href="/direksiyon-sinavi/">direksiyon sınavı</a> gelir.</p>
      <h2>B sınıfı ehliyet kaç yıl geçerli?</h2>
      <p>2016 sonrası verilen yeni tip B sınıfı belge 10 yıl geçerlidir. Süre dolunca yenilemede harç alınmaz; yalnızca değerli kağıt ve vakıf bedeli ödenir.</p>
      <div class="cta-box">
        <p>B sınıfı e-sınavını ilk seferde geç</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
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
        "baslik": "Motor Ehliyeti Ne Kadar? 2026-2027 Fiyatı, Yaş, Sınıflar",
        "aciklama": "Motor ehliyeti 2026'da kursla birlikte 17.600 – 25.600 TL. B ehliyeti olan yazılı sınava girmez, daha az öder. 125 cc için A1, 16 yaş şartları ve 2027 harcı.",
        "h1": "Motor Ehliyeti Ne Kadar? A1, A2 ve A Sınıfı",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">Motor ehliyeti 2026'da kurs ücretiyle birlikte <b>A1 (125 cc) için yaklaşık 17.600 – 22.600 TL</b>, <b>A2 için 19.600 – 25.600 TL</b> tutar. Bunun 7.604,90 TL'si resmi ücrettir. B sınıfı ehliyeti olanlar yazılı sınava girmediği için 1.250 TL daha az öder.</p>
      <h2>Motor ehliyeti ne kadar? 2026 ve 2027</h2>
      <p>A1, A2 ve A sınıflarında resmi ücretler aynıdır; toplamı kurs ücreti değiştirir. İlk kez ehliyet alan biri için:</p>
      {tablo(["Kalem", "2026", "2027"], [(HARC_BAG + " (A1, A2, A)", "2.239,90 TL", "2.863,20 TL"), ("Değerli kağıt bedeli", "1.690 TL", "2.160 TL"), ("Vakıf hizmet bedeli", "425 TL", "500 TL"), ("Yazılı sınav (e-sınav)", "1.250 TL", "Açıklanmadı"), ("Direksiyon sınavı", "2.000 TL", "2.750 TL (MTSK Haber)"), ("<b>Resmi toplam</b>", "<b>7.604,90 TL</b>", "<b>≈ 9.523 TL</b>"), ("Kurs (A1)", "10.000 – 15.000 TL", "Şubatta yenilenir"), ("Kurs (A2)", "12.000 – 18.000 TL", "Şubatta yenilenir")])}
      <p>Resmî kaynaklar: harç <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a>, değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a> (ikisi de 31 Aralık 2026 tarihli Resmî Gazete); vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. Üç tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>2027 harcı, değerli kağıt bedeli ve vakıf payı resmî tutarlardır. Açıklanmayan sınav ücreti 2027 toplamına 2026 tutarıyla girer, bu yüzden gerçek toplam daha yüksek çıkabilir.</p>
      <h2>B ehliyeti olan motor ehliyetini kaça alır?</h2>
      <p>Sürücü belgesi olan biri başka bir sınıf için kursa yazıldığında <b>yalnızca direksiyon eğitimi alır ve direksiyon sınavına girer</b>. Teorik ders ve e-sınav yoktur. Yeni sınıf ehliyete eklenirse sınıf harcı yine ödenir:</p>
      {tablo(["Durum (2026)", "Resmi ücretler", "Yazılı sınav"], [("İlk ehliyetin motor ehliyeti", "7.604,90 TL", "Var"), ("B ehliyetine motosiklet sınıfı ekleme", "6.354,90 TL", "Yok"), ("2 yıllık B ehliyetiyle 125 cc (sınıf ekletmeden)", "2.000 TL", "Yok")])}
      <p><b>125 cc için kolaylık:</b> En az 2 yıllık B ehliyeti olanlar A1 direksiyon eğitimini ve sınavını geçince, ehliyetine sınıf ekletmeden ve harç ödemeden 125 cc'ye kadar motosiklet kullanabilir. Ticari kullanım bunun dışındadır. Şartlar: <a class="inline" href="/ehliyet-siniflari/a1-ehliyet/#b-ehliyeti">B ehliyeti olan A1 için ne öder?</a></p>
      <p>Kurs ücreti de daha düşüktür, çünkü teorik ders alınmaz. Teklif alırken "B ehliyetim var" diye belirt.</p>
      <h2>16 yaş motor ehliyeti: hangi sınıf, kaç cc?</h2>
      <p>16 yaşını dolduran biri <b>A1</b> ve <b>M</b> sınıfı ehliyet alabilir. A1, <b>125 cc</b> ve 11 kW'a kadar motosikletleri; M ise motorlu bisikleti (moped) kapsar. 16 yaş için ayrı bir ücret yoktur: A1 resmi toplamı 7.604,90 TL, kursla birlikte yaklaşık 17.600 – 22.600 TL'dir.</p>
      <h2>Motor ehliyeti sınıfları karşılaştırması</h2>
      {tablo(["Sınıf", "Kullanabileceği araç", "Asgari yaş", "Akan trafikte en az direksiyon dersi"], [("M", "Motorlu bisiklet (moped)", "16", "12 saat"), ('<a class="inline" href="/ehliyet-siniflari/a1-ehliyet/">A1</a>', "125 cm³'e ve 11 kW'a kadar motosiklet", "16", "12 saat"), ('<a class="inline" href="/ehliyet-siniflari/a2-ehliyet/">A2</a>', "Gücü 35 kW'ı geçmeyen motosiklet", "18", "12 saat"), ("A", "Tüm motosikletler", "20 (2 yıllık A2 ile) ya da 24", "6 saat; 24 yaş yolunda 12 saat")])}
      <p><b>125 cc motor ehliyeti</b> A1 sınıfıdır. Daha güçlü motosikletler için A2, güç sınırı olmayan motosikletler için A sınıfı gerekir. Doğum tarihine göre hesap için <a class="inline" href="/ehliyet-yas-hesaplama/">ehliyet yaş hesaplama</a> aracını kullan.</p>
      <h2>Motor ehliyeti sınavı</h2>
      <p>İlk kez ehliyet alan motosiklet adayları otomobil adaylarıyla aynı e-sınava girer: 50 soru, 45 dakika, geçme notu 70. Direksiyon sınavı iki bölümdür. Önce kapalı alanda şu hareketler istenir:</p>
      <ul>
        <li>Dokuz koni arasında slalom</li>
        <li>Yedi metre çapındaki iki çemberde sekiz çizme</li>
        <li>20 metre uzunluğunda, 20 cm genişliğindeki denge çizgisinden geçme</li>
        <li>Dar alanda U dönüşü</li>
        <li>40 km hıza ulaşıp durma, engelden kaçma ve ani fren</li>
      </ul>
      <p>Bu alanda başarılı olan aday akan trafikte devam eder. Sınavdan kalınca ne ödeneceği <a class="inline" href="/direksiyon-sinavi-ucreti/">direksiyon sınavı ücreti</a> sayfasında.</p>
      <div class="cta-box">
        <p>Motor ehliyeti e-sınavına hazırlan</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-fiyatlari/#hesapla">Maliyetini Hesapla</a>
      </div>
{sss(
    ("Motor ehliyeti ne kadar?", "2026'da resmi ücretler 7.604,90 TL'dir. Kursla birlikte A1 için yaklaşık 17.600 – 22.600 TL, A2 için 19.600 – 25.600 TL tutar."),
    ("16 yaş motor ehliyeti ne kadar?", "16 yaşında A1 sınıfı alınır. 2026'da resmi ücretler 7.604,90 TL, kurs 10.000 – 15.000 TL, toplam yaklaşık 17.600 – 22.600 TL'dir."),
    ("125 cc motor için hangi ehliyet gerekir?", "125 cm³'e ve 11 kW'a kadar motosikletler için A1 sınıfı ehliyet gerekir; 16 yaşında alınabilir."),
    ("B ehliyeti olan motor ehliyeti için yazılı sınava girer mi?", "Hayır. Sürücü belgesi olan aday farklı bir sınıf için yalnızca direksiyon eğitimi alır ve direksiyon sınavına girer."),
    ("Motor ehliyeti kaç yaşında alınır?", "A1 ve M için 16, A2 için 18 yaş gerekir. A sınıfı için iki yıllık A2 ile 20, A2 olmadan 24 yaş şartı vardır."),
)}""",
    },
    {
        "yol": "ehliyet-siniflari/a1-ehliyet",
        "baslik": "A1 Ehliyet Fiyatı 2026-2027: 125 cc Motor, 16 Yaş",
        "aciklama": "A1 ehliyet 125 cm³ ve 11 kW'a kadar motosiklet içindir, 16 yaşında alınır. 2026 harcı 2.239,90 TL, resmi toplam 7.604,90 TL, kurs ücreti 10.000 – 15.000 TL.",
        "h1": "A1 Ehliyet (125 cc Motor)",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">A1 sınıfı ehliyet, silindir hacmi 125 cm³'e ve gücü 11 kW'a kadar motosikletleri kullanma yetkisi verir. 16 yaşında alınabilen motosiklet ehliyetidir.</p>
      <h2>A1 ehliyet şartları</h2>
      <ul><li><b>Yaş:</b> 16 yaşını doldurmak.</li><li><b>Öğrenim:</b> En az ilkokul mezunu olmak.</li><li><b>Sağlık:</b> "Sürücü olur" sağlık raporu.</li><li><b>Kurs ve sınav:</b> A1 kursu, e-sınav ve motosikletle direksiyon sınavı.</li></ul>
      <h2 id="fiyat">A1 ehliyet ne kadar? 2026 ve 2027</h2>
      {tablo(["Kalem", "2026", "2027"], [(HARC_BAG, "2.239,90 TL", "2.863,20 TL"), ("Değerli kağıt bedeli", "1.690 TL", "2.160 TL"), ("Vakıf payı", "425 TL", "500 TL"), ("Yazılı sınav (e-sınav)", "1.250 TL", "Açıklanmadı"), ("Direksiyon sınavı", "2.000 TL", "2.750 TL (MTSK Haber)"), ("<b>Resmi toplam</b>", "<b>7.604,90 TL</b>", "Açıklanınca belli olur"), ("Kurs ücreti", "10.000 – 15.000 TL", "1 Şubat'ta yenilenir"), ("<b>Kursla birlikte</b>", "<b>≈ 17.600 – 22.600 TL</b>", "—")])}
      <p>Resmî kaynaklar: harç <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a>, değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a> (ikisi de 31 Aralık 2026 tarihli Resmî Gazete); vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. Üç tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>Kurs ücretinin alt sınırını her ilde bir komisyon belirler: <a class="inline" href="/surucu-kursu-fiyatlari/">sürücü kursu fiyatları</a>.</p>
      <h2 id="b-ehliyeti">B ehliyeti olan A1 için ne öder?</h2>
      <p>En az 2 yıllık B ehliyetin varsa 125 cc motosiklet için ehliyetine yeni sınıf ekletmen gerekmez. Yazılı sınava girmez, direksiyon eğitiminin yarısını alır ve direksiyon sınavına girersin. Geçince yetkin sisteme işlenir; <b>harç, değerli kağıt bedeli ve vakıf payı ödenmez</b>.</p>
      {tablo(["Durum (2026)", "Resmi ücret"], [("2 yıllık B ehliyetiyle, sınıf ekletmeden", "2.000 TL (direksiyon sınavı)"), ("A1'i ehliyete ekletirsen", "6.354,90 TL"), ("İlk ehliyetin A1 ise", "7.604,90 TL")])}
      <p>Bu kolaylığın üç şartı var: son 5 yılda ehliyetin geri alınmamış olmalı, motosiklet için sağlık şartlarını taşımalısın ve motosikleti kurye gibi ticari işlerde kullanmamalısın. Yetki yalnızca Türkiye'de geçerlidir. Ticari kullanacaksan A1'i ehliyetine ekletmen gerekir. Kurs ücreti bu tutarlara dahil değildir.</p>
      <p>Daha güçlü motosikletler için <a class="inline" href="/ehliyet-siniflari/a2-ehliyet/">A2 ehliyet</a> gerekir. Tüm motosiklet sınıfları <a class="inline" href="/ehliyet-siniflari/motor-ehliyeti/">motor ehliyeti</a> sayfasında karşılaştırılıyor.</p>
{sss(("A1 ehliyet ne kadar?", "2026'da resmi ücretler 7.604,90 TL'dir. Kursla birlikte yaklaşık 17.600 – 22.600 TL tutar."), ("B ehliyetiyle 125 cc motor kullanılır mı?", "Doğrudan kullanılmaz. En az 2 yıllık B ehliyeti olan kişi direksiyon eğitimi alıp sınavı geçerse, ehliyetine sınıf ekletmeden 125 cc'ye kadar motosiklet kullanabilir. Ticari kullanım bunun dışındadır."), ("A1 ehliyet kaç yaşında alınır?", "A1 sınıfı ehliyet 16 yaşını dolduranlara verilir."), ("A1 ehliyetle hangi motor kullanılır?", "Silindir hacmi 125 cm³'e ve gücü 11 kW'a kadar motosikletler A1 ehliyetle kullanılır."))}""",
    },
    {
        "yol": "ehliyet-siniflari/a2-ehliyet",
        "baslik": "A2 Ehliyet Fiyatı 2026-2027: Şartları, 18 Yaş, 35 kW",
        "aciklama": "A2 ehliyet gücü 35 kW'ı geçmeyen motosikletler içindir, 18 yaşında alınır. 2026 harcı 2.239,90 TL, resmi toplam 7.604,90 TL, kurs 12.000 – 18.000 TL.",
        "h1": "A2 Ehliyet",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">A2 sınıfı ehliyet, gücü 35 kW'ı geçmeyen motosikletleri kullanma yetkisi verir. 18 yaşında alınır; iki yıl A2 kullanan sürücü 20 yaşında A sınıfına geçebilir.</p>
      <h2>A2 ehliyet şartları</h2>
      <ul><li><b>Yaş:</b> 18 yaşını doldurmak.</li><li><b>Öğrenim:</b> En az ilkokul mezunu olmak.</li><li><b>Sağlık:</b> "Sürücü olur" sağlık raporu.</li><li><b>Kurs ve sınav:</b> A2 kursu, e-sınav ve motosikletle direksiyon sınavı.</li></ul>
      <h2 id="fiyat">A2 ehliyet ne kadar? 2026 ve 2027</h2>
      {tablo(["Kalem", "2026", "2027"], [(HARC_BAG, "2.239,90 TL", "2.863,20 TL"), ("Değerli kağıt bedeli", "1.690 TL", "2.160 TL"), ("Vakıf payı", "425 TL", "500 TL"), ("Yazılı sınav (e-sınav)", "1.250 TL", "Açıklanmadı"), ("Direksiyon sınavı", "2.000 TL", "2.750 TL (MTSK Haber)"), ("<b>Resmi toplam</b>", "<b>7.604,90 TL</b>", "Açıklanınca belli olur"), ("Kurs ücreti", "12.000 – 18.000 TL", "1 Şubat'ta yenilenir"), ("<b>Kursla birlikte</b>", "<b>≈ 19.600 – 25.600 TL</b>", "—")])}
      <p>Resmî kaynaklar: harç <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a>, değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a> (ikisi de 31 Aralık 2026 tarihli Resmî Gazete); vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. Üç tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>Kurs ücretinin alt sınırını her ilde bir komisyon belirler: <a class="inline" href="/surucu-kursu-fiyatlari/">sürücü kursu fiyatları</a>.</p>
      <h2 id="b-ehliyeti">B ehliyeti olan A2 için ne öder?</h2>
      <p>B ehliyeti olan aday teorik ders almaz ve yazılı sınava girmez; yalnızca direksiyon eğitimi alıp direksiyon sınavına girer. 1.250 TL yazılı sınav ücreti düşer, resmi toplam 2026'da <b>6.354,90 TL</b> olur. Kurs ücreti de genelde daha düşüktür.</p>
      <p>Yalnızca 125 cc'ye kadar motosiklet kullanacaksan daha ucuz bir yol var: en az 2 yıllık B ehliyetiyle <a class="inline" href="/ehliyet-siniflari/a1-ehliyet/#b-ehliyeti">A1 yetkisi</a> için sınıf harcı ödenmez.</p>
      <p>125 cc'ye kadar motosiklet için <a class="inline" href="/ehliyet-siniflari/a1-ehliyet/">A1 ehliyet</a> yeterlidir. Tüm motosiklet sınıfları <a class="inline" href="/ehliyet-siniflari/motor-ehliyeti/">motor ehliyeti</a> sayfasında.</p>
{sss(("A2 ehliyet ne kadar?", "2026'da resmi ücretler 7.604,90 TL'dir. Kursla birlikte yaklaşık 19.600 – 25.600 TL tutar. B ehliyeti olanlarda resmi toplam 6.354,90 TL'dir."), ("A2 ehliyet kaç yaşında alınır?", "A2 sınıfı ehliyet için 18 yaşını doldurmak gerekir."), ("A2'den A sınıfına nasıl geçilir?", "En az iki yıldır A2 ehliyeti olan sürücü 20 yaşını doldurunca A sınıfı ehliyet alabilir."))}""",
    },
    {
        "yol": "ehliyet-siniflari/otomatik-ehliyet",
        "guncelleme": "28.12.2026",
        "icindekiler": True,
        "tarih": "2026-12-28",
        "baslik": "Otomatik Ehliyet 2027: Fiyatı, Sınavı, Manuele Çevirme",
        "aciklama": "Otomatik ehliyetle manuel araç kullanılmaz. Resmî ücretler manuelle aynı: B sınıfı 2026'da 12.119,60 TL. Fiyat farkı, sınav ve manuele çevirme adımları.",
        "h1": "Otomatik Ehliyet",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">Otomatik ehliyet, direksiyon eğitimini ve sınavını otomatik vitesli araçla tamamlayanlara verilir ve <b>yalnızca otomatik araç</b> kullandırır. Ayrı bir sınıf değildir; resmî ücretleri manuelle aynıdır. Sonradan manuele çevirmek için dersin yarısını alıp yeniden direksiyon sınavına girersin.</p>
      <h2 id="fark">Otomatik ve manuel ehliyet farkı</h2>
      {tablo(["", "Otomatik", "Manuel"], [("Otomatik araç", "Kullanır", "Kullanır"), ("Manuel araç", "<b>Kullanamaz</b>", "Kullanır"), ("Yazılı sınav", "50 soru", "50 soru (aynı)"), ("Direksiyon sınavı", "Otomatik araçla", "Manuel araçla"), ("Resmî ücretler", "Aynı", "Aynı")])}
      <h2 id="sinif">Otomatik ehliyet hangi sınıf?</h2>
      <p>Otomatik araba ehliyeti <b>B sınıfıdır</b>. Otomatik, bir sınıf değil sertifikana yazılan bir kısıttır ve diğer sınıflarda da olabilir. Örneğin A2 eğitimini ve sınavını otomatik motosikletle tamamlayan, A2 sınıfında yalnızca otomatik motosiklet kullanabilir. Sınıfların araçları ve yaşları: <a class="inline" href="/ehliyet-siniflari/">ehliyet sınıfları</a>.</p>
      <h2 id="fiyat">Otomatik ehliyet fiyatı</h2>
      {tablo(["Kalem (B sınıfı)", "2026"], [(HARC_BAG, "6.754,60 TL"), ("Değerli kağıt + vakıf payı", "2.115 TL"), ("Yazılı sınav", "1.250 TL"), ("Direksiyon sınavı", "2.000 TL"), ("<b>Resmî toplam</b>", "<b>12.119,60 TL</b>")])}
      <p>Bu tutar manuelde de aynıdır. Fark çıkarsa kurs ücretinden çıkar. Yayımlanmış iki 2026 örneği:</p>
      {tablo(["Kurs örneği", "Manuel", "Otomatik"], [("İstanbul", "20.076 TL", "20.076 TL"), ("Ankara", "22.500 – 25.000 TL", "23.500 – 26.000 TL")])}
      <p>İstanbul örneğinde iki seçenek aynı fiyattadır, Ankara örneğinde otomatik 1.000 TL fazladır. Fiyat kursa göre değişir: <a class="inline" href="/surucu-kursu-fiyatlari/">sürücü kursu fiyatları</a>. 2027 tutarları açıklandıkça <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a> sayfasında güncellenir.</p>
      <h2 id="sinav">Otomatik ehliyet sınavı nasıl?</h2>
      <p>Yazılı sınav herkes için aynıdır: 50 soru, 45 dakika, geçme notu 70. Direksiyon eğitimi ve sınavı otomatik vitesli araçla yapılır; debriyaj ve vites değiştirme olmaz. Eğitim süresi kısalmaz: B sınıfında akan trafikte en az 14 saat ders alırsın.</p>
      <h2 id="secim">Kursa yazıldıktan sonra seçim değişir mi?</h2>
      <ul>
        <li><b>Yazılı sınavı geçince:</b> Direksiyon dersleri planlanmadan önce yazılı başvuruyla manuelden otomatiğe ya da otomatikten manuele geçebilirsin.</li>
        <li><b>Direksiyon sınavında kaldıysan:</b> Kalan sınav haklarından vazgeçip ikinci dört hakta diğer vites türüne geçebilirsin. Bunun için direksiyon eğitimini yeni araçla alırsın.</li>
      </ul>
      <h2 id="cevirme">Otomatik ehliyet manuele nasıl çevrilir?</h2>
      <ol>
        <li><b>Kursa kayıt ol.</b> Teorik derslere ve yazılı sınava girmezsin.</li>
        <li><b>Direksiyon dersinin yarısını al.</b> B sınıfında akan trafikteki 14 saatin yarısı 7 saattir. Bu kez manuel araç kullanırsın.</li>
        <li><b>Direksiyon sınavını geç.</b> Sınav manuel araçla yapılır.</li>
        <li><b>Nüfus müdürlüğüne başvur.</b> Yeni sertifikanla ehliyetini değiştirirsin (<a class="inline" href="/ehliyet-yenileme/#randevu">randevu nasıl alınır?</a>).</li>
      </ol>
      <h2 id="cevirme-ucreti">Otomatik ehliyeti manuele çevirme ücreti</h2>
      {tablo(["Kalem", "2026"], [("Harç", "Ödenmez"), ("Değerli kağıt + vakıf payı", "2.115 TL"), ("Direksiyon sınavı", "2.000 TL"), ("<b>Resmî toplam</b>", "<b>4.115 TL</b>"), ("Direksiyon dersi", "Kursa göre değişir")])}
      <p>Aynı sınıfın manueline geçerken harç alınmaz. Ders ücretini kursundan yazılı iste.</p>
      <h2 id="ceza">Otomatik ehliyetle manuel araç kullanırsam ne olur?</h2>
      <p>Yetkin olmayan bir aracı kullanmış olursun. Ehliyet sınıfına uymayan araç kullanmanın cezası 2027'de <b>14.865 TL</b> ve 20 ceza puanıdır; aracı veren sahibine de aynı ceza yazılır. Emniyet'in ceza rehberinde otomatik kısıtı için ayrı bir satır yoktur; sürücü kursları bu maddenin uygulandığını belirtiyor.</p>
      <h2 id="hangisi">Hangisini seçmeli?</h2>
      <ul>
        <li><b>Manuel:</b> İkisini de kullanabilmek istiyorsan, işte farklı araçlar kullanacaksan ya da ailenin aracı manuelse.</li>
        <li><b>Otomatik:</b> Yalnızca otomatik ya da elektrikli araç kullanacaksan ve debriyajla uğraşmak istemiyorsan.</li>
      </ul>
      <p>Otomatik vitesin çalışması ve P, R, N, D konumları sınavda da çıkar: <a class="inline" href="/dersler/arac-teknigi/otomatik-vites/">otomatik vites dersi</a>.</p>
      <p>Kaynaklar: MEB Özel Motorlu Taşıt Sürücüleri Kursu Yönetmeliği madde 6, 7, 12 ve 39; <a class="inline" href="https://www.nvi.gov.tr/sss-surucu-belgeleri-hizmetleri" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, sürücü belgesi soruları</a>; Emniyet Genel Müdürlüğü, 2026 trafik idari para ceza rehberi.</p>
      <div class="cta-box">
        <p>Otomatik ya da manuel, yazılı sınavı ilk girişte geç</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-siniflari/b-sinifi-ehliyet/">B Sınıfı Ehliyet</a>
      </div>
{sss(
    ("Otomatik ehliyetle manuel araç kullanılır mı?", "Hayır. Eğitimini ve sınavını otomatik araçla tamamlayanların belgesine yalnızca otomatik araç kullanabilecekleri yazılır. Manuel ehliyetle ise iki tür de kullanılabilir."),
    ("Otomatik ehliyet ne kadar?", "Resmî ücretler manuelle aynıdır: B sınıfında 2026'da 12.119,60 TL. Kurs ücreti bazı kurslarda aynı, bazılarında otomatikte daha yüksektir."),
    ("Otomatik ehliyet manuele nasıl çevrilir?", "Kursta direksiyon dersinin yarısı manuel araçla alınır ve direksiyon sınavına girilir. Yazılı sınav tekrarlanmaz. Sonra nüfus müdürlüğünde ehliyet değiştirilir; harç alınmaz."),
    ("Otomatik ehliyeti manuele çevirme ücreti ne kadar?", "2026'da resmî ücretler 4.115 TL'dir: 2.115 TL değerli kağıt bedeli ve vakıf payı, 2.000 TL direksiyon sınavı. Direksiyon dersi ücreti kursa göre değişir."),
    ("Otomatik motor ehliyeti var mı?", "Evet. A1, A2 ya da A sınıfının eğitimi ve sınavı otomatik motosikletle tamamlanırsa belgeye yalnızca otomatik araç kısıtı yazılır."),
    ("Otomatik ehliyet için yaş sınırı kaç?", "Manuelle aynıdır: B sınıfı için 18, A1 için 16, A2 için 18 yaş."),
)}""",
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
      {tablo(["Kalem", "Tutar"], [("Harç", "11.271,20 TL (2027: 14.407,90 TL)"), ("Değerli kağıt + vakıf", "2.115 TL"), ("Direksiyon sınavı", "2.000 TL"), ("<b>Resmi toplam</b>", "<b>15.386,20 TL</b>"), ("Kurs ücreti", "İstanbul örneği: 19.621 TL")])}
      <p>Resmî kaynaklar: harç <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a>, değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a> (ikisi de 31 Aralık 2026 tarihli Resmî Gazete); vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. Üç tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>C sınıfı için B ehliyeti şart olduğundan yazılı sınava girilmez. CE ve D ile karşılaştırma, 2027 tutarları ve kurs örnekleri: <a class="inline" href="/agir-vasita-ehliyet-fiyatlari/">C, CE ve D sınıfı ehliyet fiyatları</a>.</p>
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
      <p>E-sınavı ve direksiyon sınavını geçince Nüfus Müdürlüğünden <a class="inline" href="/ehliyet-randevusu/">randevu alıp</a> ehliyet başvurusu yaparsın. Başvuruda:</p>
      <ul>
        <li><b>Kimlik kartı</b></li>
        <li><b>Sürücü sertifikası:</b> Sınavları geçince MEB sisteminde oluşur, ayrıca kağıt istenmez.</li>
        <li><b>Sağlık raporu</b></li>
        <li><b>Biyometrik fotoğraf</b></li>
        <li><b>Harç, değerli kağıt ve vakıf bedeli ödemeleri:</b> B sınıfı için 2027'de 8.634,40 + 2.160 + 500 TL (resmî kaynak: <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a>).</li>
      </ul>
      <p>Ücretlerin tamamı <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a> sayfasında. Belge, başvurudan sonra adrese gönderilir.</p>
      <h2>Yenileme ve kayıp için gerekli belgeler</h2>
      <p>Yeni tip ehliyetin süresi dolduğunda, kaybolduğunda ya da yıprandığında yine Nüfus Müdürlüğünden randevu alınır. Kimlik kartı, değerli kağıt ve vakıf bedeli ödemesi gerekir; harç alınmaz. Süresi dolan belgede güncel sağlık raporu da istenir.</p>
      <h2 id="saglik-raporu">Sağlık raporu nereden alınır, kaç yıl geçerli?</h2>
      <p>Sürücü sağlık raporu, Sağlık Bakanlığının yetkilendirdiği sağlık kuruluşlarından alınır; çoğu aday aile hekimine gider. Raporda ya da ilgili mevzuatta başka bir tarih yazmıyorsa rapor <b>2 yıl</b> geçerlidir. Kursa kayıtta aldığın rapor bu süre içinde ehliyet başvurusunda da kullanılır.</p>
      <h2 id="sinif-ekleme">Sınıf ekleme için gerekli belgeler</h2>
      <p>Ehliyetine yeni sınıf eklerken kimlik, mevcut ehliyet, sağlık raporu, biyometrik fotoğraf ve kan grubu beyanı istenir; sertifika ve ödemeler sistemden kontrol edilir. Adımlar ve ücret: <a class="inline" href="/ehliyet-sinifi-yukseltme/">ehliyet sınıfı yükseltme</a>.</p>
      <p>Kaynak: <a class="inline" href="https://www.nvi.gov.tr/sss-surucu-belgeleri-hizmetleri" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü, sürücü belgesi hizmetleri soruları</a>.</p>
      <div class="cta-box">
        <p>Belgeler hazırsa sıra sınavda</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Ehliyet için hangi belgeler gerekir?", "Kurs kaydında kimlik kartı, öğrenim belgesi, sürücü olur sağlık raporu ve biyometrik fotoğraf; sınavlardan sonra Nüfus Müdürlüğü başvurusunda kimlik, sağlık raporu, fotoğraf ve harç, değerli kağıt ve vakıf bedeli ödemeleri gerekir."),
    ("Ehliyet için sağlık raporu nereden alınır?", "Sürücü olur sağlık raporu aile hekiminden ya da hastaneden alınır."),
    ("Ehliyet için en az hangi okul mezunu olmak gerekir?", "Sürücü belgesi için en az ilkokul düzeyinde eğitim almış olmak gerekir."),
)}""",
    },
    {
        "yol": "direksiyon-sinavi-ucreti",
        "guncelleme": "30.12.2026",
        "tarih": "2026-12-24",
        "baslik": "Direksiyon Sınavı Ücreti 2027: Ne Kadar, Kalınca Ne Ödenir?",
        "aciklama": "Direksiyon sınavı ücreti 1 Ocak 2027'den itibaren MTSK Haber'e göre 2.750 TL, 2026'da 2.000 TL. Kalınca ödenenler, ders şartı ve sınav hakkı sayısı.",
        "h1": "Direksiyon Sınavı Ücreti 2027",
        "kirinti": [("Ehliyet Fiyatları", "/ehliyet-fiyatlari/")],
        "govde": f"""      <p class="lead">Direksiyon sınavı ücreti 2026'da <b>2.000 TL</b>'dir. Sektör yayını MTSK Haber'e göre <b>1 Ocak 2027'den itibaren 2.750 TL</b> olacak. Haber, MEB'in 17 Aralık 2026 tarihli kararına dayanıyor; kararın kendisini MEB'in sitesinde henüz göremedik (30 Aralık 2026). Resmî yazı yayımlanınca bu sayfa güncellenir.</p>
      <h2>2027 direksiyon sınavı ücreti ne kadar olacak?</h2>
      {tablo(["Ücret", "2026", "2027"], [("Direksiyon sınavı", "2.000 TL", "2.750 TL (MTSK Haber)"), ("Yazılı sınav (e-sınav)", "1.250 TL", "Açıklanmadı"), (HARC_B_BAG, "6.754,60 TL", "8.634,40 TL")])}
      <p>Resmî kaynak: 2027 harcı <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a>, 31 Aralık 2026 tarihli Resmî Gazete.</p>
      <p>2.750 TL, 2026 ücretine göre %37,5 artış demektir. Habere göre yeni ücret sınava girdiğin tarihe bağlıdır: kursa 2026'da yazılmış olsan da 1 Ocak 2027'den sonra sınava giriyorsan 2.750 TL ödersin. Başka haberlerde geçen 2.557 TL ve 3.500 TL tahmindir.</p>
      <p>Bazı şehirlerde sürücü kursu derneklerinin açıkladığı daha yüksek "direksiyon sınavı ücretleri" kursun kendi fiyat listesidir. Yönetmeliğe göre MEB sınav ücreti dışında, direksiyon sınavı için adaydan başka bir ad altında ücret alınamaz.</p>
      <h2>Direksiyon sınavından kalınca ne kadar ödenir?</h2>
      <p>Her yeni giriş için iki ödeme yapılır: sınav ücreti ve kursta alınan <b>en az 2 saatlik direksiyon dersi</b>. Dersin fiyatını kurs ilan eder.</p>
      {tablo(["Kaçıncı giriş", "Sınav ücreti (2026)", "Ek ders"], [("1. giriş", "2.000 TL", "Yok"), ("2. giriş", "2.000 TL", "En az 2 saat"), ("3. giriş", "2.000 TL", "En az 2 saat"), ("4. giriş", "2.000 TL", "En az 2 saat"), ("<b>Dört giriş toplamı</b>", "<b>8.000 TL</b>", "En az 6 saat ders ücreti")])}
      <h3>Direksiyon sınavı 2. hak ücreti ne kadar?</h3>
      <p>İkinci giriş 2026'da <b>2.000 TL</b>'dir; ilk girişle aynı tutar yeniden yatırılır. Buna kurstan alacağın en az 2 saatlik dersin ücreti eklenir. Ödeme ilk sınavdaki gibi MEB'in banka hesabına yapılır.</p>
      <h3>3. ve 4. hak ücreti ne kadar?</h3>
      <p>Üçüncü ve dördüncü girişin her biri de <b>2.000 TL</b>'dir. Üçüncü girişte geçen aday 2026'da toplam <b>6.000 TL</b> sınav ücreti ve en az 4 saatlik ders ücreti ödemiş olur.</p>
      <h2>Dört hak da biterse ne olur?</h2>
      <p>Dördüncü sınavdan da kalan aday hemen baştan başlamaz. Son sınavın sonucundan itibaren <b>60 gün içinde</b> sınıfının direksiyon eğitimini yeniden alırsa (B sınıfında akan trafikte 14 saat) <b>dört hak daha</b> kazanır. Bunun için direksiyon dersi ücretini yeniden öder; isterse başka bir kursa geçebilir.</p>
      <p>İkinci dört hak da biterse kursa yeniden kayıt gerekir. Son sınavdan sonraki üç yıl içinde kayıt olan aday teorik eğitim ve e-sınavdan muaftır.</p>
      <h2>Yazılı sınavdan kalınca ne kadar ödenir?</h2>
      <p>Yazılı sınavda (e-sınav) kalan aday kurs ücreti ödemeden, yalnızca <b>1.250 TL</b> sınav ücretini (2026) yatırarak üç kez daha girebilir. Yani ilk girişle birlikte dört hakkı vardır. Dört hak da biterse kursa yeniden kayıt yaptırır.</p>
      <h2>Direksiyon sınavı ücreti nereye yatırılır?</h2>
      <p>Ücret MEB'in belirlediği banka hesabına, sınav tarihinden <b>6 iş günü önce</b> yatırılır. Ödemeyi aday kendisi yapabilir ya da kurs onun adına yapar; dekontu kurs Millî Eğitim Müdürlüğüne iletir.</p>
      <p>Harç, değerli kağıt ve kurs ücretiyle birlikte toplam maliyet için <a class="inline" href="/ehliyet-fiyatlari/#hesapla">ehliyet maliyeti hesaplayıcıyı</a> kullan. Sınavda neye bakıldığı <a class="inline" href="/direksiyon-sinavi/">direksiyon sınavı rehberinde</a>.</p>
      <div class="cta-box">
        <p>Yazılı sınavı ilk girişte geç, 1.250 TL cebinde kalsın</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/direksiyon-sinavi/">Direksiyon Sınavı Rehberi</a>
      </div>
{sss(
    ("2027 direksiyon sınavı ücreti belli oldu mu?", "MTSK Haber'e göre evet: 1 Ocak 2027'den itibaren 2.750 TL. MEB'in resmî yazısını 30 Aralık 2026 itibarıyla henüz göremedik. 2026 ücreti 2.000 TL'dir."),
    ("Direksiyon sınavında kalınca ne kadar ödenir?", "2026'da her yeni giriş için 2.000 TL sınav ücreti ve kursta en az 2 saat direksiyon dersi ücreti ödenir. Dersin fiyatını kurs belirler."),
    ("Direksiyon sınavına kaç kez girilir?", "Dört hak vardır. Dördünde de kalan aday 60 gün içinde direksiyon eğitimini yeniden alırsa dört hak daha kazanır."),
    ("Direksiyon sınavı ücreti her sınıfta aynı mı?", "2026'da sınav ücreti 2.000 TL olarak uygulanır. Sınıfa göre değişen kalemler harç ve kurs ücretidir."),
)}""",
    },
    {
        "yol": "ehliyet-yenileme-ucreti",
        "guncelleme": "28.12.2026",
        "icindekiler": True,
        "tarih": "2026-12-28",
        "baslik": "Ehliyet Yenileme Ücreti 2027: Kayıp, Süresi Dolan, Eski Tip",
        "aciklama": "Ehliyet yenileme ücreti 2027'de 2.660 TL (2026: 2.115 TL). Kayıp, süresi dolan ve eski tip ehliyette ne ödenir, nereye yatırılır?",
        "h1": "Ehliyet Yenileme Ücreti 2027",
        "kirinti": [("Ehliyet Fiyatları", "/ehliyet-fiyatlari/")],
        "govde": f"""      <p class="lead">Yeni tip ehliyeti yenilemenin ücreti 2027'de <b>2.660 TL</b>'dir: 2.160 TL değerli kağıt bedeli ve 500 TL vakıf payı. Harç ödenmez. 2026'da 2.115 TL idi.</p>
      <h2 id="2027">2027 ehliyet yenileme ücreti ne kadar olacak?</h2>
      {tablo(["Kalem", "2026", "2027"], [("Değerli kağıt bedeli", "1.690 TL", "2.160 TL"), ("Vakıf payı", "425 TL", "500 TL"), ("<b>Toplam</b>", "<b>2.115 TL</b>", "<b>2.660 TL</b>")])}
      <p>Resmî kaynaklar: değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a>, 31 Aralık 2026 tarihli Resmî Gazete; vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. İki tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>Değerli kağıt bedeli 1.690 TL'den 2.160 TL'ye, vakıf payı 425 TL'den 500 TL'ye çıktı; toplam artış yaklaşık %26.</p>
      <h2 id="durum">Hangi durumda ne ödenir?</h2>
      {tablo(["Durum", "Harç", "2027'de ödenen"], [("Süresi dolan yeni tip ehliyet", "Yok", "2.660 TL"), ("Kayıp ya da çalınan ehliyet", "Yok", "2.660 TL"), ("Yıpranan ya da kırılan ehliyet", "Yok", "2.660 TL"), ("Soyadı ya da kimlik bilgisi değişikliği", "Yok", "2.660 TL"), ("Eski tip (2016 öncesi) ehliyeti değiştirme", "Var", "5.523,20 – 17.067,90 TL"), ("Mevcut ehliyete sınıf ekleme", "Var", "5.523,20 – 17.067,90 TL")])}
      <p>Yeni tip ehliyette ücret sınıfa göre değişmez: B sınıfı da C sınıfı da aynı tutarı öder.</p>
      <h2 id="eski-tip">Eski tip ehliyet yenileme ücreti</h2>
      <p>2016'dan önce verilen eski tip ehliyetler Kasım 2025'ten beri geçersiz. Yeni tipe çevirirken değerli kağıt bedeli ve vakıf payına ek olarak <b>sınıf harcı</b> da ödenir:</p>
      {tablo(["Ehliyet sınıfı", "Harç (2027)", "Toplam (2027)", "Harç (2026)"], [("A1, A2, A, F", "2.863,20 TL", "5.523,20 TL", "2.239,90 TL"), ("B", "8.634,40 TL", "11.294,40 TL", "6.754,60 TL"), ("B1, BE, C1, C1E, C, CE, D1, D1E, D, DE, G, M", "14.407,90 TL", "17.067,90 TL", "11.271,20 TL")])}
      <p>Harçlar 1 Ocak 2027'de %27,83 arttı. Sınıf sınıf tutarlar: <a class="inline" href="/ehliyet-harci/">ehliyet harcı 2027</a>.</p>
      <h2 id="kayip">Kayıp ehliyet yenileme ücreti</h2>
      <p>Kaybolan ya da çalınan yeni tip ehliyetin yerine yenisini çıkarmak 2027'de <b>2.660 TL</b>'dir ve harç ödenmez. Kayıp bildirimini e-Devlet'teki <a class="inline" href="https://www.turkiye.gov.tr/nvv-surucu-belgesi-kayip-bildirimi" target="_blank" rel="noopener">Sürücü Belgesi Kayıp Bildirimi</a> hizmetinden yapabilirsin.</p>
      <h2 id="degistirme">Ehliyet değiştirme ücreti</h2>
      <p>"Ehliyet değiştirme" iki ayrı işlem için kullanılıyor ve ücretleri farklı:</p>
      <ul>
        <li><b>Eski tip ehliyeti yeni tipe çevirmek:</b> Harç da ödenir. B sınıfında 2027 toplamı 11.294,40 TL.</li>
        <li><b>Yeni tip ehliyeti yeniden bastırmak</b> (soyadı değişikliği, yıpranma, kırılma): Harç ödenmez, 2027'de 2.660 TL.</li>
      </ul>
      <h2 id="odeme">Ehliyet yenileme ücreti nereye yatırılır?</h2>
      <p>İki kalem ayrı ayrı ödenir:</p>
      <ul>
        <li><b>Değerli kağıt bedeli</b> (ve varsa harç): Gelir İdaresi'nin <a class="inline" href="https://dijital.gib.gov.tr" target="_blank" rel="noopener">Dijital Vergi Dairesi</a> ya da vergi tahsiline yetkili bankalar.</li>
        <li><b>Vakıf payı:</b> Türk Polis Teşkilatını Güçlendirme Vakfı hesaplarına, Ziraat, Halkbank ve VakıfBank gibi anlaşmalı bankaların şubesinden ya da internet ve mobil bankacılığından. Vergi dairesi bu ödemeyi almaz; bankalar havale ücreti kesmez.</li>
      </ul>
      <p>Hangi bankanın hangi ödemeyi aldığı: <a class="inline" href="/ehliyet-harci/#bankalar">banka listesi</a>. Ödemeler sistemde görünür. Yine de randevuya giderken dekontları yanında bulundur.</p>
      <h2 id="diger">Yenilemede başka masraf var mı?</h2>
      <p>Sürücü sağlık raporu ve biyometrik fotoğraf gerekir; ikisinin de fiyatı alındığı yere göre değişir. Yeni ehliyet adresine PTT ile gelir, gönderim için ayrıca ücret ödenmez. Yenilemede sınav ya da kurs yoktur.</p>
      <h2 id="ceza">Süresi dolan ehliyeti yenilemezsem ne olur?</h2>
      <p>Süresi dolmuş ehliyetle araç kullanana 2027'de <b>6.023 TL</b> para cezası kesilir ve ehliyet geri alınır. Bu tutar yenileme ücretinin iki katından fazladır.</p>
      <p>Adımlar, gerekli belgeler ve randevu: <a class="inline" href="/ehliyet-yenileme/">ehliyet yenileme</a>. İlk kez ehliyet alanların ödediği tüm kalemler: <a class="inline" href="/ehliyet-fiyatlari/">ehliyet fiyatları</a>.</p>
      <p>Kaynaklar: <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> ve <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, sürücü belgesi ücretleri</a>.</p>
      <div class="cta-box">
        <p>Yakının ilk ehliyetini mi alacak? Sınava hazır gitsin</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-yenileme/">Ehliyet Nasıl Yenilenir?</a>
      </div>
{sss(
    ("Ehliyet yenileme ücreti ne kadar?", "Yeni tip ehliyette 2027 ücreti 2.660 TL'dir: 2.160 TL değerli kağıt bedeli ve 500 TL vakıf payı. Harç ödenmez ve ücret her sınıfta aynıdır."),
    ("2027 ehliyet yenileme ücreti belli oldu mu?", "Evet. 2027'de değerli kağıt bedeli 2.160 TL, vakıf payı 500 TL; toplam 2.660 TL. 2026'da toplam 2.115 TL idi."),
    ("Kayıp ehliyet yenileme ücreti ne kadar?", "Kaybolan ya da çalınan yeni tip ehliyet için 2027'de 2.660 TL ödenir. Harç alınmaz."),
    ("Eski tip ehliyet yenileme ücreti ne kadar?", "Eski tip ehliyette sınıf harcı da ödenir. 2027 toplamı B sınıfında 11.294,40 TL, A1, A2, A ve F sınıflarında 5.523,20 TL, diğer sınıflarda 17.067,90 TL'dir."),
    ("Ehliyet yenilemede harç ödenir mi?", "Yeni tip (2016 ve sonrası) ehliyetin yenilenmesinde harç ödenmez. Harç yalnızca eski tip ehliyeti değiştirirken ve sınıf eklerken ödenir."),
    ("Ehliyet yenileme ücreti nereye yatırılır?", "Değerli kağıt bedeli Dijital Vergi Dairesi ya da yetkili bankalara, vakıf payı ise Türk Polis Teşkilatını Güçlendirme Vakfı hesaplarına anlaşmalı bankalar üzerinden yatırılır."),
)}""",
    },
    {
        "yol": "ehliyet-harci",
        "guncelleme": "28.12.2026",
        "icindekiler": True,
        "tarih": "2026-12-28",
        "baslik": "Ehliyet Harcı 2027: Sınıfa Göre Harç Ücretleri",
        "aciklama": "B sınıfı ehliyet harcı 2027'de 8.634,40 TL (2026: 6.754,60 TL). A, A2, C ve D sınıfı harç ücretleri, kimlerin ödediği ve nereye yatırıldığı.",
        "h1": "Ehliyet Harcı 2027",
        "kirinti": [("Ehliyet Fiyatları", "/ehliyet-fiyatlari/")],
        "govde": f"""      <p class="lead">B sınıfı ehliyet harcı 2027'de <b>8.634,40 TL</b>'dir. 2026'da 6.754,60 TL idi; harçlar 1 Ocak 2027'de %27,83 arttı.</p>
      <h2 id="tablo">Sınıfa göre ehliyet harç ücretleri</h2>
      {tablo(["Ehliyet sınıfı", "2026", "2027"], [("A1, A2, A (motosiklet), F (traktör)", "2.239,90 TL", "2.863,20 TL"), ("B (otomobil)", "6.754,60 TL", "8.634,40 TL"), ("B1, BE, C1, C1E, C, CE, D1, D1E, D, DE, G, M", "11.271,20 TL", "14.407,90 TL")])}
      <p>Resmî kaynak: 2027 tutarları <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a> ekindeki tarifeden alınmıştır (31 Aralık 2026 tarihli Resmî Gazete, sayı 33477, 5. mükerrer). Harçlar <b>%27,83 yeniden değerleme oranında</b> artırıldı.</p>
      <h2 id="toplam">Harçla birlikte ne ödenir?</h2>
      <p>Harç tek başına ödenmez. Ehliyet başvurusunda 2.160 TL değerli kağıt bedeli ve 500 TL vakıf payı da istenir. 2027 tutarları:</p>
      {tablo(["Ehliyet sınıfı", "Harç", "Kağıt + vakıf", "Toplam"], [("A1, A2, A, F", "2.863,20 TL", "2.660 TL", "<b>5.523,20 TL</b>"), ("B", "8.634,40 TL", "2.660 TL", "<b>11.294,40 TL</b>"), ("Diğer (C, D, G gibi)", "14.407,90 TL", "2.660 TL", "<b>17.067,90 TL</b>")])}
      <p>Resmî kaynaklar: değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a>, 31 Aralık 2026 tarihli Resmî Gazete; vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. İki tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>Sınav ve kurs ücretleriyle birlikte toplam için <a class="inline" href="/ehliyet-fiyatlari/#hesapla">ehliyet maliyeti hesaplayıcıyı</a> kullan.</p>
      <h2 id="kimler">Ehliyet harcını kimler öder?</h2>
      {tablo(["İşlem", "Harç"], [("İlk kez ehliyet alma", "Ödenir"), ("Mevcut ehliyete sınıf ekleme", "Ödenir (eklenen sınıfın harcı)"), ("Eski tip (2016 öncesi) ehliyeti yeni tipe çevirme", "Ödenir"), ("Süresi dolan yeni tip ehliyeti yenileme", "Ödenmez"), ("Kayıp, çalıntı ya da yıpranma nedeniyle yenileme", "Ödenmez")])}
      <p>Harç ödenmeyen işlemlerde ne ödendiği: <a class="inline" href="/ehliyet-yenileme-ucreti/">ehliyet yenileme ücreti</a>.</p>
      <h2 id="zaman">Ehliyet harcı ne zaman ödenir?</h2>
      <p>Yazılı sınavı ve direksiyon sınavını geçtikten sonra, nüfus müdürlüğü randevusundan önce ödenir. Kursa kayıt olurken harç ödenmez; sınav ücretleri ve kurs ücreti ayrı kalemlerdir.</p>
      <h2 id="odeme">Ehliyet harcı nereye yatırılır?</h2>
      <ul>
        <li><b>İnternetten:</b> Gelir İdaresi'nin <a class="inline" href="https://dijital.gib.gov.tr" target="_blank" rel="noopener">Dijital Vergi Dairesi</a> üzerinden.</li>
        <li><b>Bankadan ya da PTT'den:</b> Vergi tahsiline yetkili bankaların şubesinden. Birçok bankada internet ve mobil bankacılıkta da "sürücü belgesi" ödemesi bulunur.</li>
        <li><b>Vezneden:</b> Maliye veznelerinden.</li>
      </ul>
      <p>Değerli kağıt bedeli de aynı yerlere ödenir. Vakıf payı ayrıdır: Türk Polis Teşkilatını Güçlendirme Vakfı hesaplarına anlaşmalı bankalardan yatırılır, vergi dairesi bu ödemeyi almaz.</p>
      <h2 id="bankalar">Ehliyet harcı hangi bankalara yatırılır?</h2>
      {tablo(["Banka", "Harç ve değerli kağıt", "Vakıf payı"], BANKALAR)}
      <p>İki ödemeyi tek yerden yapmak için ilk satırdaki bankalardan birini seç. Bazı bankalar vakıf payını yalnızca şubeden alır: Emlak Katılım, PTT, Şekerbank, Ziraat Katılım ve Aktif Bank.</p>
      <h2 id="motor">Motor ehliyeti harcı</h2>
      <p>A1, A2 ve A sınıfları aynı harç grubundadır: 2027'de <b>2.863,20 TL</b> (2026: 2.239,90 TL). B ehliyeti olan biri motosiklet sınıfı eklerse bu harcı öder. Sınıfların şartları: <a class="inline" href="/ehliyet-siniflari/motor-ehliyeti/">motor ehliyeti</a>, <a class="inline" href="/ehliyet-siniflari/a2-ehliyet/">A2 ehliyet</a>, <a class="inline" href="/ehliyet-siniflari/a1-ehliyet/">A1 ehliyet</a>.</p>
      <p>Kaynak: <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a>; Gelir İdaresi Başkanlığı, vergi tahsil yetkisi verilen bankalar; <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, tahsilat yapan bankalar</a>.</p>
      <div class="cta-box">
        <p>Harcı bir kez öde, sınavı ilk girişte geç</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-fiyatlari/">Ehliyet Fiyatları</a>
      </div>
{sss(
    ("2027 ehliyet harcı ne kadar?", "B sınıfında 8.634,40 TL, A1, A2, A ve F sınıflarında 2.863,20 TL, diğer sınıflarda 14.407,90 TL. Tarife 31 Aralık 2026 tarihli Resmî Gazete'de yayımlandı; harçlar 2026'ya göre %27,83 arttı."),
    ("B sınıfı ehliyet harcı ne kadar?", "2027'de 8.634,40 TL'dir. Değerli kağıt bedeli (2.160 TL) ve vakıf payı (500 TL) ile birlikte 11.294,40 TL ödenir."),
    ("A2 ehliyet harcı ne kadar?", "A1, A2 ve A sınıflarında harç 2027'de 2.863,20 TL'dir. Değerli kağıt bedeli ve vakıf payı ile birlikte 5.523,20 TL ödenir."),
    ("Ehliyet yenilemede harç ödenir mi?", "Yeni tip (2016 ve sonrası) ehliyet yenilenirken harç ödenmez; yalnızca değerli kağıt bedeli ve vakıf payı ödenir. Eski tip ehliyeti değiştirirken harç ödenir."),
    ("Ehliyet harcı nereye yatırılır?", "Gelir İdaresi'nin Dijital Vergi Dairesi üzerinden, PTT'den ya da Ziraat Bankası, Halkbank, VakıfBank, Akbank, Garanti BBVA, İş Bankası ve Yapı Kredi gibi vergi tahsiline yetkili bankalardan ödenir."),
    ("Ehliyet harcı ne zaman ödenir?", "Yazılı sınav ve direksiyon sınavı geçildikten sonra, nüfus müdürlüğü randevusundan önce ödenir."),
)}""",
    },
    {
        "yol": "agir-vasita-ehliyet-fiyatlari",
        "guncelleme": "28.12.2026",
        "icindekiler": True,
        "tarih": "2026-12-28",
        "baslik": "C, CE, D Ehliyet Fiyatı 2027: Kamyon, Tır, Otobüs Ehliyeti",
        "aciklama": "Kamyon (C), tır (CE) ve otobüs (D) ehliyeti 2026'da resmî ücretlerle 15.386,20 TL, kursla İstanbul örneğinde 31.000 – 37.000 TL. 2027 harcı ve şartlar.",
        "h1": "C, CE ve D Sınıfı Ehliyet Fiyatları 2027",
        "kirinti": [("Ehliyet Fiyatları", "/ehliyet-fiyatlari/")],
        "govde": f"""      <p class="lead">Kamyon (C), tır (CE) ve otobüs (D) ehliyetinde 2026 resmî ücretleri <b>15.386,20 TL</b>'dir: harç, değerli kağıt bedeli, vakıf payı ve direksiyon sınavı. Buna kurs ücreti eklenir. Bu sınıflar için önce başka bir ehliyet gerektiğinden <b>yazılı sınava girilmez</b>.</p>
      <h2 id="fiyat">Kamyon, tır ve otobüs ehliyeti ne kadar?</h2>
      {tablo(["Resmî ücret", "2026"], [("Harç", "11.271,20 TL"), ("Değerli kağıt + vakıf payı", "2.115 TL"), ("Direksiyon sınavı", "2.000 TL"), ("<b>Resmî toplam</b>", "<b>15.386,20 TL</b>")])}
      <p>Resmî ücretler C, CE, D, C1 ve D1 sınıflarında aynıdır. Farkı kurs ücreti belirler:</p>
      {tablo(["Sınıf", "Kurs (İstanbul örneği)", "Kursla birlikte"], [("C (kamyon)", "19.621 TL", "<b>≈ 35.000 TL</b>"), ("CE (tır)", "21.917 TL", "<b>≈ 37.300 TL</b>"), ("D (otobüs)", "15.864 TL", "<b>≈ 31.250 TL</b>")])}
      <p>Kurs sütunu, İstanbul'da bir sürücü kursunun yayımladığı 2026 listesindendir: B'den C'ye, C'den CE'ye ve B'den D'ye geçiş. Kocaeli'de bir başka kursun 2026 listesinde C, D, D1 ve römorklu sınıfların hepsi peşin 23.000 TL'dir.</p>
      <p>Kurs ücreti ile ve kursa göre değişir. İlinin taban fiyatını il Millî Eğitim Müdürlüğünden ya da kurstan öğrenebilirsin: <a class="inline" href="/surucu-kursu-fiyatlari/">sürücü kursu fiyatları</a>. Kurslar römorklu sınıfları (CE, DE) çoğu zaman kısaca "E" diye anar.</p>
      <h2 id="2027">2027'de ne kadar olacak?</h2>
      {tablo(["Kalem", "2026", "2027"], [(HARC_BAG, "11.271,20 TL", "14.407,90 TL"), ("Değerli kağıt + vakıf payı", "2.115 TL", "2.660 TL"), ("Direksiyon sınavı", "2.000 TL", "2.750 TL (MTSK Haber)"), ("Kurs ücreti", "İle göre değişir", "1 Şubat 2027'de yenilenir")])}
      <p>Resmî kaynaklar: harç <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a>, değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a> (ikisi de 31 Aralık 2026 tarihli Resmî Gazete); vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. Üç tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>Harçlar 1 Ocak 2027'de %27,83 arttı; değerli kağıt bedeli ve vakıf payı toplamı 2.660 TL oldu. Direksiyon sınavı ücreti MTSK Haber'e göre 1 Ocak 2027'den itibaren 2.750 TL: <a class="inline" href="/direksiyon-sinavi-ucreti/">direksiyon sınavı ücreti 2027</a>.</p>
      <h2 id="sartlar">Yaş ve ön şartlar</h2>
      {tablo(["Sınıf", "Yaş", "Önce gereken", "En az direksiyon dersi"], [("C1 (7.500 kg'a kadar kamyon)", "18", "B", "10 saat"), ("C (kamyon, çekici)", "21", "B", "20 saat"), ("CE (tır)", "21", "C", "6 saat"), ("D1 (minibüs)", "21", "B", "7 saat"), ("D (otobüs)", "24", "B", "14 saat")])}
      <p>Ders saatleri, MEB yönetmeliğinde her sınıf için akan trafikte verilmesi gereken en az süredir. Mevcut ehliyetine göre alacağın saati kurs, yönetmelikteki tabloya göre belirler.</p>
      <h2 id="sinav">Yazılı sınav var mı?</h2>
      <p>Hayır. Ehliyeti olup farklı bir sınıf almak isteyen aday teorik derslere ve yazılı sınava (e-sınav) girmez; yalnızca direksiyon eğitimi alır ve direksiyon sınavına girer. Bu yüzden yazılı sınav ücreti de ödenmez.</p>
      <p>Direksiyon sınavı o sınıfın aracıyla yapılır. Sınavda kalırsan her yeni giriş için sınav ücretini yeniden ödersin ve en az 2 saat ders alırsın.</p>
      <h2 id="adimlar">B ehliyetinden C'ye ya da D'ye nasıl geçilir?</h2>
      <ol>
        <li><b>Sağlık raporu al.</b> Almak istediğin sınıf için sürücü sağlık raporu gerekir.</li>
        <li><b>Kursa kayıt ol.</b> Kayıt mevcut ehliyetinle yapılır.</li>
        <li><b>Direksiyon eğitimini tamamla.</b> Teorik ders yoktur.</li>
        <li><b>Direksiyon sınavına gir.</b> Dört hakkın vardır.</li>
        <li><b>Nüfus müdürlüğüne başvur.</b> Harç, değerli kağıt bedeli ve vakıf payını ödeyip randevu alırsın; yeni ehliyet adresine gelir.</li>
      </ol>
      <h2 id="src">Ehliyet dışında ne gerekir?</h2>
      <p>Ehliyet aracı kullanma yetkisi verir. Ticari yük ya da yolcu taşıyacaksan ayrıca <b>SRC belgesi</b> (mesleki yeterlilik) ve psikoteknik belgesi istenir. Bunlar ehliyet ücretine dahil değildir; SRC belgesini Ulaştırma ve Altyapı Bakanlığı verir.</p>
      <h2 id="sure">Kaç yıl geçerli?</h2>
      <p>C ve D grubu ehliyetler <b>5 yıl</b> geçerlidir. Yenilerken harç ödenmez: <a class="inline" href="/ehliyet-yenileme-ucreti/">ehliyet yenileme ücreti</a>.</p>
      <p>Sınıfların ayrıntıları: <a class="inline" href="/ehliyet-siniflari/c-sinifi-ehliyet/">C sınıfı ehliyet</a> ve <a class="inline" href="/ehliyet-siniflari/">ehliyet sınıfları</a>.</p>
      <p>Kaynaklar: <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a>; MEB Özel Motorlu Taşıt Sürücüleri Kursu Yönetmeliği madde 7 ve 39; Karayolları Trafik Yönetmeliği madde 76.</p>
      <div class="cta-box">
        <p>Henüz B ehliyetin yoksa önce yazılı sınavı geçmen gerekir</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-siniflari/">Ehliyet Sınıfları</a>
      </div>
{sss(
    ("C sınıfı ehliyet fiyatı ne kadar?", "2026'da resmî ücretler 15.386,20 TL'dir: 11.271,20 TL harç, 2.115 TL değerli kağıt ve vakıf payı, 2.000 TL direksiyon sınavı. İstanbul'da bir kursun listesindeki 19.621 TL kurs ücretiyle toplam yaklaşık 35.000 TL eder."),
    ("CE (tır) ehliyeti ne kadar?", "Resmî ücretler C sınıfıyla aynıdır: 2026'da 15.386,20 TL. İstanbul'da bir kursun listesinde C'den CE'ye geçiş 21.917 TL'dir; toplam yaklaşık 37.300 TL eder."),
    ("D sınıfı (otobüs) ehliyet fiyatı ne kadar?", "2026'da resmî ücretler 15.386,20 TL'dir. İstanbul'da bir kursun listesinde B'den D'ye geçiş 15.864 TL'dir; toplam yaklaşık 31.250 TL eder."),
    ("B'den C'ye geçişte yazılı sınav var mı?", "Hayır. Ehliyeti olan aday teorik derslere ve yazılı sınava girmez; yalnızca direksiyon eğitimi alır ve direksiyon sınavına girer."),
    ("2027'de C ve D sınıfı ehliyet harcı ne kadar?", "14.407,90 TL. 2026'da 11.271,20 TL idi; harçlar 1 Ocak 2027'de %27,83 arttı."),
    ("Kamyon ehliyeti kaç yaşında alınır?", "C sınıfı için 21 yaş ve B sınıfı ehliyet gerekir. 7.500 kg'a kadar kamyonlar için C1 sınıfı 18 yaşında alınabilir."),
)}""",
    },
    {
        "yol": "ehliyet-sinav-tarihleri",
        "tarih": "2026-12-24",
        "baslik": "Ehliyet Sınav Tarihleri 2027: E-Sınav ve Direksiyon Takvimi",
        "aciklama": "2027 ehliyet yazılı sınavı haftanın 7 günü randevuyla yapılır, tek bir sınav tarihi yok. Direksiyon sınavı hafta sonları. Randevu, süreler ve MEB takvimi.",
        "h1": "Ehliyet Sınav Tarihleri 2027",
        "kirinti": [],
        "govde": f"""      <p class="lead">2027'de ehliyet yazılı sınavının tek bir tarihi yok: MEB takvimine göre e-sınav <b>haftanın yedi günü, randevuyla</b> yapılır. Direksiyon sınavı ise <b>hafta sonları</b> yapılır ve tarihini ilçe Millî Eğitim Müdürlüğü belirler.</p>
      <h2>2027 ehliyet sınav takvimi</h2>
      {tablo(["Sınav", "Ne zaman?", "Tarihi kim belirler?"], [("Yazılı sınav (MTSK e-sınavı)", "Haftanın 7 günü, randevulu", "Kurs aracılığıyla alınan randevu"), ("Direksiyon sınavı", "Hafta sonları, 07.00 – 21.00 arası", "İl ve ilçe Millî Eğitim Müdürlüğü")])}
      <p>E-sınav bilgisi MEB'in <a class="inline" href="https://odsgm.meb.gov.tr/meb_iys_dosyalar/2026_10/6ae1f9bdee789687307821_2027_YILI_SINAV_UYGULAMA_TAKVIMI.pdf" target="_blank" rel="noopener">2027 Yılı Sınav Uygulama Takvimi</a>'nin 16. sırasında yer alır: "Motorlu Taşıt Sürücü Kursiyerleri e-Sınavı", 81 ildeki e-sınav salonlarında. İnternette gün gün yazılan "2027 ehliyet sınav tarihleri" listeleri resmî değildir.</p>
      <h2>Yazılı sınav (e-sınav) tarihi nasıl alınır?</h2>
      <ol>
        <li>Sürücü kursuna kaydolur, teorik eğitimi tamamlarsın.</li>
        <li>Sınav ücreti yatırılır (2026'da 1.250 TL).</li>
        <li>Kurs, sana uygun gün ve saat için e-sınav randevusunu alır.</li>
        <li>Sınava kimliğin ve kurstan aldığın sınav giriş belgesiyle girersin.</li>
      </ol>
      <h2>Direksiyon sınavı ne zaman yapılır?</h2>
      <p>Yazılı sınavı geçince direksiyon eğitimine başlarsın. Eğitim bitince kurs seni ilçenin açtığı sınav tarihine yazar; bu işlem sınavdan en az dört iş günü önce yapılır. Sınavlar ilçeden ilçeye farklı hafta sonlarına denk gelebildiği için kesin tarihi kursundan öğren.</p>
      <h2>Kaçırmaman gereken süreler</h2>
      {tablo(["Aşama", "Süre"], [("Yazılı sınavda kalınca yeni randevu", "En erken 15 gün sonra, en geç 45 gün içinde"), ("Randevuyu değiştirme", "Sınavdan en az 3 gün önce"), ("Yazılı sınav haklarının kullanılması", "Grubun başladığı tarihten itibaren 90 gün içinde son randevu alınmalı"), ("Direksiyon eğitiminin tamamlanması", "Yazılı sınavı geçtikten sonra 90 gün"), ("Direksiyon sınavı ücretinin yatırılması", "Sınavdan 6 iş günü önce"), ("Dördüncü direksiyon sınavından sonra yeni dört hak için başvuru", "Sonucun açıklanmasından itibaren 60 gün")])}
      <h2>Sınav sonucu ne zaman açıklanır?</h2>
      <p>E-sınav bilgisayarda yapılır; sonucunu salondan çıkınca, aynı gün alırsın. Direksiyon sınavının sonucunu komisyon sınav günü listeye yazar, kursun seninle paylaşır. Adım adım: <a class="inline" href="/ehliyet-sinav-sonucu/">ehliyet sınav sonucu öğrenme</a>.</p>
      <div class="cta-box">
        <p>Randevu almadan önce hazır olduğundan emin ol</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-sinav-konulari/">Sınav Konuları</a>
      </div>
{sss(
    ("2027 ehliyet sınavı ne zaman?", "Yazılı sınav (e-sınav) 2027'de haftanın yedi günü randevuyla yapılır; herkes için ortak bir tarih yoktur. Direksiyon sınavı hafta sonları yapılır."),
    ("Ehliyet sınavı hafta sonu mu yapılır?", "Yazılı sınav haftanın her günü yapılabilir. Direksiyon sınavı yönetmeliğe göre hafta sonları 07.00 ile 21.00 arasında yapılır."),
    ("Ehliyet sınavında kalırsam ne zaman yeniden girerim?", "Yazılı sınav için en erken 15 gün sonra yeni randevu alınır; 45 gün içinde başvurmazsan bir hakkın yanar. Direksiyon sınavı için kursta en az 2 saat ders aldıktan sonra ilçenin sonraki sınav döneminde girersin."),
    ("Ehliyet sınav yeri nasıl öğrenilir?", "Randevu alındığında sınav salonu, gün ve saat belli olur; bilgiyi kursun paylaşır."),
)}""",
    },
    {
        "yol": "ehliyet-yenileme",
        "guncelleme": "30.12.2026",
        "icindekiler": True,
        "tarih": "2026-12-24",
        "baslik": "Ehliyet Yenileme 2026-2027: Ücret, Belgeler, Randevu",
        "aciklama": "Ehliyet yenileme ücreti 2027'de 2.660 TL. Süresi dolan, kayıp ve eski tip ehliyet nasıl yenilenir? Gerekli belgeler, randevu, ceza ve 2027 ücretleri.",
        "h1": "Ehliyet Yenileme 2026-2027",
        "kirinti": [("Ehliyet Fiyatları", "/ehliyet-fiyatlari/")],
        "govde": f"""      <p class="lead">Yeni tip (2016 ve sonrası) ehliyeti yenilemek 2027'de <b>2.660 TL</b> tutar ve harç ödenmez. Randevu alıp nüfus müdürlüğüne kendin gidersin; yeni ehliyet adresine postayla gelir. Eski tip ehliyetler ise Kasım 2025'ten beri geçersizdir, onlarda harç da ödenir.</p>
      <h2 id="ucret">Ehliyet yenileme ücreti ne kadar?</h2>
      <p>Süre dolması, kayıp, çalıntı, yıpranma ya da soyadı değişikliği nedeniyle yenilenen yeni tip ehliyette ücret her sınıfta aynıdır:</p>
      {tablo(["Kalem", "2026", "2027"], [("Değerli kağıt bedeli", "1.690 TL", "2.160 TL"), ("Vakıf payı", "425 TL", "500 TL"), ("<b>Toplam</b>", "<b>2.115 TL</b>", "<b>2.660 TL</b>")])}
      <p>Resmî kaynaklar: değerli kağıt bedeli <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-8.pdf" target="_blank" rel="noopener">Muhasebat Genel Müdürlüğü Genel Tebliği (Sıra No: 103)</a>, 31 Aralık 2026 tarihli Resmî Gazete; vakıf payı <a class="inline" href="https://www.tptgv.org.tr/SurucuBelgesi.aspx" target="_blank" rel="noopener">Türk Polis Teşkilatını Güçlendirme Vakfı, 2027 sürücü belgesi ücretleri</a>. İki tutar <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a> sayfasında da yer alır.</p>
      <p>Kayıp, eski tip ve sınıf ekleme için ayrı ayrı tutarlar ve 2027 tahmini: <a class="inline" href="/ehliyet-yenileme-ucreti/">ehliyet yenileme ücreti 2027</a>.</p>
      <h3>Eski tip ehliyeti yenileme ücreti</h3>
      <p>2016 öncesi verilen eski tip ehliyette sınıf harcı da ödenir. 2026 toplamları:</p>
      {tablo(["Ehliyet sınıfı", "2027 toplam"], [("A1, A2, A, F", "5.523,20 TL"), ("B", "11.294,40 TL"), ('Diğer sınıflar (C, D, <a class="inline" href="/ehliyet-siniflari/#e-sinifi">E</a> gibi)', "17.067,90 TL")])}
      <p>Harçlar 1 Ocak 2027'de %27,83 arttı. Sınıflara göre tutarlar: <a class="inline" href="/ehliyet-harci/">ehliyet harcı 2027</a>.</p>
      <h2 id="nasil">Ehliyet nasıl yenilenir?</h2>
      <ol>
        <li><b>Sağlık raporu al.</b> Sağlık Bakanlığının yetkilendirdiği bir sağlık kuruluşundan sürücü sağlık raporu alınır.</li>
        <li><b>Ücreti yatır.</b> Değerli kağıt bedeli (ve varsa harç) vergi dairesi vezneleri, anlaşmalı bankalar ya da PTT'ye; vakıf payı anlaşmalı bankalara yatırılır (<a class="inline" href="/ehliyet-harci/#bankalar">banka listesi</a>).</li>
        <li><b>Randevu al.</b> <a class="inline" href="https://randevu.nvi.gov.tr" target="_blank" rel="noopener">randevu.nvi.gov.tr</a>, e-Devlet, NVİ Mobil ya da ALO 199 üzerinden alınır.</li>
        <li><b>Nüfus müdürlüğüne git.</b> Başvuruyu kendin yaparsın, vekaletle yapılamaz. Randevuna 60 dakikadan fazla gecikirsen başvurun alınmaz.</li>
        <li><b>Geçici belgeyi iste.</b> Yeni ehliyetin gelene kadar araç kullanabilmen için 15 gün geçerli <a class="inline" href="#gecici-belge">geçici belge</a> verilebilir.</li>
      </ol>
      <p>Yeni ehliyet, başvuruda verdiğin adrese PTT ile gelir; gönderim için ayrıca ücret ödenmez.</p>
      <h2 id="randevu">Ehliyet randevusu nasıl alınır ve iptal edilir?</h2>
      <p>Yenileme ve ilk ehliyet başvurusu aynı randevu sisteminden yürür. Randevusuz başvuru alınmaz.</p>
      <ol>
        <li><a class="inline" href="https://randevu.nvi.gov.tr" target="_blank" rel="noopener">randevu.nvi.gov.tr</a> adresinde <b>Sürücü Belgesi</b> seçeneğini aç. e-Devlet, NVİ Mobil, Nüfusmatik ve ALO 199 da aynı işi görür.</li>
        <li>Başvuru yapacağın ilçe nüfus müdürlüğünü, günü ve saati seç.</li>
        <li>Randevu saatinden 30 dakika öncesinden 60 dakika sonrasına kadar sıra numarası al.</li>
      </ol>
      <p><b>Gidemeyeceksen</b> randevu saatinden önce iptal et. İptal etmezsen aynı belge için 15 gün yeni randevu alamazsın. İptal aynı kanallardan ya da telefonuna gelen SMS'teki bağlantıdan yapılır; iptal sayısında sınır yoktur. Hafta sonu randevusu ve randevu bulamayanlar için: <a class="inline" href="/ehliyet-randevusu/">ehliyet randevusu</a>.</p>
      <h2 id="gecici-belge">Geçici ehliyet belgesi kaç gün geçerli?</h2>
      <p>Geçici ehliyet belgesi <b>15 gün</b> geçerlidir. Resmî adı "Sürücü Belgesi Yerine Geçen Geçici Belge"dir; yeni ehliyetin gelene kadar araç kullanabilmeni sağlar.</p>
      <ul>
        <li><b>Kime verilir?</b> Ehliyetini yenileyen ya da kayıp ve yıpranma nedeniyle yenisini isteyen, başvurusu tamamlanmış kişilere.</li>
        <li><b>Nasıl alınır?</b> Başvuru sırasında nüfus müdürlüğü görevlisinden istersin. Yönetmelik "verilebilir" dediği için kendiliğinden gelmesini bekleme.</li>
        <li><b>Ne zaman biter?</b> Yeni ehliyet eline ulaştığı an, 15 gün dolmamış olsa da geçersiz olur.</li>
        <li><b>15 gün doldu, ehliyet gelmediyse</b> süresi biten belgeyle yola çıkma. Kartın hangi aşamada olduğuna randevu.nvi.gov.tr, e-Devlet, NVİ Mobil ya da ALO 199'dan bak.</li>
      </ul>
      <p>Yönetmelikteki bu hüküm yenileme, kayıp ve yıpranma başvuruları içindir; ilk kez ehliyet alanlar için geçici belgeden söz edilmez. Sınavı yeni geçtiysen ehliyetin gelmeden araç kullanma.</p>
      <h2 id="belgeler">Ehliyet yenileme için gerekli belgeler</h2>
      <ul>
        <li>Kimlik belgesi</li>
        <li>Mevcut ehliyet (kayıp ya da çalıntı değilse)</li>
        <li>Sürücü sağlık raporu</li>
        <li>1 adet biyometrik fotoğraf (son 6 ay içinde çekilmiş)</li>
        <li>Kan grubunu gösteren belge ya da sözlü veya yazılı beyan</li>
      </ul>
      <p>Ücretin ödendiği ve adli sicil kaydı sistemden kontrol edilir; bunlar için belge götürmene gerek yok. İlk kez ehliyet alacaklar için liste farklıdır: <a class="inline" href="/ehliyet-icin-gerekli-belgeler/">ehliyet için gerekli belgeler</a>.</p>
      <h2 id="sure">Ehliyet kaç yılda bir yenilenir?</h2>
      {tablo(["Ehliyet sınıfı", "Geçerlilik süresi"], [("M, A1, A2, A, B1, B, BE, F, G", "10 yıl"), ("C1, C1E, C, CE, D1, D1E, D, DE", "5 yıl")])}
      <p>1 Ocak 2016'da verilen ilk yeni tip B sınıfı ehliyetlerin süresi 1 Ocak 2026'da doldu. 2017'de alınan B sınıfı ehliyetlerin süresi de 2027'de dolar. Son geçerlilik tarihi ehliyetin ön yüzünde, 4b numaralı satırda yazar.</p>
      <p><b>65 yaş üstü için yeni kural var mı?</b> Haberlerde 65 yaşını geçenlerin ehliyetini 3 yılda bir yenileyeceği yazıyor. Bu, Meclis'e sunulmuş bir kanun teklifidir. 24 Aralık 2026 itibarıyla yürürlüğe girdiğini gösteren resmî bir metin bulamadık.</p>
      <h2 id="ceza">Süresi dolmuş ehliyetle araç kullanmanın cezası</h2>
      <p>Süresi biten ehliyetle araç kullanana 2027'de <b>6.023 TL</b> para cezası kesilir ve ehliyet geri alınır (2026'da 4.712 TL idi). Eski tip ehliyetle araç kullananın ehliyeti de geri alınır. Resmî kaynak: <a class="inline" href="https://www.trafik.gov.tr/kurumlar/trafik.gov.tr/trafik-para-cezasi/2027/2027-Yili-Trafik-Idari-Para-Ceza-Rehberi.pdf" target="_blank" rel="noopener">Emniyet Genel Müdürlüğü, 2027 Yılı Trafik İdari Para Ceza Rehberi</a> (madde 39/3). Öteki tutarlar: <a class="inline" href="/ehliyet-cezalari/">ehliyet cezaları</a>.</p>
      <h2 id="kayip">Kayıp ya da çalınan ehliyet nasıl yenilenir?</h2>
      <p>Adımlar aynıdır, yalnızca eski ehliyet istenmez. Kayıp bildirimini e-Devlet'teki <a class="inline" href="https://www.turkiye.gov.tr/nvv-surucu-belgesi-kayip-bildirimi" target="_blank" rel="noopener">Sürücü Belgesi Kayıp Bildirimi</a> hizmetinden yapabilirsin. Ücret 2027'de yine 2.660 TL'dir.</p>
      <h2 id="yipranma">Yıpranan ehliyet ve kimlik bilgisi değişikliği</h2>
      <p>Ehliyetin süresi dolmadan da değiştirilebilir: kart kırıldıysa, yıprandıysa, üzerinde tahrifat varsa ya da adın, soyadın gibi kimlik bilgilerin değiştiyse. Adımlar ve belgeler yenilemeyle aynıdır; ücret 2027'de yine 2.660 TL'dir ve harç ödenmez. Ad ya da soyadı değişikliğinden sonra ehliyetin yenilenmesi gerekir.</p>
      <h2>Yenilemede sınav var mı?</h2>
      <p>Hayır. Yenilemede yazılı sınava ya da direksiyon sınavına girilmez, kursa gidilmez. Yeni bir sınıf eklemek istersen direksiyon eğitimi ve sınavı gerekir: <a class="inline" href="/ehliyet-sinifi-yukseltme/">ehliyet sınıfı yükseltme</a>.</p>
      <p>Kaynaklar: <a class="inline" href="https://www.nvi.gov.tr/sss-surucu-belgeleri-hizmetleri" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, sürücü belgesi soruları</a> ve <a class="inline" href="https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.8182.pdf" target="_blank" rel="noopener">Karayolları Trafik Yönetmeliği</a> madde 83 ve 87.</p>
      <div class="cta-box">
        <p>Yakının ilk ehliyetini mi alacak? Sınava hazır gitsin</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Ehliyet yenileme ücreti ne kadar?", "Yeni tip ehliyette 2027 ücreti 2.660 TL'dir: 2.160 TL değerli kağıt bedeli ve 500 TL vakıf payı. Eski tip B sınıfı ehliyette harçla birlikte 11.294,40 TL ödenir."),
    ("2027 ehliyet yenileme ücreti belli oldu mu?", "Evet. 2027'de değerli kağıt bedeli 2.160 TL, vakıf payı 500 TL; toplam 2.660 TL."),
    ("Eski tip ehliyet hâlâ geçerli mi?", "Hayır. Eski tip ehliyetler Kasım 2025'ten beri geçersiz. Nüfus müdürlüğüne başvurup sınıf harcı, değerli kağıt bedeli ve vakıf payını ödeyerek yeni tip ehliyet alınabilir."),
    ("Ehliyet yenileme nereden yapılır?", "Randevu alınarak nüfus müdürlüğünden yapılır. Randevu randevu.nvi.gov.tr, e-Devlet, NVİ Mobil ya da ALO 199 üzerinden alınır."),
    ("Geçici ehliyet belgesiyle araç kullanılır mı?", "Evet. Yenileme ya da kayıp başvurusunda verilen geçici belgeyle 15 gün araç kullanılabilir. Yeni ehliyet teslim edilince geçici belge geçersiz olur."),
    ("Ehliyet süresi dolmadan yenilenir mi?", "Kayıp, çalıntı, kimlik bilgisi değişikliği, kartın kırılması ya da sınıf eklenmesi gibi bir neden varsa süresi dolmadan da değiştirilebilir."),
)}""",
    },
    {
        "yol": "ehliyet-sinav-sonucu",
        "guncelleme": "28.12.2026",
        "tarih": "2026-12-24",
        "baslik": "Ehliyet Sınav Sonucu Öğrenme: E-Sınav ve Direksiyon",
        "aciklama": "Ehliyet e-sınav sonucu aynı gün esinav.meb.gov.tr'de e-Devlet girişiyle öğrenilir. Direksiyon sınav sonucu, itiraz süresi, sertifika ve sonraki adımlar.",
        "h1": "Ehliyet Sınav Sonucu Nasıl Öğrenilir?",
        "kirinti": [],
        "govde": f"""      <p class="lead">Yazılı sınav (e-sınav) sonucunu sınavdan çıkınca salondaki bilgisayardan ya da <b>esinav.meb.gov.tr</b> adresinden öğrenirsin. Direksiyon sınavının sonucunu kursundan öğrenirsin; geçtiysen sertifikan <b>e-Devlet</b>'te görünür.</p>
      {tablo(["Sınav", "Sonuç nerede?", "Ne zaman?"], [("Yazılı sınav (e-sınav)", "Salondaki bilgisayar, esinav.meb.gov.tr, kursun", "Aynı gün"), ("Direksiyon sınavı", "Kursun; geçtiysen e-Devlet'te sertifika", "Müdürlük sonucu sisteme işleyince")])}
      <h2 id="e-sinav">E-sınav sonucu nasıl öğrenilir?</h2>
      <ol>
        <li><a class="inline" href="https://esinav.meb.gov.tr" target="_blank" rel="noopener">esinav.meb.gov.tr</a> adresini aç.</li>
        <li>Üstteki <b>Sonuç Öğren</b> düğmesine bas.</li>
        <li>e-Devlet ile giriş yap; sonucun listelenir.</li>
      </ol>
      <p>Giriş yaparken hata alırsan e-Devlet'te <b>İki Aşamalı Giriş</b> ayarını kontrol et. MEB'in sistemi sonucu göstermek için bu özelliğin açık olmasını istiyor.</p>
      <p>Geçme notu 70'tir, yani 50 sorudan en az 35 doğru gerekir. Doğru sayını puana çevirmek için <a class="inline" href="/ehliyet-sinavi-puan-hesaplama/">puan hesaplama</a> sayfasını kullan.</p>
      <h2 id="direksiyon">Direksiyon sınav sonucu nasıl öğrenilir?</h2>
      <p>Komisyon sonuçları sınav günü listeye yazar. Millî Eğitim Müdürlüğü bu listeyi sistemde onaylar ve bir örneğini kursa verir. Bu yüzden sonucu en hızlı kursundan öğrenirsin.</p>
      <p>Geçtiysen sürücü sertifikan e-Devlet'teki <a class="inline" href="https://www.turkiye.gov.tr/milli-egitim-motorlu-tasit-surucu-sertifikasi-sorgulama" target="_blank" rel="noopener">Motorlu Taşıt Sürücü Sertifikası Sorgulama</a> hizmetinde görünür. Hangi hatalarla kalındığı <a class="inline" href="/direksiyon-sinavi/">direksiyon sınavı rehberinde</a>.</p>
      <h2 id="gectim">Sınavı geçtim, şimdi ne yapacağım?</h2>
      {tablo(["Geçtiğin sınav", "Sonraki adım"], [("Yazılı sınav", "Direksiyon eğitimi; 90 gün içinde tamamlanmalı"), ("Direksiyon sınavı", "Harcı yatır, sağlık raporu ve fotoğrafla nüfus müdürlüğünden ehliyet başvurusu yap")])}
      <p>Sertifika tek başına araç kullanma hakkı vermez; ehliyetini almadan trafiğe çıkma. Yalnız sertifikayla araç kullanmanın cezası 2027'de 14.865 TL'dir (<a class="inline" href="/ehliyet-cezalari/">ehliyet cezaları</a>). 9 Temmuz 2022 ve sonrasında alınan sertifikalarda süre sınırı yoktur; sorgulama ve ehliyete çevirme adımları: <a class="inline" href="/surucu-sertifikasi/">sürücü sertifikası</a>. Başvuruda istenenler: <a class="inline" href="/ehliyet-icin-gerekli-belgeler/">ehliyet için gerekli belgeler</a>.</p>
      <h2 id="kaldim">Sınavdan kaldım, ne olacak?</h2>
      <ul>
        <li><b>Yazılı sınav:</b> En erken 15 gün sonra yeni randevu alırsın. 45 gün içinde başvurmazsan bir hakkın daha yanar.</li>
        <li><b>Direksiyon sınavı:</b> Kursta en az 2 saat ders alıp ilçenin sonraki sınavına girersin.</li>
      </ul>
      <p>İkisinde de dört hakkın var. Ödenecek tutar: <a class="inline" href="/direksiyon-sinavi-ucreti/">sınavda kalınca ne ödenir?</a></p>
      <h2 id="itiraz">E-sınav sonucuna itiraz</h2>
      <p>MEB'in e-sınav kılavuzuna göre itiraz, sonucun yayımlanmasından itibaren <b>5 takvim günü</b> içinde dilekçeyle MEB Ölçme, Değerlendirme ve Sınav Hizmetleri Genel Müdürlüğüne yapılır. Dilekçeye itiraz ücretinin dekontu eklenir. Faksla yapılan itiraz kabul edilmez. Güncel ücreti kursundan öğren.</p>
      <div class="cta-box">
        <p>Yeniden mi gireceksin? Bu kez eksiğini bilerek gir</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-sinav-sorulari/">Çıkmış Sorular</a>
      </div>
{sss(
    ("Ehliyet sınav sonucu ne zaman açıklanır?", "Yazılı sınavın (e-sınav) sonucu aynı gün, sınav bitince öğrenilir. Direksiyon sınavının sonucu sınav günü listeye yazılır, Millî Eğitim Müdürlüğü onaylayınca sisteme işlenir."),
    ("Direksiyon sınav sonucu e-Devlet'te görünür mü?", "Sınavı geçenlerin sürücü sertifikası e-Devlet'te görünür. Sertifika görünmüyorsa sonucu kursuna sor; henüz işlenmemiş ya da sınavdan kalınmış olabilir."),
    ("Ehliyet sınav sonucu T.C. kimlik numarasıyla öğrenilir mi?", "MEB'in e-sınav sitesi artık e-Devlet girişi istiyor. Sonuç Öğren düğmesine basıp e-Devlet ile giriş yapman gerekir."),
    ("Direksiyon sınavından kaldığımı nasıl anlarım?", "Bir kırmızı ya da iki sarı hata yapan aday kalır. Kesin sonucu kursundan öğrenirsin."),
    ("Ehliyet sınavı sonucu kaç gün geçerli?", "Yazılı sınavı geçtikten sonra direksiyon eğitimini 90 gün içinde tamamlaman gerekir. 9 Temmuz 2022 ve sonrasında alınan sürücü sertifikasında süre sınırı yoktur."),
)}""",
    },
    {
        "yol": "surucu-kursu-fiyatlari",
        "tarih": "2026-12-24",
        "baslik": "Sürücü Kursu Fiyatları 2026-2027: Ehliyet Kursu Ücreti",
        "aciklama": "Sürücü kursu fiyatları 2026'da B sınıfı için 18.000 – 30.000 TL. İl taban fiyatları, ücrete dahil olanlar, ek ders ücreti ve 2027 zammı ne zaman belli olur?",
        "h1": "Sürücü Kursu Fiyatları 2026-2027",
        "kirinti": [("Ehliyet Fiyatları", "/ehliyet-fiyatlari/")],
        "govde": f"""      <p class="lead">Ehliyet kursu 2026'da B sınıfı (otomobil) için <b>18.000 – 30.000 TL</b> arasındadır. Her ilin bir taban fiyatı vardır; kurslar bunun altına inemez. 2027 taban fiyatlarını iller <b>ocakta</b> belirler, yeni fiyatlar <b>1 Şubat 2027</b>'de başlar.</p>
      <h2 id="fiyat">Sınıfa göre ehliyet kursu fiyatları</h2>
      {tablo(["Sınıf", "Kurs ücreti (2026)", "İstanbul taban fiyatı"], [("B (otomobil)", "18.000 – 30.000 TL", "20.076 TL"), ("A1 (125 cc motosiklet)", "10.000 – 15.000 TL", "14.326 TL"), ("A2 (35 kW'a kadar motosiklet)", "12.000 – 18.000 TL", "16.717 TL"), ("A (tüm motosikletler)", "Kursa göre değişir", "20.041 TL"), ("F (traktör)", "Kursa göre değişir", "16.677 TL")])}
      <p>İstanbul tutarları, bir sürücü kursunun yayımladığı komisyon listesinden alındı ve liraya yuvarlandı. Ağrı'da 2026 B sınıfı taban fiyatı 21.950 TL olarak açıklandı. İlinin güncel tutarını il Millî Eğitim Müdürlüğünden ya da kurstan öğrenebilirsin.</p>
      <p>Kurs ücreti toplam maliyetin bir parçasıdır. Harç ve sınav ücretleriyle birlikte B sınıfı ehliyet 2026'da yaklaşık 30.000 – 42.000 TL tutar: <a class="inline" href="/ehliyet-fiyatlari/#hesapla">toplam maliyetini hesapla</a>.</p>
      <h2 id="2027">2027 sürücü kursu fiyatları belli oldu mu?</h2>
      <p>Hayır. 24 Aralık 2026 itibarıyla açıklanmış bir taban fiyat bulamadık. Haberlere göre kurslar yüzde 50 ile 80 arasında zam istiyor; İstanbul ve Ankara'daki kurs temsilcileri B sınıfı için yaklaşık <b>35.000 TL</b> bekliyor. Bu bir beklentidir, karar değildir.</p>
      <h2 id="taban">Taban fiyat nasıl belirlenir?</h2>
      <p>Her ilde vali ya da vali yardımcısının başkanlığında 7 kişilik bir komisyon, ocak ayında ders saati ücretlerini belirler. Tutarlar 1 Şubat'tan itibaren bir yıl geçerlidir. Kurslar daha yüksek fiyat verebilir ama bu tutarın altına inemez.</p>
      <p>Bu yüzden taban fiyatın çok altındaki bir teklifte dikkatli ol: hangi derslerin ve ücretlerin dışarıda bırakıldığını sor.</p>
      <h2 id="dahil">Kurs ücretine neler dahil?</h2>
      {tablo(["Genelde dahil", "Genelde ayrı ödenir"], [("Teorik dersler (34 saat)", "Yazılı sınav ücreti: 1.250 TL (2026)"), ("Direksiyon eğitimi (B için en az 16 saat)", "Direksiyon sınavı ücreti: 2.000 TL (2026)"), ("Eğitim aracı ve usta öğretici", "Harç, değerli kağıt ve vakıf payı"), ("Sınav başvuru işlemleri", "Sağlık raporu ve ek direksiyon dersleri")])}
      <p>Direksiyon sınavında kalırsan yeni sınavdan önce kursta en az 2 saat ders almak zorundasın ve bu ders ücretlidir. Ayrıntılar: <a class="inline" href="/direksiyon-sinavi-ucreti/">direksiyon sınavı ücreti</a>.</p>
      <h2 id="sor">Kayıt olmadan önce kursa ne sormalı?</h2>
      <ul>
        <li>Fiyata yazılı sınav ve direksiyon sınavı ücretleri dahil mi?</li>
        <li>Kaç saat direksiyon dersi var, kaçı trafikte?</li>
        <li>Ek direksiyon dersinin saati ne kadar?</li>
        <li>Taksit olursa toplam tutar değişiyor mu?</li>
        <li>Vazgeçersem ne kadar iade alırım?</li>
        <li><a class="inline" href="/ehliyet-siniflari/otomatik-ehliyet/">Otomatik vites</a> için fiyat farkı var mı?</li>
      </ul>
      <p>Cevapları sözleşmede yazılı olarak iste.</p>
      <h2 id="ne-zaman">Kursa şimdi mi, 2027'de mi yazılmalı?</h2>
      <p>Yeni taban fiyatlar 1 Şubat 2027'de başlar; sektör zam bekliyor. Kayıt yaptıracaksan kurstan, hangi yılın fiyatının uygulanacağını yazılı olarak iste. Harç ve sınav ücretleri ise kursa kayıt gününe göre değil, ödendikleri zamanki tarifeye göre alınır.</p>
      <div class="cta-box">
        <p>Yazılı sınavı ilk seferde geç, yeniden ücret ödeme</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Ehliyet kursu ne kadar?", "2026'da B sınıfı ehliyet kursu 18.000 – 30.000 TL arasındadır. Harç ve sınav ücretleri bu tutara dahil değildir."),
    ("Sürücü kurslarının fiyatı neden farklı?", "Taban fiyatı her ilde ayrı bir komisyon belirler. Kurslar taban fiyatın üzerinde istedikleri fiyatı verebilir; ders saati, araç ve otomatik vites seçeneği de fiyatı değiştirir."),
    ("2027 ehliyet kursu fiyatları ne zaman açıklanır?", "İl komisyonları yeni ders ücretlerini ocak ayında belirler. Yeni fiyatlar 1 Şubat 2027'den itibaren bir yıl uygulanır."),
    ("B ehliyetim var, motor için kurs ücreti daha mı az?", "Genelde evet. Ehliyeti olan aday teorik ders almaz ve yazılı sınava girmez, yalnızca direksiyon eğitimi alır."),
)}""",
    },
    {
        "yol": "dijital-ehliyet",
        "tarih": "2026-12-24",
        "baslik": "Dijital Ehliyet Nedir, Nasıl Alınır? Kimliğe Ehliyet Yükleme",
        "aciklama": "Ehliyetini çipli kimlik kartına ücretsiz yükletebilirsin. Telefondan gösterilen ehliyet trafikte geçerli mi? Dijital ehliyet başvurusu ve takograf kartı ücreti.",
        "h1": "Dijital Ehliyet Nedir, Nasıl Alınır?",
        "kirinti": [],
        "govde": f"""      <p class="lead">Ehliyetini çipli kimlik kartına <b>ücretsiz</b> yükletebilir, trafiğe yalnızca kimliğinle çıkabilirsin. Türkiye'de telefondan gösterilen ve ehliyet yerine geçen bir uygulama ise henüz yok. Tır ve otobüs şoförlerinin "dijital ehliyet" dediği kart da ayrı bir belgedir.</p>
      <h2>Dijital ehliyet denince üç farklı şey kastedilir</h2>
      {tablo(["Hangisi?", "Kimin için?", "Ücret"], [("Kimlik kartına yüklenen ehliyet", "Çipli kimliği ve ehliyeti olan herkes", "Ücretsiz"), ("Telefonda ehliyet", "Türkiye'de henüz yok", "—"), ("Takograf sürücü kartı", "Takograflı kamyon, tır ve otobüs kullananlar", "2.334 TL")])}
      <h2 id="kimlik">Ehliyet kimlik kartına nasıl yüklenir?</h2>
      <ol>
        <li><a class="inline" href="https://randevu.nvi.gov.tr" target="_blank" rel="noopener">randevu.nvi.gov.tr</a> adresinden ya da ALO 199'dan randevu al. Randevusuz işlem yapılmaz.</li>
        <li>Çipli kimlik kartın ve ehliyetinle nüfus müdürlüğüne git.</li>
        <li>Ehliyet bilgilerin kimliğinin çipine yüklenir; işlem kısa sürer.</li>
      </ol>
      <p>Yükleme isteğe bağlıdır ve ücret alınmaz. Yeni kimlik ve yeni ehliyete aynı anda başvuruyorsan ehliyetinin kimliğe yüklü gelmesini isteyebilirsin. İşlemden sonra araç kullanırken ehliyet taşıman gerekmez, ama <b>kimliğin yanında olmalı</b>.</p>
      <p>Yurt dışında araç kullanacaksan ehliyet kartını yanına al; kimliğe yükleme Türkiye'deki denetimler için yapılan bir uygulamadır.</p>
      <h2 id="telefon">Telefondan ehliyet göstermek geçerli mi?</h2>
      <p>Hayır. e-Devlet'te ehliyet bilgilerini görebilirsin ama bu ekran ehliyet kartının yerini tutmaz. Karayolları Trafik Kanunu, sürücünün belgesini yanında bulundurmasını ve istendiğinde göstermesini zorunlu tutar; uymayana para cezası kesilir.</p>
      <p>"Mobil ehliyet başladı" haberlerinin bir kısmı Almanya'daki uygulamayla ilgilidir. 24 Aralık 2026 itibarıyla Türkiye'de böyle bir uygulamanın başladığını gösteren resmî bir duyuru bulamadık.</p>
      <h2 id="e-devlet">e-Devlet'te ehliyetle ilgili neler yapılır?</h2>
      <ul>
        <li>Sürücü belgesi bilgilerini görme</li>
        <li>Ehliyet başvurusu için randevu alma ve başvuru durumuna bakma</li>
        <li>Kayıp ehliyet bildirimi</li>
        <li>Sürücü sertifikası sorgulama: <a class="inline" href="/ehliyet-sinav-sonucu/">sınav sonucu öğrenme</a></li>
      </ul>
      <p>e-Devlet'ten ehliyet kartının kendisi alınmaz; başvuru için nüfus müdürlüğüne gitmek gerekir. Süresi dolan ehliyet için <a class="inline" href="/ehliyet-yenileme/">ehliyet yenileme</a> sayfasına bak.</p>
      <h2 id="takograf">Takograf sürücü kartı (şoförler için dijital ehliyet)</h2>
      <p>Sayısal takograf, aracın hızını ve şoförün çalışma ve dinlenme sürelerini kaydeden cihazdır. Bu cihazın bulunduğu ticari araçları kullananlar kendi adlarına bir <b>sürücü kartı</b> alır. Kart ehliyet yerine geçmez, ehliyete ek olarak kullanılır.</p>
      <p>Kartı Türkiye Odalar ve Borsalar Birliği (TOBB) verir. Başvuru e-Devlet'teki <a class="inline" href="https://www.turkiye.gov.tr/sayisal-takograf-kart-basvuru-sistemi-6617" target="_blank" rel="noopener">Sayısal Takograf Kart Başvuru Sistemi</a> üzerinden başlar. Sürücü kartı ücreti 1 Temmuz 2026'dan beri <b>2.334 TL</b>'dir.</p>
      <p>Otomobilini özel işlerin için kullanıyorsan bu karta ihtiyacın yok. Araç kullanma süreleri için: <a class="inline" href="/dersler/trafik-ve-cevre/arac-kullanma-sureleri/">araç kullanma süreleri</a>.</p>
      <p>Kaynaklar: <a class="inline" href="https://www.icisleri.gov.tr/cipli-kimlikte-yeni-donem-basladi" target="_blank" rel="noopener">İçişleri Bakanlığı duyurusu</a>, <a class="inline" href="https://staum.tobb.org.tr/" target="_blank" rel="noopener">TOBB Sayısal Takograf</a>, Karayolları Trafik Kanunu madde 44.</p>
      <div class="cta-box">
        <p>Ehliyetin henüz yok mu? Yazılı sınavı ilk girişte geç</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Dijital ehliyet ücretli mi?", "Ehliyetin kimlik kartına yüklenmesi ücretsizdir. Şoförlerin kullandığı takograf sürücü kartı ise 2.334 TL'dir (1 Temmuz 2026 tarifesi)."),
    ("Ehliyet kimliğe yüklenince ehliyet kartı taşımak gerekir mi?", "Türkiye'de gerekmez; ehliyet yüklü çipli kimlik kartını yanında bulundurman yeterlidir. Yurt dışında ehliyet kartını yanına al."),
    ("e-Devlet'ten dijital ehliyet alınır mı?", "Hayır. e-Devlet'te ehliyet bilgilerin görünür ve randevu alınır, ancak ehliyet yerine geçen bir dijital belge verilmez."),
    ("Otomobil kullananlar takograf kartı almak zorunda mı?", "Hayır. Kart, sayısal takograf bulunan ticari araçları kullanan şoförler içindir."),
)}""",
    },
    {
        "yol": "ehliyet-randevusu",
        "guncelleme": "02.01.2027",
        "icindekiler": True,
        "tarih": "2027-01-02",
        "baslik": "Ehliyet Randevusu Nasıl Alınır? İptal, Sorgulama, Hafta Sonu",
        "aciklama": "Ehliyet randevusu randevu.nvi.gov.tr, e-Devlet, NVİ Mobil ya da ALO 199'dan alınır. Randevu iptali, gecikme süresi, hafta sonu randevusu ve gereken belgeler.",
        "h1": "Ehliyet Randevusu Nasıl Alınır?",
        "kirinti": [],
        "govde": f"""      <p class="lead">Ehliyet başvurusu nüfus müdürlüğüne <b>randevuyla</b> yapılır. İlk ehliyet, yenileme, kayıp ve sınıf ekleme aynı randevu sisteminden yürür; randevuyu internetten birkaç dakikada alır, istediğin ilçeyi seçersin.</p>
      {tablo(["Soru", "Kısa cevap"], [("Randevu nereden alınır?", "randevu.nvi.gov.tr, e-Devlet, NVİ Mobil, Nüfusmatik ya da ALO 199"), ("Hangi müdürlüğe gidilir?", "Yetkili 983 ilçe nüfus müdürlüğünden istediğine"), ("Ne zaman orada olmalı?", "Randevu saatinden 30 dakika önce ile 60 dakika sonra arasında"), ("Başkası benim yerime gidebilir mi?", "Hayır, başvuruyu kendin yaparsın")])}
      <h2 id="islemler">Hangi işlemler için randevu gerekir?</h2>
      {tablo(["İşlem", "Ayrıntı"], [("İlk ehliyet başvurusu (sınavları geçtikten sonra)", '<a class="inline" href="/ehliyet-icin-gerekli-belgeler/">Gerekli belgeler</a>'), ("Süresi dolan ehliyeti yenileme", '<a class="inline" href="/ehliyet-yenileme/">Ehliyet yenileme</a>'), ("Kayıp, çalıntı ya da yıpranmış ehliyet", '<a class="inline" href="/ehliyet-yenileme/#kayip">Kayıp ehliyet</a>'), ("Ehliyete yeni sınıf ekleme", '<a class="inline" href="/ehliyet-sinifi-yukseltme/">Sınıf yükseltme</a>'), ("Ehliyeti kimlik kartına yükleme", '<a class="inline" href="/dijital-ehliyet/#kimlik">Dijital ehliyet</a>')])}
      <h2 id="nasil">Adım adım ehliyet randevusu alma</h2>
      <ol>
        <li><b>Önce ödemeleri yap.</b> Harç, değerli kağıt bedeli ve vakıf payı sistemden kontrol edilir; dekont götürmen gerekmez. Tutarlar: <a class="inline" href="/ehliyet-harci/">ehliyet harcı</a>.</li>
        <li><b>Randevu ekranını aç.</b> <a class="inline" href="https://randevu.nvi.gov.tr" target="_blank" rel="noopener">randevu.nvi.gov.tr</a> adresinde <b>Sürücü Belgesi</b> seçeneğine gir. e-Devlet, NVİ Mobil, Nüfusmatik ve ALO 199 aynı işi görür.</li>
        <li><b>İlçeyi, günü ve saati seç.</b> Başvurunu, sertifikanı aldığın ile bakılmaksızın yetkili herhangi bir nüfus müdürlüğüne yapabilirsin.</li>
        <li><b>Randevu günü sıra numarası al.</b> Müdürlükte sıramatikten ya da dijital sıramatikten numara alırsın.</li>
      </ol>
      <h2 id="saat">Randevuya kaçta gitmeli, geç kalınırsa ne olur?</h2>
      <p>Sıra numarasını randevu saatinden <b>30 dakika öncesinden 60 dakika sonrasına</b> kadar alabilirsin. Randevu saatini 60 dakikadan fazla geçirirsen başvurun alınmaz; yeni randevu alman gerekir.</p>
      <h2 id="hafta-sonu">Hafta sonu ehliyet randevusu alınır mı?</h2>
      <p>Nüfus müdürlükleri olağan düzende hafta içi çalışır. Yoğun dönemlerde bazı müdürlükler cumartesi ve pazar günleri de randevu açar. Bunu anlamanın yolu randevu ekranına bakmaktır: seçtiğin ilçede hafta sonu için saat görünüyorsa o müdürlük o gün açıktır. Görünmüyorsa yakın ilçeleri dene ya da ALO 199'a sor.</p>
      <h2 id="iptal">Ehliyet randevusu nasıl iptal edilir ya da değiştirilir?</h2>
      <p>Gidemeyeceksen randevuyu <b>saatinden önce</b> iptal et. İptal, randevuyu aldığın kanallardan ya da telefonuna gelen SMS'teki bağlantıdan yapılır; iptal sayısında sınır yoktur. İptal etmeden gitmezsen aynı belge için 15 gün yeni randevu alamazsın.</p>
      <p>Günü ya da saati değiştirmek için ayrı bir işlem yoktur: mevcut randevuyu iptal edip yenisini alırsın.</p>
      <h2 id="belgeler">Randevuya giderken yanına ne almalısın?</h2>
      <ul>
        <li>Kimlik belgesi</li>
        <li>Sürücü sağlık raporu</li>
        <li>1 adet biyometrik fotoğraf (son 6 ay içinde çekilmiş)</li>
        <li>Kan grubunu gösteren belge ya da beyanın</li>
        <li>Varsa mevcut ehliyetin (yenileme ve sınıf eklemede)</li>
      </ul>
      <p>Sürücü sertifikası, öğrenim belgesi, ödemeler ve adli sicil kaydı sistemden kontrol edilir. İlk başvuru için tam liste: <a class="inline" href="/ehliyet-icin-gerekli-belgeler/">ehliyet için gerekli belgeler</a>.</p>
      <h2 id="bulamiyorum">Randevu bulamıyorum, ne yapabilirim?</h2>
      <ul>
        <li><b>Başka ilçeye bak.</b> Başvuru yetkili her müdürlüğe yapılabildiği için yakın ilçelerin takvimini de kontrol et.</li>
        <li><b>Ekrana farklı saatlerde yeniden bak.</b> İptal edilen randevular yeniden seçilebilir olur.</li>
        <li><b>ALO 199'u ara.</b> Çağrı merkezi de randevu verir.</li>
      </ul>
      <h2 id="takip">Başvurudan sonra ehliyet nasıl gelir?</h2>
      <p>Başvurunda sorun yoksa ehliyetin üretilir ve başvuruda verdiğin adrese PTT ile teslim edilir; gönderim için ücret ödenmez. Hangi aşamada olduğunu randevu.nvi.gov.tr, e-Devlet, NVİ Mobil ya da ALO 199'dan takip edersin.</p>
      <p>Kaynak: <a class="inline" href="https://www.nvi.gov.tr/sss-surucu-belgeleri-hizmetleri" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü, sürücü belgesi hizmetleri soruları</a>.</p>
      <div class="cta-box">
        <p>Randevudan önce sınavı geçmen mi gerekiyor?</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Ehliyet randevusu nereden alınır?", "Ehliyet randevusu randevu.nvi.gov.tr adresinden, e-Devlet'ten, NVİ Mobil uygulamasından, Nüfusmatik'ten ya da ALO 199 çağrı merkezinden alınır."),
    ("Ehliyet randevusu iptal edilir mi?", "Evet. Randevu, saatinden önce aynı kanallardan ya da SMS'teki bağlantıdan iptal edilir. İptal etmeden gitmeyenler aynı belge için 15 gün yeni randevu alamaz."),
    ("Ehliyet randevusuna geç kalırsam ne olur?", "Randevu saatinden 60 dakika sonrasına kadar sıra numarası alabilirsin. 60 dakikayı geçirenlerin başvurusu alınmaz."),
    ("Ehliyet randevusuna başkası gidebilir mi?", "Hayır. Sürücü belgesi başvurusunu kişinin kendisi yapar; vekaletle başvuru alınmaz."),
    ("Ehliyet randevusu başka ilden alınır mı?", "Evet. Başvuru, sürücü sertifikasının alındığı yere bakılmaksızın yetkili herhangi bir nüfus müdürlüğüne yapılabilir."),
)}""",
    },
    {
        "yol": "surucu-sertifikasi",
        "guncelleme": "02.01.2027",
        "tarih": "2027-01-02",
        "baslik": "Sürücü Sertifikası: Sorgulama, Geçerlilik Süresi, Ehliyete Çevirme",
        "aciklama": "Sürücü sertifikası e-Devlet'ten sorgulanır; 9 Temmuz 2022'den sonra alınanlarda süre sınırı yoktur. Sertifikayla araç kullanılmaz. Ehliyete nasıl çevrilir?",
        "h1": "Sürücü Sertifikası Nedir, Nasıl Sorgulanır?",
        "kirinti": [],
        "govde": f"""      <p class="lead">Sürücü sertifikası, yazılı sınavı ve direksiyon sınavını geçtiğini gösteren belgedir. <b>Ehliyet değildir</b>: sertifikanı nüfus müdürlüğünde ehliyete çevirmeden araç kullanamazsın.</p>
      {tablo(["Soru", "Kısa cevap"], [("Nereden sorgulanır?", "e-Devlet, Motorlu Taşıt Sürücü Sertifikası Sorgulama"), ("Kaç yıl geçerli?", "9 Temmuz 2022 ve sonrasında alınanlarda süre sınırı yok"), ("Sertifikayla araç kullanılır mı?", "Hayır; 2027'de cezası 14.865 TL"), ("Ehliyete nerede çevrilir?", "Randevuyla, yetkili herhangi bir nüfus müdürlüğünde")])}
      <h2 id="nedir">Sürücü sertifikası nedir?</h2>
      <p>Resmî adı Motorlu Taşıt Sürücüsü Sertifikası'dır. Sınavları geçince Millî Eğitim Bakanlığının sisteminde elektronik olarak düzenlenir ve e-Devlet'te görünür. Bilgileri nüfus müdürlüğüne de elektronik olarak iletilir; bu yüzden başvuruda kağıt sertifika istenmez.</p>
      <h2 id="sorgulama">Sürücü sertifikası nasıl sorgulanır?</h2>
      <ol>
        <li>e-Devlet'te <a class="inline" href="https://www.turkiye.gov.tr/milli-egitim-motorlu-tasit-surucu-sertifikasi-sorgulama" target="_blank" rel="noopener">Motorlu Taşıt Sürücü Sertifikası Sorgulama</a> hizmetini aç.</li>
        <li>Kimliğini doğrula; sertifikan sınıfıyla birlikte listelenir.</li>
      </ol>
      <p>Sertifika, direksiyon sınavının sonucu sisteme işlendikten sonra görünür. Sonucun nasıl öğrenildiği: <a class="inline" href="/ehliyet-sinav-sonucu/">ehliyet sınav sonucu</a>.</p>
      <h2 id="sure">Sürücü sertifikası kaç yıl geçerli?</h2>
      <p><b>9 Temmuz 2022 ve sonrasında alınan sertifikalarda süre sınırı yoktur.</b> Sertifikanı aldıktan yıllar sonra da ehliyete çevirebilirsin. Bazı sitelerde yazan "2 yıl" bilgisi eski kuraldır.</p>
      <p>Eski kurala göre süresi dolmuş bir sertifikan varsa durum farklıdır: bu sertifikayla araç kullanan ehliyetsiz sayılır. Ne yapman gerektiğini kursundan ya da ilçe millî eğitim müdürlüğünden öğren.</p>
      <h2 id="arac">Sertifikayla araç kullanılır mı?</h2>
      <p>Hayır. Sertifika, ehliyete çevrilmedikçe karayolunda araç kullanma yetkisi vermez. Sertifikasını ehliyete çevirmeden araç kullanana 2027'de <b>14.865 TL</b> ceza kesilir; aynı ceza aracı kullandıran araç sahibine de yazılır. Öteki tutarlar: <a class="inline" href="/ehliyet-cezalari/">ehliyet cezaları</a>.</p>
      <h2 id="cevirme">Sertifika ehliyete nasıl çevrilir?</h2>
      <ol>
        <li><b>Ödemeleri yap.</b> Sınıf harcı, değerli kağıt bedeli ve vakıf payı: <a class="inline" href="/ehliyet-harci/">ehliyet harcı</a>.</li>
        <li><b>Randevu al.</b> <a class="inline" href="/ehliyet-randevusu/">Ehliyet randevusu</a> internetten alınır; istediğin ilçeyi seçebilirsin.</li>
        <li><b>Nüfus müdürlüğüne git.</b> Kimlik, sağlık raporu ve biyometrik fotoğraf yeter: <a class="inline" href="/ehliyet-icin-gerekli-belgeler/">gerekli belgeler</a>.</li>
        <li><b>Ehliyetini bekle.</b> Kart adresine PTT ile gelir. İlk ehliyette geçici belge verilmez; kart gelmeden araç kullanma.</li>
      </ol>
      <p>Kaynaklar: <a class="inline" href="https://www.nvi.gov.tr/sss-surucu-belgeleri-hizmetleri" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü, sürücü belgesi hizmetleri soruları</a>; ceza tutarı <a class="inline" href="https://www.trafik.gov.tr/kurumlar/trafik.gov.tr/trafik-para-cezasi/2027/2027-Yili-Trafik-Idari-Para-Ceza-Rehberi.pdf" target="_blank" rel="noopener">Emniyet Genel Müdürlüğü, 2027 Yılı Trafik İdari Para Ceza Rehberi</a> (madde 42/11).</p>
      <div class="cta-box">
        <p>Sertifikaya giden yol yazılı sınavdan geçer</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/direksiyon-sinavi/">Direksiyon Sınavı Rehberi</a>
      </div>
{sss(
    ("Sürücü sertifikası kaç yıl geçerli?", "9 Temmuz 2022 ve sonrasında alınan sürücü sertifikalarında süre sınırı yoktur. Sertifika, ehliyete çevrilmedikçe araç kullanma yetkisi vermez."),
    ("Sürücü sertifikasıyla araç kullanılır mı?", "Hayır. Sertifikasını ehliyete çevirmeden araç kullanana 2027'de 14.865 TL ceza kesilir; aynı ceza araç sahibine de yazılır."),
    ("Sürücü sertifikası nereden sorgulanır?", "e-Devlet'teki Motorlu Taşıt Sürücü Sertifikası Sorgulama hizmetinden sorgulanır."),
    ("Sertifika başka ilde ehliyete çevrilir mi?", "Evet. Başvuru, sertifikanın alındığı yere bakılmaksızın yetkili herhangi bir nüfus müdürlüğüne yapılabilir."),
)}""",
    },
    {
        "yol": "ehliyet-cezalari",
        "guncelleme": "02.01.2027",
        "icindekiler": True,
        "tarih": "2027-01-02",
        "baslik": "Ehliyet Cezaları 2027: Ehliyetsiz Araç Kullanma, Alkol, Ceza Puanı",
        "aciklama": "2027'de ehliyetsiz araç kullanma cezası 51.132 TL. Süresi dolmuş ehliyet, sertifikayla araç kullanma, alkol sınırı ve 100 ceza puanında ehliyetin geri alınması.",
        "h1": "Ehliyet Cezaları 2027",
        "kirinti": [],
        "govde": f"""      <p class="lead">2027'de ehliyetsiz araç kullanmanın cezası <b>51.132 TL</b>'dir ve aynı ceza aracı kullandıran kişiye de yazılır. Bu sayfada ehliyetle ilgili bütün cezalar, alkol sınırı ve ehliyetin hangi durumda geri alındığı tek yerde.</p>
      <h2 id="tutarlar">2027 ehliyet cezaları tablosu</h2>
      {tablo(["İhlal", "2027 cezası", "Ayrıca"], [("Ehliyetsiz araç kullanmak", "<b>51.132 TL</b>", "Aracı kullandırana da 51.132 TL"), ("Ehliyeti geri alınmışken araç kullanmak", "255.660 TL", "Aracı kullandırana 51.132 TL"), ("Ehliyeti iptal edilmişken araç kullanmak", "255.660 TL", "Aracı kullandırana 51.132 TL"), ("Sertifikayı ehliyete çevirmeden araç kullanmak", "14.865 TL", "Araç sahibine de aynı ceza"), ("Ehliyet sınıfının yetmediği aracı kullanmak", "14.865 TL", "20 ceza puanı; araç sahibine de aynı ceza"), ("Süresi dolmuş ehliyetle araç kullanmak", "6.023 TL", "Ehliyet geri alınır"), ("Ehliyeti yanında bulundurmamak", "3.475 TL", "5 ceza puanı")])}
      <p>Resmî kaynak: <a class="inline" href="https://www.trafik.gov.tr/kurumlar/trafik.gov.tr/trafik-para-cezasi/2027/2027-Yili-Trafik-Idari-Para-Ceza-Rehberi.pdf" target="_blank" rel="noopener">Emniyet Genel Müdürlüğü, 2027 Yılı Trafik İdari Para Ceza Rehberi</a> (Karayolları Trafik Kanunu madde 36, 39, 42 ve 44). Rehberde her cezanın %25 indirimli tutarı da yazar; indirim, cezayı yasal süresi içinde ödeyenlere uygulanır.</p>
      <h2 id="ehliyetsiz">Ehliyetsiz araç kullanma cezası</h2>
      <p>Hiç ehliyeti olmayan kişinin motorlu araç kullanmasının cezası 2027'de 51.132 TL'dir. Araç başkasınınsa, kullanılmasına izin veren kişiye de plaka üzerinden 51.132 TL yazılır.</p>
      <p>Ehliyeti <b>geri alınmış ya da iptal edilmiş</b> olduğu hâlde araç kullananın cezası çok daha ağırdır: 255.660 TL.</p>
      <h2 id="sertifika">Sertifikayla ya da yanlış sınıfla araç kullanma</h2>
      <p>Sınavları geçip sertifikasını almış olmak araç kullanma hakkı vermez. Sertifikasını ehliyete çevirmeden trafiğe çıkana 14.865 TL ceza kesilir (<a class="inline" href="/surucu-sertifikasi/">sürücü sertifikası</a>). Ehliyetinin kapsamadığı bir aracı kullanmanın cezası da aynıdır; örneğin B sınıfı ehliyetle kamyon kullanmak. Hangi sınıf hangi aracı kapsar: <a class="inline" href="/ehliyet-siniflari/">ehliyet sınıfları</a>.</p>
      <h2 id="sure">Süresi dolmuş ehliyetle araç kullanma</h2>
      <p>Geçerlilik süresi biten ehliyetle araç kullanana 6.023 TL ceza kesilir ve ehliyet geri alınır. Eski tip ehliyetle araç kullananın ehliyeti de geri alınır. Yenileme adımları: <a class="inline" href="/ehliyet-yenileme/">ehliyet yenileme</a>.</p>
      <h2 id="yaninda">Ehliyeti yanında taşımama cezası</h2>
      <p>Araç kullanırken ehliyetini yanında bulundurmamanın cezası 3.475 TL'dir. Ehliyetin <a class="inline" href="/dijital-ehliyet/#kimlik">kimlik kartına yüklüyse</a> kimliğini göstermen yeterlidir; bu durumda ceza yazılmaz.</p>
      <h2 id="alkol">Alkol sınırı ve alkollü araç kullanma cezası</h2>
      {tablo(["Araç", "Yasal sınır"], [("Hususi otomobil", "0,50 promil"), ("Diğer bütün araçlar (ticari araç, kamyon, otobüs, motosiklet)", "0,20 promil")])}
      <p>Sınırın üzerinde alkollü araç kullananın ehliyeti geri alınır:</p>
      {tablo(["Kaçıncı kez?", "2027 cezası", "Ehliyet"], [("İlk", "31.957 TL", "6 ay geri alınır"), ("İkinci (son 5 yıl içinde)", "63.915 TL", "2 yıl geri alınır"), ("Üçüncü ve sonrası", "191.745 TL", "5 yıl geri alınır")])}
      <ul>
        <li><b>1,00 promilin üzerinde</b> alkollü olan sürücü hakkında ayrıca Türk Ceza Kanunu'na göre işlem yapılır.</li>
        <li><b>Ölçüm yaptırmayan</b> sürücüye 191.745 TL ceza kesilir ve ehliyeti 5 yıl geri alınır.</li>
        <li><b>Uyuşturucu ya da uyarıcı madde</b> alarak araç kullananın cezası 191.745 TL'dir ve ehliyeti iptal edilir.</li>
      </ul>
      <h2 id="puan">100 ceza puanında ehliyet geri alınır</h2>
      <p>Her trafik cezasıyla birlikte ceza puanı da yazılır. Geriye doğru bir yıl içinde 100 ceza puanını dolduran sürücünün ehliyeti geri alınır:</p>
      {tablo(["Kaçıncı kez?", "Sonuç", "Ehliyetin geri verilmesi için"], [("Birinci", "2 ay geri alınır", "Trafik ve çevre bilgisi eğitimi"), ("İkinci", "4 ay geri alınır", "Psikoteknik değerlendirme ve psikiyatri muayenesi"), ("Üçüncü", "Ehliyet iptal edilir", "—")])}
      <p>Bu rakamlar yazılı sınavda da sorulur: <a class="inline" href="/dersler/trafik-ve-cevre/surucu-belgesi-ve-ceza-puani/">sürücü belgesi ve ceza puanı ders notu</a>.</p>
      <h2 id="iade">Geri alınan ehliyet nasıl geri alınır?</h2>
      <p>Ehliyet, geri alma süresi dolunca iade edilir; bunun için Trafik Kanunu'na göre kesilmiş bütün cezaların ödenmiş olması gerekir. Alkol nedeniyle 2 yıl geri alınan ehliyet için sürücü davranışlarını geliştirme eğitimi, 5 yıl geri alınan ehliyet için psikoteknik değerlendirme ve psikiyatri muayenesi istenir.</p>
      <p>Ehliyeti iptal edilen kişi yeniden sürücü kursuna gidip sınavları geçmek zorundadır.</p>
      <div class="cta-box">
        <p>Ceza puanı ve alkol sınırı sınavda çıkar</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/hap-bilgiler/">Hap Bilgiler</a>
      </div>
{sss(
    ("2027'de ehliyetsiz araç kullanma cezası ne kadar?", "2027'de ehliyetsiz araç kullanmanın cezası 51.132 TL'dir. Aracın kullanılmasına izin veren kişiye de plaka üzerinden 51.132 TL ceza yazılır."),
    ("Süresi dolmuş ehliyetle araç kullanmanın cezası ne kadar?", "2027'de 6.023 TL'dir ve ehliyet geri alınır."),
    ("Ehliyeti yanında taşımamanın cezası ne kadar?", "2027'de 3.475 TL'dir. Ehliyet kimlik kartına yüklüyse kimliği göstermek yeterlidir."),
    ("Alkol sınırı kaç promil?", "Hususi otomobil sürücüleri için 0,50 promil, diğer bütün araçların sürücüleri için 0,20 promildir."),
    ("Alkollü araç kullanınca ehliyet kaç ay alınır?", "İlk seferde 6 ay, son beş yıl içindeki ikinci seferde 2 yıl, üçüncü ve sonraki seferlerde 5 yıl geri alınır."),
    ("Kaç ceza puanında ehliyet alınır?", "Geriye doğru bir yıl içinde 100 ceza puanını dolduran sürücünün ehliyeti ilk seferde 2 ay, ikinci seferde 4 ay geri alınır; üçüncü seferde iptal edilir."),
)}""",
    },
    {
        "yol": "uluslararasi-ehliyet",
        "guncelleme": "02.01.2027",
        "tarih": "2027-01-02",
        "baslik": "Uluslararası Ehliyet 2027: Nereden Alınır, Ücreti Ne Kadar?",
        "aciklama": "Uluslararası sürücü belgesini Türkiye Turing ve Otomobil Kurumu verir. 2027'de ilk alış 10.372,11 TL, süresi 1 yıl. Gerekli belgeler ve online başvuru.",
        "h1": "Uluslararası Ehliyet Nasıl Alınır?",
        "kirinti": [],
        "govde": f"""      <p class="lead">Uluslararası ehliyeti (uluslararası sürücü belgesi) Türkiye'de yalnızca <b>Türkiye Turing ve Otomobil Kurumu</b> verir. 2027'de ilk alış <b>10.372,11 TL</b> tutar, belge 1 yıl geçerlidir ve sınav gerekmez: Türk ehliyetin yeter.</p>
      {tablo(["Soru", "Kısa cevap"], [("Kim verir?", "Türkiye Turing ve Otomobil Kurumu"), ("Ücreti ne kadar?", "İlk alış 10.372,11 TL, yenileme 6.057,81 TL"), ("Kaç yıl geçerli?", "1 yıl"), ("Şart ne?", "Türk ehliyetinin en az 1 yıl daha geçerli olması"), ("Sınav var mı?", "Hayır")])}
      <h2 id="gerekli-mi">Uluslararası ehliyet almak zorunda mıyım?</h2>
      <p>Her zaman değil. 2016'dan beri verilen yeni tip Türk ehliyetiyle Karayolu Trafiği Konvansiyonu'na üye 93 ülkede araç kullanabilirsin; süre gittiğin ülkenin kuralına bağlıdır. Konvansiyona üye olmayan ülkelerde uluslararası ehliyet gerekir.</p>
      <p>Üye ülkelerde bile araç kiralama şirketleri ve yerel polis, Türk ehliyetinin yanında uluslararası ehliyet isteyebiliyor. Turing, yola çıkmadan önce gideceğin ülkenin ve kiralama şirketinin kuralına bakmanı öneriyor.</p>
      <h2 id="ucret">Uluslararası ehliyet ücreti 2027</h2>
      {tablo(["İşlem", "Belge bedeli", "Harç", "KDV", "Toplam"], [("İlk alış", "3.849,76 TL", "5.752,40 TL", "769,95 TL", "<b>10.372,11 TL</b>"), ("Yenileme (eski belge iade edilirse)", "3.849,76 TL", "1.438,10 TL", "769,95 TL", "<b>6.057,81 TL</b>")])}
      <p>Online başvuruda bu tutara 400 TL işlem bedeli eklenir. Resmî kaynak: <a class="inline" href="https://www.turing.org.tr/uluslararasi-surucu-belgesi/" target="_blank" rel="noopener">Türkiye Turing ve Otomobil Kurumu, Uluslararası Sürücü Belgesi</a>. Harç tutarı <a class="inline" href="https://www.resmigazete.gov.tr/eskiler/2026/12/20261231M5-18.pdf" target="_blank" rel="noopener">Harçlar Kanunu Genel Tebliği (Seri No: 100)</a> ile belirlenmiştir.</p>
      <h2 id="belgeler">Gerekli belgeler</h2>
      <p>Turing bürolarına giderek yapılan başvuruda:</p>
      <ul>
        <li>Ehliyetinin aslı</li>
        <li>T.C. kimlik numaran (ehliyetinde yazmıyorsa kimliğin)</li>
        <li>2 adet fotoğraf</li>
      </ul>
      <h2 id="online">Online başvuru nasıl yapılır?</h2>
      <p>Türk ehliyeti olanlar Turing'in sitesindeki online müracaat formunu doldurabilir. Formda istenenler:</p>
      <ul>
        <li>Ehliyetin ön ve arka yüzünün okunaklı kopyası</li>
        <li>e-Devlet'ten alınmış barkodlu <b>Sürücü Ceza Bilgisi</b> belgesi</li>
        <li>e-Devlet'ten alınmış barkodlu <b>Yerleşim Yeri</b> belgesi</li>
        <li>Son 6 ayda çekilmiş, açık renk düz zeminli 35 x 45 mm fotoğraf</li>
        <li>Ödeme dekontu, telefon, e-posta ve teslimat adresi</li>
      </ul>
      <p>Belge, başvuru onaylandıktan sonraki ilk iş günü PTT'ye verilir; Türkiye içinde teslimat genellikle 1–3 iş günü sürer. Gönderim yalnızca Türkiye ve KKTC adreslerine yapılır, yani belgeyi yurt dışına çıkmadan önce almalısın.</p>
      <h2 id="sartlar">Geçerlilik ve kullanım şartları</h2>
      <ul>
        <li>Belge düzenlendiği tarihten itibaren <b>1 yıl</b> geçerlidir.</li>
        <li>Başvuruda Türk ehliyetinin en az 1 yıl daha geçerli olması gerekir. Süresi yaklaşıyorsa önce <a class="inline" href="/ehliyet-yenileme/">ehliyetini yenile</a>.</li>
        <li>Türkiye'de geçerli değildir; yurt dışında Türk ehliyetinle birlikte taşınır.</li>
        <li>Gittiğin ülkede geçici olarak bulunuyor olman gerekir; o ülkeye yerleşenler yerel ehliyete geçer.</li>
        <li>Turing'e göre belge Vietnam'da kabul edilmiyor.</li>
      </ul>
      <h2 id="sahte">Sahte "uluslararası ehliyet" sitelerine dikkat</h2>
      <p>İnternette dolar karşılığı "uluslararası ehliyet" satan siteler var. Türkiye'de bu belgeyi düzenleme yetkisi yalnızca Turing'dedir; başka bir siteden alınan belge resmî belge değildir. Turing, Uluslararası Otomobil Federasyonu'nun sahte belge uyarısını kendi sayfasında yayımlıyor.</p>
      <div class="cta-box">
        <p>Önce Türk ehliyetini al</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-nasil-alinir/">Ehliyet Nasıl Alınır?</a>
      </div>
{sss(
    ("Uluslararası ehliyet nereden alınır?", "Türkiye'de uluslararası sürücü belgesini yalnızca Türkiye Turing ve Otomobil Kurumu verir. Başvuru Turing bürolarına ya da kurumun online formuyla yapılır."),
    ("Uluslararası ehliyet ücreti 2027'de ne kadar?", "İlk alış 10.372,11 TL, eski belgenin iade edildiği yenileme 6.057,81 TL'dir. Online başvuruda 400 TL işlem bedeli eklenir."),
    ("Uluslararası ehliyet kaç yıl geçerli?", "Düzenlendiği tarihten itibaren 1 yıl geçerlidir."),
    ("Uluslararası ehliyet için sınav var mı?", "Hayır. Geçerli bir Türk ehliyeti yeterlidir; ehliyetin en az 1 yıl daha geçerli olması gerekir."),
    ("Türk ehliyetiyle yurt dışında araç kullanılır mı?", "Yeni tip Türk ehliyetiyle Karayolu Trafiği Konvansiyonu'na üye 93 ülkede araç kullanılabilir. Üye olmayan ülkelerde uluslararası ehliyet gerekir."),
)}""",
    },
    {
        "yol": "ehliyet-sinifi-yukseltme",
        "guncelleme": "02.01.2027",
        "icindekiler": True,
        "tarih": "2027-01-02",
        "baslik": "Ehliyet Sınıfı Yükseltme: Sınıf Ekleme Şartları ve Ücreti",
        "aciklama": "Ehliyetine yeni sınıf eklerken yazılı sınava girmezsin; yalnız direksiyon eğitimi ve sınavı var. B'den C'ye, D'ye geçişte ders saatleri, belgeler, ücret.",
        "h1": "Ehliyet Sınıfı Yükseltme",
        "kirinti": [("Ehliyet Sınıfları", "/ehliyet-siniflari/")],
        "govde": f"""      <p class="lead">Ehliyetin varsa yeni bir sınıf eklemek ilk ehliyetten kolaydır: <b>yazılı sınava girmezsin</b>, teorik ders almazsın. Yalnızca direksiyon eğitimi alır, direksiyon sınavına girer, sonra yeni sınıfı ehliyetine işletirsin.</p>
      <h2 id="sartlar">Hangi sınıf için hangi ehliyet gerekir?</h2>
      {tablo(["Almak istediğin sınıf", "Araç", "Asgari yaş", "Önce gereken ehliyet"], [(s, a, y, d) for s, a, y, d, p in SINIFLAR if d != "—"])}
      <p>Motosiklet sınıfları (A1, A2), traktör (F) ve iş makinesi (G) için önceden ehliyet şartı yoktur; B ehliyeti olan bu sınıfları da sonradan ekleyebilir. Bütün sınıflar: <a class="inline" href="/ehliyet-siniflari/">ehliyet sınıfları</a>.</p>
      <h2 id="sinav">Sınıf yükseltmede sınav var mı?</h2>
      <p>Yazılı sınav (e-sınav) yok, <b>direksiyon sınavı var</b>. Sürücü kursu yönetmeliğine göre ehliyeti olan aday, almak istediği sınıf için belirlenen saat kadar direksiyon eğitimi alır ve o sınıfın aracıyla direksiyon sınavına girer. Sınavın nasıl yapıldığı: <a class="inline" href="/direksiyon-sinavi/">direksiyon sınavı</a>.</p>
      <h2 id="saat">Kaç saat direksiyon dersi alınır?</h2>
      <p>Ders saati, elindeki ehliyete ve almak istediğin sınıfa göre değişir. En sık yapılan geçişler:</p>
      {tablo(["Elindeki ehliyet", "Eklenecek sınıf", "Direksiyon dersi"], [("B", "A1, A2 ya da A (motosiklet)", "12 saat"), ("B", "BE (römork)", "6 saat"), ("B", "C1 (7.500 kg'a kadar kamyon)", "10 saat"), ("B", "C (kamyon, çekici)", "20 saat"), ("B", "D1 (minibüs)", "7 saat"), ("B", "D (otobüs)", "14 saat"), ("C", "CE (römorklu kamyon, tır)", "6 saat"), ("C", "D (otobüs)", "7 saat"), ("A2", "A (tüm motosikletler)", "6 saat")])}
      <p>Öteki geçişlerin saatleri yönetmeliğin 39. maddesindeki tablodadır; kursun sana geçerli olan saati söyler. Kaynak: <a class="inline" href="https://www.mevzuat.gov.tr/MevzuatMetin/yonetmelik/7.5.18408.pdf" target="_blank" rel="noopener">Millî Eğitim Bakanlığı Özel Motorlu Taşıt Sürücüleri Kursu Yönetmeliği</a>, madde 39.</p>
      <h2 id="adimlar">Adım adım sınıf ekleme</h2>
      <ol>
        <li><b>Sürücü kursuna kaydol.</b> Mevcut ehliyetinle kayıt olursun; yaş ve önceki ehliyet şartını kurs kontrol eder.</li>
        <li><b>Direksiyon eğitimini tamamla.</b></li>
        <li><b>Direksiyon sınavını geç.</b> Yeni sınıfın sertifikası sistemde oluşur.</li>
        <li><b>Ödemeleri yap.</b> Yeni sınıfın harcı, değerli kağıt bedeli ve vakıf payı.</li>
        <li><b>Nüfus müdürlüğüne başvur.</b> <a class="inline" href="/ehliyet-randevusu/">Randevu al</a>, belgelerle git; yeni ehliyetin adresine gelir.</li>
      </ol>
      <h2 id="belgeler">Sınıf ekleme için gerekli belgeler</h2>
      <ul>
        <li>Kimlik belgesi</li>
        <li>Mevcut ehliyet (kayıp ya da çalıntı değilse)</li>
        <li>Sürücü sağlık raporu</li>
        <li>1 adet biyometrik fotoğraf (son 6 ay içinde çekilmiş)</li>
        <li>Kan grubunu gösteren belge ya da beyan</li>
      </ul>
      <p>Yeni sınıfın sertifikası, öğrenim belgesi, ödemeler ve adli sicil kaydı sistemden kontrol edilir. Kaynak: <a class="inline" href="https://www.nvi.gov.tr/sss-surucu-belgeleri-hizmetleri" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri Genel Müdürlüğü, sürücü belgesi hizmetleri soruları</a>.</p>
      <h2 id="ucret">Sınıf yükseltme ücreti 2027</h2>
      <p>Nüfus müdürlüğüne ödenen tutar, eklenen sınıfın harcı ile değerli kağıt bedeli ve vakıf payının toplamıdır:</p>
      {tablo(["Eklenen sınıf", "Harç + değerli kağıt + vakıf payı (2027)"], [("A1, A2, A, F", "5.523,20 TL"), ("B", "11.294,40 TL"), ("B1, BE, C1, C1E, C, CE, D1, D1E, D, DE, G, M", "17.067,90 TL")])}
      <p>Resmî kaynak: <a class="inline" href="https://randevu.nvi.gov.tr/pages/applicationprices" target="_blank" rel="noopener">Nüfus ve Vatandaşlık İşleri, 2027 başvuru ücretleri</a>. Buna kursun direksiyon eğitimi ücreti ve <a class="inline" href="/direksiyon-sinavi-ucreti/">direksiyon sınavı ücreti</a> eklenir; yazılı sınav ücreti ödenmez. Ağır vasıta için toplam maliyet: <a class="inline" href="/agir-vasita-ehliyet-fiyatlari/">ağır vasıta ehliyet fiyatları</a>.</p>
      <h2 id="otomatik">Otomatik ehliyeti manuele çevirme</h2>
      <p>Ehliyetinde yalnızca otomatik vitesli araç kullanabileceğin yazıyorsa, aynı sınıfın manuel sertifikası için direksiyon eğitiminin yarısını alıp sınava girersin. Bu değişiklikte <b>harç ödenmez</b>; yalnızca değerli kağıt bedeli ve vakıf payı (2027'de 2.660 TL) alınır. Ayrıntı: <a class="inline" href="/ehliyet-siniflari/otomatik-ehliyet/">otomatik ehliyet</a>.</p>
      <h2 id="motor">B ehliyetiyle 125 cc motosiklet</h2>
      <p>En az iki yıllık B ehliyeti olanlar, A1 direksiyon eğitiminin yarısını alıp sınavı geçerse 125 cc'ye kadar motosikleti, ehliyetine sınıf ekletmeden kullanabilir. Şartlar ve ücret: <a class="inline" href="/ehliyet-siniflari/motor-ehliyeti/">motor ehliyeti</a>.</p>
      <div class="cta-box">
        <p>Yakının ilk ehliyetini mi alacak? Sınava hazır gitsin</p>
        <a class="btn btn-primary" href="/deneme-sinavi/#basla">Ücretsiz Deneme Sınavı</a>
        <a class="btn btn-outline" href="/ehliyet-siniflari/">Ehliyet Sınıfları</a>
      </div>
{sss(
    ("Ehliyet sınıfı yükseltirken yazılı sınava girilir mi?", "Hayır. Ehliyeti olan aday teorik ders almaz ve yazılı sınava girmez; yalnızca direksiyon eğitimi alır ve direksiyon sınavına girer."),
    ("B ehliyetinden C ehliyetine geçiş için kaç saat ders alınır?", "B sınıfı ehliyeti olan aday, C sınıfı için en az 20 saat direksiyon eğitimi alır. C sınıfı için ayrıca 21 yaşını doldurmuş olmak gerekir."),
    ("B ehliyeti olan motosiklet ehliyeti için kaç saat ders alır?", "B sınıfı ehliyeti olan aday A1, A2 ya da A sınıfı için 12 saat direksiyon eğitimi alır."),
    ("Sınıf yükseltmede harç ödenir mi?", "Evet. Eklenen sınıfın harcı, değerli kağıt bedeli ve vakıf payı ödenir. 2027'de toplam, sınıfa göre 5.523,20 TL ile 17.067,90 TL arasındadır."),
    ("Otomatik ehliyeti manuele çevirirken harç ödenir mi?", "Hayır. Aynı sınıfın manuel sertifikasını getirenlerden harç alınmaz; yalnızca değerli kağıt bedeli ve vakıf payı alınır."),
)}""",
    },
]


def sayfa_uret(p):
    yol = p["yol"]
    url = f"{BASE}/{yol}/"
    s = iskelet
    s = s.replace(ESKI_T, p["baslik"]).replace(ESKI_D, p["aciklama"])
    s = s.replace(f"{BASE}/ehliyet-fiyatlari/", url)
    s = re.sub(r'<meta property="article:published_time" content="[^"]*">', '<meta property="article:published_time" content="' + p.get("tarih", "2026-11-26") + '">', s)
    kirinti = '      <nav class="breadcrumb" aria-label="Gezinme"><a href="/">Ana Sayfa</a>'
    for ad, href in p["kirinti"]:
        kirinti += f' <span class="sep">›</span> <a href="{href}">{ad}</a>'
    kirinti += f' <span class="sep">›</span> <span>{html.escape(p["h1"])}</span></nav>\n'
    ust = f'      <span class="eyebrow">Faydalı Bilgiler · Güncelleme: {p.get("guncelleme", GUNCELLEME)}</span>\n      <h1>{html.escape(p["h1"])}</h1>\n'
    bas, son = s.index('      <nav class="breadcrumb"'), s.index("    </article>")
    govde = p["govde"]
    if p.get("icindekiler"):
        govde = icindekiler(govde)
        s = s[:bas] + kirinti + ust + govde + "\n" + s[son:]
        s = s.replace("  /* Özet kutusu ve kaydırılabilir tablo */", ICINDEKILER_CSS + "  /* Özet kutusu ve kaydırılabilir tablo */", 1)
    else:
        s = s[:bas] + kirinti + ust + govde + "\n" + s[son:]
    hedef = ROOT / yol / "index.html"
    hedef.parent.mkdir(parents=True, exist_ok=True)
    hedef.write_text(s, encoding="utf-8")
    print("yazildi", yol, len(p["baslik"]), len(p["aciklama"]))


for p in SAYFALAR:
    sayfa_uret(p)
