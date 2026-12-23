// Sınav 7 — sorular ehliyet.digital'in kendi hazırladığı sorulardır (çıkmış soru değildir).
// Üretim: python3 tools/soru-banka/sinav-7-10.py
// Denetim: python3 tools/soru-kontrol.py
window.QUESTIONS = [
  { n:1, section:"İlk Yardım",
    stem:`Hangisi ilk yardımın öncelikli amaçlarından biridir?`,
    options:[`Yaşamsal fonksiyonların sürdürülmesini sağlamak`, `Kazanın kusurlu tarafını belirlemek`, `Hastalığın kesin tanısını koymak`, `Kazazedeye ağrı kesici ilaç vermek`], correct:0,
    note:`İlk yardımın amaçları hayatı korumak, durumun kötüleşmesini önlemek ve iyileşmeyi kolaylaştırmaktır. Tanı koymak ve ilaç vermek sağlık personelinin işidir.` },

  { n:2, section:"İlk Yardım",
    stem:`İlk yardım ile acil tedavi arasındaki temel fark hangisidir?`,
    options:[`İlk yardım yalnızca hastanede uygulanır`, `Acil tedaviyi sağlık personeli tıbbi araç ve ilaçla yapar`, `Acil tedaviyi herkes ilaçsız olarak yapabilir`, `İlk yardımda mutlaka tıbbi cihaz kullanılır`], correct:1,
    note:`İlk yardım olay yerinde, eldeki imkânlarla ve ilaçsız yapılır. Acil tedavi ise ehliyetli sağlık personelinin tıbbi müdahalesidir.` },

  { n:3, section:"İlk Yardım",
    stem:`Yetişkin bir insanın dinlenme hâlinde dakikadaki solunum sayısı hangi aralıktadır?`,
    options:[`4 - 8`, `12 - 20`, `30 - 40`, `50 - 60`], correct:1,
    note:`Sağlıklı bir yetişkin dakikada 12-20 kez solur. Bu sayının belirgin biçimde az ya da çok olması tehlike işaretidir.` },

  { n:4, section:"İlk Yardım",
    stem:`Bir yaşına kadar olan bebeklerde nabız nereden kontrol edilir?`,
    options:[`Şah damarından`, `Şakak bölgesinden`, `Kol atardamarından`, `Ayak bileğinden`], correct:2,
    note:`Bebeğin boynu kısa olduğu için nabız koldaki atardamardan alınır. Yetişkinlerde ve çocuklarda şah damarı kullanılır.` },

  { n:5, section:"İlk Yardım",
    stem:`Kan basıncı düşen, cildi soğuk ve nemli, nabzı hızlı ve zayıf olan kazazedede hangi durum düşünülür?`,
    options:[`Burkulma`, `Kısmi tıkanma`, `Şok`, `Sıcak çarpması`], correct:2,
    note:`Dolaşım sistemi yaşamsal organlara yeterli kan gönderemediğinde şok gelişir. Soğuk ve nemli cilt ile hızlı, zayıf nabız en bilinen belirtileridir.` },

  { n:6, section:"İlk Yardım",
    stem:`Kopan bir parmağın hastaneye ulaştırılmasında hangisi doğrudur?`,
    options:[`Temiz ve su geçirmez bir torbaya konup buzlu ikinci bir torbada taşınması`, `Alkol dolu bir kavanozun içinde taşınması`, `Yıkanıp kurulandıktan sonra doğrudan buzun içine gömülerek taşınması`, `Sıcak su torbasına sarılarak taşınması`], correct:0,
    note:`Kopan parça buza ya da suya doğrudan değmemelidir. Önce temiz, su geçirmez bir torbaya konur, bu torba buz ve su bulunan ikinci torbaya yerleştirilir.` },

  { n:7, section:"İlk Yardım",
    stem:`İkinci derece yanığı diğerlerinden ayıran belirti hangisidir?`,
    options:[`Cildin morarıp şişmesi`, `Yalnızca hafif kızarıklık`, `İçi su dolu kabarcıklar`, `Dokunun kömürleşmesi`], correct:2,
    note:`Birinci derecede kızarıklık, ikinci derecede içi su dolu kabarcıklar görülür. Üçüncü derecede ise derinin tüm katmanları hasar görür.` },

  { n:8, section:"İlk Yardım",
    stem:`Yanık üzerinde oluşan su kabarcıklarıyla ilgili hangisi doğrudur?`,
    options:[`Üzerine diş macunu sürülmelidir`, `Patlatılmamalıdır`, `Pamukla ovularak dağıtılmalıdır`, `Steril iğneyle boşaltılmalıdır`], correct:1,
    note:`Kabarcıklar altındaki dokuyu mikroplardan korur. Patlatılırsa enfeksiyon riski artar.` },

  { n:9, section:"İlk Yardım",
    stem:`Sara (epilepsi) krizi geçiren kişiye hangisi yapılmalıdır?`,
    options:[`Kendine gelmesi için soğan koklatılmalıdır`, `Kasılan kolları ve bacakları zorla tutulmalıdır`, `Kilitlenen çenesi kaşıkla açılmaya çalışılmalıdır`, `Çevresindeki sert ve sivri cisimler uzaklaştırılmalıdır`], correct:3,
    note:`Kriz kendi sürecini tamamlamaya bırakılır, kişi yalnızca yaralanmaktan korunur. Bağlamak, çeneyi zorlamak ya da bir şey koklatmak yanlıştır.` },

  { n:10, section:"İlk Yardım",
    stem:`Göze batmış bir cisim için hangisi yapılmalıdır?`,
    options:[`Göz kuvvetlice ovuşturulmalıdır`, `Cisme dokunulmadan kazazedenin sağlık kuruluşuna gitmesi sağlanmalıdır`, `Cisim cımbızla hemen çıkarılmalıdır`, `Göz ovuşturulduktan sonra üzerine basınçlı su tutulup beklenmelidir`], correct:1,
    note:`Batan cismi çıkarmaya çalışmak gözde kalıcı hasar yapabilir. Göz hareketi önlenir ve kazazede vakit geçirmeden sağlık kuruluşuna ulaştırılır.` },

  { n:11, section:"İlk Yardım",
    stem:`Trafik kazasında kazazedenin bacağına saplanmış bir metal parçası için hangisi doğrudur?`,
    options:[`Hızla çekilip yaranın yıkanması`, `İleri itilerek diğer taraftan çıkarılması`, `Döndürülerek gevşetilmesi`, `Yerinden çıkarılmadan sabitlenmesi`], correct:3,
    note:`Saplanan cisim damarı tıkayıp kanamayı sınırlıyor olabilir. Bu yüzden çıkarılmaz, hareket etmeyecek biçimde sabitlenir.` },

  { n:12, section:"İlk Yardım",
    stem:`Hangisi solunum yolunun tam tıkandığını gösterir?`,
    options:[`Kişinin yüksek sesle yardım istemesi`, `Kişinin rahatça nefes alıp vermesi`, `Kişinin kuvvetle öksürmesi`, `Kişinin nefes alamaması ve konuşamaması`], correct:3,
    note:`Tam tıkanmada hava geçişi olmadığı için kişi konuşamaz, öksüremez ve rengi morarır. Öksürebiliyorsa tıkanma kısmidir.` },

  { n:13, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-9.svg"}, mediaWidth:"180px",
    stem:`Şekildeki trafik işareti sürücüye neyi bildirir?`,
    options:[`Gevşek malzemeli yola yaklaşıldığını`, `Kaygan yola yaklaşıldığını`, `Yolda çalışma yapıldığını`, `Yola taş düşebileceğini`], correct:0,
    note:`Lastiğin altından taş sıçrayan araç simgesi gevşek malzemeli zemini anlatır. Hız azaltılır ve öndeki araçla mesafe artırılır.` },

  { n:14, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-23.svg"}, mediaWidth:"180px",
    stem:`Şekildeki trafik işaretinin anlamı nedir?`,
    options:[`Genişliği belirtilenden fazla olan taşıt giremez`, `Dingil başına düşen ağırlığı belirtilenden fazla olan taşıt giremez`, `Hızı belirtilenden fazla olan taşıt giremez`, `Uzunluğu belirtilenden fazla olan taşıt giremez`], correct:1,
    note:`Levhadaki aks simgesi sınırlamanın dingil başına düşen ağırlıkla ilgili olduğunu gösterir. Toplam ağırlık sınırlamasında aks simgesi bulunmaz.` },

  { n:15, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-22a.svg"}, mediaWidth:"180px",
    stem:`Bu levhayı gören sürücü hangi bilgiyi edinir?`,
    options:[`İleride yolun trafiğe kapandığını`, `İleride dönel kavşak bulunduğunu`, `İlerideki kavşakta kendisinin ana yolda olduğunu`, `İlerideki kavşakta durmak zorunda olduğunu`], correct:2,
    note:`Kalın çizgi ana yolu, onu kesen ince çizgi tali yolu gösterir. Geçiş hakkı ana yoldadır, yine de kavşağa kontrollü girilir.` },

  { n:16, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/b-16b.svg"}, mediaWidth:"180px",
    stem:`Bu levhanın bulunduğu yolda sürücü hangisini yapamaz?`,
    options:[`İzin verilen yerde aracını park etmek`, `Ok yönünde sağ şeridi izlemek`, `Kurallara uyarak öndeki aracı geçmek`, `Geri dönüp ok yönünün tersine gitmek`], correct:3,
    note:`Levha yolun tek yönlü olduğunu bildirir. Bu yolda trafik yalnızca ok yönünde akar, ters yönde gitmek ağır bir ihlaldir.` },

  { n:17, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/tt-41a.svg"}, mediaWidth:"180px",
    stem:`Şekildeki mavi zeminli levha sürücüye hangi zorunluluğu getirir?`,
    options:[`Yazılı hızın üstüne çıkmamayı`, `Yazılı hızın altına düşmemeyi`, `Yazılı kilometre boyunca durmamayı`, `Yazılı metre kadar mesafe bırakmayı`], correct:1,
    note:`Mavi daire mecburiyet bildirir. İçindeki sayı, uyulması zorunlu en az hızdır.` },

  { n:18, section:"Trafik ve Çevre",
    media:{type:"image", file:"/assets/img/isaretler/t-37.svg"}, mediaWidth:"180px",
    stem:`Şekildeki levhanın bulunduğu yolda sürücü hangisini yapmamalıdır?`,
    options:[`Direksiyonu yumuşak kullanmak`, `Takip mesafesini artırmak`, `Ani fren yapmak`, `Hızını azaltmak`], correct:2,
    note:`Levha gizli buzlanmayı bildirir. Buzlu zeminde ani fren ve sert direksiyon hareketi aracı kaydırır.` },

  { n:19, section:"Trafik ve Çevre",
    stem:`Öndeki aracı iki saniye geriden izleyen sürücü hangi kurala uymuş olur?`,
    options:[`Duraklama kuralına`, `Şerit izleme kuralına`, `Geçiş üstünlüğü kuralına`, `Takip mesafesi kuralına`], correct:3,
    note:`Takip mesafesi, aracın iki saniyede aldığı yol kadar olmalıdır. Bu, kilometre cinsinden hızın yarısı kadar metreye denk gelir.` },

  { n:20, section:"Trafik ve Çevre",
    stem:`Saatte 80 km hızla giden bir aracın sürücüsü öndeki araçla en az kaç metre mesafe bırakmalıdır?`,
    options:[`20`, `30`, `40`, `80`], correct:2,
    note:`En az takip mesafesi hızın metre cinsinden yarısıdır. 80 km/saat için bu değer 40 metredir.` },

  { n:21, section:"Trafik ve Çevre",
    stem:`Yerleşim yeri dışında kavşağa yaklaşan sürücü, dönüş için uygun şeride en geç kaç metre kala geçmiş olmalıdır?`,
    options:[`30`, `50`, `100`, `150`], correct:3,
    note:`Kavşağa yerleşim yeri dışında 150 metre, içinde 30 metre kala şerit değiştirmek yasaktır. Bu nedenle uygun şeride daha önce geçilir.` },

  { n:22, section:"Trafik ve Çevre",
    stem:`İniş eğimli yolda aracı vitesi boşa alarak kullanmanın sakıncası hangisidir?`,
    options:[`Araç yokuş aşağı yavaşlar ve motor kendiliğinden durur`, `Motor freninden yararlanılamaz ve frenler aşırı ısınır`, `Akü daha hızlı şarj olur`, `Direksiyon tamamen kilitlenir`], correct:1,
    note:`Boş viteste araç yalnızca ayak freniyle yavaşlatılır. Isınan frenler tutmaz hâle gelebilir, bu nedenle uygun viteste inilir.` },

  { n:23, section:"Trafik ve Çevre",
    stem:`Eğimli ve iki aracın geçemeyeceği kadar dar yolda karşılaşan araçlardan hangisi yol vermelidir?`,
    options:[`Çıkışta olan araç`, `Daha eski model olan araç`, `Daha hızlı olan araç`, `İnişte olan araç`], correct:3,
    note:`Yokuş yukarı duran aracın yeniden kalkması daha zordur. Bu yüzden inen sürücü çıkan araca kolaylık sağlar.` },

  { n:24, section:"Trafik ve Çevre",
    stem:`Otoyola katılacak sürücü hızını trafiğin akışına nerede uydurmalıdır?`,
    options:[`En sol şeritte`, `Gişe alanında`, `Emniyet şeridinde`, `Hızlanma şeridinde`], correct:3,
    note:`Hızlanma şeridi, otoyoldaki araçların hızına yaklaşıp güvenle katılmak için yapılmıştır. Emniyet şeridi bu amaçla kullanılamaz.` },

  { n:25, section:"Trafik ve Çevre",
    stem:`Otoyoldan çıkmak isteyen sürücü hangisini yapmalıdır?`,
    options:[`Önceden sağ şeride geçip yavaşlama şeridine girmelidir`, `Çıkışı kaçırırsa geri giderek dönmelidir`, `Sol şeritte yavaşlayıp çıkışta sağa kırmalıdır`, `Emniyet şeridinden ilerleyerek çıkmalıdır`], correct:0,
    note:`Çıkışa levhalarla önceden hazırlanılır ve yavaşlama şeridinde hız düşürülür. Çıkış kaçırılırsa bir sonraki çıkışa kadar devam edilir.` },

  { n:26, section:"Trafik ve Çevre",
    stem:`Yaya geçidi ya da kavşak hangi uzaklıktaysa yaya karşıya geçmek için burayı kullanmak zorundadır?`,
    options:[`100 metreye kadar`, `250 metreye kadar`, `500 metreye kadar`, `1000 metreye kadar`], correct:0,
    note:`Yayalar, 100 metreye kadar mesafede yaya geçidi veya kavşak varsa karşıya buradan geçmelidir.` },

  { n:27, section:"Trafik ve Çevre",
    stem:`Trafik görevlisinin kolunu dik olarak yukarı kaldırması ne anlama gelir?`,
    options:[`Bütün yönlere yol açılır`, `Bütün yönlerdeki trafik durur`, `Yalnızca sağdan gelenler geçer`, `Yalnızca yayalar hızlanır`], correct:1,
    note:`Kolun dik kaldırılması bütün yönler için dur işaretidir. Kavşağın içinde olanlar geçişini tamamlar.` },

  { n:28, section:"Trafik ve Çevre",
    stem:`Okul taşıtının "DUR" ışığı yandığında arkadan gelen sürücü ne yapmalıdır?`,
    options:[`Selektör yapıp yol istemelidir`, `Sollayarak hızla uzaklaşmalıdır`, `Korna çalarak yavaşça geçmelidir`, `Işık sönene kadar durup beklemelidir`], correct:3,
    note:`"DUR" ışığı öğrencilerin indiğini veya bindiğini gösterir. Diğer sürücüler durmak zorundadır.` },

  { n:29, section:"Trafik ve Çevre",
    stem:`Yola çıkarken sürücünün yanında bulundurması gereken belge hangisidir?`,
    options:[`Aracın satış faturası`, `Sürücü kursu sertifikası`, `Araç tescil belgesi`, `Aracın servis kitapçığı`], correct:2,
    note:`Araçta tescil belgesi ve geçerli trafik sigortası bulunmalı, sürücü de sürücü belgesini taşımalıdır.` },

  { n:30, section:"Trafik ve Çevre",
    stem:`Arızalanan araç için konulan reflektif üçgen, yerleşim yeri dışında araçtan en az kaç metre uzağa yerleştirilir?`,
    options:[`5`, `10`, `30`, `300`], correct:2,
    note:`Üçgen reflektör aracın önünden ve arkasından en az 30 metre uzağa, 150 metreden görülebilecek şekilde konur.` },

  { n:31, section:"Trafik ve Çevre",
    stem:`Aracın hızı iki katına çıkarsa fren mesafesi yaklaşık kaç katına çıkar?`,
    options:[`2`, `3`, `4`, `8`], correct:2,
    note:`Fren mesafesi hızın karesiyle orantılı artar. Hız iki katına çıktığında fren mesafesi yaklaşık dört kat uzar.` },

  { n:32, section:"Trafik ve Çevre",
    stem:`Hangisi sürücünün tepki süresini uzatır?`,
    options:[`Uykusuz olması`, `Emniyet kemeri takması`, `Koltuk başlığını ayarlaması`, `Kısa farları kullanması`], correct:0,
    note:`Yorgunluk ve uykusuzluk dikkati zayıflatır. Sürücü tehlikeyi geç fark eder ve frene geç basar.` },

  { n:33, section:"Trafik ve Çevre",
    stem:`Hususi bir otomobilin ilk muayenesinden sonraki muayeneleri kaç yılda bir yapılır?`,
    options:[`1`, `2`, `4`, `5`], correct:1,
    note:`Hususi otomobiller ilk üç yılın sonunda, ardından her iki yılda bir muayeneye girer.` },

  { n:34, section:"Trafik ve Çevre",
    stem:`Yoğun yağmurda lastikle yol arasında su tabakası oluşması sonucu lastiğin yolla temasının kesilmesine ne denir?`,
    options:[`Patinaj zinciri`, `Suda kızaklama`, `Kör nokta`, `Motor freni`], correct:1,
    note:`Hız yüksek veya lastik dişleri aşınmışsa lastik suyu dışarı atamaz ve araç suyun üzerinde kayar. Hızı düşürmek en etkili önlemdir.` },

  { n:35, section:"Trafik ve Çevre",
    stem:`Kapalı garajda motoru uzun süre çalıştırmak neden tehlikelidir?`,
    options:[`Ortamın oksijeni aşırı artar`, `Lastiklerin havası hemen boşalır`, `Yakıt deposu kendiliğinden dolar`, `Zehirli karbonmonoksit gazı birikir`], correct:3,
    note:`Egzozdaki karbonmonoksit renksiz ve kokusuzdur. Kapalı ortamda birikirse fark edilmeden zehirler.` },

  { n:36, section:"Araç Tekniği",
    stem:`Yağ filtresinin görevi hangisidir?`,
    options:[`Yağdaki kurum ve metal parçacıklarını süzmek`, `Motora giren havayı temizlemek`, `Yağ seviyesini göstergeye iletmek`, `Yağı soğuk havada ısıtmak`], correct:0,
    note:`Kirli yağ motor parçalarını aşındırır. Filtre, yağın içindeki parçacıkları tutar ve yağla birlikte değiştirilir.` },

  { n:37, section:"Araç Tekniği",
    stem:`Direksiyonda belli bir hızdan sonra titreme başlaması hangi arızayı düşündürür?`,
    options:[`Tekerlek balansının bozulmasını`, `Akünün zayıflamasını`, `Yağ filtresinin tıkanmasını`, `Far ayarının bozulmasını`], correct:0,
    note:`Balansı bozuk tekerlek dengesiz döner ve hız arttıkça titreşim direksiyona yansır.` },

  { n:38, section:"Araç Tekniği",
    stem:`Otomobil lastiklerinde yasal en az diş derinliği kaç milimetredir?`,
    options:[`0,5`, `1,6`, `4,0`, `8,0`], correct:1,
    note:`Diş derinliği 1,6 milimetrenin altına inen lastik suyu tahliye edemez ve muayeneden geçmez.` },

  { n:39, section:"Araç Tekniği",
    stem:`Hangisi pasif güvenlik sistemlerindendir?`,
    options:[`ASR`, `ESP`, `Hava yastığı`, `ABS`], correct:2,
    note:`Pasif sistemler kaza anında zararı azaltır. ABS, ESP ve ASR ise kazayı önlemeye çalışan aktif sistemlerdir.` },

  { n:40, section:"Araç Tekniği",
    stem:`Otomatik vitesli araçta park ederken vites kolu hangi konuma getirilir?`,
    options:[`P`, `R`, `D`, `N`], correct:0,
    note:`P park, R geri, N boş, D ileri sürüş konumudur. Park ederken P konumu ve el freni birlikte kullanılır.` },

  { n:41, section:"Araç Tekniği",
    stem:`Aküdeki elektrolit seviyesi azaldığında aküye hangisi eklenir?`,
    options:[`Antifriz`, `Motor yağı`, `Saf su`, `Musluk suyu`], correct:2,
    note:`Bakımı yapılabilen akülerde azalan sıvı saf suyla tamamlanır. Musluk suyundaki mineraller aküye zarar verir.` },

  { n:42, section:"Araç Tekniği",
    stem:`Hava yastığının en verimli çalışması için direksiyon nasıl tutulmalıdır?`,
    options:[`Saat 9-15 konumunda`, `Saat 12-6 konumunda`, `Avuç içiyle alttan`, `Tek elle üstten`], correct:0,
    note:`9-15 tutuşunda kollar yastığın açılma alanının dışında kalır ve direksiyona hâkimiyet yüksek olur.` },

  { n:43, section:"Araç Tekniği",
    stem:`Yanan bir sigorta değiştirilirken hangisine dikkat edilmelidir?`,
    options:[`Aynı amper değerinde sigorta takılmasına`, `Motorun çalışır durumda olmasına`, `Daha yüksek amperli sigorta takılmasına`, `Yerine tel bağlanmasına`], correct:0,
    note:`Yüksek amperli sigorta ya da tel, kısa devrede akımı kesmez ve yangına yol açabilir.` },

  { n:44, section:"Araç Tekniği",
    stem:`Fren pedalına basıldığında hangi lambalar yanar?`,
    options:[`Arkadaki kırmızı lambalar`, `Öndeki sarı lambalar`, `Arkadaki beyaz lambalar`, `Öndeki mavi lambalar`], correct:0,
    note:`Kırmızı fren lambaları arkadan geleni yavaşlama konusunda uyarır. Beyaz lamba geri vitese takıldığında yanar.` },

  { n:45, section:"Trafik Adabı",
    stem:`Trafik adabını trafik kurallarından ayıran özellik hangisidir?`,
    options:[`Yalnızca şehirler arası yolda geçerli olması`, `Sadece yayaları ilgilendirmesi`, `Gönüllü ve ahlaki bir davranış olması`, `Yalnızca para cezasıyla uygulanması`], correct:2,
    note:`Kurallar yasal zorunluluktur. Adap ise kural yazmasa bile başkalarına saygılı davranmayı gönülden benimsemektir.` },

  { n:46, section:"Trafik Adabı",
    stem:`Trafikte öfkelendiğini fark eden sürücü ilk olarak ne yapmalıdır?`,
    options:[`Karşısındaki sürücüyü durdurmalıdır`, `Sakinleşmeye çalışmalı, gerekirse uygun yerde mola vermelidir`, `Hızını artırıp öfkesi geçene kadar sol şeritte ilerlemelidir`, `Öfkesini kornayla belli etmelidir`], correct:1,
    note:`Öfke karar vermeyi bozar. Derin nefes almak ve güvenli bir yerde kısa mola vermek kaza riskini azaltır.` },

  { n:47, section:"Trafik Adabı",
    stem:`Dar bir sokakta karşılaştığı araca geri çekilerek yol veren sürücü hangi değeri sergiler?`,
    options:[`Rekabet`, `Nezaket`, `Bencillik`, `Acelecilik`], correct:1,
    note:`Hak tartışması yapmadan kolaylık göstermek nezaketin trafikteki karşılığıdır.` },

  { n:48, section:"Trafik Adabı",
    stem:`Hangisi trafikte sözsüz iletişime örnektir?`,
    options:[`Koltuğu ayarlamak`, `Yakıt almak`, `Radyo dinlemek`, `Yön ışığı vermek`], correct:3,
    note:`Işıklar, el işaretleri ve göz teması sürücünün niyetini söz kullanmadan anlatır.` },

  { n:49, section:"Trafik Adabı",
    stem:`Yağmurlu havada yol kenarında yürüyen yayaların yanından geçen sürücü nasıl davranmalıdır?`,
    options:[`Su sıçratmamak için yavaşlamalıdır`, `Çabuk geçmek için hızlanmalıdır`, `Yayaları kornayla uzaklaştırmalıdır`, `Uzun farlarını yakmalıdır`], correct:0,
    note:`Birikintiden hızla geçmek yayaları ıslatır ve zor durumda bırakır. Yavaşlamak hem saygı hem güvenlik gereğidir.` },

  { n:50, section:"Trafik Adabı",
    stem:`Yola geç çıktığı için kırmızı ışıkta geçen sürücü hakkında hangisi söylenir?`,
    options:[`Trafiğin akışına katkı sağlamıştır`, `Diğer sürücülere örnek olmuştur`, `Zamanı iyi yöneten bir sürücüdür`, `Kendi zamanını başkalarının canından üstün tutmuştur`], correct:3,
    note:`Acelecilik kural ihlaline gerekçe olamaz. Yola zamanında çıkmak hem stresi hem riski azaltır.` },

];
