# ehliyet.digital

**Türkiye ehliyet (sürücü belgesi) sınavına ücretsiz hazırlık platformu.**

MEB MTSK müfredatına uygun 50 ders notu, 80 hap bilgi, 500 soru (200 çıkmış + 300 özgün) ve gerçek formatta 10 deneme sınavı. Reklamsız, açık kaynak.

🌐 **Site:** [ehliyet.digital](https://ehliyet.digital)
📄 **LLM dizini:** [llms.txt](https://ehliyet.digital/llms.txt) · [llms-full.txt](https://ehliyet.digital/llms-full.txt)
🔌 **MCP:** [`mcp/`](mcp/) klasöründen yerelde çalışır · [MCP Market](https://mcpmarket.com/server/ehliyet-digital)

---

## Ne içerir?

| İçerik | Adet | Açıklama |
|--------|------|----------|
| Ders notları | 50 | 4 kategoride sınav odaklı konu anlatımı |
| Hap bilgiler | 80 | Tek cümlelik ezberlenecek kurallar |
| Atomik özetler | ~630 | Her ders sayfasında makine-okunur bilgi satırları |
| Çıkmış sorular | 200 | Sınav 1-4: çıkmış MTSK soruları + cevaplar |
| Özgün sorular | 300 | Sınav 5-10: kendi hazırladığımız, hepsi açıklamalı sorular; [cevaplı testler](https://ehliyet.digital/ehliyet-sinav-sorulari/) olarak herkese açık |
| Bireysel soru sayfaları | 182 | Her soru kendi URL'inde, cevap + açıklama ile |
| Bireysel hap bilgi sayfaları | 80 | Her hap bilgi kendi URL'inde, bağlam + ilgili ders ile |
| Oynayarak öğren | 138 levha + 70 bilgi sorusu | Uçan arabalı bilgi yarışması: doğru cevap arabayı havada tutar, yanlış cevapta ya da süre dolunca araba düşer |
| Rehber sayfalar | — | Trafik işaretleri, ehliyet sınıfları, 2026-2027 ücretleri ve harçları, sınav tarihleri ve sonucu, ehliyet yenileme, dijital ehliyet, gerekli belgeler, direksiyon sınavı, yaş ve puan hesaplama |

Sınav 1 [kayıt olmadan denenebilir](https://ehliyet.digital/deneme-sinavi/); diğer sınavlar ve konu denemesi ücretsiz üyelik ister.

### Oynayarak öğren

Sayfaların sağ kenarındaki "Oynayarak öğren" düğmesi tam ekran bir oyun açar; [ehliyet.digital/#oyun](https://ehliyet.digital/#oyun) adresi de doğrudan oyunu başlatır. Kayıt gerekmez.

- Sırayla bir bilgi sorusu ve bir trafik levhası gelir; her soruda 4 şık ve 5 saniye vardır
- Doğru cevap arabayı uçurmaya devam eder; yanlış cevapta ya da süre dolduğunda araba düşer ve doğru cevap gösterilir
- En iyi skor tarayıcıda saklanır; skor paylaşılabilir

### Üye paneli

- **Ana Sayfa:** sıradaki adım, puan grafiği ve son sınavların ders bazında sonuçları
- **Deneme Sınavı:** 10 deneme ve derse göre konu denemesi
- **Sınav Sonuçları:** her sınavın yanlışları ve çalışılması gereken konular; altta bütün sınavlara göre genel konu listesi
- **Ders Notları:** ders performansı ve 50 ders
- **Hap Bilgiler:** sınavdan önce hızlı tekrar

### Ders kategorileri

| Kategori | Konu sayısı | Sınav dağılımı |
|----------|-------------|----------------|
| İlk Yardım | 12 | 12 soru (%24) |
| Trafik ve Çevre Bilgisi | 18 | 23 soru (%46) |
| Araç Tekniği (Motor) | 15 | 9 soru (%18) |
| Trafik Adabı | 5 | 6 soru (%12) |

### Sınav formatı

- 50 soru, 45 dakika
- Her doğru cevap 2 puan, yanlış doğruyu götürmez
- Geçme notu: 70 puan (en az 35 doğru)

---

## API

Ders özetlerine, hap bilgilere ve 200 çıkmış soruya programatik erişim — CORS açık, kimlik doğrulama yok.

### REST API (Cloudflare Worker)

```bash
# 5 rastgele İlk Yardım sorusu
curl "https://ehliyet.digital/api/questions?section=ilk_yardim&count=5"

# Trafik ve Çevre hap bilgileri
curl "https://ehliyet.digital/api/quick-facts?section=trafik_ve_cevre"

# 50 soruluk deneme sınavı (gerçek dağılımla)
curl "https://ehliyet.digital/api/mock-exam"

# Fren sistemi ders özeti
curl "https://ehliyet.digital/api/lesson-summary?section=arac_teknigi&topic=fren"
```

**Endpoint'ler:**

| Endpoint | Parametreler | Açıklama |
|----------|-------------|----------|
| `/api/questions` | `section`, `count` | Rastgele soru döner (varsayılan 10, en fazla 50) |
| `/api/quick-facts` | `section` | Hap bilgiler |
| `/api/mock-exam` | — | 50 soruluk tam deneme |
| `/api/lesson-summary` | `section`, `topic` | Ders atomik özeti |

`section` değerleri: `ilk_yardim`, `trafik_ve_cevre`, `arac_teknigi`, `trafik_adabi`, `all`

### Örnek yanıt

```json
{
  "count": 1,
  "section": "ilk_yardim",
  "source": "ehliyet.digital",
  "questions": [
    {
      "id": "sinav1-q02",
      "exam": "Sınav 1",
      "section": "İlk Yardım",
      "stem": "Yetişkinlerde temel yaşam desteği ile ilgili uygulamalardan hangisi doğrudur?",
      "options": [
        "A) Göğüs kemiği 3 cm aşağı inecek şekilde bası yapılması",
        "B) Temel yaşam desteğine yapay solunum ile başlanması",
        "C) 30 kalp masajı, 2 yapay solunum şeklinde uygulanması",
        "D) Kalp masajı hızının dakikada 30 bası olacak şekilde ayarlanması"
      ],
      "correct_index": 2,
      "correct_letter": "C",
      "correct_text": "30 kalp masajı, 2 yapay solunum şeklinde uygulanması",
      "has_image": false
    }
  ]
}
```

---

## MCP Sunucusu

AI agent'lar Model Context Protocol ile bağlanabilir. Sunucu kendi bilgisayarında çalışır.

**Kurulum:**
```bash
cd mcp
pip install -r requirements.txt
python server.py          # stdio (Claude Desktop/Code)
python server.py --http   # HTTP: http://localhost:8080/mcp (SSE: /sse)
```

**Claude Desktop yapılandırması:**
```json
{
  "mcpServers": {
    "ehliyet-digital": {
      "command": "python",
      "args": ["/tam/yol/ehliyet/mcp/server.py"]
    }
  }
}
```

**Araçlar:**

| Araç | Açıklama |
|------|----------|
| `get_practice_questions(section, count)` | Rastgele soru döner |
| `get_quick_facts(section)` | Hap bilgiler |
| `generate_mock_exam()` | 50 soruluk deneme sınavı |
| `get_lesson_summary(section, topic)` | Ders atomik özeti |
| `explain_answer(question_id)` | Soru açıklaması + ilgili dersler |

---

## Veri dosyaları

Makine-okunur JSON formatında:

| Dosya | İçerik |
|-------|--------|
| [`mcp/data/questions.json`](mcp/data/questions.json) | 200 soru (4 sınav) |
| [`mcp/data/quick-facts.json`](mcp/data/quick-facts.json) | 80 hap bilgi |
| [`mcp/data/lesson-summaries.json`](mcp/data/lesson-summaries.json) | 50 ders, ~630 atomik bilgi |

---

## Teknoloji

- **Frontend:** Statik HTML/CSS/JS — build adımı yok; sayfalar `tools/` altındaki Python scriptleriyle üretilir
- **Hosting:** Cloudflare Workers (site ve REST API)
- **Yayın:** `main`'e gönderilen her değişiklik Cloudflare Workers Builds ile otomatik yayınlanır (`npx wrangler@4.142.0 deploy`)
- **Giriş:** Firebase Auth ile Google, Apple ya da e-postaya gelen tek kullanımlık kod (`worker/giris.js`; `FIREBASE_ANAHTAR` gizli değişkenini ister). E-posta yalnızca bu kod için gönderilir
- **Veritabanı:** Firestore: üye profili, sınav sonuçları, geri bildirimler, giriş ve üyelik kayıtları, kimliksiz oyun sayaçları. Erişim kuralları `firestore.rules` dosyasında
- **Analytics:** GA4, yalnızca sayfa görüntüleme (özel event yok); dashboard günlük trafiği GA4 Data API'den okur (`worker/trafik.js`). Oyun için dört kimliksiz sayaç (tıklama, round başlatma, round bitirme, cevaplanan soru) Firestore'a yazılır ve dashboard'un Game analytics bölümünde görünür

---

## Yerelde çalıştırma

```bash
python3 -m http.server 8000
# http://localhost:8000
```

---

## Proje yapısı

```
├── index.html                  Ana sayfa
├── dersler/                    50 ders notu (4 kategori)
├── hap-bilgiler/               80 hap bilgi (4 kategori)
├── ehliyet-sinav-sorulari/     Örnek sorular, konu bazlı soru dizinleri ve cevaplı testler (test-5 … test-10)
├── soru/                       182 bireysel soru sayfası
├── deneme-sinavi/              Herkese açık deneme sınavı (yalnız Sınav 1)
├── trafik-isaretleri/          Trafik işaretleri ve anlamları (4 grup)
├── ehliyet-sinav-konulari/     Sınav konuları ve ders dağılımı
├── ehliyet-sinav-tarihleri/    Sınav tarihleri ve süreler
├── ehliyet-sinav-sonucu/       Sınav sonucunu öğrenme
├── ehliyet-nasil-alinir/       Adım adım ehliyet alma rehberi
├── ehliyet-siniflari/          Ehliyet sınıfları (A1, A2, B, C, motor, otomatik)
├── ehliyet-icin-gerekli-belgeler/   Kurs kaydı ve başvuru belgeleri
├── ehliyet-yas-hesaplama/      Yaş hesaplama
├── ehliyet-sinavi-puan-hesaplama/   Puan hesaplama
├── ehliyet-fiyatlari/          2026-2027 ehliyet fiyatları ve maliyet hesaplayıcı
├── direksiyon-sinavi/          Direksiyon sınavı rehberi
├── direksiyon-sinavi-ucreti/   Direksiyon sınavı ücreti
├── surucu-kursu-fiyatlari/     Sürücü kursu fiyatları
├── ehliyet-harci/              Ehliyet harcı
├── agir-vasita-ehliyet-fiyatlari/   C, CE ve D sınıfı fiyatları
├── ehliyet-yenileme/           Ehliyet yenileme rehberi
├── ehliyet-yenileme-ucreti/    Ehliyet yenileme ücreti
├── dijital-ehliyet/            Dijital ehliyet
├── panel/                      Üyelere açık alan (panel, Sınav 1-10, konu denemesi)
├── api/                        REST API (worker/index.js çalıştırır)
├── worker/                     Cloudflare Worker: yönlendirmeler, API, giriş kodu, yönetim ekranı
├── wrangler.jsonc              Cloudflare yayın ayarları
├── firestore.rules             Firestore erişim kuralları
├── mcp/                        MCP sunucusu + veri dosyaları
├── assets/css/tasarim.css      Ortak tasarım dili
├── assets/data/soru-konu.json  500 sorunun ders konusu eşlemesi (çalışma önerileri buradan gelir)
├── assets/data/oyun.json       Oyunun levhaları ve bilgi soruları (tools/oyun-uret.py yazar)
├── assets/js/oyun.js           Oynayarak öğren oyunu
├── assets/js/mobile-nav.js     Mobil menü ve "Oynayarak öğren" düğmesi
├── assets/js/questions-*.js    Soru bankaları (1-4 çıkmış, 5-10 kendi hazırladığımız)
├── assets/js/panel-menu.js     Panelin yan ve alt menüsü
├── assets/js/sinav-kayit.js    Süren sınavı 24 saat saklar
├── assets/js/sonraki-adim.js   Sonuç ekranı ve panelde tek sonraki adım + sınav tarihi sorusu
├── assets/js/feedback.js       Geri bildirim ve değerlendirme pencereleri
├── tools/                      Üretici scriptler
│   ├── schema-uret.py          JSON-LD yapısal veri
│   ├── sitemap-uret.py         sitemap.xml
│   ├── llms-uret.py            llms-full.txt
│   ├── feed-uret.py            RSS feed + discovery link
│   ├── soru-sayfa-uret.py      Bireysel soru sayfaları
│   ├── hap-sayfa-uret.py       Bireysel hap bilgi sayfaları
│   ├── konu-sayfa-uret.py      Konu bazlı soru dizini sayfaları
│   ├── deneme-uret.py          Herkese açık deneme sınavı sayfası
│   ├── konu-deneme-uret.py     Panel konu denemesi sayfası
│   ├── konu-listesi-uret.py    Konu listeleri ve ders özetleri (sınav konuları, ders hub'ları; lessons-nav.js'ten)
│   ├── yil-guncelle.py         1 Ocak'ta başlıklardaki yılı yeniler (ücret sayfaları --veri ile)
│   ├── soru-kontrol.py         Soru bankalarını yayından önce denetler (dağılım, seçenek, açıklama, benzerlik)
│   ├── test-sayfa-uret.py      Kendi hazırladığımız testlerin herkese açık ve panel sayfaları
│   ├── soru-banka/             Kendi hazırladığımız sınavların kaynağı (sinav-5-6.py, sinav-7-10.py → questions-5…10.js)
│   ├── bilgi-sayfa-uret.py     Bilgi sayfaları: ücretler, harç, yenileme, sınav tarihleri, ehliyet sınıfları, belgeler, hesaplamalar
│   ├── mini-test-ekle.py       Ders, hap, soru ve konu sayfalarına 5 soruluk mini test (sayfa üreticilerinden sonra, banner-ekle'den önce)
│   ├── footer-ekle.py          Bütün sayfaların footer'ı; bağlantılar yalnızca burada değişir (banner-ekle ile birlikte, en sonda)
│   ├── menu-ekle.py            Üst menüdeki "Deneme Sınavı" bağlantısı (footer-ekle'den sonra, banner-ekle'den önce)
│   ├── banner-ekle.py          Header üstü deneme sınavı banner'ı (tasarim-ekle'den önce)
│   ├── tasarim-ekle.py         Ortak tasarım dili (assets/css/tasarim.css), ikonlu ve sayılı üst menü (zincirin en sonunda çalışır)
│   ├── oyun-uret.py            Oyunun soru ve levha verisi (assets/data/oyun.json)
│   ├── atomik-ekle.py          Ders atomik özetleri
│   ├── cevap-ac.py             Soru cevaplarını HTML'e taşı
│   ├── html-kontrol.py         HTML hatalarını yayından önce yakalar
│   ├── index-kontrol.py        Giriş gerektiren sayfaların indekslenmediğini doğrular
│   ├── indexnow.py             Değişen sayfaları Bing/IndexNow'a bildir
│   ├── og-gorsel-uret.py       Paylaşım görseli (og-image.png)
│   ├── favicon-uret.py         Favicon seti
│   └── mcp-veri-uret.py        MCP JSON veri dosyaları
├── llms.txt                    AI/LLM site dizini
├── llms-full.txt               Detaylı içerik dizini
├── feed.xml                    RSS feed
├── sitemap.xml                 370 URL
├── robots.txt                  AI tarayıcıları açık
└── 404.html                    Özel hata sayfası
```

---

## İçerik kaynakları

- MEB Motorlu Taşıt Sürücüleri Kursu (MTSK) müfredatı
- 2918 sayılı Karayolları Trafik Kanunu ve ilgili yönetmelikler
- Türkiye Kızılay Derneği ilk yardım eğitim materyalleri
- MTSK sınavlarında çıkmış sorular (Sınav 1-4)
- ehliyet.digital'in hazırladığı özgün sorular (Sınav 5-10)

---

## Lisans

Bu proje [MIT lisansı](LICENSE) ile yayınlanmıştır. İçerikler MEB MTSK müfredatından derlenmiştir.

---

## İletişim

- **Site:** [ehliyet.digital](https://ehliyet.digital)
- **Hakkında:** [ehliyet.digital/hakkinda](https://ehliyet.digital/hakkinda/)
- **GitHub:** [github.com/merlhn/ehliyet](https://github.com/merlhn/ehliyet)
- **MCP Market:** [mcpmarket.com/server/ehliyet-digital](https://mcpmarket.com/server/ehliyet-digital)
- **MCP Registry:** `io.github.merlhn/ehliyet-digital`
