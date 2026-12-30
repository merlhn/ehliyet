// E-posta metinleri. Her şablon { konu, html, metin } döner. Veri dışında bağımlılığı yok;
// önizleme: node tools/mail-onizleme.mjs
const SITE = 'https://ehliyet.digital';
export const KONULAR = { 'İlk Yardım': 'ilk-yardim', 'Trafik ve Çevre': 'trafik-ve-cevre', 'Araç Tekniği': 'arac-teknigi', 'Trafik Adabı': 'trafik-adabi' };
const ESIK = 0.8;

const kacis = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const selam = (ad) => (ad ? `Merhaba ${ad},` : 'Merhaba,');
const oran = (b) => b.dogru / b.toplam;

// %80'in altındaki konular, en zayıftan başlayarak.
export function zayifKonular(bolumler) {
  return Object.entries(bolumler || {}).filter(([ad, b]) => KONULAR[ad] && b.toplam && oran(b) < ESIK)
    .map(([ad, b]) => ({ ad, slug: KONULAR[ad], ...b })).sort((a, b) => oran(a) - oran(b));
}

// Parçalar: { p }, { liste: [{ b, s }] }, { dugme, href }, { baslik }, { bag, href }
function mail({ konu, ozet, baslik, ad, parcalar, neden, cikis }) {
  const html = parcalar.map((x) => {
    if (x.p) return `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#26282c">${kacis(x.p)}</p>`;
    if (x.baslik) return `<p style="margin:24px 0 10px;font-size:16px;line-height:1.4;font-weight:600;color:#08090a">${kacis(x.baslik)}</p>`;
    if (x.liste) return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;border-collapse:collapse">${x.liste.map((l) =>
      `<tr><td style="padding:11px 0;border-top:1px solid #ececec;font-size:15px;line-height:1.5;color:#26282c">${l.href ? `<a href="${l.href}" style="color:#08090a;font-weight:600">${kacis(l.b)}</a>` : `<b style="color:#08090a">${kacis(l.b)}</b>`}${l.s ? `<br><span style="color:#5c6167">${kacis(l.s)}</span>` : ''}</td>${l.sag ? `<td align="right" style="padding:11px 0;border-top:1px solid #ececec;font-size:15px;color:#26282c;white-space:nowrap">${kacis(l.sag)}</td>` : ''}</tr>`).join('')}</table>`;
    if (x.dugme) return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 22px"><tr><td style="border-radius:999px;background:#08090a"><a href="${x.href}" style="display:inline-block;padding:14px 26px;font-size:16px;font-weight:600;color:#ffffff;text-decoration:none">${kacis(x.dugme)}</a></td></tr></table>`;
    return `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#26282c">${kacis(x.once || '')} <a href="${x.href}" style="color:#08090a;font-weight:600">${kacis(x.bag)}</a></p>`;
  }).join('\n');
  const metin = parcalar.map((x) => x.p || x.baslik
    || (x.liste && x.liste.map((l) => `- ${l.b}${l.sag ? `: ${l.sag}` : ''}${l.s ? ` (${l.s})` : ''}${l.href ? ` ${l.href}` : ''}`).join('\n'))
    || (x.dugme ? `${x.dugme}: ${x.href}` : `${x.once || ''} ${x.bag}: ${x.href}`.trim())).join('\n\n');
  return {
    konu,
    html: `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${kacis(konu)}</title></head>
<body style="margin:0;padding:0;background:#f4f5f6">
<div style="display:none;max-height:0;overflow:hidden">${kacis(ozet)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f6"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif">
<tr><td style="padding:26px 26px 0;font-size:15px;font-weight:600"><a href="${SITE}/" style="color:#08090a;text-decoration:none">ehliyet.digital</a></td></tr>
<tr><td style="padding:22px 26px 14px">
<h1 style="margin:0 0 18px;font-size:25px;line-height:1.25;letter-spacing:-.02em;color:#08090a">${kacis(baslik)}</h1>
<p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#26282c">${kacis(selam(ad))}</p>
${html}
</td></tr>
<tr><td style="padding:18px 26px 24px;border-top:1px solid #ececec;font-size:12.5px;line-height:1.6;color:#5c6167">${kacis(neden)}<br>Gönderen: ehliyet.digital, Ömer İlhan · <a href="${SITE}/gizlilik/" style="color:#5c6167">Gizlilik</a> · <a href="${cikis}" style="color:#5c6167">E-postaları durdur</a></td></tr>
</table></td></tr></table></body></html>`,
    metin: `${baslik}\n\n${selam(ad)}\n\n${metin}\n\n--\n${neden}\nGönderen: ehliyet.digital, Ömer İlhan\nE-postaları durdur: ${cikis}\n`,
  };
}

