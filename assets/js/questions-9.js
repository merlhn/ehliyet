// Sınav 9 — sorular ehliyet.digital'in kendi hazırladığı sorulardır (çıkmış soru değildir).
// Üretim: python3 tools/soru-banka/sinav-7-10.py
// Denetim: python3 tools/soru-kontrol.py
window.QUESTIONS = [
  { n:1, section:"İlk Yardım",
    stem:`İnsan vücudunun en küçük canlı yapı birimi hangisidir?`,
    options:[`Sistem`, `Hücre`, `Doku`, `Organ`], correct:1,
    note:`Hücreler dokuları, dokular organları, organlar sistemleri oluşturur.` },

  { n:2, section:"İlk Yardım",
    stem:`Kalp, kan damarları ve kan hangi sistemi oluşturur?`,
    options:[`Sinir sistemi`, `Dolaşım sistemi`, `Hareket sistemi`, `Boşaltım sistemi`], correct:1,
    note:`Dolaşım sistemi oksijeni ve besini dokulara taşır, atıkları uzaklaştırır.` },

  { n:3, section:"İlk Yardım",
    stem:`Oksijensiz kalmaya en az dayanabilen organ hangisidir?`,
    options:[`Beyin`, `Deri`, `Dalak`, `Mide`], correct:0,
    note:`Beyin hücreleri birkaç dakika oksijensiz kaldığında kalıcı hasar görmeye başlar. Bu yüzden solunum durmasında her saniye önemlidir.` },

  { n:4, section:"İlk Yardım",
    stem:`Bebeğin bilinci nasıl kontrol edilir?`,
    options:[`Yüzüne soğuk su dökülerek`, `Ayak tabanına hafifçe vurularak`, `Omuzlarından sertçe sarsılarak`, `Havaya kaldırılıp sallanarak`], correct:1,
    note:`Bebek sözlü soruya cevap veremez. Ayak tabanına yapılan hafif uyarana tepkisi izlenir, bebek asla sarsılmaz.` },

  { n:5, section:"İlk Yardım",
    stem:`Kazazedenin bilinci kapalıysa hava yolunu en sık tıkayan yapı hangisidir?`,
    options:[`Alt çene kemiği`, `Köprücük kemiği`, `Geriye kaçan dil`, `Boyun kasları`], correct:2,
    note:`Bilinç kapanınca kaslar gevşer ve dil geriye düşer. Baş geri-çene yukarı pozisyonu dili soluk yolundan uzaklaştırır.` },

  { n:6, section:"İlk Yardım",
    stem:`İç kanama şüphesi olan, baş yaralanması bulunmayan kazazedeye hangi pozisyon verilir?`,
    options:[`Yüzüstü yatırılıp beklenir`, `Dik oturtulup başı geriye eğilir`, `Ayakta tutulup gezdirilir`, `Sırtüstü yatırılıp ayakları yükseltilir`], correct:3,
    note:`İç kanama şoka yol açabilir. Şok pozisyonu yaşamsal organlara giden kanı artırır ve kazazedenin üzeri örtülür.` },

  { n:7, section:"İlk Yardım",
    stem:`Donma belirtisi gösteren bölgeye hangisi yapılmaz?`,
    options:[`Islak giysileri çıkarma`, `Kuru ve temiz bezle örtme`, `Ilık ortama alma`, `Ovularak ısıtma`], correct:3,
    note:`Ovmak, donmuş dokudaki buz kristallerinin hücrelere zarar vermesine yol açar. Bölge yavaşça ısınmaya bırakılır.` },

  { n:8, section:"İlk Yardım",
    stem:`Kan şekeri aniden düşen, bilinci açık bir kişiye hangisi verilebilir?`,
    options:[`Ağrı kesici`, `Demli çay`, `Şekerli içecek`, `Tuzlu ayran`], correct:2,
    note:`İlk yardımda ağızdan bir şey verilmez kuralının istisnası budur. Bilinci açıksa şekerli yiyecek ya da içecek verilir.` },

  { n:9, section:"İlk Yardım",
    stem:`Burnuna yabancı cisim kaçan kişide önce hangisi denenir?`,
    options:[`Cisim ince bir çubukla itilir`, `Burna sıvı yağ damlatılır`, `Boş burun deliği kapatılıp sümkürtülür`, `Baş geriye yatırılıp cismin düşmesi beklenir`], correct:2,
    note:`Diğer burun deliği kapatılarak yapılan sümkürme cismi dışarı atabilir. Çıkmazsa sağlık kuruluşuna başvurulur.` },

  { n:10, section:"İlk Yardım",
    stem:`Arı sokmasında iğnenin deride görülmesi hâlinde ne yapılır?`,
    options:[`Zehir ağızla emilir`, `Bölgeye sıcak su dökülür`, `İğne çıkarılıp bölgeye soğuk uygulanır`, `Bölge kesilip kan akıtılır`], correct:2,
    note:`İğne çıkarılır, bölge yıkanır ve soğuk uygulama yapılır. Ağız içinden sokma ya da alerji varsa 112 aranır.` },

  { n:11, section:"İlk Yardım",
    stem:`Atel kırığın tespitinde nasıl kullanılır?`,
    options:[`Yalnızca kırık noktanın üstünü örtecek kadar kısa`, `Kırığın altındaki ve üstündeki eklemleri içine alacak uzunlukta`, `Kan dolaşımını durduracak kadar sıkı`, `Doğrudan açık yaranın üzerine bastırarak`], correct:1,
    note:`Kırığın iki yanındaki eklemler de hareketsiz kalmalıdır. Atel sert ama yumuşak malzemeyle desteklenmiş olmalıdır.` },

  { n:12, section:"İlk Yardım",
    stem:`Tek ilk yardımcının, yaralıyı kısa mesafede dar bir alandan çıkarması için hangi yöntem uygundur?`,
    options:[`Köprü tekniği`, `Altın beşik`, `Sandalyeyle taşıma`, `Sürükleme`], correct:3,
    note:`Sürükleme, dar ve basık yerlerde bir kişinin uygulayabildiği acil taşıma yöntemidir. Diğerleri birden fazla ilk yardımcı ister.` },

  { n:13, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-19.svg"}, mediaWidth:"180px",
    stem:`Şekildeki levha sürücüyü hangi konuda uyarır?`,
    options:[`Yolun genişlediği`, `Karşı yönden de araç geleceği`, `Yolun tek yönlü olduğu`, `İleride kavşak bulunduğu`], correct:1,
    note:`Zıt yönlü iki ok, iki yönlü trafiğin başladığını bildirir. Geçiş yaparken karşı yön kontrol edilir.` },

  { n:14, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-24.svg"}, mediaWidth:"180px",
    stem:`Şekildeki trafik işareti nereye yaklaşıldığını gösterir?`,
    options:[`Dönel kavşağa`, `Otoyol girişine`, `Çıkmaz yola`, `U dönüşü cebine`], correct:0,
    note:`Daire biçiminde dönen oklar, ortasında ada bulunan dönel kavşağı bildirir. Kavşak içindeki aracın geçiş hakkı vardır.` },

  { n:15, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-5.svg"}, mediaWidth:"180px",
    stem:`Bu trafik işaretinin konulduğu yol için hangisi doğrudur?`,
    options:[`Yalnızca kamyonlara kapalıdır`, `Her iki yönden taşıt trafiğine kapalıdır`, `Yalnızca duraklama ve park etmeye kapalıdır`, `Yalnızca gece trafiğe açıktır`], correct:1,
    note:`Kırmızı kenarlı, içi boş beyaz daire yolun taşıt trafiğine kapalı olduğunu gösterir.` },

  { n:16, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-21.svg"}, mediaWidth:"180px",
    stem:`Yüksek yük taşıyan bir sürücü bu levhayı gördüğünde neyi kontrol etmelidir?`,
    options:[`Aracının toplam uzunluğunu`, `Aracının yükle birlikte yüksekliğini`, `Aracının motor gücünü`, `Aracının dingil sayısını`], correct:1,
    note:`Levha, yüksekliği yazılı değeri aşan taşıtların giremeyeceğini bildirir. Köprü ve alt geçit öncesinde görülür.` },

  { n:17, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/b-17.svg"}, mediaWidth:"180px",
    stem:`Şekildeki trafik işareti hangisini bildirir?`,
    options:[`Yaya bölgesini`, `Tali yolu`, `Çıkmaz yolu`, `Tek yönlü yolu`], correct:2,
    note:`"T" biçimindeki şeklin kırmızı üst çizgisi yolun ilerisinin kapalı olduğunu gösterir.` },

  { n:18, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-34a.svg"}, mediaWidth:"180px",
    stem:`Bu levhayı geçen sürücü için ne değişir?`,
    options:[`Otoyol sona erer`, `Geçme yasağı sona erer`, `Park yasağı başlar`, `Hız sınırı başlar`], correct:1,
    note:`Beyaz zemini kesen çapraz siyah şerit bir yasağın bittiğini bildirir. Buradaki iki araç simgesi geçme yasağıyla ilgilidir.` },

  { n:19, section:"Trafik ve Çevre",
    stem:`Mavi zeminli, daire biçimindeki trafik işaretleri ne bildirir?`,
    options:[`Yakındaki dinlenme tesislerini`, `Yasağın sona erdiğini`, `Uyulması zorunlu bir davranışı`, `Yaklaşan bir tehlikeyi`], correct:2,
    note:`Mavi daireler mecburiyet bildirir. Örneğin mecburi yön ve asgari hız levhaları böyledir.` },

  { n:20, section:"Trafik ve Çevre",
    stem:`Işıklı kavşakta sağa yeşil ok yanarken düz gidecek yön için kırmızı yanıyorsa ne yapılır?`,
    options:[`Bütün araçlar ilerler`, `Bütün araçlar geri çekilir`, `Yalnızca düz gidecekler ilerler`, `Yalnızca sağa dönecek araçlar ilerler`], correct:3,
    note:`Oklu ışık yalnızca gösterdiği yön için geçerlidir. Düz gidecek sürücü kırmızı ışıkta bekler.` },

  { n:21, section:"Trafik ve Çevre",
    stem:`Hangisi geçme yapmanın yasak olduğu yerlerden biridir?`,
    options:[`Görüşü açık düz yollar`, `Bölünmüş yolun sol şeridi`, `Kesik çizgili düz yollar`, `Kavşaklar`], correct:3,
    note:`Kavşak, yaya ve okul geçidi, demir yolu geçidi, görüşü kapalı tepe üstü ve virajda öndeki araç geçilmez.` },

  { n:22, section:"Trafik ve Çevre",
    stem:`Takip mesafesini "88-89" sayarak ölçen sürücü, saymayı ne zaman bitirmiş olmalıdır?`,
    options:[`Hız göstergesi 88'i gösterince`, `Öndeki aracın geçtiği noktaya kendi aracı ulaştığında`, `Öndeki aracın fren lambaları yandığı anda ya da hemen sonrasında`, `Arkadaki araç yaklaşınca`], correct:1,
    note:`Bu sayma yaklaşık iki saniye sürer. Sayı bitmeden aynı noktaya ulaşılmışsa mesafe kısadır ve artırılmalıdır.` },

  { n:23, section:"Trafik ve Çevre",
    stem:`Tali yoldan ana yola çıkan sürücü için hangisi doğrudur?`,
    options:[`Hızını artırarak ana yola girer`, `Yalnızca sağdan gelene yol verir`, `Ana yoldaki araçlara yol verir`, `Ana yoldaki araçlardan önce geçer`], correct:2,
    note:`Aksine bir işaret yoksa geçiş hakkı ana yoldadır. Tali yoldan gelen sürücü yavaşlar, gerekirse durur.` },

  { n:24, section:"Trafik ve Çevre",
    stem:`Kontrolsüz bir kavşakta dönüş yapan araç ile düz giden araç karşılaşırsa hangisi yol verir?`,
    options:[`Dönüş yapan araç`, `Düz giden araç`, `Daha büyük olan araç`, `Kavşağa önce yaklaşan araç`], correct:0,
    note:`Doğru geçmekte olan aracın önceliği vardır. Dönen sürücü, geçiş güvenli olana kadar bekler.` },

  { n:25, section:"Trafik ve Çevre",
    stem:`Raylı sistemin kara yoluyla kesiştiği kontrolsüz kavşakta geçiş hakkı kime aittir?`,
    options:[`Kavşağa sonra gelene`, `Kara yolundaki otomobile`, `Raylı sistem aracına`, `Yük taşıyan kamyona`], correct:2,
    note:`Raylı araçların durma mesafesi uzundur ve yön değiştiremezler. Diğer sürücüler onlara yol verir.` },

  { n:26, section:"Trafik ve Çevre",
    stem:`Sürücü hangi durumda aracını kullanmaktan kaçınmalıdır?`,
    options:[`Kısa bir mola verdiğinde`, `Emniyet kemerini bağladığında`, `Gözlüğünü taktığında`, `Uyku yapan bir ilaç aldığında`], correct:3,
    note:`Bazı ilaçlar uyku getirir ve tepkileri yavaşlatır. Prospektüs okunmalı, hekime danışılmalıdır.` },

  { n:27, section:"Trafik ve Çevre",
    stem:`Kandaki alkol için ticari araç sürücülerine uygulanan üst sınır kaç promildir?`,
    options:[`0,20`, `0,50`, `0,80`, `1,00`], correct:0,
    note:`Ticari araç sürücülerinde sınır 0,20 promildir. Hususi otomobil sürücülerinde 0,50 promildir.` },

  { n:28, section:"Trafik ve Çevre",
    stem:`Takograf bulundurması zorunlu ticari aracın sürücüsü 24 saat içinde toplam en fazla kaç saat araç kullanabilir?`,
    options:[`4,5`, `9`, `12`, `16`], correct:1,
    note:`Aralıksız kullanım 4,5 saatle, günlük toplam ise 9 saatle sınırlıdır.` },

  { n:29, section:"Trafik ve Çevre",
    stem:`Takograflı ticari aracı aralıksız 4,5 saat kullanan sürücü en az kaç dakika mola vermelidir?`,
    options:[`10`, `20`, `30`, `45`], correct:3,
    note:`4,5 saatlik sürüşten sonra en az 45 dakika mola verilir. Yorgunluk dikkati ve tepki hızını düşürür.` },

  { n:30, section:"Trafik ve Çevre",
    stem:`Araçta sürüş ve dinlenme sürelerini kaydeden cihaz hangisidir?`,
    options:[`Taksimetre`, `Navigasyon`, `Termostat`, `Takograf`], correct:3,
    note:`Takograf hız ve kullanım süresini kaydeder. Taksimetre ise taksi ücretini hesaplar.` },

  { n:31, section:"Trafik ve Çevre",
    stem:`Kamyonet tanımına göre yük taşıtının izin verilen azami yüklü ağırlığı en fazla kaç kilogramdır?`,
    options:[`750`, `1500`, `3500`, `7500`], correct:2,
    note:`3500 kilogramı geçmeyen yük taşıtı kamyonet, geçen ise kamyondur.` },

  { n:32, section:"Trafik ve Çevre",
    stem:`İçme suyu kaynağı yakınında aracını yıkayan sürücü neye yol açar?`,
    options:[`Görüntü iyileşmesine`, `Gürültü kirliliğine`, `Su kirliliğine`, `Işık kirliliğine`], correct:2,
    note:`Deterjan, yağ ve yakıt kalıntıları suya karışır. Araç, atık suyu arıtılan yıkama yerlerinde yıkanmalıdır.` },

  { n:33, section:"Trafik ve Çevre",
    stem:`Duraklama süresi en fazla kaç dakikadır?`,
    options:[`5`, `10`, `15`, `30`], correct:0,
    note:`Beş dakikayı aşan bekleme park etme sayılır. Zorunlu nedenle durmak ise duraklama değildir.` },

  { n:34, section:"Trafik ve Çevre",
    stem:`İki yönlü yolda duran bir otobüsün önünden yolcu çıkabileceğini düşünen sürücü nasıl davranmalıdır?`,
    options:[`Uzun farla yolcuları uyarmalıdır`, `Yavaşlayıp yanından dikkatle geçmelidir`, `Korna çalıp hızlanmalıdır`, `Otobüse iyice yaklaşıp geçmelidir`], correct:1,
    note:`Otobüsün önünden çıkan yaya son anda görülür. Hızı düşürmek ve yan mesafe bırakmak durma şansı verir.` },

  { n:35, section:"Trafik ve Çevre",
    stem:`Trafik sigortası olmadığı belirlenen araca hangi işlem uygulanır?`,
    options:[`Plakası ücretsiz değiştirilir`, `Muayene süresi uzatılır`, `Yalnızca uyarı yazılır`, `Trafikten men edilir`], correct:3,
    note:`Zorunlu mali sorumluluk sigortası bulunmayan araç, sigorta yaptırılana kadar trafiğe çıkarılmaz.` },

  { n:36, section:"Araç Tekniği",
    stem:`Hava filtresinin görevi hangisidir?`,
    options:[`Lastik havasını ayarlamak`, `Yağdaki parçacıkları süzmek`, `Egzoz sesini azaltmak`, `Motora giren havadaki tozu tutmak`], correct:3,
    note:`Tıkalı hava filtresi motorun yeterli hava almasını engeller, çekişi düşürür ve yakıt tüketimini artırır.` },

  { n:37, section:"Araç Tekniği",
    stem:`Susturucu aracın hangi bölümünde bulunur?`,
    options:[`Yağlama sisteminde`, `Şarj sisteminde`, `Egzoz sisteminde`, `Süspansiyon sisteminde`], correct:2,
    note:`Susturucu, yanmış gazların çıkarken yaptığı gürültüyü azaltır. Delinmesi hâlinde araç yüksek sesle çalışır.` },

  { n:38, section:"Araç Tekniği",
    stem:`Radyatörün arkasından hava akımı oluşturarak suyun soğumasına yardım eden parça hangisidir?`,
    options:[`Karbüratör`, `Vantilatör`, `Distribütör`, `Regülatör`], correct:1,
    note:`Araç yavaşken ya da dururken radyatörden geçen hava azalır. Vantilatör bu havayı sağlar.` },

  { n:39, section:"Araç Tekniği",
    stem:`Şarj sisteminde voltajı ayarlayan parça hangisidir?`,
    options:[`Termostat`, `Regülatör`, `Müşür`, `Kondansatör`], correct:1,
    note:`Regülatör alternatörün ürettiği gerilimi sınırlar. Bozulursa ampuller patlayabilir ve akü zarar görür.` },

  { n:40, section:"Araç Tekniği",
    stem:`Hangisi güç aktarma organlarındandır?`,
    options:[`Vites kutusu`, `Karter`, `Buji`, `Radyatör`], correct:0,
    note:`Motorun gücü debriyaj, vites kutusu, şaft, diferansiyel ve akslar üzerinden tekerleklere gider.` },

  { n:41, section:"Araç Tekniği",
    stem:`Fazla şişirilen lastikte hangisi görülür?`,
    options:[`Orta kısmın daha çok aşınması`, `Yol tutuşunun artması`, `Kenarların daha çok aşınması`, `Yakıt deposunun ısınması`], correct:0,
    note:`Fazla hava lastiğin ortasını bombeleştirir. Yolla temas alanı küçülür ve yol tutuşu azalır.` },

  { n:42, section:"Araç Tekniği",
    stem:`Aracın altında yeşil ya da kırmızı renkli, tatlı kokulu bir sıvı birikintisi görülmesi hangi sızıntıyı düşündürür?`,
    options:[`Antifrizli soğutma suyu sızıntısını`, `Akü sıvısı sızıntısını`, `Fren hidroliği sızıntısını`, `Dizel yakıt sızıntısını`], correct:0,
    note:`Antifriz renklendirilmiştir. Sızıntı sürerse soğutma suyu azalır ve motor hararet yapar.` },

  { n:43, section:"Araç Tekniği",
    stem:`ESP'nin görevi hangisidir?`,
    options:[`Motoru soğukta çabuk ısıtmak`, `Lastik havasını kendiliğinden tamamlamak`, `Savrulma anında aracı dengede tutmaya yardım etmek`, `Çarpışmada yolcuyu yastıkla korumak`], correct:2,
    note:`ESP, gerekli tekerleğe fren uygulayarak kaymayı düzeltmeye çalışır. Fizik sınırlarını aşan hızda yeterli olmaz.` },

  { n:44, section:"Araç Tekniği",
    stem:`Yola çıkmadan önce yakıt kokusu alan sürücü ne yapmalıdır?`,
    options:[`Kontağı çevirmeden sızıntının nedenini araştırmalıdır`, `Çakmakla motor bölümünü aydınlatmalıdır`, `Motoru çalıştırıp ısınmasını beklemelidir`, `Camları kapatıp klimayı açmalıdır`], correct:0,
    note:`Kontak kıvılcımı birikmiş yakıt buharını tutuşturabilir. Sızıntı giderilmeden araç çalıştırılmaz.` },

  { n:45, section:"Trafik Adabı",
    stem:`Trafik kültürünün toplumda yerleşmesine hangisi katkı sağlar?`,
    options:[`Yetişkinlerin çocuklara örnek davranış göstermesi`, `Cezaların sosyal medyada küçümsenmesi`, `Hatalı davranışların şakayla övülmesi`, `Kuralların yalnızca denetim varken uygulanması`], correct:0,
    note:`Çocuklar gördüklerini öğrenir. Kemer takan ve yayaya duran yetişkin, doğru davranışı aktarmış olur.` },

  { n:46, section:"Trafik Adabı",
    stem:`Sürücünün denetim olmayan yolda da hız sınırına uyması neyi gösterir?`,
    options:[`Kuralı içselleştirdiğini`, `Yolu bilmediğini`, `Cezadan korktuğunu`, `Aracına güvenmediğini`], correct:0,
    note:`Trafik adabı, kimse görmese de doğru olanı yapmaktır.` },

  { n:47, section:"Trafik Adabı",
    stem:`Yolun ortasında aracını durdurup tanıdığıyla sohbet eden sürücü hangisine zarar verir?`,
    options:[`Yalnızca aracının motoruna`, `Yalnızca tanıdığının işine`, `Yalnızca kendi yakıtına`, `Diğer sürücülerin zamanına ve hakkına`], correct:3,
    note:`Yolu keyfi olarak kapatmak, bekleyen herkesin hakkını çiğnemektir.` },

  { n:48, section:"Trafik Adabı",
    stem:`Kaza yapan araçları görmek için yavaşlayıp fotoğraf çeken sürücü hakkında hangisi doğrudur?`,
    options:[`Yeni kazalara ve ekiplerin gecikmesine yol açabilir`, `Arkadan gelenleri uyararak trafiğin akışını düzenlemiş olur`, `İlk yardımı hızlandırmış olur`, `Kazazedenin hakkını korumuş olur`], correct:0,
    note:`Merak yüzünden yavaşlamak arkadan çarpma riski doğurur ve ambulansın yolunu tıkar. Görüntü paylaşmak kazazedeye de saygısızlıktır.` },

  { n:49, section:"Trafik Adabı",
    stem:`Acemi sürücü yazısı taşıyan aracın yavaş kalkması karşısında hangi davranış uygundur?`,
    options:[`Beklemek ve mesafe bırakmak`, `Yanından bağırarak geçmek`, `Tampon tampona yaklaşmak`, `Sürekli selektör yapmak`], correct:0,
    note:`Baskı yapmak yeni sürücünün hata olasılığını artırır. Sabır ve mesafe herkesi korur.` },

  { n:50, section:"Trafik Adabı",
    stem:`Stresi azaltmak isteyen sürücü yolculuğunu nasıl planlamalıdır?`,
    options:[`Son dakikada çıkıp hızlanarak`, `Hiç mola vermeyerek`, `Yol durumuna bakmadan en kısa yolu seçerek`, `Olası gecikmeleri hesaba katıp erken çıkarak`], correct:3,
    note:`Zamanı bol olan sürücü gecikmeye öfkelenmez ve risk almaz.` },

];
