#!/usr/bin/env python3
""""Oynayarak öğren" oyununun soru bankasını yazar: assets/data/oyun.json

- Levha soruları: trafik-isaretleri sayfalarındaki görsel adlarından çıkar (oyun şıkları aynı gruptan seçer).
- Bilgi soruları: aşağıdaki SORULAR listesi. Biçim: (ders, soru, doğru, yanlış, yanlış, açıklama); dördüncü şık DORDUNCU listesindedir.
  Kısa, tek bilgi soran sorular; uzun sınav sorusu yazılmaz. Sayılar hap bilgilerle ve ders notlarıyla aynıdır.
Kullanım (depo kökünden):  python3 tools/oyun-uret.py
"""
import glob, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
IY, TR, AT, AD = "İlk Yardım", "Trafik ve Çevre", "Araç Tekniği", "Trafik Adabı"
SORULAR = [
    (IY, "Yetişkinde temel yaşam desteğinde kalp masajı ve yapay solunum oranı kaçtır?", "30 kalp masajı, 2 solunum", "15 kalp masajı, 2 solunum", "5 kalp masajı, 1 solunum", "Temel yaşam desteği 30 kalp masajı + 2 yapay solunum döngüsüyle uygulanır ve kalp masajıyla başlanır."),
    (IY, "Yetişkinde kalp masajında göğüs kemiği kaç cm çökmelidir?", "5–6 cm", "2–3 cm", "8–10 cm", "Yetişkinde kalp masajı göğüs kemiği 5–6 cm çökecek şekilde yapılır."),
    (IY, "Kalp masajı dakikada kaç bası olacak hızda yapılır?", "100–120", "30–40", "60–70", "Kalp masajının hızı dakikada 100–120 basıdır."),
    (IY, "Hava yolunu açmak için hangi pozisyon verilir?", "Baş geri, çene yukarı", "Baş öne, çene göğse", "Baş yana, çene aşağı", "Alından bastırılıp çeneden kaldırılır: baş geri–çene yukarı pozisyonu hava yolunu açar."),
    (IY, "Bilinci kapalı ama solunumu olan kazazedeye hangi pozisyon verilir?", "Koma pozisyonu", "Şok pozisyonu", "Yarı oturur pozisyon", "Koma (yarı yüzükoyun-yan yatış) pozisyonu hava yolunun açık kalmasını sağlar."),
    (IY, "Şok pozisyonunda kazazedenin ayakları kaç cm kaldırılır?", "30 cm", "10 cm", "60 cm", "Şok pozisyonunda kazazede sırtüstü yatırılır ve ayakları 30 cm kaldırılır."),
    (IY, "Fışkırır tarzda kanama hangi damarın kanamasıdır?", "Atardamar", "Toplardamar", "Kılcal damar", "Atardamar kanaması kalp atımıyla uyumlu, fışkırır tarzdadır."),
    (IY, "Burkulmada CİPS kuralının “C”si neyi anlatır?", "Cilt soğutma (buz)", "Cisim çıkarma", "Canlandırma", "CİPS: Cilt soğutma, İstirahat, Pansuman, Seviye yükseltme."),
    (IY, "Kazazedeyi araç içinden çıkarmak için kullanılan teknik hangisidir?", "Rentek manevrası", "Heimlich manevrası", "Teskereci yöntemi", "Rentek manevrası, tehlike altındaki kazazedeyi araçtan çıkarma tekniğidir."),
    (IY, "Acil yardım için hangi numara aranır?", "112", "118", "182", "Bütün acil çağrılar 112 Acil Çağrı Merkezine yapılır."),
    (IY, "Solunum yolu tam tıkanan bebeğe önce ne uygulanır?", "5 sırt darbesi", "Su içirilir", "Baş aşağı sallanır", "Bebekte önce yüzüstü pozisyonda 5 sırt darbesi, ardından 5 göğüs basısı uygulanır."),
    (IY, "Bayılma nedir?", "Kısa süreli, geçici bilinç kaybı", "Kalbin durması", "Solunumun durması", "Bayılma kısa süreli, yüzeysel ve geçici bilinç kaybıdır."),
    (IY, "Kalp krizinde göğüs ağrısı en çok nereye yayılır?", "Sol kola, omza ve çeneye", "Yalnızca sağ bacağa", "Yalnızca bele", "Kalp krizi ağrısı omuzlara, boyna, çeneye ve sol kola yayılır; dinlenmekle geçmez."),
    (IY, "Deri bütünlüğünün bozulduğu kırığa ne denir?", "Açık kırık", "Kapalı kırık", "Çıkık", "Açık kırıkta deri bütünlüğü bozulur; kan kaybı ve enfeksiyon riski yüksektir."),
    (IY, "Biri koltuk altlarından, diğeri diz altlarından tutarak yapılan taşıma hangisidir?", "Teskereci yöntemi", "Rentek manevrası", "İtfaiyeci yöntemi", "Teskereci yöntemi iki ilk yardımcıyla yapılan bir taşıma yöntemidir."),
    (IY, "Şoktaki kazazedenin üzeri neden örtülür?", "Vücut sıcaklığını korumak için", "Kanamayı durdurmak için", "Uyumasını sağlamak için", "Şokta kazazedenin üzeri örtülerek vücut sıcaklığı korunur; ağızdan içecek verilmez."),
    (IY, "Reflekslerin merkezi neresidir?", "Omurilik", "Kalp", "Akciğer", "Omurilik beyin ile vücut arasındaki bağlantıyı sağlar ve reflekslerin merkezidir."),
    (IY, "Kazazedeyi taşırken ağırlık hangi kaslara verilir?", "Bacak kaslarına", "Bel kaslarına", "Karın kaslarına", "Kaldırırken ağırlık bacak kaslarına verilir; baş-boyun-gövde ekseni korunur."),

    (TR, "Aralıklı yanıp sönen kırmızı ışık ne anlama gelir?", "DUR levhasıyla aynı: dur, yol uygunsa geç", "Yavaşla, durmadan geç", "Geçiş serbest", "Aralıklı yanıp sönen kırmızı ışıkta durulur, yol uygunsa devam edilir."),
    (TR, "İki yönlü üç şeritli yolda orta şerit ne için kullanılır?", "Yalnızca geçme (sollama) için", "Park etmek için", "Ağır taşıtlar için", "Orta şerit yalnızca geçme içindir; sürekli işgal etmek hatalıdır."),
    (TR, "Arkadan çarpma kazalarının en önemli sebebi nedir?", "Takip mesafesine uymamak", "Kısa far kullanmak", "Yavaş gitmek", "Arkadan çarpmaların en önemli sebebi takip mesafesi kuralına uyulmamasıdır."),
    (TR, "Gece kısa farla net görüş mesafesi ortalama kaç metredir?", "25 metre", "100 metre", "250 metre", "Kısa farlar ortalama 25 metreyi aydınlatır; hız buna göre ayarlanır."),
    (TR, "Yangın musluğuna kaç metre mesafede duraklamak yasaktır?", "5 metre", "15 metre", "50 metre", "Yangın musluklarına 5 metre mesafede duraklamak yasaktır."),
    (TR, "Geçiş üstünlüğü sıralamasında ilk sırada hangi araç vardır?", "Ambulans", "İtfaiye", "Polis aracı", "Sıra: ambulans, organ-doku nakli araçları, itfaiye, güvenlik güçleri."),
    (TR, "100 ceza puanını ilk kez aşan sürücünün belgesi ne kadar geri alınır?", "2 ay", "6 ay", "1 yıl", "Bir yıl içinde 100 ceza puanını ilk kez aşan sürücünün belgesi 2 ay geri alınır."),
    (TR, "Hususi otomobil sürücüsü için alkol sınırı kaç promildir?", "0,50 promil", "0,20 promil", "1,00 promil", "Alkol sınırı hususi araçta 0,50, ticari araçta 0,20 promildir."),
    (TR, "Ticari araç sürücüsü için alkol sınırı kaç promildir?", "0,20 promil", "0,50 promil", "0,80 promil", "Alkol sınırı ticari araçta 0,20, hususi araçta 0,50 promildir."),
    (TR, "Alkollü araç kullanmada ilk ihlalde sürücü belgesi ne kadar geri alınır?", "6 ay", "2 ay", "2 yıl", "625 kuralı: 1. ihlalde 6 ay, 2. ihlalde 2 yıl, 3. ihlalde 5 yıl."),
    (TR, "Emniyet kemeri takmanın amacı nedir?", "Kazada ölüm ve yaralanmayı azaltmak", "Yakıt tasarrufu sağlamak", "Koltuğu sabitlemek", "Emniyet kemeri kaza anında ölüm ve yaralanmaları en aza indirir."),
    (TR, "Geçiş üstünlüğü olan aracın sireni duyulunca ilk ne yapılır?", "Sesin yönü belirlenir", "Hızlanılır", "Ani fren yapılır", "İlk yapılacak şey sesin geldiği yönü tayin etmektir; sonra yol açılır."),
    (TR, "Yerleşim yeri içinde otomobiller için hız sınırı kaçtır?", "50 km/s", "70 km/s", "90 km/s", "Yerleşim yeri içinde çoğu araç için hız sınırı 50 km/s’dir."),
    (TR, "Devlet otoyolunda otomobiller en fazla kaç km/s hızla gidebilir?", "130 km/s", "110 km/s", "160 km/s", "Otomobiller devlet otoyolunda en fazla 130 km/s ile gider."),
    (TR, "“Şerit azalması” levhasını gören sürücü ne yapar?", "Yavaşlar, devam eden şeride geçer", "Hızlanıp şeridinde kalır", "Korna çalıp devam eder", "Yavaşlayıp devam eden şeride girilir; hızlanıp şeritte ısrar edilmez."),
    (TR, "Durma mesafesini hangisi etkiler?", "Aracın hızı", "Hidrolik direksiyon", "Aracın rengi", "Durma mesafesini aracın hızı, yolun eğimi ve kaplamanın cinsi etkiler."),
    (TR, "Yeterince aydınlatılmış yola girince hangi far kullanılır?", "Kısa far", "Uzun far", "Sis farı", "Aydınlatılmış yola girince uzun hüzmeli fardan kısa fara geçilir."),
    (TR, "Yerleşim yeri içinde işaret levhasına kaç metre kala duraklamak yasaktır?", "15 metre", "5 metre", "100 metre", "Levhalara yaklaşım yönünde yerleşim yeri içinde 15, dışında 100 metre mesafede duraklanmaz."),
    (TR, "Ölümlü kazada asli kusurlu sürücünün belgesi ne kadar geri alınır?", "1 yıl", "2 ay", "5 yıl", "Ölümle sonuçlanan kazada asli kusurlu sürücünün belgesi mahkemece 1 yıl geri alınır."),
    (TR, "Egzoz emisyon ölçümünü zamanında yaptırmak neye katkı sağlar?", "Çevrenin temiz kalmasına", "Aracın hızlanmasına", "Lastiklerin ömrüne", "Bakımları ve egzoz emisyon ölçümünü zamanında yaptırmak çevreyi korur."),

    (AT, "Şanzıman (vites kutusu) ne işe yarar?", "Motorun gücünü hıza ve yüke göre tekerleklere aktarır", "Motoru soğutur", "Egzoz gazını temizler", "Vites kutusu, motordan gelen hareketi yol durumuna göre ayarlayıp tekerleklere iletir."),
    (AT, "Debriyaj (kavrama) ne işe yarar?", "Motorla vites kutusunun bağlantısını keser ve bağlar", "Aracı durdurur", "Yakıtı pompalar", "Debriyaja basılınca motorun hareketi vites kutusundan ayrılır; vites böyle değiştirilir."),
    (AT, "Akü ne işe yarar?", "Elektrik enerjisini depolar", "Yakıtı depolar", "Motoru soğutur", "Akü elektrik enerjisini depolar; marş ve elektrikli sistemler ondan beslenir."),
    (AT, "Alternatör (şarj dinamosu) ne işe yarar?", "Motor çalışırken elektrik üretir, aküyü şarj eder", "Motora ilk hareketi verir", "Havayı filtreler", "Alternatör motor çalışırken elektrik üretir ve aküyü doldurur."),
    (AT, "Marş motoru ne işe yarar?", "Motora ilk hareketi verir", "Aküyü şarj eder", "Vitesi değiştirir", "Marş motoru, aküden aldığı elektrikle motora ilk hareketi verir."),
    (AT, "Radyatör ne işe yarar?", "Motor soğutma suyunu soğutur", "Motor yağını süzer", "Yakıtı ateşler", "Radyatör, motordan gelen sıcak soğutma suyunu hava ile soğutur."),
    (AT, "Termostat ne işe yarar?", "Motorun çalışma sıcaklığını ayarlar", "Lastik basıncını ölçer", "Farları açar", "Termostat soğutma suyunun dolaşımını ayarlayarak motor sıcaklığını dengede tutar."),
    (AT, "Amortisör ne işe yarar?", "Yoldan gelen sarsıntıyı sönümler", "Yakıtı ateşler", "Aküyü şarj eder", "Amortisörler yaylanmayı sönümler; yol tutuşu ve konfor sağlar."),
    (AT, "Buji ne işe yarar?", "Benzinli motorda yakıt-hava karışımını ateşler", "Motor yağını soğutur", "Egzoz gazını süzer", "Buji, benzinli motorda silindirdeki karışımı kıvılcımla ateşler."),
    (AT, "Diferansiyel ne işe yarar?", "Virajda tekerleklerin farklı hızda dönmesini sağlar", "Motoru çalıştırır", "Yakıtı temizler", "Diferansiyel, virajda iç ve dış tekerleğin farklı hızda dönmesine izin verir."),
    (AT, "Katalitik konvertör ne işe yarar?", "Egzoz gazındaki zararlı maddeleri azaltır", "Motor gücünü artırır", "Yakıtı ısıtır", "Katalitik konvertör egzoz gazındaki zararlı maddeleri azaltır."),
    (AT, "Antifriz ne işe yarar?", "Soğutma suyunun donmasını önler", "Frenleri güçlendirir", "Yakıtı temizler", "Antifriz, motor soğutma suyunun donmasını önler."),
    (AT, "Hava filtresi ne işe yarar?", "Motora giren havayı temizler", "Egzoz gazını temizler", "Klimayı soğutur", "Hava filtresi, motora giren havadaki toz ve pislikleri tutar."),
    (AT, "ABS ne işe yarar?", "Frenlemede tekerleklerin kilitlenmesini önler", "Yakıt tüketimini ölçer", "Farları otomatik yakar", "ABS, ani frende tekerleklerin kilitlenmesini önler; direksiyon hâkimiyeti korunur."),
    (AT, "ABS uyarı ışığı yanarsa hangi sistemde arıza vardır?", "Fren sistemi", "Şarj sistemi", "Soğutma sistemi", "ABS uyarı ışığı fren sisteminde arıza olduğunu bildirir."),
    (AT, "Kırmızı yağdanlık lambası neyi bildirir?", "Motorun yağlama yapmadığını", "Yakıtın bittiğini", "Farların açık kaldığını", "Motor yağlama yapmadığında kırmızı yağ lambası yanar; araç durdurulur."),
    (AT, "Hangisi motor soğutma sisteminin parçasıdır?", "Radyatör", "Balata", "Buji", "Soğutma sisteminin elemanları radyatör, su pompası ve termostattır."),
    (AT, "Dizel araca yanlışlıkla benzin konursa ne yapılır?", "Yakıt deposu boşaltılır", "Araç yavaş kullanılır", "Depoya yağ eklenir", "Yanlış yakıtla araç kullanılmaz; yakıt deposu boşaltılır."),
    (AT, "El freni hangi tekerlekleri tutar?", "Arka tekerlekleri", "Ön tekerlekleri", "Dört tekerleği", "El freni yalnızca arka tekerlekleri tutar; ayak freni dört tekerleği durdurur."),
    (AT, "V kayışı düzgün çalışmazsa hangi ikaz lambası yanar?", "Şarj lambası", "ABS lambası", "Kapı lambası", "V kayışı alternatörü çevirir; çalışmazsa şarj ikaz lambası yanar."),
    (AT, "Egzozdan yoğun duman çıkması neyin işaretidir?", "Motorun düzensiz çalıştığının", "Lastik basıncının düştüğünün", "Akünün dolduğunun", "Egzozdan çıkan yoğun duman motorun düzensiz çalıştığını gösterir."),
    (AT, "Yağ çubuğu ile ne kontrol edilir?", "Motor yağı seviyesi", "Fren hidroliği basıncı", "Soğutma suyu sıcaklığı", "Yağ çubuğunda seviye max ile min çizgileri arasında olmalıdır."),
    (AT, "Cam yıkama suyu ikazı yanınca ne yapılır?", "Silecek suyu deposuna su eklenir", "Motor yağı değiştirilir", "Lastikler şişirilir", "Cam yıkama suyu ikazı, silecek suyu deposunun azaldığını bildirir."),
    (AT, "Hangisi yakıt tüketimini azaltır?", "Ani duruş ve kalkıştan kaçınmak", "Yüksek devirde sürmek", "Camları açık sürmek", "Ani duruş-kalkıştan kaçınmak ve bakımları zamanında yaptırmak yakıt tüketimini azaltır."),
    (AT, "Motor hararet yaparsa hangi parça arızalı olabilir?", "Termostat", "Silecek", "Korna", "Termostat arızası, su hortumunun yırtılması ve vantilatör kayışının gevşemesi hararet yaptırır."),

    (AD, "Feragat ne demektir?", "Kendi hakkından başkası yararına vazgeçmek", "Kendini başkasının yerine koymak", "Öfkesini kontrol etmek", "Feragat, kendi hakkından başkası yararına vazgeçebilmektir."),
    (AD, "Diğerkâmlık ne demektir?", "Başkasını da düşünmek", "Yalnız kendi çıkarını gözetmek", "Kurallara uymamak", "Diğerkâmlık başkasını da düşünmektir; geçen araca kolaylık sağlamak buna örnektir."),
    (AD, "Empati ne demektir?", "Kendini başkasının yerine koymak", "Hakkından vazgeçmek", "Sürekli acele etmek", "Empati, kendini karşındakinin yerine koyup onu anlamaya çalışmaktır."),
    (AD, "Karşıya geçen yayayı acele ettiren sürücüde hangi değer eksiktir?", "Sabır", "Cesaret", "Hız", "Yayayı el, kol ve sözle acele ettiren sürücü sabırlı davranamamıştır."),
    (AD, "Engellilere ayrılmış yere park eden sürücüde ne zayıftır?", "Sorumluluk bilinci", "Görme yeteneği", "Araç bilgisi", "Engelli alanına park eden sürücünün sorumluluk bilinci zayıftır."),
    (AD, "Trafikte stres sürücüyü nasıl etkiler?", "Kaygıyı artırır, saldırganlığa yol açabilir", "Dikkati artırır", "Tepkiyi hızlandırır", "Stres kaygıyı artırır, kalp atışını hızlandırır ve saldırgan tutuma yol açabilir."),
    (AD, "Sürekli ve ani şerit değiştirmek diğer sürücüleri nasıl etkiler?", "Dikkatlerini dağıtır, paniğe yol açar", "Trafiği hızlandırır", "Güven verir", "Ani şerit değiştirmek diğer sürücülerin dikkatini dağıtır ve paniğe sebep olur."),
]

