// Üye e-postaları: her üye için bir UyeMail nesnesi (Durable Object) kayıt tutar ve sıradaki
// e-postanın saatinde uyanır. Gönderim Cloudflare Email Sending (env.EMAIL) ile yapılır.
//
//   Herkese        hosgeldin (üye olunca), sonuc (deneme bitince, 20 saatte en fazla bir)
//   Onay verenlere topluluk (+2 gün), calisma (+5), genel (+8), sinav (sınavdan 2 gün önce)
//
// wrangler.jsonc'deki MAIL_ACIK: "1" herkese açık, bir e-posta adresi yalnızca o üyeye açık
// (test), başka her değer kapalı. Kapalıyken hiçbir şey kaydedilmez ve gönderilmez.
import { DurableObject } from 'cloudflare:workers';
import { SABLON, KONULAR } from './mail-sablon.js';
import { isaretle, mailAdi, mailKaydi } from './mail-olcum.js';

const PROJE = 'ehliyet-52d4d';
const JWK = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const GONDEREN = { email: 'merhaba@ehliyet.digital', name: 'ehliyet.digital' };
const YANIT = 'omerlhn@gmail.com';
const SITE = 'https://ehliyet.digital';
const SAAT = 3600e3, GUN = 24 * SAAT, TR = 3 * SAAT; // Türkiye sabit UTC+3
const SERI = { topluluk: 2, calisma: 5, genel: 8 };
const ARA = 20 * SAAT, EN_COK_DENEME = 5;

const acik = (env, email) => env.MAIL_ACIK === '1' || (!!email && env.MAIL_ACIK === email);

/* ---- Kimlik: Firebase oturum belgesi (JWT) ---- */
const coz = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function kimlik(token) {
  try {
    const [b, g, imza] = String(token).split('.');
    const bas = JSON.parse(new TextDecoder().decode(coz(b)));
    const p = JSON.parse(new TextDecoder().decode(coz(g)));
    const simdi = Date.now() / 1000;
    if (bas.alg !== 'RS256' || p.aud !== PROJE || p.iss !== `https://securetoken.google.com/${PROJE}`
      || !(p.exp > simdi) || !(p.iat <= simdi + 60) || !p.sub || !p.email || p.email_verified !== true) return null;
    const { keys } = await (await fetch(JWK, { cf: { cacheTtl: 3600, cacheEverything: true } })).json();
    const jwk = keys.find((k) => k.kid === bas.kid);
    if (!jwk) return null;
    const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' };
    const anahtar = await crypto.subtle.importKey('jwk', jwk, alg, false, ['verify']);
    if (!await crypto.subtle.verify(alg, anahtar, coz(imza), new TextEncoder().encode(`${b}.${g}`))) return null;
    const adlar = String(p.name || '').trim().split(/\s+/).filter(Boolean);
    return { uid: p.sub, email: p.email, ad: (adlar.length > 1 ? adlar.slice(0, -1).join(' ') : adlar[0] || '').slice(0, 40) };
  } catch { return null; }
}

/* ---- Gelen veriyi süz ---- */
const sayi = (n, ust) => (Number.isInteger(n) && n >= 0 && n <= ust ? n : null);
function sonucSuz(d) {
  if (!d || !/^Sınav \d{1,3}$/.test(d.sinav)) return null; // konu denemeleri e-posta üretmez
  const s = { sinav: d.sinav, dogru: sayi(d.dogru, 50), yanlis: sayi(d.yanlis, 50), bos: sayi(d.bos, 50), puan: sayi(d.puan, 100), bolumler: {} };
  if ([s.dogru, s.yanlis, s.bos, s.puan].includes(null)) return null;
  s.gecti = s.puan >= 70;
  for (const ad of Object.keys(KONULAR)) {
    const b = d.bolumler?.[ad], toplam = sayi(b?.toplam, 50), dogru = sayi(b?.dogru, 50);
    if (toplam && dogru !== null && dogru <= toplam) s.bolumler[ad] = { toplam, dogru };
  }
  return s;
}
const tarihSuz = (t) => (/^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(t)) ? t : null);

