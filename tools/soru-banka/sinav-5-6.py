# Kullanım (depo kökünden): python3 tools/soru-banka/sinav-5-6.py .  — ardından python3 tools/soru-kontrol.py
# Yeni sınavların sorularını questions-N.js biçiminde yazar.
# Her soruda ilk seçenek doğrudur; seçenekler cevap harfleri dengeli olacak şekilde dağıtılır.
# "S" ile işaretli sorularda seçenekler sayı sırasına dizilir.
import pathlib, random, re, sys

ROOT = pathlib.Path(sys.argv[1])
IY, TC, AT, TA = "İlk Yardım", "Trafik ve Çevre", "Araç Tekniği", "Trafik Adabı"

SINAV = {5: [
 (IY, "İlk yardımın ABC'si sırasıyla neyi ifade eder?", ["Hava yolu açıklığı – Solunum – Dolaşım", "Bilinç – Kanama – Dolaşım", "Solunum – Bilinç – Kırık kontrolü", "Dolaşım – Hava yolu – Bilinç"], "A (Airway) hava yolu, B (Breathing) solunum, C (Circulation) dolaşım değerlendirmesidir."),
 (IY, "Kaza yerine ulaşan ilk yardımcının yapması gereken ilk iş hangisidir?", ["Kendisinin ve olay yerinin güvenliğini sağlamak", "Kazazedeyi hemen araçtan çıkarmak", "Kazazedeye su içirmek", "Kanayan yaraları yıkamak"], "Olay yeri güvenli değilse ilk yardımcı da kazazedeye dönüşebilir; önce güvenlik sağlanır."),
 (IY, "Yetişkinde temel yaşam desteğinde kalp masajı ve yapay solunum hangi oranda uygulanır?", ["30 kalp masajı, 2 yapay solunum", "15 kalp masajı, 2 yapay solunum", "5 kalp masajı, 1 yapay solunum", "10 kalp masajı, 1 yapay solunum"], "Yetişkinde 30 göğüs basısının ardından 2 yapay solunum yapılır."),
 (IY, "Yetişkine kalp masajı yapılırken göğüs kemiği kaç santimetre çökecek şekilde bastırılır?", ["1-2 cm", "2-3 cm", "3-4 cm", "5-6 cm"], "Yetişkinde etkili bası için göğüs kemiği 5-6 cm çökertilir.", "S", 3),
 (IY, "Bilinci kapalı, solunumu ve nabzı olan kazazedeye hangi pozisyon verilir?", ["Koma pozisyonu (yarı yüzükoyun yan yatış)", "Sırtüstü yatırıp ayakları yukarı kaldırma", "Yarı oturuş pozisyonu", "Tamamen yüzükoyun yatış"], "Koma pozisyonu dilin geriye kaçmasını ve kusmukla boğulmayı önler."),
 (IY, "Şok pozisyonunda kazazedenin ayakları yaklaşık kaç santimetre yukarı kaldırılır?", ["10", "30", "60", "90"], "Şok pozisyonunda kazazede sırtüstü yatırılır, ayakları yaklaşık 30 cm kaldırılır.", "S", 1),
 (IY, "Dış kanamada kanamayı durdurmak için ilk uygulanacak yöntem hangisidir?", ["Kanayan yere doğrudan baskı uygulamak", "Hemen turnike uygulamak", "Yaraya buz koymak", "Yarayı bol suyla yıkamak"], "Dış kanamaların çoğu temiz bir bezle yaraya doğrudan baskı yapılarak durdurulur."),
 (IY, "Burun kanaması olan kazazedeye hangisi yapılır?", ["Baş hafifçe öne eğilir, burun kanatlarına baskı uygulanır", "Baş geriye yatırılır", "Kazazede sırtüstü yatırılır", "Burna pamuk tıkanıp baş geriye itilir"], "Baş geriye yatırılırsa kan boğaza kaçar; baş öne eğilip burun kanatları sıkılır."),
 (IY, "Kırıklarda tespit yapılırken hangisine dikkat edilir?", ["Kırık bölgenin üstündeki ve altındaki eklemler de hareketsiz hale getirilir", "Kırık kemik yerine oturtulur", "Kırık bölge ovularak kan dolaşımı artırılır", "Yalnızca kırık noktası sıkıca sarılır"], "Tespitin amacı hareketi önlemektir; bu yüzden bir üst ve bir alt eklem de sabitlenir."),
 (IY, "Bilinci açık bir yetişkinin hava yolu tamamen tıkanmışsa ve öksüremiyorsa ne yapılır?", ["Karın bölgesine Heimlich manevrası uygulanır", "Sırtüstü yatırılıp su içirilir", "Hemen kalp masajına başlanır", "Ağzına parmakla körlemesine müdahale edilir"], "Tam tıkanmada solunum yolundaki cismi çıkarmak için Heimlich manevrası uygulanır."),
 (IY, "Yetişkin kazazedede solunum bak-dinle-hisset yöntemiyle kaç saniye değerlendirilir?", ["3", "10", "30", "60"], "Solunum değerlendirmesi en fazla 10 saniye sürer.", "S", 1),
 (IY, "Hangisi kalp krizinin tipik belirtilerindendir?", ["Göğüste başlayıp sol kola ve çeneye yayılan sıkıştırıcı ağrı", "Ateşle birlikte öksürük", "Kaşıntılı döküntü", "Burun kanaması"], "Kalp krizinde ağrı göğüste sıkıştırıcıdır, sol kol, boyun ve çeneye yayılabilir, dinlenmekle geçmez."),
 (TC, "Aksine bir işaret yoksa yerleşim yeri içinde otomobil için azami hız saatte kaç kilometredir?", ["30", "50", "70", "82"], "Yerleşim yeri içinde otomobiller için azami hız 50 km/s'tir.", "S", 1),
 (TC, "Aksine bir işaret yoksa otoyolda otomobil için azami hız saatte kaç kilometredir?", ["90", "100", "110", "120"], "Otoyolda otomobil için azami hız 120 km/s'tir.", "S", 3),
 (TC, "Aksine bir işaret yoksa bölünmüş yolda otomobil için azami hız saatte kaç kilometredir?", ["82", "90", "110", "130"], "Bölünmüş yollarda otomobil için azami hız 110 km/s'tir.", "S", 2),
 (TC, "Saatte 90 km hızla giden bir otomobil, önündeki araçla en az kaç metre mesafe bırakmalıdır?", ["30", "45", "60", "90"], "Takip mesafesi, hızın km/s cinsinden yarısı kadar metredir: 90 / 2 = 45 m.", "S", 1),
 (TC, "Trafik işareti ya da görevli bulunmayan bir kavşakta, birbirini kesen yollardan gelen araçlardan hangisi önce geçer?", ["Sağdan gelen araç", "Soldan gelen araç", "Hızlı giden araç", "Büyük araç"], "Kontrolsüz kavşaklarda ilk geçiş hakkı sağdan gelen araca aittir."),
 (TC, "Dönel kavşakta ilk geçiş hakkı kime aittir?", ["Kavşak içindeki araca", "Kavşağa girmek isteyen araca", "Ağır taşıta", "En sağ şeritteki araca"], "Dönel kavşakta kavşağın içinde dönen araç önceliklidir; giren araç yol verir."),
 (TC, "Aralıklı yanıp sönen kırmızı ışık hangi trafik işaret levhası ile aynı anlamdadır?", ["Dur", "Yol ver", "Girişi olmayan yol", "Taşıt trafiğine kapalı yol"], "Aralıklı yanıp sönen kırmızı ışıkta tam durulur, yol durumu kontrol edilerek geçilir; DUR levhası ile aynıdır."),
 (TC, "Aralıklı yanıp sönen sarı ışık sürücüye neyi bildirir?", ["Yavaşlayıp dikkatli geçilmesi gerektiğini", "Kavşağın trafiğe kapalı olduğunu", "Durup beklemenin zorunlu olduğunu", "Yalnızca yayaların geçebileceğini"], "Fasılalı sarı ışık ikaz anlamındadır; yavaş ve dikkatli geçilir."),
 (TC, "Kırmızı ve sarı ışık birlikte yandığında sürücü ne yapmalıdır?", ["Durmaya devam edip yeşil ışığa hazırlanmalıdır", "Hızlanarak kavşağı geçmelidir", "Geri dönmelidir", "Sağa dönüş yapabilir"], "Kırmızı ile sarının birlikte yanması yeşilin yanacağını bildirir; araç yeşil yanana kadar bekler."),
 (TC, "Yeşil ışık yandığında kavşağın çıkışında araçlar birikmişse sürücü ne yapmalıdır?", ["Kavşağa girmeden beklemelidir", "Kavşağa girip ortada beklemelidir", "Korna çalarak yol açmalıdır", "Karşı şeride geçmelidir"], "Kavşağı tıkayacak şekilde kavşağa girilmez; çıkış açılana kadar beklenir."),
 (TC, "Taşıt yolunu şeritlere ayıran devamlı (kesiksiz) yol çizgisi ne anlama gelir?", ["Çizginin üzerine basmak ve çizgiyi geçmek yasaktır", "Çizgi dikkatle geçilebilir", "Yalnızca gece geçilmez", "Park yeri sınırını gösterir"], "Devamlı yol çizgisi geçilemez; şerit değiştirme ve geçme yapılamaz."),
 (TC, "Hangisinde öndeki aracı geçmek yasaktır?", ["Görüşün yetersiz olduğu tepe üstlerinde ve virajlarda", "Görüşün yeterli olduğu düz yolda", "Çok şeritli bölünmüş yolda", "Otoyolda sol şeritten"], "Görüş yetersizse karşıdan gelen araç görülemez; tepe üstü ve virajlarda geçme yasaktır."),
 (TC, "Öndeki araç kural olarak hangi taraftan geçilir?", ["Soldan", "Sağdan", "Banketten", "Uygun olan herhangi bir taraftan"], "Geçme soldan yapılır; sağdan geçme yalnızca kanunda sayılan istisnalarda mümkündür."),
 (TC, "Hususi otomobil sürücüleri kaç promilin üzerinde alkollü olarak araç kullanamaz?", ["0,20", "0,50", "1,00", "1,50"], "Hususi otomobil sürücüleri için yasal sınır 0,50 promildir.", "S", 1),
 (TC, "Emniyet kemeri takma zorunluluğu kimleri kapsar?", ["Araçta emniyet kemeri bulunan koltuklarda oturan herkesi", "Yalnızca sürücüyü", "Sürücü ile öndeki yolcuyu", "Yalnızca şehirlerarası yolculuktakileri"], "Emniyet kemeri bulunan tüm koltuklarda kemer takmak zorunludur."),
 (TC, "Bir yıl içinde 100 ceza puanını ilk kez aşan sürücünün sürücü belgesi kaç ay süreyle geri alınır?", ["1", "2", "6", "12"], "100 ceza puanını ilk kez aşan sürücünün belgesi 2 ay süreyle geri alınır.", "S", 1),
 (TC, "Hususi otomobil sürücüsü ilk kez alkollü araç kullanırken yakalanırsa sürücü belgesi ne kadar süre geri alınır?", ["6 ay", "1 ay", "2 yıl", "5 yıl"], "Alkollü araç kullanmanın ilk ihlalinde sürücü belgesi 6 ay süreyle geri alınır."),
 (TC, "Sürücüler aralıksız en fazla kaç saat araç kullanabilir?", ["2", "3", "4,5", "6"], "Sürücüler 4,5 saat aralıksız araç kullandıktan sonra en az 45 dakika dinlenmelidir.", "S", 2),
 (TC, "Trafik işaretiyle yasaklanmış yerlerde, belirlenmiş yangın musluklarına her iki yönden kaç metre mesafe içinde park etmek yasaktır?", ["1", "3", "5", "15"], "Yangın musluklarına her iki yönden 5 metre mesafe içinde park edilmez.", "S", 2),
 (TC, "Kamu hizmeti yapan yolcu taşıtı durağının en az kaç metre mesafe dışına araç park edilebilir?", ["5", "10", "15", "50"], "Yolcu taşıtı duraklarına 15 metre mesafe içinde park edilmez.", "S", 2),
 (TC, "Yalnızca maddi hasarlı bir trafik kazasına karışan sürücüler ne yapmalıdır?", ["Kaza tespit tutanağını düzenleyip araçları trafiği engellemeyecek yere çekmelidir", "Araçları yerinde bırakıp polisi beklemelidir", "Bilgi vermeden olay yerinden ayrılmalıdır", "Araçları çekiciye teslim etmek zorundadır"], "Yaralanma yoksa sürücüler tutanak düzenler ve trafiği engellememek için araçları yol dışına çeker."),
 (TC, "Yeni alınan hususi otomobilin ilk teknik muayenesi kaç yıl sonra yapılır?", ["1", "2", "3", "5"], "Hususi otomobillerde ilk muayene 3 yıl sonra, ardından 2 yılda bir yapılır.", "S", 2),
 (TC, "Gece, aydınlatılmış yerleşim yeri yollarında hangi far kullanılır?", ["Kısa huzmeli far", "Uzun huzmeli far", "Sis farı", "Far yakılmaz"], "Yeteri kadar aydınlatılmış yollarda kısa huzmeli far kullanılır."),
 (AT, "Seyir halindeyken yağ basıncı ikaz lambası yanarsa sürücü ne yapmalıdır?", ["Aracı kurallara uygun şekilde durdurup motoru stop etmelidir", "Yola devam edip ilk serviste kontrol ettirmelidir", "Motor devrini yükseltmelidir", "Lamba sönene kadar beklemelidir"], "Yağ basıncı düşükken motor çalışmaya devam ederse ağır hasar görür; derhal durulur."),
 (AT, "Radyatörün görevi hangisidir?", ["Motordan aldığı ısıyı havaya vererek soğutma suyunu soğutmak", "Yakıtı süzmek", "Aküyü şarj etmek", "Fren hidroliğini depolamak"], "Radyatör, motordan ısınarak gelen soğutma suyunu hava akımıyla soğutur."),
 (AT, "ABS'nin temel görevi hangisidir?", ["Ani frenlemede tekerleklerin kilitlenmesini önleyerek direksiyon hakimiyetini korumak", "Yakıt tüketimini azaltmak", "Motor gücünü artırmak", "Lastik hava basıncını ayarlamak"], "ABS fren sırasında tekerleklerin kilitlenmesini önler, araç yönlendirilebilir kalır."),
 (AT, "Soğutma suyuna antifriz katılmasının temel amacı hangisidir?", ["Suyun soğukta donmasını önlemek", "Motor gücünü artırmak", "Yağ tüketimini azaltmak", "Akünün şarj olmasını sağlamak"], "Antifriz suyun donma noktasını düşürür, ayrıca paslanmayı önler."),
 (AT, "Lastik hava basıncı ne zaman kontrol edilmelidir?", ["Lastikler soğukken", "Uzun yolculuktan hemen sonra", "Lastikler sıcakken", "Yalnızca muayenede"], "Lastik ısındıkça basınç yükselir; doğru ölçüm soğuk lastikte yapılır."),
 (AT, "Debriyajın görevi hangisidir?", ["Motorun hareketini vites kutusuna iletmek ya da kesmek", "Aracı durdurmak", "Akünün şarjını sağlamak", "Motoru soğutmak"], "Debriyaj, vites değiştirirken motor ile vites kutusu arasındaki bağlantıyı keser ve kurar."),
 (AT, "Dizel motorlarda yakıt nasıl ateşlenir?", ["Sıkıştırılarak ısınan havaya püskürtülen yakıt kendiliğinden yanar", "Buji kıvılcımıyla", "Platin ve distribütörle", "Marş motoru kıvılcımıyla"], "Dizel motorlarda buji yoktur; yüksek sıkıştırmayla ısınan hava yakıtı ateşler."),
 (AT, "Egzozdan mavi renkli duman çıkması neyi gösterir?", ["Motorun yağ yaktığını", "Karışımın fakir olduğunu", "Akünün zayıfladığını", "Fren balatalarının aşındığını"], "Mavi duman, yanma odasına yağ geçtiğini ve motorun yağ yaktığını gösterir."),
 (AT, "Motor yağı seviyesi nasıl kontrol edilir?", ["Araç düz zeminde, motor durdurulduktan bir süre sonra yağ çubuğuyla", "Motor çalışırken yağ kapağı açılarak", "Araç yokuşta park edilmişken", "Yalnızca gösterge panelinden"], "Doğru ölçüm için araç düz zeminde olmalı ve yağın karterde toplanması beklenmelidir."),
 (TA, "Bir sürücünün kendi hakkından başkası yararına vazgeçmesi trafikte hangi değerle ifade edilir?", ["Feragat", "Bencillik", "İnatçılık", "Kayıtsızlık"], "Feragat, kendi hakkından başkasının yararına vazgeçebilmektir."),
 (TA, "Sürücünün kendini diğer yol kullanıcılarının yerine koyarak düşünmesine ne ad verilir?", ["Empati", "Öfke", "Rekabet", "Acelecilik"], "Empati, olaylara başkasının gözünden bakabilmektir ve trafikte anlayışı artırır."),
 (TA, "Trafikte kendisine kural dışı davranılan sürücünün hangisini yapması doğrudur?", ["Sakin kalıp karşılık vermemek", "Aracı takip edip uyarmak", "Selektör ve korna ile tepki göstermek", "Aynı şekilde davranmak"], "Öfkeyle karşılık vermek tehlikeyi büyütür; sakin kalmak hem güvenli hem adaba uygundur."),
 (TA, "Yaya geçidinde karşıya geçmek için bekleyen yayaya karşı sürücünün tutumu nasıl olmalıdır?", ["Durup yayanın güvenle geçmesine izin vermelidir", "Korna çalıp yayayı uyarmalıdır", "Hızlanarak geçidi geçmelidir", "Yayaya acele etmesi için işaret vermelidir"], "Yaya geçidinde öncelik yayanındır; sürücü durup yayanın geçmesini bekler."),
 (TA, "Gereksiz yere korna çalmak hangisine yol açar?", ["Gürültü kirliliğine ve toplum huzurunun bozulmasına", "Trafiğin daha hızlı akmasına", "Kazaların azalmasına", "Sürücünün daha dikkatli olmasına"], "Gereksiz korna gürültü kirliliği yaratır ve toplum adabına aykırıdır."),
 (TA, "Engelliler için ayrılmış park yerine park eden sürücü için hangisi söylenebilir?", ["Başkalarının hakkına saygı göstermemiştir", "Feragat göstermiştir", "Empati kurmuştur", "Trafik adabına uygun davranmıştır"], "Engelli park yerini işgal etmek hem kural ihlali hem de hak ihlalidir."),
], 6: [
 (IY, "Hayat kurtarma zincirinin ilk halkası hangisidir?", ["Sağlık kuruluşuna (112) haber verilmesi", "Hastane acil servisinde müdahale", "Ambulans ekibinin müdahalesi", "Olay yerinde temel yaşam desteği"], "Zincir 112'ye haber verilmesiyle başlar; ardından olay yerinde temel yaşam desteği, ambulans ve hastane gelir."),
 (IY, "Fışkırır tarzda, açık kırmızı renkte kanama hangi kanama türüdür?", ["Atardamar kanaması", "Toplardamar kanaması", "Kılcal damar kanaması", "İç kanama"], "Atardamar kanamasında kan kalp atımıyla fışkırır ve açık kırmızıdır."),
 (IY, "Turnike hangi bölgelere uygulanır?", ["Tek kemikli bölgelere (kol ve uyluk)", "Önkol ve bacağın alt kısmına", "Boyun bölgesine", "Göğüs çevresine"], "Turnike, damarın kemiğe karşı sıkıştırılabildiği tek kemikli bölgelere (kol, uyluk) uygulanır."),
 (IY, "Yanıklarda ilk yardım olarak hangisi yapılır?", ["Yanık bölge soğuk suyla soğutulur", "Yanık bölgeye diş macunu sürülür", "Oluşan su kabarcıkları patlatılır", "Yanığa yapışan giysiler çekilerek çıkarılır"], "Yanık soğuk suyla soğutulur; kabarcıklar patlatılmaz, yapışan giysi çekilmez, yanığa bir şey sürülmez."),
 (IY, "Bayılan kazazedeye hangisi yapılır?", ["Sıkan giysileri gevşetilir, solunum yolu açıklığı kontrol edilir", "Ağzından su verilir", "Yüzüne soğuk su çarpılarak hemen ayağa kaldırılır", "Yarı oturur pozisyonda tutulur"], "Bayılmada sıkan giysiler gevşetilir, hava yolu açık tutulur; bilinç yerine gelene kadar ağızdan bir şey verilmez."),
 (IY, "Göğsünde delici yara olan, bilinci açık kazazedeye hangi pozisyon verilir?", ["Yarı oturuş pozisyonu", "Tamamen yüzükoyun yatış", "Sırtüstü yatırıp ayakları kaldırma", "Baş aşağı pozisyon"], "Yarı oturuş pozisyonu göğüs yaralanmasında solunumu kolaylaştırır."),
 (IY, "Karın bölgesinde delici yara olan ve organları dışarı çıkmış kazazedeye hangisi yapılmaz?", ["Dışarı çıkan organlar karın içine geri itilir", "Organların üzeri nemli temiz bir bezle örtülür", "112 aranır", "Kazazedeye ağızdan bir şey verilmez"], "Dışarı çıkan organlar asla geri itilmez; nemli temiz bezle örtülür."),
 (IY, "Omurga yaralanması şüphesi olan kazazede taşınırken hangisine dikkat edilir?", ["Baş-boyun-gövde ekseni bozulmadan hareket ettirilir", "Kazazede oturtularak taşınır", "Baş öne eğilerek taşınır", "Kazazede tek kişi tarafından sırtta taşınır"], "Omurilik hasarını önlemek için baş, boyun ve gövde tek bir eksende tutulur."),
 (IY, "Rentek manevrası hangi durumda uygulanır?", ["Hayati tehlike olan durumlarda kazazedenin araç içinden hızla çıkarılmasında", "Bebeklerde hava yolu tıkanıklığında", "Burun kanamasında", "Kırık tespitinde"], "Yangın, patlama ya da solunum durması gibi tehlikelerde kazazede omurgası korunarak araçtan Rentek manevrasıyla çıkarılır."),
 (IY, "112 aranırken hangi bilgilerin verilmesi gerekir?", ["Olay yerinin açık adresi, yaralı sayısı ve durumu", "Yalnızca arayanın adı", "Yalnızca kazanın saati", "Kazaya karışan araçların plakaları"], "Ekibin doğru yere hızla ulaşması için adres, yaralı sayısı ve durumu bildirilir."),
 (IY, "Teskereci yönteminde kazazede nasıl taşınır?", ["İki ilk yardımcıdan biri koltuk altlarından, diğeri diz altlarından tutarak", "Tek ilk yardımcı kazazedeyi sırtında taşıyarak", "Kazazede battaniye üzerinde sürüklenerek", "Kazazede yürütülerek"], "Teskereci yönteminde biri kazazedeyi arkadan koltuk altlarından, diğeri önden diz altlarından kavrar."),
 (IY, "Bebeklerde kalp masajı nasıl yapılır?", ["İki parmakla, göğüs kemiğinin üzerine", "İki el üst üste konularak", "Yumrukla göğse vurarak", "Tek elin avucuyla karına"], "Bebeklerde kalp masajı iki parmakla, göğüs kemiğinin üzerine bastırılarak yapılır."),
 (TC, "Aksine bir işaret yoksa şehirlerarası iki yönlü yolda otomobil için azami hız saatte kaç kilometredir?", ["70", "82", "90", "110"], "İki yönlü şehirlerarası yollarda otomobil için azami hız 90 km/s'tir.", "S", 2),
 (TC, "İki yönlü, üç şeritli yolda ortadaki şerit ne için kullanılır?", ["Yalnızca geçme ve sola dönme için", "Sürekli seyir için", "Park için", "Yalnızca ağır taşıtlar için"], "Orta şerit iki yönün ortak şerididir; yalnızca geçme ve sola dönüşte kısa süre kullanılır."),
 (TC, "Geçiş üstünlüğüne sahip bir aracın sesli uyarısını duyan sürücünün ilk yapması gereken hangisidir?", ["Sesin yönünü tayin etmek", "Hemen olduğu yerde durmak", "Hızlanarak uzaklaşmak", "Karşı şeride geçmek"], "Önce aracın nereden geldiği anlaşılır, ardından ona yol verilecek şekilde sağa yanaşılır."),
 (TC, "Trafik görevlisinin işareti ile trafik ışığı farklı bilgi verirse hangisine uyulur?", ["Trafik görevlisinin işaretine", "Trafik ışığına", "İşaret levhasına", "Yol çizgisine"], "Uyma sırasında trafik görevlisinin işareti ışıklı işaretlerden ve levhalardan önce gelir."),
 (TC, "Duraklanan ya da park edilen yerden çıkan sürücü hangisini yapmak zorundadır?", ["Işıkla ya da kolla işaret verip aracın çevresini kontrol etmek", "Korna çalarak hızla çıkmak", "Diğer araçları durdurmak için el kaldırmak", "Dörtlü ikaz lambasını yakmak"], "Çıkışta yön işareti verilir, ayna ve araç çevresi kontrol edilerek trafiğe güvenle katılınır."),
 (TC, "Kesik çizgilerle ayrılmış şeritlerde sürücü için hangisi doğrudur?", ["Kurallara uymak şartıyla çizgi geçilebilir", "Çizgi hiçbir şekilde geçilemez", "Yalnızca ağır taşıtlar çizgiyi geçebilir", "Çizgi üzerinde sürülmesi zorunludur"], "Kesik yol çizgisi gerektiğinde güvenle şerit değiştirmeye ve geçmeye izin verir."),
 (TC, "Kavşakta sola dönecek sürücü, karşı yönden düz gelen araca karşı ne yapmalıdır?", ["Ona yol vermelidir", "Önce kendisi dönmelidir", "Korna çalarak dönmelidir", "Hızlanarak önünden geçmelidir"], "Sola dönen araç, karşıdan düz gelen ya da sağa dönen araçlara yol verir."),
 (TC, "Sağa dönüş yapacak sürücü hangi şeridi kullanmalıdır?", ["En sağ şeridi", "En sol şeridi", "Orta şeridi", "Herhangi bir şeridi"], "Sağa dönüşler yolun en sağındaki şeritten yapılır."),
 (TC, "Hemzemin geçitte bariyer kapanmaya başladıysa sürücü ne yapmalıdır?", ["Durup bariyerin tamamen açılmasını beklemelidir", "Hızlanarak geçmelidir", "Bariyerin altından geçmelidir", "Korna çalarak geçmelidir"], "Bariyer inerken ya da ışıklı uyarı varken geçide girilmez."),
 (TC, "Zorunlu mali sorumluluk (trafik) sigortası hangi zararları karşılar?", ["Aracın üçüncü kişilere verdiği zararları", "Yalnızca sürücünün aracındaki hasarı", "Aracın çalınmasını", "Yakıt masraflarını"], "Trafik sigortası, aracın kaza sonucu başkalarına verdiği zararları karşılar."),
 (TC, "Gece seyrederken karşıdan bir araç geldiğinde sürücü ne yapmalıdır?", ["Uzun huzmeli fardan kısa huzmeli fara geçmelidir", "Uzun farı yakmaya devam etmelidir", "Farlarını tamamen söndürmelidir", "Sis farını yakmalıdır"], "Karşıdan gelen sürücünün gözünü kamaştırmamak için kısa fara geçilir."),
 (TC, "Sis lambaları ne zaman kullanılır?", ["Sis, kar ya da yoğun yağmur gibi görüşü azaltan durumlarda", "Her gece", "Yalnızca şehir içinde", "Park halindeyken"], "Sis lambaları görüşün azaldığı hava koşullarında kullanılır."),
 (TC, "Otoyolda hangisi yasaktır?", ["Geri gitmek ve U dönüşü yapmak", "Sol şeritten geçmek", "Hız sınırına uyarak seyretmek", "Çıkış için sağ şeride geçmek"], "Otoyolda geri gitmek, U dönüşü yapmak ve karşı yöne geçmek yasaktır."),
 (TC, "Otoyollarda emniyet şeridi ne zaman kullanılabilir?", ["Yalnızca arıza ve acil durumlarda", "Trafik yoğun olduğunda", "Geçme yapmak için", "Mola vermek için"], "Emniyet şeridi zorunlu haller dışında kullanılamaz."),
 (TC, "Ölümlü ya da yaralanmalı bir trafik kazasında sürücülerin hangisini yapması doğrudur?", ["Yetkililer gelene kadar kaza yerindeki iz ve delilleri korumak", "Araçları hemen yol kenarına çekmek", "Yaralıları kontrol etmeden ayrılmak", "Kazaya ait izleri silmek"], "Yaralanmalı kazalarda iz ve deliller korunur, 112 ve güvenlik birimlerine haber verilir."),
 (TC, "Yaya yolu bulunmayan bir yolda yayalar nereden yürümelidir?", ["Taşıt yolunun sol kenarından, karşıdan gelen trafiği görecek şekilde", "Taşıt yolunun ortasından", "Taşıt yolunun sağ kenarından, trafikle aynı yönde", "İstedikleri yerden"], "Yayalar karşıdan gelen araçları görebilmek için yolun sol kenarını kullanır."),
 (TC, "Şerit değiştirecek sürücü hangisini yapmalıdır?", ["Önce aynaları kontrol edip yön ışığıyla işaret vermelidir", "Önce şeridi değiştirip sonra işaret vermelidir", "İşaret vermeden hızla geçmelidir", "Korna çalarak geçmelidir"], "Şerit değiştirmeden önce ayna ve kör nokta kontrolü yapılır, yön ışığı yakılır."),
 (TC, "Yaya geçidine yaklaşan sürücü, geçitte yaya varsa ne yapmalıdır?", ["Yavaşlayıp durmalı ve yayaya yol vermelidir", "Hızını koruyarak geçmelidir", "Korna çalarak yayayı uyarmalıdır", "Yayanın arkasından dolaşmalıdır"], "Yaya geçidinde yayalar önceliklidir; sürücü durup yol verir."),
 (TC, "Hız tespiti ortalama hızla yapılan bir yol kesiminde sürücü neye dikkat etmelidir?", ["İki nokta arasındaki ortalama hızının levhadaki sınırı aşmamasına", "Yalnızca kameranın önünde yavaşlamaya", "Kesime en yüksek hızla girmeye", "Kesimde mola vermemeye"], "Ortalama hız tespitinde iki ölçüm noktası arasındaki ortalama hız esas alınır."),
 (TC, "Akan trafik içinde arızalanan aracın sürücüsü ilk olarak ne yapmalıdır?", ["Dörtlü ikaz lambasını yakıp aracı güvenli bir yere çekmelidir", "Aracı olduğu yerde bırakıp uzaklaşmalıdır", "Kaputu açıp şeritte tamir etmelidir", "Korna çalarak beklemelidir"], "Arızada önce diğer sürücüler uyarılır, mümkünse araç yol dışına alınır."),
 (TC, "Aracın yolcu indirip bindirmek ya da yük alıp vermek için kısa süreliğine durdurulmasına ne denir?", ["Duraklama", "Park etme", "Bekleme", "Geçiş"], "Trafik zorunluluğu olmadan, yolcu ya da yük için aracın kısa süre durdurulması duraklamadır."),
 (TC, "Karayolunun taşıt trafiği için ayrılan kısmına ne ad verilir?", ["Taşıt yolu", "Banket", "Yaya yolu", "Refüj"], "Karayolunun araçların gidişine ayrılan bölümü taşıt yoludur."),
 (TC, "Trafik işaretlerine uyma sırası hangisinde doğru verilmiştir?", ["Trafik görevlisi – Işıklı işaretler – İşaret levhaları – Yer işaretlemeleri", "İşaret levhaları – Trafik görevlisi – Işıklı işaretler – Yer işaretlemeleri", "Işıklı işaretler – Yer işaretlemeleri – Trafik görevlisi – İşaret levhaları", "Yer işaretlemeleri – İşaret levhaları – Işıklı işaretler – Trafik görevlisi"], "Önce görevlinin işaretine, sonra ışıklara, levhalara ve en son yer işaretlemelerine uyulur."),
 (AT, "Ayak freninin pedalına basıldığında hangi tekerlekler frenlenir?", ["Dört tekerleğin tamamı", "Yalnızca ön tekerlekler", "Yalnızca arka tekerlekler", "Yalnızca sağ taraftaki tekerlekler"], "Ayak (servis) freni dört tekerleği birlikte frenler."),
 (AT, "El freni genellikle hangi tekerlekleri tutar?", ["Arka tekerlekleri", "Ön tekerlekleri", "Dört tekerleğin tamamını", "Yalnızca sol tekerlekleri"], "Mekanik el freni çoğu araçta arka tekerlekleri kilitler."),
 (AT, "Amortisörlerin görevi hangisidir?", ["Yayların salınımını sönümleyerek yol tutuşunu sağlamak", "Motoru soğutmak", "Aküyü şarj etmek", "Yakıtı püskürtmek"], "Amortisör yayların yaylanmasını söndürür; araç yolda dengeli kalır."),
 (AT, "Ön düzen (rot) ayarı bozuk olan araçta hangisi görülür?", ["Lastiklerin düzensiz aşınması ve aracın bir tarafa çekmesi", "Akünün çabuk boşalması", "Motorun hararet yapması", "Yakıt göstergesinin çalışmaması"], "Bozuk ön düzen ayarı lastikleri düzensiz aşındırır ve direksiyon hakimiyetini zorlaştırır."),
 (AT, "Dizel motorlarda kızdırma bujisinin görevi hangisidir?", ["Soğuk havada motorun kolay çalışmasını sağlamak", "Yakıtı ateşlemek için sürekli kıvılcım üretmek", "Aküyü şarj etmek", "Egzoz gazını temizlemek"], "Kızdırma bujisi soğukta yanma odasını ısıtarak ilk çalıştırmayı kolaylaştırır."),
 (AT, "Termostatın görevi hangisidir?", ["Motorun çalışma sıcaklığına çabuk ulaşmasını ve bu sıcaklıkta kalmasını sağlamak", "Yağ basıncını ölçmek", "Yakıt seviyesini göstermek", "Fren hidroliğini soğutmak"], "Termostat motor soğukken su devrini kapatır, ısınınca açarak sıcaklığı düzenler."),
 (AT, "Egzozdan yoğun siyah duman çıkmasının olası sebebi hangisidir?", ["Hava filtresinin tıkanması nedeniyle karışımın zengin olması", "Motorun yağ yakması", "Soğutma suyunun yanma odasına karışması", "Fren balatalarının aşınması"], "Siyah duman yakıtın tam yanmadığını, karışımın zengin olduğunu gösterir."),
 (AT, "Motoru hararet yapan araçta hangisi yapılmamalıdır?", ["Motor sıcakken radyatör kapağını hemen açmak", "Aracı güvenli bir yerde durdurmak", "Motorun soğumasını beklemek", "Soğutma suyu seviyesini motor soğuyunca kontrol etmek"], "Sıcak motorda radyatör kapağı açılırsa basınçlı kaynar su yanığa yol açar."),
 (AT, "Motor çalışırken akünün şarjını sağlayan parça hangisidir?", ["Alternatör", "Marş motoru", "Distribütör", "Termostat"], "Alternatör motor çalışırken elektrik üretir ve aküyü şarj eder."),
 (TA, "Bir sürücünün başkalarının iyiliğini de düşünerek davranmasına ne denir?", ["Diğergamlık", "Bencillik", "Saldırganlık", "Kayıtsızlık"], "Diğergamlık, başkalarını düşünmek ve onlara kolaylık sağlamaktır."),
 (TA, "Trafikte hata yapan bir sürücüye karşı hoşgörülü olmak neyi gösterir?", ["Olgunluğu ve trafik adabına uygun davranışı", "Zayıflığı", "Kurallara uymamayı", "Sorumsuzluğu"], "Hoşgörü, gerginliği azaltır ve trafik adabının temel değerlerindendir."),
 (TA, "Kurallara her koşulda uyan sürücü hangi değeri göstermiş olur?", ["Sorumluluk", "Acelecilik", "İnatçılık", "Rekabet"], "Sorumlu sürücü kuralların nedenini bilir ve kimse görmese de uyar."),
 (TA, "Kendisine yol veren sürücüye elini kaldırarak teşekkür etmek neyin göstergesidir?", ["Trafikte olumlu iletişimin", "Kural ihlalinin", "Dikkatsizliğin", "Öfkenin"], "Teşekkür etmek trafikte olumlu iletişim kurar ve gerilimi azaltır."),
 (TA, "Trafik sıkışıklığında araç kuyruğunda beklemek yerine emniyet şeridini kullanan sürücü için hangisi söylenebilir?", ["Diğer sürücülerin hakkını gasp etmiştir", "Feragat göstermiştir", "Sabırlı davranmıştır", "Trafik adabına uygun davranmıştır"], "Emniyet şeridini haksız kullanmak başkalarının hakkına saygısızlıktır ve acil araçları engeller."),
 (TA, "Yaşlı ya da engelli bir yayanın karşıya geçmesini sabırla bekleyen sürücü hangi değeri göstermiştir?", ["Saygı ve sabır", "Rekabet", "Acelecilik", "Kayıtsızlık"], "Yayanın güvenle geçmesini beklemek saygı ve sabrın göstergesidir."),
]}


