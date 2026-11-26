// ehliyet.digital — Sınav 6 (50 soru, MEB e-sınav dağılımı). Sorular ehliyet.digital'in kendi hazırladığı sorulardır;
// her sorunun açıklaması vardır. Cevaplar: correct 0=A,1=B,2=C,3=D. Denetim: python3 tools/soru-kontrol.py
window.QUESTIONS = [
  { n:1, section:"İlk Yardım",
    stem:`Hayat kurtarma zincirinin ilk halkası hangisidir?`,
    options:[`Hastane acil servisinde müdahale`,`Ambulans ekibinin müdahalesi`,`Olay yerinde temel yaşam desteği`,`Sağlık kuruluşuna (112) haber verilmesi`], correct:3,
    note:`Zincir 112'ye haber verilmesiyle başlar; ardından olay yerinde temel yaşam desteği, ambulans ve hastane gelir.` },

  { n:2, section:"İlk Yardım",
    stem:`Fışkırır tarzda, açık kırmızı renkte kanama hangi kanama türüdür?`,
    options:[`Kılcal damar kanaması`,`Toplardamar kanaması`,`Atardamar kanaması`,`İç kanama`], correct:2,
    note:`Atardamar kanamasında kan kalp atımıyla fışkırır ve açık kırmızıdır.` },

  { n:3, section:"İlk Yardım",
    stem:`Turnike hangi bölgelere uygulanır?`,
    options:[`Göğüs çevresine`,`Boyun bölgesine`,`Tek kemikli bölgelere (kol ve uyluk)`,`Önkol ve bacağın alt kısmına`], correct:2,
    note:`Turnike, damarın kemiğe karşı sıkıştırılabildiği tek kemikli bölgelere (kol, uyluk) uygulanır.` },

  { n:4, section:"İlk Yardım",
    stem:`Yanıklarda ilk yardım olarak hangisi yapılır?`,
    options:[`Yanık bölgeye diş macunu sürülür`,`Yanığa yapışan giysiler çekilerek çıkarılır`,`Yanık bölge soğuk suyla soğutulur`,`Oluşan su kabarcıkları patlatılır`], correct:2,
    note:`Yanık soğuk suyla soğutulur; kabarcıklar patlatılmaz, yapışan giysi çekilmez, yanığa bir şey sürülmez.` },

  { n:5, section:"İlk Yardım",
    stem:`Bayılan kazazedeye hangisi yapılır?`,
    options:[`Ağzından su verilir`,`Yüzüne soğuk su çarpılarak hemen ayağa kaldırılır`,`Yarı oturur pozisyonda tutulur`,`Sıkan giysileri gevşetilir, solunum yolu açıklığı kontrol edilir`], correct:3,
    note:`Bayılmada sıkan giysiler gevşetilir, hava yolu açık tutulur; bilinç yerine gelene kadar ağızdan bir şey verilmez.` },

  { n:6, section:"İlk Yardım",
    stem:`Göğsünde delici yara olan, bilinci açık kazazedeye hangi pozisyon verilir?`,
    options:[`Baş aşağı pozisyon`,`Sırtüstü yatırıp ayakları kaldırma`,`Tamamen yüzükoyun yatış`,`Yarı oturuş pozisyonu`], correct:3,
    note:`Yarı oturuş pozisyonu göğüs yaralanmasında solunumu kolaylaştırır.` },

  { n:7, section:"İlk Yardım",
    stem:`Karın bölgesinde delici yara olan ve organları dışarı çıkmış kazazedeye hangisi yapılmaz?`,
    options:[`112 aranır`,`Dışarı çıkan organlar karın içine geri itilir`,`Organların üzeri nemli temiz bir bezle örtülür`,`Kazazedeye ağızdan bir şey verilmez`], correct:1,
    note:`Dışarı çıkan organlar asla geri itilmez; nemli temiz bezle örtülür.` },

  { n:8, section:"İlk Yardım",
    stem:`Omurga yaralanması şüphesi olan kazazede taşınırken hangisine dikkat edilir?`,
    options:[`Baş-boyun-gövde ekseni bozulmadan hareket ettirilir`,`Kazazede oturtularak taşınır`,`Baş öne eğilerek taşınır`,`Kazazede tek kişi tarafından sırtta taşınır`], correct:0,
    note:`Omurilik hasarını önlemek için baş, boyun ve gövde tek bir eksende tutulur.` },

  { n:9, section:"İlk Yardım",
    stem:`Rentek manevrası hangi durumda uygulanır?`,
    options:[`Burun kanamasında`,`Hayati tehlike olan durumlarda kazazedenin araç içinden hızla çıkarılmasında`,`Kırık tespitinde`,`Bebeklerde hava yolu tıkanıklığında`], correct:1,
    note:`Yangın, patlama ya da solunum durması gibi tehlikelerde kazazede omurgası korunarak araçtan Rentek manevrasıyla çıkarılır.` },

  { n:10, section:"İlk Yardım",
    stem:`112 aranırken hangi bilgilerin verilmesi gerekir?`,
    options:[`Yalnızca kazanın saati`,`Yalnızca arayanın adı`,`Kazaya karışan araçların plakaları`,`Olay yerinin açık adresi, yaralı sayısı ve durumu`], correct:3,
    note:`Ekibin doğru yere hızla ulaşması için adres, yaralı sayısı ve durumu bildirilir.` },

  { n:11, section:"İlk Yardım",
    stem:`Teskereci yönteminde kazazede nasıl taşınır?`,
    options:[`Tek ilk yardımcı kazazedeyi sırtında taşıyarak`,`Kazazede battaniye üzerinde sürüklenerek`,`İki ilk yardımcıdan biri koltuk altlarından, diğeri diz altlarından tutarak`,`Kazazede yürütülerek`], correct:2,
    note:`Teskereci yönteminde biri kazazedeyi arkadan koltuk altlarından, diğeri önden diz altlarından kavrar.` },

  { n:12, section:"İlk Yardım",
    stem:`Bebeklerde kalp masajı nasıl yapılır?`,
    options:[`İki el üst üste konularak`,`Tek elin avucuyla karına`,`İki parmakla, göğüs kemiğinin üzerine`,`Yumrukla göğse vurarak`], correct:2,
    note:`Bebeklerde kalp masajı iki parmakla, göğüs kemiğinin üzerine bastırılarak yapılır.` },

  { n:13, section:"Trafik ve Çevre",
    stem:`Aksine bir işaret yoksa şehirlerarası iki yönlü yolda otomobil için azami hız saatte kaç kilometredir?`,
    options:[`70`,`82`,`90`,`110`], correct:2,
    note:`İki yönlü şehirlerarası yollarda otomobil için azami hız 90 km/s'tir.` },

  { n:14, section:"Trafik ve Çevre",
    stem:`İki yönlü, üç şeritli yolda ortadaki şerit ne için kullanılır?`,
    options:[`Yalnızca geçme ve sola dönme için`,`Yalnızca ağır taşıtlar için`,`Park için`,`Sürekli seyir için`], correct:0,
    note:`Orta şerit iki yönün ortak şerididir; yalnızca geçme ve sola dönüşte kısa süre kullanılır.` },

  { n:15, section:"Trafik ve Çevre",
    stem:`Geçiş üstünlüğüne sahip bir aracın sesli uyarısını duyan sürücünün ilk yapması gereken hangisidir?`,
    options:[`Karşı şeride geçmek`,`Sesin yönünü tayin etmek`,`Hızlanarak uzaklaşmak`,`Hemen olduğu yerde durmak`], correct:1,
    note:`Önce aracın nereden geldiği anlaşılır, ardından ona yol verilecek şekilde sağa yanaşılır.` },

  { n:16, section:"Trafik ve Çevre",
    stem:`Trafik görevlisinin işareti ile trafik ışığı farklı bilgi verirse hangisine uyulur?`,
    options:[`İşaret levhasına`,`Trafik görevlisinin işaretine`,`Trafik ışığına`,`Yol çizgisine`], correct:1,
    note:`Uyma sırasında trafik görevlisinin işareti ışıklı işaretlerden ve levhalardan önce gelir.` },

  { n:17, section:"Trafik ve Çevre",
    stem:`Duraklanan ya da park edilen yerden çıkan sürücü hangisini yapmak zorundadır?`,
    options:[`Işıkla ya da kolla işaret verip aracın çevresini kontrol etmek`,`Diğer araçları durdurmak için el kaldırmak`,`Dörtlü ikaz lambasını yakmak`,`Korna çalarak hızla çıkmak`], correct:0,
    note:`Çıkışta yön işareti verilir, ayna ve araç çevresi kontrol edilerek trafiğe güvenle katılınır.` },

  { n:18, section:"Trafik ve Çevre",
    stem:`Kesik çizgilerle ayrılmış şeritlerde sürücü için hangisi doğrudur?`,
    options:[`Çizgi hiçbir şekilde geçilemez`,`Çizgi üzerinde sürülmesi zorunludur`,`Kurallara uymak şartıyla çizgi geçilebilir`,`Yalnızca ağır taşıtlar çizgiyi geçebilir`], correct:2,
    note:`Kesik yol çizgisi gerektiğinde güvenle şerit değiştirmeye ve geçmeye izin verir.` },

  { n:19, section:"Trafik ve Çevre",
    stem:`Kavşakta sola dönecek sürücü, karşı yönden düz gelen araca karşı ne yapmalıdır?`,
    options:[`Ona yol vermelidir`,`Hızlanarak önünden geçmelidir`,`Korna çalarak dönmelidir`,`Önce kendisi dönmelidir`], correct:0,
    note:`Sola dönen araç, karşıdan düz gelen ya da sağa dönen araçlara yol verir.` },

  { n:20, section:"Trafik ve Çevre",
    stem:`Sağa dönüş yapacak sürücü hangi şeridi kullanmalıdır?`,
    options:[`En sağ şeridi`,`En sol şeridi`,`Herhangi bir şeridi`,`Orta şeridi`], correct:0,
    note:`Sağa dönüşler yolun en sağındaki şeritten yapılır.` },

  { n:21, section:"Trafik ve Çevre",
    stem:`Hemzemin geçitte bariyer kapanmaya başladıysa sürücü ne yapmalıdır?`,
    options:[`Hızlanarak geçmelidir`,`Korna çalarak geçmelidir`,`Bariyerin altından geçmelidir`,`Durup bariyerin tamamen açılmasını beklemelidir`], correct:3,
    note:`Bariyer inerken ya da ışıklı uyarı varken geçide girilmez.` },

  { n:22, section:"Trafik ve Çevre",
    stem:`Zorunlu mali sorumluluk (trafik) sigortası hangi zararları karşılar?`,
    options:[`Yakıt masraflarını`,`Yalnızca sürücünün aracındaki hasarı`,`Aracın üçüncü kişilere verdiği zararları`,`Aracın çalınmasını`], correct:2,
    note:`Trafik sigortası, aracın kaza sonucu başkalarına verdiği zararları karşılar.` },

  { n:23, section:"Trafik ve Çevre",
    stem:`Gece seyrederken karşıdan bir araç geldiğinde sürücü ne yapmalıdır?`,
    options:[`Uzun farı yakmaya devam etmelidir`,`Uzun huzmeli fardan kısa huzmeli fara geçmelidir`,`Sis farını yakmalıdır`,`Farlarını tamamen söndürmelidir`], correct:1,
    note:`Karşıdan gelen sürücünün gözünü kamaştırmamak için kısa fara geçilir.` },

  { n:24, section:"Trafik ve Çevre",
    stem:`Sis lambaları ne zaman kullanılır?`,
    options:[`Her gece`,`Sis, kar ya da yoğun yağmur gibi görüşü azaltan durumlarda`,`Yalnızca şehir içinde`,`Park halindeyken`], correct:1,
    note:`Sis lambaları görüşün azaldığı hava koşullarında kullanılır.` },

  { n:25, section:"Trafik ve Çevre",
    stem:`Otoyolda hangisi yasaktır?`,
    options:[`Çıkış için sağ şeride geçmek`,`Geri gitmek ve U dönüşü yapmak`,`Sol şeritten geçmek`,`Hız sınırına uyarak seyretmek`], correct:1,
    note:`Otoyolda geri gitmek, U dönüşü yapmak ve karşı yöne geçmek yasaktır.` },

  { n:26, section:"Trafik ve Çevre",
    stem:`Otoyollarda emniyet şeridi ne zaman kullanılabilir?`,
    options:[`Trafik yoğun olduğunda`,`Yalnızca arıza ve acil durumlarda`,`Mola vermek için`,`Geçme yapmak için`], correct:1,
    note:`Emniyet şeridi zorunlu haller dışında kullanılamaz.` },

  { n:27, section:"Trafik ve Çevre",
    stem:`Ölümlü ya da yaralanmalı bir trafik kazasında sürücülerin hangisini yapması doğrudur?`,
    options:[`Yetkililer gelene kadar kaza yerindeki iz ve delilleri korumak`,`Kazaya ait izleri silmek`,`Yaralıları kontrol etmeden ayrılmak`,`Araçları hemen yol kenarına çekmek`], correct:0,
    note:`Yaralanmalı kazalarda iz ve deliller korunur, 112 ve güvenlik birimlerine haber verilir.` },

  { n:28, section:"Trafik ve Çevre",
    stem:`Yaya yolu bulunmayan bir yolda yayalar nereden yürümelidir?`,
    options:[`İstedikleri yerden`,`Taşıt yolunun sağ kenarından, trafikle aynı yönde`,`Taşıt yolunun sol kenarından, karşıdan gelen trafiği görecek şekilde`,`Taşıt yolunun ortasından`], correct:2,
    note:`Yayalar karşıdan gelen araçları görebilmek için yolun sol kenarını kullanır.` },

  { n:29, section:"Trafik ve Çevre",
    stem:`Şerit değiştirecek sürücü hangisini yapmalıdır?`,
    options:[`Önce aynaları kontrol edip yön ışığıyla işaret vermelidir`,`Korna çalarak geçmelidir`,`Önce şeridi değiştirip sonra işaret vermelidir`,`İşaret vermeden hızla geçmelidir`], correct:0,
    note:`Şerit değiştirmeden önce ayna ve kör nokta kontrolü yapılır, yön ışığı yakılır.` },

  { n:30, section:"Trafik ve Çevre",
    stem:`Yaya geçidine yaklaşan sürücü, geçitte yaya varsa ne yapmalıdır?`,
    options:[`Yavaşlayıp durmalı ve yayaya yol vermelidir`,`Hızını koruyarak geçmelidir`,`Yayanın arkasından dolaşmalıdır`,`Korna çalarak yayayı uyarmalıdır`], correct:0,
    note:`Yaya geçidinde yayalar önceliklidir; sürücü durup yol verir.` },

  { n:31, section:"Trafik ve Çevre",
    stem:`Hız tespiti ortalama hızla yapılan bir yol kesiminde sürücü neye dikkat etmelidir?`,
    options:[`Kesimde mola vermemeye`,`Kesime en yüksek hızla girmeye`,`Yalnızca kameranın önünde yavaşlamaya`,`İki nokta arasındaki ortalama hızının levhadaki sınırı aşmamasına`], correct:3,
    note:`Ortalama hız tespitinde iki ölçüm noktası arasındaki ortalama hız esas alınır.` },

  { n:32, section:"Trafik ve Çevre",
    stem:`Akan trafik içinde arızalanan aracın sürücüsü ilk olarak ne yapmalıdır?`,
    options:[`Kaputu açıp şeritte tamir etmelidir`,`Aracı olduğu yerde bırakıp uzaklaşmalıdır`,`Korna çalarak beklemelidir`,`Dörtlü ikaz lambasını yakıp aracı güvenli bir yere çekmelidir`], correct:3,
    note:`Arızada önce diğer sürücüler uyarılır, mümkünse araç yol dışına alınır.` },

  { n:33, section:"Trafik ve Çevre",
    stem:`Aracın yolcu indirip bindirmek ya da yük alıp vermek için kısa süreliğine durdurulmasına ne denir?`,
    options:[`Duraklama`,`Bekleme`,`Geçiş`,`Park etme`], correct:0,
    note:`Trafik zorunluluğu olmadan, yolcu ya da yük için aracın kısa süre durdurulması duraklamadır.` },

  { n:34, section:"Trafik ve Çevre",
    stem:`Karayolunun taşıt trafiği için ayrılan kısmına ne ad verilir?`,
    options:[`Yaya yolu`,`Banket`,`Taşıt yolu`,`Refüj`], correct:2,
    note:`Karayolunun araçların gidişine ayrılan bölümü taşıt yoludur.` },

  { n:35, section:"Trafik ve Çevre",
    stem:`Trafik işaretlerine uyma sırası hangisinde doğru verilmiştir?`,
    options:[`Yer işaretlemeleri – İşaret levhaları – Işıklı işaretler – Trafik görevlisi`,`İşaret levhaları – Trafik görevlisi – Işıklı işaretler – Yer işaretlemeleri`,`Işıklı işaretler – Yer işaretlemeleri – Trafik görevlisi – İşaret levhaları`,`Trafik görevlisi – Işıklı işaretler – İşaret levhaları – Yer işaretlemeleri`], correct:3,
    note:`Önce görevlinin işaretine, sonra ışıklara, levhalara ve en son yer işaretlemelerine uyulur.` },

  { n:36, section:"Araç Tekniği",
    stem:`Ayak freninin pedalına basıldığında hangi tekerlekler frenlenir?`,
    options:[`Yalnızca sağ taraftaki tekerlekler`,`Yalnızca ön tekerlekler`,`Yalnızca arka tekerlekler`,`Dört tekerleğin tamamı`], correct:3,
    note:`Ayak (servis) freni dört tekerleği birlikte frenler.` },

  { n:37, section:"Araç Tekniği",
    stem:`El freni genellikle hangi tekerlekleri tutar?`,
    options:[`Arka tekerlekleri`,`Ön tekerlekleri`,`Dört tekerleğin tamamını`,`Yalnızca sol tekerlekleri`], correct:0,
    note:`Mekanik el freni çoğu araçta arka tekerlekleri kilitler.` },

  { n:38, section:"Araç Tekniği",
    stem:`Amortisörlerin görevi hangisidir?`,
    options:[`Yakıtı püskürtmek`,`Aküyü şarj etmek`,`Yayların salınımını sönümleyerek yol tutuşunu sağlamak`,`Motoru soğutmak`], correct:2,
    note:`Amortisör yayların yaylanmasını söndürür; araç yolda dengeli kalır.` },

  { n:39, section:"Araç Tekniği",
    stem:`Ön düzen (rot) ayarı bozuk olan araçta hangisi görülür?`,
    options:[`Motorun hararet yapması`,`Lastiklerin düzensiz aşınması ve aracın bir tarafa çekmesi`,`Yakıt göstergesinin çalışmaması`,`Akünün çabuk boşalması`], correct:1,
    note:`Bozuk ön düzen ayarı lastikleri düzensiz aşındırır ve direksiyon hakimiyetini zorlaştırır.` },

  { n:40, section:"Araç Tekniği",
    stem:`Dizel motorlarda kızdırma bujisinin görevi hangisidir?`,
    options:[`Soğuk havada motorun kolay çalışmasını sağlamak`,`Egzoz gazını temizlemek`,`Aküyü şarj etmek`,`Yakıtı ateşlemek için sürekli kıvılcım üretmek`], correct:0,
    note:`Kızdırma bujisi soğukta yanma odasını ısıtarak ilk çalıştırmayı kolaylaştırır.` },

  { n:41, section:"Araç Tekniği",
    stem:`Termostatın görevi hangisidir?`,
    options:[`Yağ basıncını ölçmek`,`Yakıt seviyesini göstermek`,`Fren hidroliğini soğutmak`,`Motorun çalışma sıcaklığına çabuk ulaşmasını ve bu sıcaklıkta kalmasını sağlamak`], correct:3,
    note:`Termostat motor soğukken su devrini kapatır, ısınınca açarak sıcaklığı düzenler.` },

  { n:42, section:"Araç Tekniği",
    stem:`Egzozdan yoğun siyah duman çıkmasının olası sebebi hangisidir?`,
    options:[`Soğutma suyunun yanma odasına karışması`,`Hava filtresinin tıkanması nedeniyle karışımın zengin olması`,`Fren balatalarının aşınması`,`Motorun yağ yakması`], correct:1,
    note:`Siyah duman yakıtın tam yanmadığını, karışımın zengin olduğunu gösterir.` },

  { n:43, section:"Araç Tekniği",
    stem:`Motoru hararet yapan araçta hangisi yapılmamalıdır?`,
    options:[`Soğutma suyu seviyesini motor soğuyunca kontrol etmek`,`Motor sıcakken radyatör kapağını hemen açmak`,`Aracı güvenli bir yerde durdurmak`,`Motorun soğumasını beklemek`], correct:1,
    note:`Sıcak motorda radyatör kapağı açılırsa basınçlı kaynar su yanığa yol açar.` },

  { n:44, section:"Araç Tekniği",
    stem:`Motor çalışırken akünün şarjını sağlayan parça hangisidir?`,
    options:[`Alternatör`,`Termostat`,`Marş motoru`,`Distribütör`], correct:0,
    note:`Alternatör motor çalışırken elektrik üretir ve aküyü şarj eder.` },

  { n:45, section:"Trafik Adabı",
    stem:`Bir sürücünün başkalarının iyiliğini de düşünerek davranmasına ne denir?`,
    options:[`Bencillik`,`Kayıtsızlık`,`Diğergamlık`,`Saldırganlık`], correct:2,
    note:`Diğergamlık, başkalarını düşünmek ve onlara kolaylık sağlamaktır.` },

  { n:46, section:"Trafik Adabı",
    stem:`Trafikte hata yapan bir sürücüye karşı hoşgörülü olmak neyi gösterir?`,
    options:[`Olgunluğu ve trafik adabına uygun davranışı`,`Kurallara uymamayı`,`Sorumsuzluğu`,`Zayıflığı`], correct:0,
    note:`Hoşgörü, gerginliği azaltır ve trafik adabının temel değerlerindendir.` },

  { n:47, section:"Trafik Adabı",
    stem:`Kurallara her koşulda uyan sürücü hangi değeri göstermiş olur?`,
    options:[`Acelecilik`,`Rekabet`,`İnatçılık`,`Sorumluluk`], correct:3,
    note:`Sorumlu sürücü kuralların nedenini bilir ve kimse görmese de uyar.` },

  { n:48, section:"Trafik Adabı",
    stem:`Kendisine yol veren sürücüye elini kaldırarak teşekkür etmek neyin göstergesidir?`,
    options:[`Kural ihlalinin`,`Trafikte olumlu iletişimin`,`Dikkatsizliğin`,`Öfkenin`], correct:1,
    note:`Teşekkür etmek trafikte olumlu iletişim kurar ve gerilimi azaltır.` },

  { n:49, section:"Trafik Adabı",
    stem:`Trafik sıkışıklığında araç kuyruğunda beklemek yerine emniyet şeridini kullanan sürücü için hangisi söylenebilir?`,
    options:[`Sabırlı davranmıştır`,`Trafik adabına uygun davranmıştır`,`Feragat göstermiştir`,`Diğer sürücülerin hakkını gasp etmiştir`], correct:3,
    note:`Emniyet şeridini haksız kullanmak başkalarının hakkına saygısızlıktır ve acil araçları engeller.` },

  { n:50, section:"Trafik Adabı",
    stem:`Yaşlı ya da engelli bir yayanın karşıya geçmesini sabırla bekleyen sürücü hangi değeri göstermiştir?`,
    options:[`Rekabet`,`Saygı ve sabır`,`Acelecilik`,`Kayıtsızlık`], correct:1,
    note:`Yayanın güvenle geçmesini beklemek saygı ve sabrın göstergesidir.` },

];