const IZINLI = 'Çalışma hatırlatmaları ve duyurular için onay verdiğin için bu e-postayı alıyorsun.';
const calis = (k) => ({ b: k.ad, href: `${SITE}/dersler/${k.slug}/`, s: 'Ders notlarını aç', sag: `${k.toplam} soruda ${k.dogru} doğru` });
const konuDenemesi = (k) => ({ dugme: `${k.ad}: 10 soru çöz`, href: `${SITE}/panel/konu-denemesi/?k=${k.slug}&n=10` });

export const SABLON = {
  hosgeldin: ({ ad, cikis }) => mail({
    ad, cikis, konu: 'ehliyet.digital\'e hoş geldin', baslik: 'Hoş geldin',
    ozet: 'Hesabın açıldı. İlk adım: 50 soruluk deneme sınavı.',
    parcalar: [
      { p: 'Hesabın açıldı. Bundan sonra çözdüğün denemeler ve konu konu başarın panelinde saklanır.' },
      { p: 'Başlamanın en kolay yolu bir deneme çözmek. Sonuçta hangi konuya çalışman gerektiğini görürsün.' },
      { dugme: 'Deneme sınavı çöz', href: `${SITE}/panel/?g=sinavlar` },
      { baslik: 'Hesabında neler var?' },
      { liste: [
        { b: 'Deneme sınavları', href: `${SITE}/panel/?g=sinavlar`, s: '50 soru, 45 dakika. Gerçek sınavla aynı düzen.' },
        { b: 'Ders notları', href: `${SITE}/dersler/`, s: 'Dört dersin konuları, kısa anlatımla.' },
        { b: 'Hap bilgiler', href: `${SITE}/hap-bilgiler/`, s: 'Sınavdan önce son tekrar için.' },
      ] },
      { once: 'Diğer adaylarla tanışmak ve soru sormak istersen:', bag: 'WhatsApp topluluğu', href: `${SITE}/topluluk` },
    ],
    neden: 'ehliyet.digital\'e üye olduğun için bu e-postayı alıyorsun.',
  }),

  sonuc: ({ ad, cikis, sonuc }) => {
    const z = zayifKonular(sonuc.bolumler).slice(0, 2);
    return mail({
      ad, cikis, konu: z.length ? `${sonuc.sinav} sonucun ${sonuc.puan} puan: sırada ${z[0].ad} var` : `${sonuc.sinav} sonucun: ${sonuc.puan} puan`,
      baslik: `${sonuc.sinav}: ${sonuc.puan} puan`,
      ozet: z.length ? `Çalışman gereken konu: ${z.map((k) => k.ad).join(' ve ')}.` : 'Bütün konularda iyisin.',
      parcalar: [
        { p: `${sonuc.dogru} doğru, ${sonuc.yanlis} yanlış, ${sonuc.bos} boş. ${sonuc.gecti ? 'Bu sonuçla sınavı geçerdin.' : 'Geçmek için 70 puan, yani 35 doğru gerekiyor.'}` },
        ...(z.length
          ? [{ baslik: z.length > 1 ? 'Önce bu iki konuya çalış' : 'Önce bu konuya çalış' }, { liste: z.map(calis) },
            { p: 'Ders notunu oku, sonra 10 soruyla kendini dene.' }, konuDenemesi(z[0])]
          : [{ p: 'Bütün konularda en az yüzde 80 doğru yaptın. Sıradaki denemeyle devam edebilirsin.' }, { dugme: 'Sıradaki denemeyi seç', href: `${SITE}/panel/?g=sinavlar` }]),
      ],
      neden: 'Hesabınla deneme sınavı bitirdiğin için bu e-postayı alıyorsun. Günde en fazla bir sonuç e-postası göndeririz.',
    });
  },

  topluluk: ({ ad, cikis }) => mail({
    ad, cikis, konu: 'Sınava birlikte hazırlanalım', baslik: 'Sınava birlikte hazırlanalım',
    ozet: 'WhatsApp topluluğumuzda diğer adaylarla tanış.',
    parcalar: [
      { p: 'Ehliyet sınavına hazırlananlar için bir WhatsApp topluluğumuz var. Takıldığın soruyu sorabilir, senin gibi hazırlananlarla tanışabilirsin.' },
      { dugme: 'Topluluğa katıl', href: `${SITE}/topluluk` },
      { p: 'Ücretsiz.' },
    ],
    neden: IZINLI,
  }),

  calisma: ({ ad, cikis, sonuc }) => {
    const z = sonuc && zayifKonular(sonuc.bolumler)[0];
    if (!sonuc) return mail({
      ad, cikis, konu: 'İlk denemen seni bekliyor', baslik: 'İlk denemeni çöz',
      ozet: '45 dakikada hangi konuya çalışman gerektiğini gör.',
      parcalar: [
        { p: 'Henüz deneme çözmedin. Bir deneme 45 dakika sürer; bitince hangi konuda eksiğin olduğunu görürsün.' },
        { p: 'Hazır hissetmeyi bekleme. İlk denemenin amacı geçmek değil, nereden başlayacağını bulmak.' },
        { dugme: 'Deneme sınavına başla', href: `${SITE}/panel/?g=sinavlar` },
      ],
      neden: IZINLI,
    });
    return mail({
      ad, cikis, konu: z ? `Bugün ${z.ad} çalış` : 'Yeni bir deneme zamanı', baslik: z ? `Bugün ${z.ad} çalış` : 'Yeni bir deneme zamanı',
      ozet: z ? 'Son denemende en çok bu konuda zorlandın.' : 'Son denemende bütün konularda iyiydin.',
      parcalar: z
        ? [{ p: 'Son denemende en çok bu konuda zorlandın:' }, { liste: [calis(z)] }, { p: 'Önce ders notuna göz at, sonra 10 soru çöz. Ardından yeni bir denemeyle farkı gör.' }, konuDenemesi(z),
          { once: 'Konu tamamsa:', bag: 'yeni deneme çöz', href: `${SITE}/panel/?g=sinavlar` }]
        : [{ p: `Son denemende ${sonuc.puan} puan aldın ve bütün konularda iyiydin. Yeni bir denemeyle bunu pekiştir.` }, { dugme: 'Yeni deneme çöz', href: `${SITE}/panel/?g=sinavlar` }],
      neden: IZINLI,
    });
  },

  genel: ({ ad, cikis }) => mail({
    ad, cikis, konu: 'ehliyet.digital\'de işine yarayacak sayfalar', baslik: 'Sınavdan ehliyete kadar yanında',
    ozet: 'Ücretler, sınav tarihleri, direksiyon sınavı ve daha fazlası.',
    parcalar: [
      { p: 'ehliyet.digital\'de deneme sınavlarından fazlası var. En çok işine yarayacak sayfalar:' },
      { liste: [
        { b: 'Sınav konuları', href: `${SITE}/ehliyet-sinav-konulari/`, s: 'Hangi dersten kaç soru çıkıyor?' },
        { b: 'Trafik işaretleri', href: `${SITE}/trafik-isaretleri/`, s: 'İşaretler ve anlamları.' },
        { b: 'Sınav tarihleri', href: `${SITE}/ehliyet-sinav-tarihleri/`, s: 'Sınava ne zaman girebilirsin?' },
        { b: 'Direksiyon sınavı', href: `${SITE}/direksiyon-sinavi/`, s: 'Sınavda neye bakılıyor?' },
        { b: 'Ehliyet fiyatları', href: `${SITE}/ehliyet-fiyatlari/`, s: 'Harç, kurs ve sınav ücretleri. Toplamı hesapla.' },
      ] },
      { dugme: 'Paneline git', href: `${SITE}/panel/` },
      { p: 'Eksik bulduğun ya da beğenmediğin bir şey varsa bu e-postayı yanıtla, okuyoruz.' },
    ],
    neden: IZINLI,
  }),

  sinav: ({ ad, cikis, sonuc }) => {
    const z = sonuc && zayifKonular(sonuc.bolumler)[0];
    return mail({
      ad, cikis, konu: 'Sınavına 2 gün kaldı', baslik: 'Sınavına 2 gün kaldı',
      ozet: 'Son tekrar için kısa bir plan.',
      parcalar: [
        { p: 'Yeni konu öğrenmeye çalışma, bildiklerini tazele. Sana kısa bir plan:' },
        { liste: [
          { b: '1. Hap bilgileri oku', href: `${SITE}/hap-bilgiler/`, s: 'Kısa ve sınava dönük.' },
          ...(z ? [{ b: `2. ${z.ad} notlarına bak`, href: `${SITE}/dersler/${z.slug}/`, s: 'Son denemende en zayıf konun buydu.' }] : [{ b: '2. Trafik işaretlerine bak', href: `${SITE}/trafik-isaretleri/`, s: 'Karıştırdıklarını tekrar et.' }]),
          { b: '3. Bir deneme daha çöz', href: `${SITE}/panel/?g=sinavlar`, s: 'Süreyi gerçek sınavdaki gibi tut.' },
        ] },
        { dugme: 'Hap bilgileri aç', href: `${SITE}/hap-bilgiler/` },
        { p: 'Kimliğini yanına almayı unutma. Başarılar!' },
      ],
      neden: 'Sınav tarihini girip hatırlatmalara onay verdiğin için bu e-postayı alıyorsun.',
    });
  },
};