const json = (veri, durum = 200) => new Response(JSON.stringify(veri), { status: durum, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

// POST /api/mail  { token, olay: giris|deneme|tarih|tercih|durum|sil, veri }
export async function mailApi(request, env) {
  if (request.method !== 'POST') return json({ hata: 'yontem' }, 405);
  let g;
  try {
    const ham = await request.text();
    if (ham.length > 8000) return json({ hata: 'boyut' }, 413);
    g = JSON.parse(ham);
  } catch { return json({ hata: 'bicim' }, 400); }
  const kim = await kimlik(g?.token);
  if (!kim) return json({ hata: 'oturum' }, 401);
  if (!env.UYE_MAIL) return json({ acik: false });
  const uye = env.UYE_MAIL.get(env.UYE_MAIL.idFromName(kim.uid));
  if (g.olay === 'sil') { await uye.sil(); return json({ tamam: true }); } // kapalıyken de silinir
  if (!acik(env, kim.email)) return json({ acik: false });
  const v = g.veri || {};
  switch (g.olay) {
    case 'giris': return json(await uye.giris(kim, v.yeni === true, v.izin === true, tarihSuz(v.sinavTarihi)));
    case 'deneme': { const s = sonucSuz(v); return json(s ? await uye.deneme(kim, s) : { tamam: true }); }
    case 'tarih': return json(await uye.tarih(kim, tarihSuz(v.sinavTarihi)));
    case 'tercih': return json(await uye.tercih(kim, v.izin === true, tarihSuz(v.sinavTarihi)));
    case 'durum': return json(await uye.durum());
    default: return json({ hata: 'olay' }, 400);
  }
}

/* ---- Çıkış sayfası: GET yalnızca sorar (posta tarayıcıları bağlantıları açar), POST durdurur ---- */
const cikisSayfa = (baslik, metin, form = '') => new Response(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${baslik}</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;background:#f4f5f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#08090a}main{max-width:420px;padding:30px 26px;border-radius:16px;background:#fff;text-align:center}h1{margin:0 0 10px;font-size:22px}p{margin:0 0 20px;line-height:1.6;color:#444}button{min-height:46px;padding:0 24px;border:0;border-radius:999px;background:#08090a;color:#fff;font:inherit;font-weight:600;cursor:pointer}a{color:#08090a}</style></head><body><main><h1>${baslik}</h1><p>${metin}</p>${form}</main></body></html>`,
  { headers: { 'Content-Type': 'text/html', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
export async function mailCikis(request, env, url) {
  const u = url.searchParams.get('u') || '', t = url.searchParams.get('t') || '';
  const gecersiz = () => cikisSayfa('Bağlantı geçersiz', 'E-posta tercihini panelde Ayarlar bölümünden değiştirebilirsin.', '<a href="/panel/?g=ayarlar">Panele git</a>');
  if (!env.UYE_MAIL || !/^[\w-]{1,128}$/.test(u) || !/^[\w-]{20,64}$/.test(t)) return gecersiz();
  if (request.method !== 'POST') return cikisSayfa('E-postaları durdur', 'Sana artık hiçbir e-posta göndermeyelim mi? Hesabın ve sonuçların silinmez.', '<form method="post"><button>Evet, durdur</button></form>');
  return await env.UYE_MAIL.get(env.UYE_MAIL.idFromName(u)).cikis(t, mailAdi(url))
    ? cikisSayfa('E-postalar durduruldu', 'Artık e-posta almayacaksın. Fikrini değiştirirsen panelde Ayarlar bölümünden yeniden açabilirsin.', '<a href="/">Siteye dön</a>') : gecersiz();
}

/* ---- Üye başına kayıt ve zamanlayıcı ---- */
export class UyeMail extends DurableObject {
  async oku() { return await this.ctx.storage.get('uye') || null; }
  async yaz(u) { await this.ctx.storage.put('uye', u); await this.kur(u); }
  taban(kim, u) {
    return { gitti: {}, hata: {}, izin: false, kapali: false, cikisToken: crypto.randomUUID(), ...u, uid: kim.uid, email: kim.email, ad: kim.ad };
  }

  async giris(kim, yeni, izin, tarih) {
    const u = this.taban(kim, await this.oku());
    if (izin) { this.izinVer(u); u.kapali = false; }
    if (tarih) u.sinavTarihi = tarih;
    if (yeni || izin) await this.yaz(u);
    if (yeni) await this.gonder('hosgeldin');
    return { tamam: true };
  }
  async deneme(kim, sonuc) {
    const u = this.taban(kim, await this.oku());
    u.sonuc = sonuc;
    await this.yaz(u);
    if (!(Date.now() - (u.gitti.sonuc || 0) < ARA)) await this.gonder('sonuc');
    return { tamam: true };
  }
  async tarih(kim, tarih) {
    const eski = await this.oku();
    if (!eski) return { tamam: true }; // onay yoksa tarih burada tutulmaz
    const u = this.taban(kim, eski);
    if (tarih !== u.sinavTarihi) { u.sinavTarihi = tarih; delete u.gitti.sinav; delete u.hata.sinav; }
    await this.yaz(u);
    return { tamam: true };
  }
  async tercih(kim, izin, tarih) {
    const u = this.taban(kim, await this.oku());
    if (izin) { this.izinVer(u); u.kapali = false; if (tarih) u.sinavTarihi = tarih; }
    else { u.izin = false; u.izinKalktiAt = Date.now(); }
    await this.yaz(u);
    return { izin: u.izin };
  }
  async durum() { return { acik: true, izin: !!(await this.oku())?.izin }; }
  async cikis(token, mail) {
    const u = await this.oku();
    if (!u || u.cikisToken !== token) return false;
    const yeni = !u.kapali;
    u.izin = false; u.kapali = true; u.izinKalktiAt = Date.now();
    await this.yaz(u);
    if (yeni && mail) await mailKaydi('mail_stop', mail);
    return true;
  }
  async sil() { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); }

  izinVer(u) { if (!u.izin) { u.izin = true; u.izinAt = Date.now(); u.izinMetni = 'v1'; } }

  // Sıradaki e-posta: { ad, zaman }. 10.00–20.00 (TR) dışına düşen saat ertelenir.
  siradaki(u, simdi = Date.now()) {
    if (!u || u.kapali) return null;
    // Hoş geldin gidemediyse yeniden denenir; onaya bağlı değildir.
    const tekrar = u.hata.hosgeldin && !u.gitti.hosgeldin ? [{ ad: 'hosgeldin', zaman: simdi }] : [];
    const sinavGunu = u.sinavTarihi ? Date.parse(u.sinavTarihi) - TR : null; // o gün 00.00 TR
    const is = tekrar;
    // Sınav günü geldiyse ya da geçtiyse seri durur.
    if (u.izin && !(sinavGunu !== null && sinavGunu <= simdi)) {
      for (const [ad, gun] of Object.entries(SERI)) if (!u.gitti[ad]) is.push({ ad, zaman: u.izinAt + gun * GUN });
      if (sinavGunu !== null && !u.gitti.sinav) is.push({ ad: 'sinav', zaman: sinavGunu - 2 * GUN + 10 * SAAT });
    }
    const son = Math.max(0, ...Object.values(u.gitti));
    const uygun = is.filter((x) => (u.hata[x.ad] || 0) < EN_COK_DENEME)
      // Sınava 2 günden az kala girilen tarihte "2 gün kaldı" yanlış olur; gönderilmez.
      .filter((x) => x.ad !== 'sinav' || simdi < sinavGunu - 2 * GUN + 24 * SAAT)
      .map((x) => {
        let z = x.zaman;
        // Aynı güne iki hatırlatma düşmesin; sınav hatırlatması beklemez.
        if (x.ad !== 'sinav') z = Math.max(z, son + ARA);
        z = Math.max(z, simdi, u.tekrarAt?.[x.ad] || 0);
        const saat = ((z + TR) % GUN) / SAAT, gunBasi = z - saat * SAAT;
        if (saat < 10) z = gunBasi + 10 * SAAT; else if (saat >= 20) z = gunBasi + 34 * SAAT;
        return { ad: x.ad, zaman: z };
      })
      // Son iki gün yalnızca sınav hatırlatmasına ayrılır.
      .filter((x) => !SERI[x.ad] || sinavGunu === null || x.zaman < sinavGunu - 2 * GUN);
    return uygun.sort((a, b) => a.zaman - b.zaman || (a.ad === 'sinav' ? -1 : 1))[0] || null;
  }
  async kur(u) {
    const s = this.siradaki(u);
    if (s) await this.ctx.storage.setAlarm(s.zaman); else await this.ctx.storage.deleteAlarm();
  }
  async alarm() {
    const u = await this.oku();
    if (!u) return;
    const s = acik(this.env, u.email) && this.siradaki(u);
    if (s && s.zaman <= Date.now() + 60e3) await this.gonder(s.ad);
    if (acik(this.env, u.email)) await this.kur(await this.oku());
    else await this.ctx.storage.setAlarm(Date.now() + GUN);
  }

  // Gönderilmiş işareti önce yazılır: aynı e-posta iki kez gitmesin. Hata olursa geri alınır.
  async gonder(ad) {
    const u = await this.oku();
    if (!u || u.kapali || (ad !== 'sonuc' && u.gitti[ad])) return;
    const onceki = u.gitti[ad];
    u.gitti[ad] = Date.now();
    await this.ctx.storage.put('uye', u);
    const cikis = `${SITE}/mail-cikis/?u=${encodeURIComponent(u.uid)}&t=${u.cikisToken}&m=${ad}`;
    const m = SABLON[ad]({ ad: u.ad, cikis, sonuc: u.sonuc });
    try {
      await this.env.EMAIL.send({
        to: u.email, from: GONDEREN, replyTo: YANIT, subject: m.konu, html: isaretle(m.html, ad), text: isaretle(m.metin, ad),
        headers: { 'List-Unsubscribe': `<${cikis}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      });
      await mailKaydi('mail_sent', ad); // hata fırlatmaz
    } catch (e) {
      console.error('E-posta gönderilemedi:', ad, e?.code, e?.message); // adres yazılmaz
      const y = await this.oku();
      if (!y) return;
      if (onceki) y.gitti[ad] = onceki; else delete y.gitti[ad];
      y.hata[ad] = (y.hata[ad] || 0) + 1;
      y.tekrarAt = { ...y.tekrarAt, [ad]: Date.now() + 2 * SAAT };
      await this.ctx.storage.put('uye', y);
    }
    const son = await this.oku();
    if (son) await this.kur(son);
  }
}