# Dördüncü şık: SORULAR ile aynı sırada, her soruya bir yanlış cevap daha.
DORDUNCU = [
    # İlk Yardım
    "30 kalp masajı, 5 solunum", "12–15 cm", "150–180", "Baş öne, çene yukarı", "Sırtüstü yatış", "100 cm", "Lenf damarı",
    "Cerrahi müdahale", "Koma pozisyonu", "155", "Ağzına parmak sokulur", "Uzun süreli bilinç kaybı", "Yalnızca karına",
    "Burkulma", "Sürükleme yöntemi", "Terlemesini sağlamak için", "Mide", "Boyun kaslarına",
    # Trafik ve Çevre
    "Yol trafiğe kapalı", "Duraklamak için", "Emniyet kemeri takmamak", "50 metre", "25 metre", "Cenaze aracı", "1 ay",
    "0,00 promil", "0,10 promil", "1 ay", "Sürüş konforunu artırmak", "Dörtlüler yakılıp devam edilir", "30 km/s", "90 km/s",
    "Durup bekler", "Radyonun sesi", "Park lambası", "50 metre", "6 ay", "Yakıtın ucuzlamasına",
    # Araç Tekniği
    "Aküyü şarj eder", "Motoru soğutur", "Egzoz gazını süzer", "Lastikleri şişirir", "Motoru soğutur", "Aküyü şarj eder",
    "Yakıtı pompalar", "Motoru çalıştırır", "Lastik basıncını ölçer", "Aküyü şarj eder", "Motoru soğutur",
    "Lastik basıncını artırır", "Motor yağını süzer", "Motoru soğutur", "Yakıt sistemi", "Lastiğin patladığını", "Debriyaj",
    "Motor yüksek devirde çalıştırılır", "Yalnız sağ tekerlekleri", "Hava yastığı lambası", "Frenlerin iyi tuttuğunun",
    "Akü şarj durumu", "Antifriz boşaltılır", "Lastikleri düşük basınçla kullanmak", "Far ampulü",
    # Trafik Adabı
    "Hızlı karar vermek", "Öfkeyle hareket etmek", "Karşısındakini suçlamak", "Araç bilgisi", "Refleksleri",
    "Sürüşü kolaylaştırır", "Yakıt tasarrufu sağlar",
]