// Giriş kodu (worker/giris.js). Kod konuda da yazar: bildirimden okunur, maili açmak gerekmez.
export const kodMaili = (kod) => ({
  konu: `Giriş kodun: ${kod}`,
  html: `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Giriş kodun</title></head>
<body style="margin:0;padding:0;background:#f4f5f6">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f6"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif">
<tr><td style="padding:26px 26px 0;font-size:15px;font-weight:600;color:#08090a">ehliyet.digital</td></tr>
<tr><td style="padding:22px 26px 22px"><p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#26282c">Giriş kodun:</p>
<p style="margin:0 0 16px;padding:16px;border-radius:12px;background:#f4f5f6;text-align:center;font-size:32px;font-weight:700;letter-spacing:.2em;color:#08090a">${kod}</p>
<p style="margin:0;font-size:15px;line-height:1.6;color:#26282c">Kodu ehliyet.digital'de açık olan sayfaya yaz. 10 dakika geçerlidir.</p></td></tr>
<tr><td style="padding:18px 26px 24px;border-top:1px solid #ececec;font-size:12.5px;line-height:1.6;color:#5c6167">Bu kodu sen istemediysen e-postayı yok sayabilirsin. Kodu kimseyle paylaşma.<br><a href="${SITE}/gizlilik/" style="color:#5c6167">Gizlilik</a></td></tr>
</table></td></tr></table></body></html>`,
  metin: `Giriş kodun: ${kod}\n\nKodu ehliyet.digital'de açık olan sayfaya yaz. 10 dakika geçerlidir.\n\nBu kodu sen istemediysen e-postayı yok sayabilirsin. Kodu kimseyle paylaşma.\n`,
});
