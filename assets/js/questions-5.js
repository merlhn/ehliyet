// ehliyet.digital — Sınav 5 (50 soru, MEB e-sınav dağılımı). Sorular ehliyet.digital'in kendi hazırladığı sorulardır;
// her sorunun açıklaması vardır. Cevaplar: correct 0=A,1=B,2=C,3=D. Denetim: python3 tools/soru-kontrol.py
window.QUESTIONS = [
  { n:1, section:"İlk Yardım",
    stem:`İlk yardımın ABC'si sırasıyla neyi ifade eder?`,
    options:[`Hava yolu açıklığı – Solunum – Dolaşım`,`Dolaşım – Hava yolu – Bilinç`,`Solunum – Bilinç – Kırık kontrolü`,`Bilinç – Kanama – Dolaşım`], correct:0,
    note:`A (Airway) hava yolu, B (Breathing) solunum, C (Circulation) dolaşım değerlendirmesidir.` },

  { n:2, section:"İlk Yardım",
    stem:`Kaza yerine ulaşan ilk yardımcının yapması gereken ilk iş hangisidir?`,
    options:[`Kanayan yaraları yıkamak`,`Kazazedeye su içirmek`,`Kazazedeyi hemen araçtan çıkarmak`,`Kendisinin ve olay yerinin güvenliğini sağlamak`], correct:3,
    note:`Olay yeri güvenli değilse ilk yardımcı da kazazedeye dönüşebilir; önce güvenlik sağlanır.` },

  { n:3, section:"İlk Yardım",
    stem:`Yetişkinde temel yaşam desteğinde kalp masajı ve yapay solunum hangi oranda uygulanır?`,
    options:[`10 kalp masajı, 1 yapay solunum`,`15 kalp masajı, 2 yapay solunum`,`5 kalp masajı, 1 yapay solunum`,`30 kalp masajı, 2 yapay solunum`], correct:3,
    note:`Yetişkinde 30 göğüs basısının ardından 2 yapay solunum yapılır.` },

  { n:4, section:"İlk Yardım",
    stem:`Yetişkine kalp masajı yapılırken göğüs kemiği kaç santimetre çökecek şekilde bastırılır?`,
    options:[`1-2 cm`,`2-3 cm`,`3-4 cm`,`5-6 cm`], correct:3,
    note:`Yetişkinde etkili bası için göğüs kemiği 5-6 cm çökertilir.` },

  { n:5, section:"İlk Yardım",
    stem:`Bilinci kapalı, solunumu ve nabzı olan kazazedeye hangi pozisyon verilir?`,
    options:[`Yarı oturuş pozisyonu`,`Sırtüstü yatırıp ayakları yukarı kaldırma`,`Koma pozisyonu (yarı yüzükoyun yan yatış)`,`Tamamen yüzükoyun yatış`], correct:2,
    note:`Koma pozisyonu dilin geriye kaçmasını ve kusmukla boğulmayı önler.` },

  { n:6, section:"İlk Yardım",
    stem:`Şok pozisyonunda kazazedenin ayakları yaklaşık kaç santimetre yukarı kaldırılır?`,
    options:[`10`,`30`,`60`,`90`], correct:1,
    note:`Şok pozisyonunda kazazede sırtüstü yatırılır, ayakları yaklaşık 30 cm kaldırılır.` },

  { n:7, section:"İlk Yardım",
    stem:`Dış kanamada kanamayı durdurmak için ilk uygulanacak yöntem hangisidir?`,
    options:[`Kanayan yere doğrudan baskı uygulamak`,`Yarayı bol suyla yıkamak`,`Yaraya buz koymak`,`Hemen turnike uygulamak`], correct:0,
    note:`Dış kanamaların çoğu temiz bir bezle yaraya doğrudan baskı yapılarak durdurulur.` },

  { n:8, section:"İlk Yardım",
    stem:`Burun kanaması olan kazazedeye hangisi yapılır?`,
    options:[`Baş hafifçe öne eğilir, burun kanatlarına baskı uygulanır`,`Burna pamuk tıkanıp baş geriye itilir`,`Baş geriye yatırılır`,`Kazazede sırtüstü yatırılır`], correct:0,
    note:`Baş geriye yatırılırsa kan boğaza kaçar; baş öne eğilip burun kanatları sıkılır.` },

  { n:9, section:"İlk Yardım",
    stem:`Kırıklarda tespit yapılırken hangisine dikkat edilir?`,
    options:[`Yalnızca kırık noktası sıkıca sarılır`,`Kırık kemik yerine oturtulur`,`Kırık bölgenin üstündeki ve altındaki eklemler de hareketsiz hale getirilir`,`Kırık bölge ovularak kan dolaşımı artırılır`], correct:2,
    note:`Tespitin amacı hareketi önlemektir; bu yüzden bir üst ve bir alt eklem de sabitlenir.` },

  { n:10, section:"İlk Yardım",
    stem:`Bilinci açık bir yetişkinin hava yolu tamamen tıkanmışsa ve öksüremiyorsa ne yapılır?`,
    options:[`Karın bölgesine Heimlich manevrası uygulanır`,`Sırtüstü yatırılıp su içirilir`,`Ağzına parmakla körlemesine müdahale edilir`,`Hemen kalp masajına başlanır`], correct:0,
    note:`Tam tıkanmada solunum yolundaki cismi çıkarmak için Heimlich manevrası uygulanır.` },

  { n:11, section:"İlk Yardım",
    stem:`Yetişkin kazazedede solunum bak-dinle-hisset yöntemiyle kaç saniye değerlendirilir?`,
    options:[`3`,`10`,`30`,`60`], correct:1,
    note:`Solunum değerlendirmesi en fazla 10 saniye sürer.` },

  { n:12, section:"İlk Yardım",
    stem:`Hangisi kalp krizinin tipik belirtilerindendir?`,
    options:[`Ateşle birlikte öksürük`,`Kaşıntılı döküntü`,`Göğüste başlayıp sol kola ve çeneye yayılan sıkıştırıcı ağrı`,`Burun kanaması`], correct:2,
    note:`Kalp krizinde ağrı göğüste sıkıştırıcıdır, sol kol, boyun ve çeneye yayılabilir, dinlenmekle geçmez.` },

  { n:13, section:"Trafik ve Çevre",
    stem:`Aksine bir işaret yoksa yerleşim yeri içinde otomobil için azami hız saatte kaç kilometredir?`,
    options:[`30`,`50`,`70`,`82`], correct:1,
    note:`Yerleşim yeri içinde otomobiller için azami hız 50 km/s'tir.` },

  { n:14, section:"Trafik ve Çevre",
    stem:`Aksine bir işaret yoksa devlet otoyollarında otomobil için azami hız saatte kaç kilometredir?`,
    options:[`90`,`100`,`110`,`130`], correct:3,
    note:`Devlet otoyollarında otomobil için azami hız 130, yap-işlet-devret otoyollarında 140 km/s'tir.` },

  { n:15, section:"Trafik ve Çevre",
    stem:`Aksine bir işaret yoksa bölünmüş yolda otomobil için azami hız saatte kaç kilometredir?`,
    options:[`82`,`90`,`110`,`130`], correct:2,
    note:`Bölünmüş yollarda otomobil için azami hız 110 km/s'tir.` },

  { n:16, section:"Trafik ve Çevre",
    stem:`Saatte 90 km hızla giden bir otomobil, önündeki araçla en az kaç metre mesafe bırakmalıdır?`,
    options:[`30`,`45`,`60`,`90`], correct:1,
    note:`Takip mesafesi, hızın km/s cinsinden yarısı kadar metredir: 90 / 2 = 45 m.` },

  { n:17, section:"Trafik ve Çevre",
    stem:`Trafik işareti ya da görevli bulunmayan bir kavşakta, birbirini kesen yollardan gelen araçlardan hangisi önce geçer?`,
    options:[`Büyük araç`,`Hızlı giden araç`,`Soldan gelen araç`,`Sağdan gelen araç`], correct:3,
    note:`Kontrolsüz kavşaklarda ilk geçiş hakkı sağdan gelen araca aittir.` },

  { n:18, section:"Trafik ve Çevre",
    stem:`Dönel kavşakta ilk geçiş hakkı kime aittir?`,
    options:[`En sağ şeritteki araca`,`Kavşağa girmek isteyen araca`,`Ağır taşıta`,`Kavşak içindeki araca`], correct:3,
    note:`Dönel kavşakta kavşağın içinde dönen araç önceliklidir; giren araç yol verir.` },

  { n:19, section:"Trafik ve Çevre",
    stem:`Aralıklı yanıp sönen kırmızı ışık hangi trafik işaret levhası ile aynı anlamdadır?`,
    options:[`Taşıt trafiğine kapalı yol`,`Girişi olmayan yol`,`Dur`,`Yol ver`], correct:2,
    note:`Aralıklı yanıp sönen kırmızı ışıkta tam durulur, yol durumu kontrol edilerek geçilir; DUR levhası ile aynıdır.` },

  { n:20, section:"Trafik ve Çevre",
    stem:`Aralıklı yanıp sönen sarı ışık sürücüye neyi bildirir?`,
    options:[`Durup beklemenin zorunlu olduğunu`,`Kavşağın trafiğe kapalı olduğunu`,`Yalnızca yayaların geçebileceğini`,`Yavaşlayıp dikkatli geçilmesi gerektiğini`], correct:3,
    note:`Fasılalı sarı ışık ikaz anlamındadır; yavaş ve dikkatli geçilir.` },

  { n:21, section:"Trafik ve Çevre",
    stem:`Kırmızı ve sarı ışık birlikte yandığında sürücü ne yapmalıdır?`,
    options:[`Geri dönmelidir`,`Durmaya devam edip yeşil ışığa hazırlanmalıdır`,`Hızlanarak kavşağı geçmelidir`,`Sağa dönüş yapabilir`], correct:1,
    note:`Kırmızı ile sarının birlikte yanması yeşilin yanacağını bildirir; araç yeşil yanana kadar bekler.` },

  { n:22, section:"Trafik ve Çevre",
    stem:`Yeşil ışık yandığında kavşağın çıkışında araçlar birikmişse sürücü ne yapmalıdır?`,
    options:[`Korna çalarak yol açmalıdır`,`Karşı şeride geçmelidir`,`Kavşağa girmeden beklemelidir`,`Kavşağa girip ortada beklemelidir`], correct:2,
    note:`Kavşağı tıkayacak şekilde kavşağa girilmez; çıkış açılana kadar beklenir.` },

  { n:23, section:"Trafik ve Çevre",
    stem:`Taşıt yolunu şeritlere ayıran devamlı (kesiksiz) yol çizgisi ne anlama gelir?`,
    options:[`Yalnızca gece geçilmez`,`Çizgi dikkatle geçilebilir`,`Park yeri sınırını gösterir`,`Çizginin üzerine basmak ve çizgiyi geçmek yasaktır`], correct:3,
    note:`Devamlı yol çizgisi geçilemez; şerit değiştirme ve geçme yapılamaz.` },

  { n:24, section:"Trafik ve Çevre",
    stem:`Hangisinde öndeki aracı geçmek yasaktır?`,
    options:[`Görüşün yetersiz olduğu tepe üstlerinde ve virajlarda`,`Çok şeritli bölünmüş yolda`,`Görüşün yeterli olduğu düz yolda`,`Otoyolda sol şeritten`], correct:0,
    note:`Görüş yetersizse karşıdan gelen araç görülemez; tepe üstü ve virajlarda geçme yasaktır.` },

  { n:25, section:"Trafik ve Çevre",
    stem:`Öndeki araç kural olarak hangi taraftan geçilir?`,
    options:[`Soldan`,`Uygun olan herhangi bir taraftan`,`Sağdan`,`Banketten`], correct:0,
    note:`Geçme soldan yapılır; sağdan geçme yalnızca kanunda sayılan istisnalarda mümkündür.` },

  { n:26, section:"Trafik ve Çevre",
    stem:`Hususi otomobil sürücüleri kaç promilin üzerinde alkollü olarak araç kullanamaz?`,
    options:[`0,20`,`0,50`,`1,00`,`1,50`], correct:1,
    note:`Hususi otomobil sürücüleri için yasal sınır 0,50 promildir.` },

  { n:27, section:"Trafik ve Çevre",
    stem:`Emniyet kemeri takma zorunluluğu kimleri kapsar?`,
    options:[`Araçta emniyet kemeri bulunan koltuklarda oturan herkesi`,`Yalnızca şehirlerarası yolculuktakileri`,`Sürücü ile öndeki yolcuyu`,`Yalnızca sürücüyü`], correct:0,
    note:`Emniyet kemeri bulunan tüm koltuklarda kemer takmak zorunludur.` },

  { n:28, section:"Trafik ve Çevre",
    stem:`Bir yıl içinde 100 ceza puanını ilk kez aşan sürücünün sürücü belgesi kaç ay süreyle geri alınır?`,
    options:[`1`,`2`,`6`,`12`], correct:1,
    note:`100 ceza puanını ilk kez aşan sürücünün belgesi 2 ay süreyle geri alınır.` },

  { n:29, section:"Trafik ve Çevre",
    stem:`Hususi otomobil sürücüsü ilk kez alkollü araç kullanırken yakalanırsa sürücü belgesi ne kadar süre geri alınır?`,
    options:[`5 yıl`,`6 ay`,`1 ay`,`2 yıl`], correct:1,
    note:`Alkollü araç kullanmanın ilk ihlalinde sürücü belgesi 6 ay süreyle geri alınır.` },

  { n:30, section:"Trafik ve Çevre",
    stem:`Sürücüler aralıksız en fazla kaç saat araç kullanabilir?`,
    options:[`2`,`3`,`4,5`,`6`], correct:2,
    note:`Sürücüler 4,5 saat aralıksız araç kullandıktan sonra en az 45 dakika dinlenmelidir.` },

  { n:31, section:"Trafik ve Çevre",
    stem:`Trafik işaretiyle yasaklanmış yerlerde, belirlenmiş yangın musluklarına her iki yönden kaç metre mesafe içinde park etmek yasaktır?`,
    options:[`1`,`3`,`5`,`15`], correct:2,
    note:`Yangın musluklarına her iki yönden 5 metre mesafe içinde park edilmez.` },

  { n:32, section:"Trafik ve Çevre",
    stem:`Kamu hizmeti yapan yolcu taşıtı durağının en az kaç metre mesafe dışına araç park edilebilir?`,
    options:[`5`,`10`,`15`,`50`], correct:2,
    note:`Yolcu taşıtı duraklarına 15 metre mesafe içinde park edilmez.` },

  { n:33, section:"Trafik ve Çevre",
    stem:`Yalnızca maddi hasarlı bir trafik kazasına karışan sürücüler ne yapmalıdır?`,
    options:[`Araçları yerinde bırakıp polisi beklemelidir`,`Bilgi vermeden olay yerinden ayrılmalıdır`,`Kaza tespit tutanağını düzenleyip araçları trafiği engellemeyecek yere çekmelidir`,`Araçları çekiciye teslim etmek zorundadır`], correct:2,
    note:`Yaralanma yoksa sürücüler tutanak düzenler ve trafiği engellememek için araçları yol dışına çeker.` },

  { n:34, section:"Trafik ve Çevre",
    stem:`Yeni alınan hususi otomobilin ilk teknik muayenesi kaç yıl sonra yapılır?`,
    options:[`1`,`2`,`3`,`5`], correct:2,
    note:`Hususi otomobillerde ilk muayene 3 yıl sonra, ardından 2 yılda bir yapılır.` },

  { n:35, section:"Trafik ve Çevre",
    stem:`Gece, aydınlatılmış yerleşim yeri yollarında hangi far kullanılır?`,
    options:[`Kısa huzmeli far`,`Sis farı`,`Uzun huzmeli far`,`Far yakılmaz`], correct:0,
    note:`Yeteri kadar aydınlatılmış yollarda kısa huzmeli far kullanılır.` },

  { n:36, section:"Araç Tekniği",
    stem:`Seyir halindeyken yağ basıncı ikaz lambası yanarsa sürücü ne yapmalıdır?`,
    options:[`Motor devrini yükseltmelidir`,`Aracı kurallara uygun şekilde durdurup motoru stop etmelidir`,`Lamba sönene kadar beklemelidir`,`Yola devam edip ilk serviste kontrol ettirmelidir`], correct:1,
    note:`Yağ basıncı düşükken motor çalışmaya devam ederse ağır hasar görür; derhal durulur.` },

  { n:37, section:"Araç Tekniği",
    stem:`Radyatörün görevi hangisidir?`,
    options:[`Fren hidroliğini depolamak`,`Yakıtı süzmek`,`Aküyü şarj etmek`,`Motordan aldığı ısıyı havaya vererek soğutma suyunu soğutmak`], correct:3,
    note:`Radyatör, motordan ısınarak gelen soğutma suyunu hava akımıyla soğutur.` },

  { n:38, section:"Araç Tekniği",
    stem:`ABS'nin temel görevi hangisidir?`,
    options:[`Motor gücünü artırmak`,`Lastik hava basıncını ayarlamak`,`Yakıt tüketimini azaltmak`,`Ani frenlemede tekerleklerin kilitlenmesini önleyerek direksiyon hakimiyetini korumak`], correct:3,
    note:`ABS fren sırasında tekerleklerin kilitlenmesini önler, araç yönlendirilebilir kalır.` },

  { n:39, section:"Araç Tekniği",
    stem:`Soğutma suyuna antifriz katılmasının temel amacı hangisidir?`,
    options:[`Motor gücünü artırmak`,`Yağ tüketimini azaltmak`,`Akünün şarj olmasını sağlamak`,`Suyun soğukta donmasını önlemek`], correct:3,
    note:`Antifriz suyun donma noktasını düşürür, ayrıca paslanmayı önler.` },

  { n:40, section:"Araç Tekniği",
    stem:`Lastik hava basıncı ne zaman kontrol edilmelidir?`,
    options:[`Lastikler soğukken`,`Lastikler sıcakken`,`Uzun yolculuktan hemen sonra`,`Yalnızca muayenede`], correct:0,
    note:`Lastik ısındıkça basınç yükselir; doğru ölçüm soğuk lastikte yapılır.` },

  { n:41, section:"Araç Tekniği",
    stem:`Debriyajın görevi hangisidir?`,
    options:[`Aracı durdurmak`,`Akünün şarjını sağlamak`,`Motorun hareketini vites kutusuna iletmek ya da kesmek`,`Motoru soğutmak`], correct:2,
    note:`Debriyaj, vites değiştirirken motor ile vites kutusu arasındaki bağlantıyı keser ve kurar.` },

  { n:42, section:"Araç Tekniği",
    stem:`Dizel motorlarda yakıt nasıl ateşlenir?`,
    options:[`Platin ve distribütörle`,`Sıkıştırılarak ısınan havaya püskürtülen yakıt kendiliğinden yanar`,`Buji kıvılcımıyla`,`Marş motoru kıvılcımıyla`], correct:1,
    note:`Dizel motorlarda buji yoktur; yüksek sıkıştırmayla ısınan hava yakıtı ateşler.` },

  { n:43, section:"Araç Tekniği",
    stem:`Egzozdan mavi renkli duman çıkması neyi gösterir?`,
    options:[`Karışımın fakir olduğunu`,`Motorun yağ yaktığını`,`Fren balatalarının aşındığını`,`Akünün zayıfladığını`], correct:1,
    note:`Mavi duman, yanma odasına yağ geçtiğini ve motorun yağ yaktığını gösterir.` },

  { n:44, section:"Araç Tekniği",
    stem:`Motor yağı seviyesi nasıl kontrol edilir?`,
    options:[`Motor çalışırken yağ kapağı açılarak`,`Araç yokuşta park edilmişken`,`Araç düz zeminde, motor durdurulduktan bir süre sonra yağ çubuğuyla`,`Yalnızca gösterge panelinden`], correct:2,
    note:`Doğru ölçüm için araç düz zeminde olmalı ve yağın karterde toplanması beklenmelidir.` },

  { n:45, section:"Trafik Adabı",
    stem:`Bir sürücünün kendi hakkından başkası yararına vazgeçmesi trafikte hangi değerle ifade edilir?`,
    options:[`Bencillik`,`Feragat`,`İnatçılık`,`Kayıtsızlık`], correct:1,
    note:`Feragat, kendi hakkından başkasının yararına vazgeçebilmektir.` },

  { n:46, section:"Trafik Adabı",
    stem:`Sürücünün kendini diğer yol kullanıcılarının yerine koyarak düşünmesine ne ad verilir?`,
    options:[`Empati`,`Rekabet`,`Acelecilik`,`Öfke`], correct:0,
    note:`Empati, olaylara başkasının gözünden bakabilmektir ve trafikte anlayışı artırır.` },

  { n:47, section:"Trafik Adabı",
    stem:`Trafikte kendisine kural dışı davranılan sürücünün hangisini yapması doğrudur?`,
    options:[`Aynı şekilde davranmak`,`Sakin kalıp karşılık vermemek`,`Aracı takip edip uyarmak`,`Selektör ve korna ile tepki göstermek`], correct:1,
    note:`Öfkeyle karşılık vermek tehlikeyi büyütür; sakin kalmak hem güvenli hem adaba uygundur.` },

  { n:48, section:"Trafik Adabı",
    stem:`Yaya geçidinde karşıya geçmek için bekleyen yayaya karşı sürücünün tutumu nasıl olmalıdır?`,
    options:[`Durup yayanın güvenle geçmesine izin vermelidir`,`Yayaya acele etmesi için işaret vermelidir`,`Hızlanarak geçidi geçmelidir`,`Korna çalıp yayayı uyarmalıdır`], correct:0,
    note:`Yaya geçidinde öncelik yayanındır; sürücü durup yayanın geçmesini bekler.` },

  { n:49, section:"Trafik Adabı",
    stem:`Gereksiz yere korna çalmak hangisine yol açar?`,
    options:[`Sürücünün daha dikkatli olmasına`,`Kazaların azalmasına`,`Gürültü kirliliğine ve toplum huzurunun bozulmasına`,`Trafiğin daha hızlı akmasına`], correct:2,
    note:`Gereksiz korna gürültü kirliliği yaratır ve toplum adabına aykırıdır.` },

  { n:50, section:"Trafik Adabı",
    stem:`Engelliler için ayrılmış park yerine park eden sürücü için hangisi söylenebilir?`,
    options:[`Empati kurmuştur`,`Başkalarının hakkına saygı göstermemiştir`,`Feragat göstermiştir`,`Trafik adabına uygun davranmıştır`], correct:1,
    note:`Engelli park yerini işgal etmek hem kural ihlali hem de hak ihlalidir.` },

];