GRUP = {"t": "tehlike uyarı işareti", "tt": "trafik işareti", "b": "bilgi işareti", "p": "park işareti"}
def levhalar():
    cikti, gorulen = [], set()
    for f in [ROOT / "trafik-isaretleri/index.html"] + sorted(ROOT.glob("trafik-isaretleri/*/index.html")):
        for etiket in re.findall(r'<img[^>]*>', f.read_text(encoding="utf-8")):
            m = re.search(r'src="/assets/img/isaretler/([a-z0-9-]+)\.svg"', etiket); a = re.search(r'alt="([^"]*)"', etiket)
            if not m or not a or m.group(1) in gorulen or m.group(1).startswith("yer-"): continue
            gorulen.add(m.group(1))
            ad = re.sub(r' (tehlike uyarı işareti|trafik işareti|bilgi işareti)$', '', a.group(1))
            cikti.append([m.group(1), ad, re.match(r'[a-z]+', m.group(1)).group(0)])
    return cikti

if __name__ == "__main__":
    assert len(DORDUNCU) == len(SORULAR), (len(DORDUNCU), len(SORULAR))
    for s, y3 in zip(SORULAR, DORDUNCU):
        assert len(s) == 6 and len({s[2], s[3], s[4], y3}) == 4, s[1]
    veri = {"levhalar": levhalar(), "sorular": [{"ders": d, "s": s, "c": [dg, y1, y2, y3], "a": a} for (d, s, dg, y1, y2, a), y3 in zip(SORULAR, DORDUNCU)]}
    (ROOT / "assets/data/oyun.json").write_text(json.dumps(veri, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(veri["levhalar"]), "levha,", len(veri["sorular"]), "bilgi sorusu")
