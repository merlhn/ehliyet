// Sınav 10 — sorular ehliyet.digital'in kendi hazırladığı sorulardır (çıkmış soru değildir).
// Üretim: python3 tools/soru-banka/sinav-7-10.py
// Denetim: python3 tools/soru-kontrol.py
window.QUESTIONS = [
  { n:1, section:"İlk Yardım",
    stem:`Kaza yerinde birden çok yaralı varsa ilk yardıma kimden başlanır?`,
    options:[`En yakın duran yaralıdan`, `En genç olandan`, `En çok bağırandan`, `Yaşamsal tehlikesi en fazla olandan`], correct:3,
    note:`Bağıran kişinin solunumu vardır. Sessiz, solunumu bozuk ya da ağır kanamalı kazazedeler önceliklidir.` },

  { n:2, section:"İlk Yardım",
    stem:`Kaza bölgesinde gaz kokusu alınıyorsa ilk yardımcı hangisini yapmamalıdır?`,
    options:[`Ortamı havalandırmak`, `112'ye haber vermek`, `Işık açıp kapatmak`, `Çevredekileri uzaklaştırmak`], correct:2,
    note:`Elektrik düğmesinin kıvılcımı gazı patlatabilir. Sigara içilmez, kıvılcım çıkaran araç kullanılmaz.` },

  { n:3, section:"İlk Yardım",
    stem:`Kazazedenin solunumunu değerlendirirken "bak" adımında neye bakılır?`,
    options:[`Kolun duruşuna`, `Göğüs kafesinin hareketine`, `Boyundaki damarların rengine`, `Göz rengine`], correct:1,
    note:`Bak-dinle-hisset yönteminde göğüs hareketi izlenir, soluk sesi dinlenir ve nefes yanakta hissedilir.` },

  { n:4, section:"İlk Yardım",
    stem:`Bilinci kapalı olan kazazede normal solumuyorsa ne yapılır?`,
    options:[`Ağzına su damlatılır`, `Koma pozisyonu verilip ambulansın gelmesi beklenir`, `112 aranıp temel yaşam desteğine başlanır`, `Ayağa kaldırılıp yürütülür`], correct:2,
    note:`Koma pozisyonu yalnızca soluyan kazazedeye verilir. Solunum yoksa kalp masajı ve yapay solunuma başlanır.` },

  { n:5, section:"İlk Yardım",
    stem:`Kalp masajı yetişkinde vücudun neresine uygulanır?`,
    options:[`Göğüs kemiğinin alt yarısına`, `Sol omzun altına`, `Karnın üst kısmına`, `Köprücük kemiğinin üstüne`], correct:0,
    note:`El topuğu göğüs kemiğinin alt yarısına, orta hatta yerleştirilir ve kollar bükülmeden bası yapılır.` },

  { n:6, section:"İlk Yardım",
    stem:`Hangi durumda kalp masajı ve yapay solunum sonlandırılabilir?`,
    options:[`Kazazede solumaya başladığında`, `Bir dakika dolduğunda`, `Çevrede kalabalık oluştuğunda`, `Kazazedenin rengi solduğunda`], correct:0,
    note:`Uygulama; yaşam belirtileri dönene, sağlık ekibi gelene ya da ilk yardımcı tükenene kadar sürdürülür.` },

  { n:7, section:"İlk Yardım",
    stem:`Kafa travması geçiren kazazedede hangi belirti ciddi yaralanmayı düşündürür?`,
    options:[`Diz ağrısı`, `Hafif açlık hissi`, `Ellerde terleme`, `Fışkırır tarzda kusma`], correct:3,
    note:`Kusma, uykuya eğilim, göz bebeklerinde eşitsizlik ve bilinç bulanıklığı kafa içi hasarı gösterebilir.` },

  { n:8, section:"İlk Yardım",
    stem:`Kaburga kırığı olan, bilinci açık kazazede hangi pozisyonda rahat solur?`,
    options:[`Ayakta öne eğik`, `Yarı oturur`, `Baş aşağı`, `Yüzüstü`], correct:1,
    note:`Yarı oturur pozisyon akciğerlerin genişlemesini kolaylaştırır. Kaburga kırığına atel uygulanmaz.` },

  { n:9, section:"İlk Yardım",
    stem:`Turnikenin uygulandığı saat neden yazılır?`,
    options:[`Kazanın kusur oranı belirlensin diye`, `Kanın rengi takip edilsin diye`, `Kazazedenin yarasının ne kadar derin olduğu anlaşılsın diye`, `Sağlık ekibi sürenin ne kadar olduğunu bilsin diye`], correct:3,
    note:`Kansız kalan dokuda süre uzadıkça hasar artar. Saat, kazazedenin görünür bir yerine yazılır.` },

  { n:10, section:"İlk Yardım",
    stem:`Turnike için hangi malzeme uygundur?`,
    options:[`Naylon ip`, `Geniş ve esnemeyen bir kumaş`, `Misina`, `İnce bir tel`], correct:1,
    note:`İnce malzeme dokuyu keser. Geniş ve sağlam kumaş basıncı dengeli dağıtır.` },

  { n:11, section:"İlk Yardım",
    stem:`Baldırı kesilen ve kanaması duran kazazedenin yarasına ne yapılmaz?`,
    options:[`Pamuk basılması`, `Sargı beziyle sarılması`, `Temiz suyla yıkanması`, `Temiz bezle örtülmesi`], correct:0,
    note:`Pamuk lifleri yaraya yapışır, iyileşmeyi geciktirir ve enfeksiyona zemin hazırlar.` },

  { n:12, section:"İlk Yardım",
    stem:`Suda boğulan ve sudan çıkarılan kişide solunum yoksa ilk yapılacak hangisidir?`,
    options:[`Sırtına havlu sarıp beklemek`, `Karnına oturup bastırmak`, `Temel yaşam desteğine başlamak`, `Baş aşağı sallayıp su boşaltmak`], correct:2,
    note:`Yutulan suyu boşaltmaya çalışmak zaman kaybettirir. Öncelik solunum ve dolaşımı sağlamaktır.` },

  { n:13, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-3a.svg"}, mediaWidth:"180px",
    stem:`Şekildeki trafik işaretini gören sürücü hangisini yapmalıdır?`,
    options:[`Vitesi boşa almalıdır`, `İnişten önce küçük vitese geçmelidir`, `Hızını artırmalıdır`, `Yakıt için motoru durdurup inmelidir`], correct:1,
    note:`Levha tehlikeli inişi bildirir. Küçük viteste motor freni sağlanır, frenlerin ısınması önlenir.` },

  { n:14, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-15.svg"}, mediaWidth:"180px",
    stem:`Bu levha sürücüye ne ile karşılaşabileceğini anlatır?`,
    options:[`Yolda çalışan işçi ve iş makineleriyle`, `Kapanan demir yolu bariyeriyle`, `Karşıya geçen öğrencilerle`, `Yola çıkan evcil hayvanlarla`], correct:0,
    note:`Levha yolda çalışma yapıldığını bildirir. Hız düşürülür, geçici işaretlere ve görevlilere uyulur.` },

  { n:15, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-18.svg"}, mediaWidth:"180px",
    stem:`Şekildeki levhanın bulunduğu yerde sürücü neye dikkat etmelidir?`,
    options:[`Yolun ıslak oluşuna`, `Yakındaki havalimanına`, `Yandan esen kuvvetli rüzgâra`, `Karşıdan gelen trene`], correct:2,
    note:`Rüzgâr tulumu yan rüzgârı gösterir. Direksiyon iki elle kavranır ve hız azaltılır.` },

  { n:16, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-3.svg"}, mediaWidth:"180px",
    stem:`Dar köprü girişinde bu levhayı gören sürücü ne yapar?`,
    options:[`Karşıdan gelen araca yol verir`, `Köprüye park eder`, `Karşıdan gelenden önce geçer`, `Köprüde geri manevra yapar`], correct:0,
    note:`Kırmızı ok levhayı gören sürücünün yönüdür ve bekleyecek tarafı gösterir. Siyah ok yönündeki araç önceliklidir.` },

  { n:17, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-42a.svg"}, mediaWidth:"180px",
    stem:`Şekildeki işaret hangi donanımın takılmasını zorunlu kılar?`,
    options:[`Çekme halatı`, `Yedek lastik`, `Römork`, `Kar zinciri`], correct:3,
    note:`Mavi daire mecburiyet bildirir. Zincir simgesi, bu kesimde zincir takmanın zorunlu olduğunu gösterir.` },

  { n:18, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/b-49.svg"}, mediaWidth:"180px",
    stem:`Bu bilgi levhasından sonra sürücü hangisini yapmalıdır?`,
    options:[`Uzun farlarını yakmalıdır`, `Kısa farlarını yakmalıdır`, `Aracını park etmelidir`, `U dönüşü yapmalıdır`], correct:1,
    note:`Levha tünele yaklaşıldığını bildirir. Tünelde kısa far yakılır, zorunluluk dışında durulmaz.` },

  { n:19, section:"Trafik ve Çevre",
    stem:`Taşıt yolu üzerindeki sarı ya da beyaz taralı alan için hangisi doğrudur?`,
    options:[`Kısa süreli park için ayrılmıştır`, `Geçme yapmak için kullanılır`, `Sadece otomobiller kullanabilir`, `Üzerine girmek ve park etmek yasaktır`], correct:3,
    note:`Taralı alanlar trafiği yönlendirmek ve ayırmak için çizilir. Araçlar bu alana girmez.` },

  { n:20, section:"Trafik ve Çevre",
    stem:`Kavşak girişinde enine çizilmiş kalın devamlı çizgi neyi gösterir?`,
    options:[`Durulması gereken yeri`, `Bisiklet yolunun sonunu`, `Yavaşlama şeridinin başını`, `Park alanının sınırını`], correct:0,
    note:`Bu çizgiye durma çizgisi denir. Kırmızı ışıkta ve DUR levhasında araç çizgiyi geçmeden durur.` },

  { n:21, section:"Trafik ve Çevre",
    stem:`DUR levhası bulunan kavşakta başka araç görünmüyorsa sürücü ne yapmalıdır?`,
    options:[`Korna çalıp geçmelidir`, `Yine de durmalı, sonra uygunsa geçmelidir`, `Yavaşlayıp durmadan geçmelidir`, `Sağı solu kontrol ederek hızını koruyup geçmelidir`], correct:1,
    note:`DUR levhası araç olsun olmasın tam durmayı gerektirir. Kontrol yapıldıktan sonra geçilir.` },

  { n:22, section:"Trafik ve Çevre",
    stem:`Bölünmüş yolda karşı yöne ait bölüme girerek ilerlemek hangi ihlaldir?`,
    options:[`Gereksiz şerit değiştirmek`, `Ters yönde seyretmek`, `Yakın takip yapmak`, `Hatalı park etmek`], correct:1,
    note:`Ters yönde seyretmek kafa kafaya çarpışmalara yol açar ve en ağır ihlallerden biridir.` },

  { n:23, section:"Trafik ve Çevre",
    stem:`Geçiş üstünlüğü olan araç arkadan yaklaşırken sürücü hangisini yapmalıdır?`,
    options:[`Bulunduğu şeritte aniden durmalıdır`, `Geçtikten sonra onu yakından izlemelidir`, `Hızlanarak onun önünden gitmelidir`, `Güvenli biçimde sağa yanaşıp yol açmalıdır`], correct:3,
    note:`Yol açılırken ani hareket yapılmaz. Geçen aracın arkasına takılmak hem yasak hem tehlikelidir.` },

  { n:24, section:"Trafik ve Çevre",
    stem:`Aksine bir işaret yoksa yerleşim yeri dışındaki iki yönlü yolda otobüsler için azami hız saatte kaç kilometredir?`,
    options:[`50`, `60`, `80`, `110`], correct:2,
    note:`İki yönlü yolda otobüs sınırı 80 km/saattir. Otomobilde bu değer 90'dır.` },

  { n:25, section:"Trafik ve Çevre",
    stem:`Otoyolda aksine bir işaret yoksa asgari hız saatte kaç kilometredir?`,
    options:[`15`, `40`, `60`, `80`], correct:1,
    note:`Otoyolda çok yavaş gitmek arkadan çarpma riski doğurur. Zorunlu hâller dışında 40 km/saatin altına inilmez.` },

  { n:26, section:"Trafik ve Çevre",
    stem:`Yanından geçtiği bisikletliye karşı sürücünün en doğru davranışı hangisidir?`,
    options:[`Geçerken ani fren yapmak`, `Yavaşlayıp arada güvenli yan mesafe bırakmak`, `Aynı şeritte sıkıştırarak geçmek`, `Bisikletliye yaklaşıp korna çalmak`], correct:1,
    note:`Bisikletli rüzgârdan ya da çukurdan etkilenip yana kayabilir. Yan mesafe bu payı sağlar.` },

  { n:27, section:"Trafik ve Çevre",
    stem:`Sisli havada seyreden sürücü hangisini yapmalıdır?`,
    options:[`Öndeki aracın lambasını yakından izlemelidir`, `Hızını düşürüp takip mesafesini artırmalıdır`, `Uzun farla öndeki araca yaklaşmalıdır`, `Farlarını kapatıp sağa çekmeden durmalıdır`], correct:1,
    note:`Uzun farın ışığı sisten yansır ve görüşü azaltır. Kısa far ve sis lambası kullanılır, hız düşürülür.` },

  { n:28, section:"Trafik ve Çevre",
    stem:`Motosiklet sürücüsü ve yolcusu için hangi donanım zorunludur?`,
    options:[`Koruma başlığı (kask)`, `Dizlik ve dirseklik`, `Boyun yastığı`, `Fosforlu yağmurluk`], correct:0,
    note:`Kask, kafa yaralanmalarını azaltan en önemli donanımdır ve yolcu için de zorunludur.` },

  { n:29, section:"Trafik ve Çevre",
    stem:`Trafik kazasına karışan sürücünün yapması gereken ilk iş hangisidir?`,
    options:[`Aracını tamirciye götürmek`, `Karşı tarafla kusurun kimde olduğunu tartışıp tutanak hazırlamak`, `Olay yerinden ayrılıp evden aramak`, `Güvenli biçimde durup başka kazayı önleyecek tedbiri almak`], correct:3,
    note:`Önce çevre güvenliği sağlanır: dörtlü ikaz yakılır, reflektör konur. Yaralı varsa 112 aranır.` },

  { n:30, section:"Trafik ve Çevre",
    stem:`Aracın satış ve devir işlemi nerede yapılır?`,
    options:[`Muayene istasyonunda`, `Sürücü kursunda`, `Belediyede`, `Noterde`], correct:3,
    note:`Tescilli araçların satış ve devri noterlerce yapılır. Noter dışındaki satış sözleşmesi geçerli değildir.` },

  { n:31, section:"Trafik ve Çevre",
    stem:`Araç muayene istasyonlarının işletilmesinden ve denetiminden hangi bakanlık sorumludur?`,
    options:[`Sağlık Bakanlığı`, `Adalet Bakanlığı`, `Millî Eğitim Bakanlığı`, `Ulaştırma ve Altyapı Bakanlığı`], correct:3,
    note:`Muayene istasyonları Ulaştırma ve Altyapı Bakanlığına bağlıdır. Sürücü kursları ise Millî Eğitim Bakanlığının alanındadır.` },

  { n:32, section:"Trafik ve Çevre",
    stem:`Yaya yolu ayrılmamış kara yolunda, taşıt yolu kenarı ile şev başı arasında kalan bölüme ne denir?`,
    options:[`Banket`, `Refüj`, `Ada`, `Kavşak`], correct:0,
    note:`Banketi olağan olarak yayalar kullanır, zorunlu hâllerde taşıtlar da yararlanır.` },

  { n:33, section:"Trafik ve Çevre",
    stem:`Karşılıklı iki taşıt yolunu birbirinden ayıran yapıya ne ad verilir?`,
    options:[`Ayırıcı`, `Tırmanma şeridi`, `Geçiş yolu`, `Bağlantı yolu`], correct:0,
    note:`Ayırıcı, taşıtların karşı yöne geçmesini engelleyen ya da güçleştiren yapıdır. Refüj buna örnektir.` },

  { n:34, section:"Trafik ve Çevre",
    stem:`Şehir içinde kısa mesafeler için hangisi hava kirliliğini en çok azaltır?`,
    options:[`Motoru rölantide bekletmek`, `Yürümek ya da bisiklet kullanmak`, `Tek kişiyle araç kullanmak`, `Sık sık ani hızlanmak`], correct:1,
    note:`Yürümek ve bisiklet sürmek egzoz gazı üretmez. Soğuk motorla yapılan kısa yolculuklar ise çok yakıt harcar.` },

  { n:35, section:"Trafik ve Çevre",
    stem:`Otoyola hangisi giremez?`,
    options:[`Lastik tekerlekli traktör`, `Otobüs`, `Kamyon`, `Otomobil`], correct:0,
    note:`Yayalar, hayvanlar, bisikletler, lastik tekerlekli traktörler ve iş makineleri otoyola giremez.` },

  { n:36, section:"Araç Tekniği",
    stem:`Dizel motorda yakıtı silindire püskürten parça hangisidir?`,
    options:[`Buji`, `Distribütör`, `Enjektör`, `Karbüratör`], correct:2,
    note:`Enjektör motorini yüksek basınçla ince zerreler hâlinde püskürtür. Yakıt ısınmış havada tutuşur.` },

  { n:37, section:"Araç Tekniği",
    stem:`Devirdaim (su) pompasının görevi hangisidir?`,
    options:[`Yakıtı depodan çekmek`, `Fren hidroliğini basmak`, `Soğutma suyunu motorda dolaştırmak`, `Eksilen motor yağını karterde toplamak`], correct:2,
    note:`Pompa çalışmazsa su radyatöre ulaşamaz ve motor hararet yapar.` },

  { n:38, section:"Araç Tekniği",
    stem:`Seyir hâlindeyken motordan duman çıktığını gören sürücü ilk olarak ne yapmalıdır?`,
    options:[`Kaputu hareket hâlinde açmalıdır`, `Hızlanıp dumanı dağıtmalıdır`, `Klimayı en yüksek devire almalıdır`, `Güvenle durup kontağı kapatmalıdır`], correct:3,
    note:`Duman kablo yanığının ya da yangının habercisi olabilir. Araç durdurulur, kontak kapatılır ve yolcular uzaklaştırılır.` },

  { n:39, section:"Araç Tekniği",
    stem:`Direksiyonda boşluk oluşmasının en olası nedeni hangisidir?`,
    options:[`Silecek lastiğinin eskimesi`, `Hava filtresinin tozlanması`, `Rot başlarının aşınması`, `Bujilerin kirlenmesi`], correct:2,
    note:`Rot başları direksiyon hareketini tekerleğe iletir. Aşınınca boşluk oluşur ve araç yolda gezinir.` },

  { n:40, section:"Araç Tekniği",
    stem:`Araçta patlayan lastik değiştirilirken bijonlar ne zaman gevşetilir?`,
    options:[`Araç krikoyla kaldırılmadan önce`, `Kriko indirilip kaldırılırken`, `Yeni lastik takıldıktan sonra`, `Araç tamamen havadayken`], correct:0,
    note:`Tekerlek yerdeyken dönmediği için bijonlar güvenle gevşetilir. Sonra kriko kullanılır.` },

  { n:41, section:"Araç Tekniği",
    stem:`Hibrit araçların özelliği hangisidir?`,
    options:[`Yalnızca güneş enerjisiyle çalışması`, `Elektrikle çalıştığı için hiç yakıt deposu bulundurmaması`, `Yalnızca dizel yakıtla çalışması`, `İçten yanmalı motorla elektrik motorunu birlikte kullanması`], correct:3,
    note:`Hibrit araçta iki güç kaynağı vardır. Frenleme sırasında elde edilen enerji bataryayı şarj edebilir.` },

  { n:42, section:"Araç Tekniği",
    stem:`Geri vitese takıldığında aracın arkasında hangi renk lamba yanar?`,
    options:[`Mavi`, `Kırmızı`, `Beyaz`, `Yeşil`], correct:2,
    note:`Beyaz geri vites lambası hem arkayı aydınlatır hem çevredekileri uyarır. Kırmızı lamba fren içindir.` },

  { n:43, section:"Araç Tekniği",
    stem:`Yağ çubuğunda seviyenin alt çizginin altında olduğu görülürse ne yapılmalıdır?`,
    options:[`Uygun özellikte yağ eklenmelidir`, `Radyatöre su konulmalıdır`, `Yağ filtresi sökülmelidir`, `Motor yüksek devirde çalıştırılmalıdır`], correct:0,
    note:`Seviye iki çizgi arasında olmalıdır. Eksik yağ motor parçalarını aşındırır, fazla yağ da zararlıdır.` },

  { n:44, section:"Araç Tekniği",
    stem:`Amortisörü bozulan araçta hangisi görülür?`,
    options:[`Akünün hızla boşalması`, `Egzozdan su damlaması`, `Tümsekten sonra yaylanmanın sürmesi`, `Farların sürekli yanması`], correct:2,
    note:`Amortisör yayın salınımını bastırır. Bozulduğunda araç sallanmaya devam eder ve yol tutuşu azalır.` },

  { n:45, section:"Trafik Adabı",
    stem:`Görme engelli bir yayanın beyaz bastonunu kaldırdığını gören sürücü ne yapmalıdır?`,
    options:[`Durup yayanın geçişini beklemelidir`, `Kornayla yönünü göstermelidir`, `Yanına yaklaşıp selektör yapmalıdır`, `Önünden hızla geçmelidir`], correct:0,
    note:`Beyaz baston, yayanın görme engelli olduğunu bildirir. Korna sesi onu şaşırtabilir, durup beklemek gerekir.` },

  { n:46, section:"Trafik Adabı",
    stem:`Trafikte adil davranan bir sürücü hangisini yapar?`,
    options:[`Kuyruğun önünden araya girer`, `Boş engelli yerine park eder`, `Emniyet şeridinden ilerler`, `Kuyruğa girerek sırasını bekler`], correct:3,
    note:`Sıraya uymak herkesin hakkını eşit gözetmektir.` },

  { n:47, section:"Trafik Adabı",
    stem:`Uyarıldığı hâlde hatasını kabul etmeyen sürücü hangi özellikten yoksundur?`,
    options:[`Sürüş hızından`, `Öz eleştiri yapabilmekten`, `Araç gücünden`, `Yol bilgisinden`], correct:1,
    note:`Hatasını görebilen kişi davranışını düzeltebilir. Öz eleştiri gelişmenin ilk adımıdır.` },

  { n:48, section:"Trafik Adabı",
    stem:`Aracın camından dışarı çöp atan kişi için hangisi söylenir?`,
    options:[`Yalnızca kendisini ilgilendiren bir davranış yapmıştır`, `Trafik güvenliğine katkı sağlamıştır`, `Hem çevreye hem topluma karşı saygısızdır`, `Aracını temiz tuttuğu için duyarlıdır`], correct:2,
    note:`Atılan çöp çevreyi kirletir, arkadaki sürücünün dikkatini dağıtır ve yangın çıkarabilir.` },

  { n:49, section:"Trafik Adabı",
    stem:`Arkasındaki aracın geçmek istediğini anlayan sürücünün hızını sabit tutup sağda kalması hangi davranıştır?`,
    options:[`Gösteriş`, `Yardımlaşma`, `Umursamazlık`, `İnatlaşma`], correct:1,
    note:`Geçişi kolaylaştırmak, iki sürücünün de güvenliği için iş birliği yapmaktır.` },

  { n:50, section:"Trafik Adabı",
    stem:`Tartışma çıkaran bir sürücüyle göz göze gelen kişinin en doğru tutumu hangisidir?`,
    options:[`El hareketiyle cevap vermek`, `Aracından inip karşısına çıkmak`, `Tartışmaya girmeden yoluna devam etmek`, `Önüne geçip fren yapmak`], correct:2,
    note:`Karşılık vermek olayı büyütür. Uzaklaşmak ve tehlike sürerse 112'yi aramak güvenlidir.` },

];
