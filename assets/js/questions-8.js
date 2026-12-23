// Sınav 8 — sorular ehliyet.digital'in kendi hazırladığı sorulardır (çıkmış soru değildir).
// Üretim: python3 tools/soru-banka/sinav-7-10.py
// Denetim: python3 tools/soru-kontrol.py
window.QUESTIONS = [
  { n:1, section:"İlk Yardım",
    stem:`Şah damarından nabız hangi yaş gruplarında kontrol edilir?`,
    options:[`Yalnızca yeni doğanlarda`, `Bebeklerde ve yeni doğanlarda`, `Yalnızca bebeklerde`, `Çocuklarda ve yetişkinlerde`], correct:3,
    note:`Şah damarı çocuk ve yetişkinlerde kullanılır. Bebeklerde nabız koldaki atardamardan alınır.` },

  { n:2, section:"İlk Yardım",
    stem:`Yetişkin bir kazazedede kalp masajı dakikada kaç bası olacak hızda uygulanır?`,
    options:[`20 - 30`, `40 - 60`, `100 - 120`, `180 - 200`], correct:2,
    note:`Etkili bir dolaşım için bası hızı dakikada 100-120 olmalı ve her basıdan sonra göğsün eski hâline dönmesi beklenmelidir.` },

  { n:3, section:"İlk Yardım",
    stem:`Kazazedenin "İyi misiniz?" sorusuna cevap vermesi neyi gösterir?`,
    options:[`İç kanama olmadığını`, `Tansiyonun normal olduğunu`, `Bilincin açık olduğunu`, `Kırık bulunmadığını`], correct:2,
    note:`Sözlü uyarana verilen cevap yalnızca bilinç hakkında bilgi verir. Kırık ve kanama için ayrıca değerlendirme yapılır.` },

  { n:4, section:"İlk Yardım",
    stem:`Asitle temas eden cilde ilk olarak ne yapılmalıdır?`,
    options:[`Kolonya ile silinmelidir`, `Yağlı kremle kapatılmalıdır`, `Kuru bezle ovulmalıdır`, `Bol suyla uzun süre yıkanmalıdır`], correct:3,
    note:`Kimyasal madde ciltte kaldıkça hasar sürer. Bol ve tazyiksiz suyla yıkamak maddeyi uzaklaştırır.` },

  { n:5, section:"İlk Yardım",
    stem:`Elektrik çarpan kişiye yaklaşmadan önce yapılması gereken hangisidir?`,
    options:[`Kişinin üzerine su dökülmesi`, `Kişinin elinden tutulup çekilmesi`, `Kişinin ayağa kaldırılması`, `Elektrik akımının kesilmesi`], correct:3,
    note:`Akım kesilmeden dokunan ilk yardımcı da çarpılır. Akım kesilemiyorsa yalıtkan bir cisim kullanılır.` },

  { n:6, section:"İlk Yardım",
    stem:`Hangisi iç kanama şüphesi olan kazazedeye yapılmaz?`,
    options:[`Hareketsiz tutmak`, `Üzerini örtmek`, `Su içirmek`, `112'yi aramak`], correct:2,
    note:`Ağızdan verilen sıvı kusmaya yol açabilir ve olası ameliyatı zorlaştırır. İç kanamada yiyecek ve içecek verilmez.` },

  { n:7, section:"İlk Yardım",
    stem:`Koyu kırmızı renkte ve sızıntı biçiminde olan kanama hangi damardan kaynaklanır?`,
    options:[`Kılcal damar`, `Atardamar`, `Toplardamar`, `Lenf damarı`], correct:2,
    note:`Toplardamar kanı oksijence fakir olduğundan koyu renklidir ve sızarak akar. Atardamar kanı ise açık renkli ve fışkırır tarzdadır.` },

  { n:8, section:"İlk Yardım",
    stem:`Güneş altında uzun süre kalıp ateşi yükselen, başı dönen kişiye hangisi yapılmalıdır?`,
    options:[`Sıcak içecekler verilmelidir`, `Hızlı yürütülmelidir`, `Serin bir yere alınıp giysileri gevşetilmelidir`, `Üzeri battaniyeyle sıkıca örtülmelidir`], correct:2,
    note:`Belirtiler sıcak çarpmasını gösterir. Kişi serin ve havadar bir yere alınır, vücut ısısı yavaşça düşürülür ve 112 aranır.` },

  { n:9, section:"İlk Yardım",
    stem:`Çıkık olan eklem için hangi uygulama doğrudur?`,
    options:[`Bulunduğu biçimde tespit edilmesi`, `Masajla gevşetilmesi`, `Sürekli hareket ettirilmesi`, `Çekilerek yerine oturtulması`], correct:0,
    note:`Yerine oturtma denemesi damar ve sinirlere zarar verebilir. Eklem olduğu gibi sabitlenir, düzeltme sağlık personeline bırakılır.` },

  { n:10, section:"İlk Yardım",
    stem:`Karbonmonoksit gazından zehirlenen kişiye ilk yardımda öncelikle ne yapılır?`,
    options:[`Temiz havaya çıkarılır`, `Kusturulur`, `Süt içirilir`, `Sıcak banyo yaptırılır`], correct:0,
    note:`Solunumla alınan zehirde kişi, ilk yardımcının güvenliği de korunarak hemen gazlı ortamdan uzaklaştırılır.` },

  { n:11, section:"İlk Yardım",
    stem:`Sindirim yoluyla çamaşır suyu içen kişi için hangisi yanlıştır?`,
    options:[`112'nin aranması`, `Ağzının çalkalatılması`, `İçtiği maddenin belirlenmesi`, `Kusturulması`], correct:3,
    note:`Yakıcı madde kusarken yemek borusunu ikinci kez yakar. Bu nedenle kişi kesinlikle kusturulmaz.` },

  { n:12, section:"İlk Yardım",
    stem:`Sedyeyle merdivenden çıkarılan kazazedenin baş kısmı nasıl olmalıdır?`,
    options:[`Yan tarafa sarkmış`, `Gidiş yönünde ve yukarıda`, `Aşağıda, ayakları önde`, `Ayaklarından daha aşağıda`], correct:1,
    note:`Sedye genellikle baş kısmı gidiş yönünde olacak biçimde taşınır. Yokuş ve merdiven çıkarken baş yukarıda kalır.` },

  { n:13, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-4a.svg"}, mediaWidth:"180px",
    stem:`Şekildeki levhayı gören sürücü neye hazırlıklı olmalıdır?`,
    options:[`Yolun her iki taraftan daralmasına`, `Yolun iki şeride genişlemesine`, `Yolun tamamen kapanmasına`, `Yolun sola doğru kıvrılmasına`], correct:0,
    note:`Levha kaplamanın iki yandan daraldığını bildirir. Hız azaltılır ve karşıdan gelen araçlara dikkat edilir.` },

  { n:14, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-26.svg"}, mediaWidth:"180px",
    stem:`Şekildeki trafik işareti nereye yaklaşıldığını bildirir?`,
    options:[`Kontrolsüz demir yolu geçidine`, `Otogar girişine`, `Tramvay durağına`, `Kontrollü demir yolu geçidine`], correct:0,
    note:`Lokomotif simgesi bariyersiz geçidi, çit simgesi ise bariyerli geçidi gösterir. Bariyersiz geçitte durup iki yön kontrol edilir.` },

  { n:15, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-26c.svg"}, mediaWidth:"180px",
    stem:`Şekildeki işaretin bulunduğu yerde hangi hareket yasaktır?`,
    options:[`Düz gitmek`, `Sağa dönmek`, `U dönüşü yapmak`, `Şerit izlemek`], correct:2,
    note:`Üzeri çizili geriye dönüş oku, geriye (U) dönüşün yasak olduğunu bildirir.` },

  { n:16, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/p-2.svg"}, mediaWidth:"180px",
    stem:`Şekildeki işaret sürücüye neyi yasaklar?`,
    options:[`Yalnızca geçme yapmayı`, `Hem duraklamayı hem park etmeyi`, `Yalnızca korna çalmayı`, `Gece saatlerinde park etmeyi`], correct:1,
    note:`Çapraz iki çizgi duraklama ve park etmenin birlikte yasak olduğunu gösterir. Tek çizgili levha ise yalnızca park etmeyi yasaklar.` },

  { n:17, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/b-37.svg"}, mediaWidth:"180px",
    stem:`Dar bir geçitte bu levhayı gören sürücü için hangisi doğrudur?`,
    options:[`Yol yalnızca tek yönlüdür`, `Yola hiçbir taşıt giremez`, `Karşıdan gelene yol vermek zorundadır`, `Karşıdan gelene göre geçiş önceliği kendisindedir`], correct:3,
    note:`Mavi zeminli levhada beyaz ok öncelikli yönü gösterir. Karşıdan gelen sürücü bekler, geçit yine de dikkatle geçilir.` },

  { n:18, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-28.svg"}, mediaWidth:"180px",
    stem:`Şekildeki trafik işareti hangi araçlar için geçme yasağı bildirir?`,
    options:[`Motosikletler`, `Kamyonlar`, `Bisikletler`, `Otomobiller`], correct:1,
    note:`Levhada kırmızı renkli kamyon simgesi bulunur. Yasak kamyonların öndeki taşıtı geçmesiyle ilgilidir.` },

  { n:19, section:"Trafik ve Çevre",
    stem:`Tehlike uyarı işaretlerinin genel biçimi hangisidir?`,
    options:[`Mavi zeminli daire`, `Yeşil zeminli kare`, `Kırmızı kenarlı üçgen`, `Beyaz zeminli altıgen`], correct:2,
    note:`Tehlike uyarı işaretleri kırmızı kenarlı üçgendir. Mavi daireler mecburiyet bildirir.` },

  { n:20, section:"Trafik ve Çevre",
    stem:`Yeşil ışıktan sonra sarı ışık yandığında, güvenle durabilecek uzaklıktaki sürücü ne yapmalıdır?`,
    options:[`Korna çalıp devam etmelidir`, `Dörtlü ikazla ilerlemelidir`, `Hızlanarak kavşağı geçmelidir`, `Durma çizgisinde durmalıdır`], correct:3,
    note:`Yeşilden sonra yanan sarı, kırmızının geleceğini haber verir. Güvenle durulamayacak kadar yaklaşılmışsa geçiş tamamlanır.` },

  { n:21, section:"Trafik ve Çevre",
    stem:`Öndeki aracı geçen sürücü sağ şeride ne zaman dönmelidir?`,
    options:[`Geçtiği aracın ön tekerlekleriyle hizalandığında`, `Geçtiği araçla yan yana geldiğinde`, `Geçtiği araç korna çaldığında`, `Geçtiği aracı dikiz aynasında bütünüyle gördüğünde`], correct:3,
    note:`Aracın tamamı aynada görülünce arada güvenli mesafe oluşmuş demektir. Sağa işaret verilerek şeride dönülür.` },

  { n:22, section:"Trafik ve Çevre",
    stem:`Geçilmekte olan aracın sürücüsü hangisini yapmamalıdır?`,
    options:[`Şeridini korumak`, `Sağa yakın gitmek`, `Hızını artırmak`, `Geçişe kolaylık sağlamak`], correct:2,
    note:`Hızlanmak geçen aracı karşı şeritte tutar ve kafa kafaya çarpışma riski yaratır.` },

  { n:23, section:"Trafik ve Çevre",
    stem:`İki aracın yan yana geçemediği dar yolda bir kamyon ile bir otomobil karşılaştığında kim yol vermelidir?`,
    options:[`Otomobil sürücüsü`, `Kamyon sürücüsü`, `Farını önce yakan sürücü`, `Yaşı küçük olan sürücü`], correct:1,
    note:`Eğimsiz dar yolda aksine işaret yoksa kamyon, otomobile geçiş kolaylığı sağlar.` },

  { n:24, section:"Trafik ve Çevre",
    stem:`Aksine bir işaret yoksa otobüs ve minibüsler için bölünmüş yolda azami hız saatte kaç kilometredir?`,
    options:[`50`, `70`, `90`, `120`], correct:2,
    note:`Yerleşim yeri dışındaki bölünmüş yolda otobüs ve minibüs için sınır 90 km/saattir. Otomobilde bu değer 110'dur.` },

  { n:25, section:"Trafik ve Çevre",
    stem:`Yokuş aşağı park edilen manuel vitesli araçta vites hangi konumda bırakılmalıdır?`,
    options:[`En yüksek ileri viteste`, `Geri viteste`, `Debriyaja basılı durumda`, `Boşta`], correct:1,
    note:`El freni çekilir, geri vitese takılır ve ön tekerlekler yol kenarına çevrilir. Araç kayarsa motor direnci onu tutar.` },

  { n:26, section:"Trafik ve Çevre",
    stem:`Tünel içinde seyreden sürücü hangi farları kullanmalıdır?`,
    options:[`Yalnızca park lambalarını`, `Yakını gösteren farları`, `Uzağı gösteren farları`, `Yalnızca arka sis lambasını`], correct:1,
    note:`Tünelde kısa farlar gündüz de yakılır. Uzun far karşıdan gelenin gözünü kamaştırır.` },

  { n:27, section:"Trafik ve Çevre",
    stem:`B sınıfı sürücü belgesi alabilmek için en az kaç yaşını bitirmiş olmak gerekir?`,
    options:[`16`, `17`, `18`, `21`], correct:2,
    note:`B sınıfı belge için 18 yaşını bitirmek gerekir. Otobüs için D sınıfında bu yaş daha yüksektir.` },

  { n:28, section:"Trafik ve Çevre",
    stem:`B sınıfı sürücü belgesiyle hangisi kullanılabilir?`,
    options:[`Kamyon`, `Kamyonet`, `Otobüs`, `Çekici`], correct:1,
    note:`B sınıfı otomobil ve kamyoneti kapsar. Kamyon, çekici ve otobüs için ayrı sınıflar gerekir.` },

  { n:29, section:"Trafik ve Çevre",
    stem:`Aracın yan aynalarından ve iç aynasından görülemeyen bölgeye ne ad verilir?`,
    options:[`Banket`, `Ufuk çizgisi`, `Taşıt yolu`, `Kör nokta`], correct:3,
    note:`Aynalar her yeri göstermez. Şerit değiştirmeden önce omuz üzerinden kısa bir bakış kör noktayı denetler.` },

  { n:30, section:"Trafik ve Çevre",
    stem:`Dönel kavşağa yaklaşan ve ilk çıkıştan sağa dönecek sürücü hangi şeridi izlemelidir?`,
    options:[`En sağ şeridi`, `Emniyet şeridini`, `Karşı yön şeridini`, `Orta adaya en yakın şeridi`], correct:0,
    note:`Sağa dönecek sürücü kavşağa sağ şeritten girer ve sağdan çıkar. İç şerit, sola veya geri dönecekler içindir.` },

  { n:31, section:"Trafik ve Çevre",
    stem:`Arkaya dönük bebek koltuğu ön koltuğa konacaksa hangisi zorunludur?`,
    options:[`O koltuğun hava yastığının devre dışı bırakılması`, `Yan camın açık tutulması`, `Bebeğin kemersiz oturtulması`, `Koltuğun tamamen öne kaydırılıp dik konuma getirilmesi`], correct:0,
    note:`Açılan hava yastığı arkaya dönük koltuğa şiddetle çarpar. En güvenli yer yine de arka koltuktur.` },

  { n:32, section:"Trafik ve Çevre",
    stem:`Taşıma sınırının üzerinde yük alan bir araçta hangisi görülür?`,
    options:[`Lastik ömrünün uzaması`, `Frenlerin daha çabuk tutması`, `Yakıt tüketiminin azalması`, `Durma mesafesinin uzaması`], correct:3,
    note:`Ağırlık arttıkça aracı durdurmak zorlaşır. Aşırı yük ayrıca lastik, fren ve yolu yıpratır.` },

  { n:33, section:"Trafik ve Çevre",
    stem:`Trafik kazasında asli kusur sayılan davranış hangisidir?`,
    options:[`Sağ şeridi izlemek`, `Kısa farla seyretmek`, `Takip mesafesini uzun tutmak`, `Kırmızı ışıkta geçmek`], correct:3,
    note:`Kırmızı ışık ihlali, kazalarda sürücünün asli kusurlu sayıldığı davranışlardandır.` },

  { n:34, section:"Trafik ve Çevre",
    stem:`Kamu hizmeti yapan yolcu taşıtları için ayrılmış yolda hangisi seyredebilir?`,
    options:[`Acelesi olan hususi otomobil`, `O yolu kullanmasına izin verilen toplu taşıma aracı`, `Yük taşıyan kamyon`, `Trafikte vakit kaybetmek istemeyen ticari kamyonet`], correct:1,
    note:`Belirli taşıtlara ayrılmış yol ve şeritleri yalnızca izin verilen araçlar kullanabilir.` },

  { n:35, section:"Trafik ve Çevre",
    stem:`Aracın kullanılmış motor yağı nasıl elden çıkarılmalıdır?`,
    options:[`Yetkili atık yağ toplama noktasına verilmelidir`, `Açık alanda yakılmalıdır`, `Lavaboya azar azar boşaltılmalıdır`, `Boş bir araziye dökülüp üzeri toprakla örtülmelidir`], correct:0,
    note:`Atık yağ toprağı ve içme suyu kaynaklarını kirletir. Yetkili noktalarda toplanarak geri kazandırılır.` },

  { n:36, section:"Araç Tekniği",
    stem:`Karterin motordaki işlevi hangisidir?`,
    options:[`Motor yağına depo görevi yapmak`, `Suyu soğutmak`, `Yakıtı ateşlemek`, `Egzoz gazını süzmek`], correct:0,
    note:`Karter motorun altındaki yağ deposudur. Yağ pompası yağı buradan alıp parçalara gönderir.` },

  { n:37, section:"Araç Tekniği",
    stem:`Benzinli motorda sıkışan yakıt-hava karışımını kıvılcımla ateşleyen parça hangisidir?`,
    options:[`Termostat`, `Buji`, `Enjektör`, `Alternatör`], correct:1,
    note:`Buji, bobinden gelen yüksek gerilimle kıvılcım çakar. Dizel motorda ateşleme sıkıştırma ile olur.` },

  { n:38, section:"Araç Tekniği",
    stem:`Kontak çevrildiğinde motora ilk hareketi veren parça hangisidir?`,
    options:[`Radyatör`, `Şaft`, `Marş motoru`, `Vantilatör`], correct:2,
    note:`Marş motoru aküden aldığı elektrikle volanı döndürür. Motor çalışınca devreden çıkar.` },

  { n:39, section:"Araç Tekniği",
    stem:`Hangisi dört zamanlı bir motorun zamanlarından biri değildir?`,
    options:[`Soğutma`, `Sıkıştırma`, `Emme`, `Egzoz`], correct:0,
    note:`Dört zaman emme, sıkıştırma, ateşleme ve egzozdur. Soğutma ayrı bir sistemin görevidir.` },

  { n:40, section:"Araç Tekniği",
    stem:`Hava basıncı olması gerekenden düşük olan lastik en çok neresinden aşınır?`,
    options:[`Kenarlarından`, `Yalnızca jant kısmından`, `Tam ortasından`, `Yalnızca iç astarından`], correct:0,
    note:`Havası az lastik yere kenarlarıyla basar. Aşırı şişirilen lastik ise ortasından aşınır.` },

  { n:41, section:"Araç Tekniği",
    stem:`Fren hidrolik yağının eksilmesi hangi sonuca yol açabilir?`,
    options:[`Frenlerin tutmamasına`, `Farların kısılmasına`, `Motorun hararet yapmasına`, `Akünün boşalmasına`], correct:0,
    note:`Pedal kuvveti tekerleklere hidrolik yağla iletilir. Yağ biterse kuvvet iletilemez.` },

  { n:42, section:"Araç Tekniği",
    stem:`Virajda dış tekerleğin iç tekerlekten daha fazla dönmesini sağlayan parça hangisidir?`,
    options:[`Volan`, `Diferansiyel`, `Amortisör`, `Debriyaj`], correct:1,
    note:`Dıştaki tekerlek daha uzun yol alır. Diferansiyel iki tekerleğin farklı hızda dönmesine izin verir.` },

  { n:43, section:"Araç Tekniği",
    stem:`Motorun normal çalışma sıcaklığı yaklaşık kaç derecedir?`,
    options:[`10 - 20`, `30 - 40`, `70 - 90`, `150 - 180`], correct:2,
    note:`Soğutma sistemi motoru yaklaşık 70-90 °C arasında tutar. Bunun üzerine çıkılması hararettir.` },

  { n:44, section:"Araç Tekniği",
    stem:`Uzağı gösteren farlar yandığında gösterge panelindeki ikaz lambası hangi renktedir?`,
    options:[`Turuncu`, `Mavi`, `Yeşil`, `Kırmızı`], correct:1,
    note:`Uzun farın ikaz ışığı mavidir. Karşıdan araç geldiğinde kısa fara geçmeyi hatırlatır.` },

  { n:45, section:"Trafik Adabı",
    stem:`Kavşakta kendisine yol verilmesini beklemeyip öne atılan sürücüye karşı hangi tutum doğrudur?`,
    options:[`Peşinden giderek uyarmak`, `Güvenlik için geçmesine izin vermek`, `Yan yana gelip tartışmak`, `Önünü keserek ders vermek`], correct:1,
    note:`Haklı olmak kazayı önlemez. Hatayı büyütmeden güvenliği öne almak trafik adabının gereğidir.` },

  { n:46, section:"Trafik Adabı",
    stem:`Değer, tutum ve davranış ilişkisi için hangisi söylenir?`,
    options:[`Değerler yalnızca trafikte geçerli olan yazılı kurallardır`, `Davranışlarımız sahip olduğumuz değerleri yansıtır`, `Davranışların değerlerle ilgisi yoktur`, `Tutumlar yalnızca cezayla oluşur`], correct:1,
    note:`Değerler tutumları, tutumlar davranışları biçimlendirir. Saygıyı benimseyen sürücü yaya geçidinde durur.` },

  { n:47, section:"Trafik Adabı",
    stem:`Trafikte başka bir sürücünün hatasını "ben de yapabilirdim" diyerek karşılayan kişi hangi değere sahiptir?`,
    options:[`Kayıtsızlık`, `İnatçılık`, `Kibir`, `Hoşgörü`], correct:3,
    note:`Hoşgörü, hatayı onaylamak değil, insanın yanılabileceğini kabul ederek öfkelenmemektir.` },

  { n:48, section:"Trafik Adabı",
    stem:`Cep telefonuyla konuşarak araç kullanan sürücü için hangisi doğrudur?`,
    options:[`Hem kendisini hem başkalarını tehlikeye atar`, `Deneyimliyse dikkati dağılmaz`, `Yalnızca kendisini riske atar`, `Yavaş giderse kuralı çiğnemiş olmaz`], correct:0,
    note:`Telefon dikkati böler ve tepki süresini uzatır. Deneyim ya da düşük hız bu riski ortadan kaldırmaz.` },

  { n:49, section:"Trafik Adabı",
    stem:`Komşu şeritten sinyal vererek geçmek isteyen araca aradaki boşluğu kapatmayan sürücü ne yapmış olur?`,
    options:[`Trafikte iş birliği yapmış olur`, `Hakkını kaybetmiş olur`, `Trafiği tehlikeye atmış olur`, `Kuralı çiğnemiş olur`], correct:0,
    note:`Fermuar gibi sırayla geçmek akışı hızlandırır. Boşluğu kapatmak ise gerginlik ve çarpışma riski doğurur.` },

  { n:50, section:"Trafik Adabı",
    stem:`Gece hastane önünde sevdiklerini beklerken korna çalan sürücü öncelikle kimlerin hakkını çiğner?`,
    options:[`Araç üreticilerinin`, `Diğer korna çalanların`, `Trafik görevlilerinin`, `Dinlenmesi gereken hastaların`], correct:3,
    note:`Sessizliğe ihtiyaç duyan insanları rahatsız etmek hem kurala hem adaba aykırıdır.` },

];