def sayi(s):
    return float(s.replace(",", "."))


def yaz(no, sorular):
    rnd = random.Random(no * 7919)
    hedef = [i % 4 for i in range(len(sorular))]
    rnd.shuffle(hedef)
    satirlar = [f"// ehliyet.digital — Sınav {no} (50 soru, MEB e-sınav dağılımı). Sorular ehliyet.digital'in kendi hazırladığı sorulardır;",
                "// her sorunun açıklaması vardır. Cevaplar: correct 0=A,1=B,2=C,3=D. Denetim: python3 tools/soru-kontrol.py",
                "window.QUESTIONS = ["]
    for i, s in enumerate(sorular):
        bolum, kok, sec, aciklama = s[:4]
        dogru_metin = sec[0]
        if len(s) > 4 and s[4] == "S":
            secenekler = list(sec)  # sayısal seçenekler küçükten büyüğe yazılmıştır
        else:
            yanlis = sec[1:]
            rnd.shuffle(yanlis)
            yanlis.insert(hedef[i], dogru_metin)
            secenekler = yanlis
        dogru = secenekler.index(dogru_metin) if len(s) <= 4 else secenekler.index(sec[s[5]])
        e = lambda t: t.replace("`", "'")
        satirlar.append(f"  {{ n:{i + 1}, section:\"{bolum}\",\n    stem:`{e(kok)}`,\n"
                        f"    options:[{','.join('`' + e(o) + '`' for o in secenekler)}], correct:{dogru},\n"
                        f"    note:`{e(aciklama)}` }},\n")
    satirlar.append("];\n")
    (ROOT / f"assets/js/questions-{no}.js").write_text("\n".join(satirlar), encoding="utf-8")


for no, sorular in SINAV.items():
    assert len(sorular) == 50, (no, len(sorular))
    yaz(no, sorular)
    print("yazildi", no)
