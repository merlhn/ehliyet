// E-posta ölçümü (dashboard › E-posta analytics). Kayıtlarda yalnızca mailin adı, gün ve
// sunucu saati vardır; adres ya da üye kimliği yazılmaz.
//
//   mail_sent      gönderildi          (worker/mail.js)
//   mail_click     siteye gelindi      (assets/js/mail-gelis.js)
//   mail_topluluk  WhatsApp'a gidildi  (/topluluk yönlendirmesi)
//   mail_stop      e-postalar durduruldu (/mail-cikis/)
//   mail_login     gelen kişi girişli   (assets/js/firebase.js; yalnızca bu kayıt üyeye bağlıdır)
export const MAILLER = ['hosgeldin', 'sonuc', 'topluluk', 'calisma', 'genel', 'sinav'];
const KOK = 'projects/ehliyet-52d4d/databases/(default)/documents';

export const mailAdi = (url) => { const m = url.searchParams.get('m'); return MAILLER.includes(m) ? m : null; };

// Site bağlantılarına ?m=<mail> ekler. Çıkış bağlantısı kendi parametresini taşır, ona dokunulmaz.
export const isaretle = (metin, mail) => metin.replace(/https:\/\/ehliyet\.digital(?!\/mail-cikis)(\/[\w\-/]*)(\?[\w\-=&%]*)?/g,
  (_, yol, sorgu) => `https://ehliyet.digital${yol}${sorgu ? sorgu + '&' : '?'}m=${mail}`);

// Kayıt yazılamazsa e-posta ya da yönlendirme bundan etkilenmez.
export async function mailKaydi(ad, mail) {
  try {
    const no = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
    const gun = new Date(Date.now() + 108e5).toISOString().slice(0, 10); // Türkiye günü
    const y = await fetch(`https://firestore.googleapis.com/v1/${KOK}:commit`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(5000),
      body: JSON.stringify({ writes: [{
        update: { name: `${KOK}/events/${ad}_${no}`, fields: { ad: { stringValue: ad }, mail: { stringValue: mail }, gun: { stringValue: gun } } },
        updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false },
      }] }),
    });
    if (!y.ok) console.error('Mail kaydı yazılamadı:', ad, mail, y.status);
  } catch (e) { console.error('Mail kaydı yazılamadı:', ad, mail, e?.message); }
}
