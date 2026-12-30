// E-postaya kod göndererek giriş (şifresiz). Kodu Cloudflare Email Sending gönderir; kod doğruysa
// Firebase'e geçerli bir oturum belgesi (custom token) imzalanır. Aynı e-postayla daha önce Google
// ile açılmış hesap varsa o hesaba girilir, ikinci hesap açılmaz.
//
// Gizli değişken FIREBASE_ANAHTAR: "Firebase Authentication Admin" yetkili servis hesabının JSON
// anahtarı. Yoksa uç { hata: 'kapali' } döner. AUTH_EMULATOR yalnızca yerel testte verilir.
import { DurableObject } from 'cloudflare:workers';
import { kodMaili } from './mail-sablon.js';

export const PROJE = 'ehliyet-52d4d';
const GONDEREN = { email: 'merhaba@ehliyet.digital', name: 'ehliyet.digital' };
const YANIT = 'omerlhn@gmail.com';
const DK = 60e3, SAAT = 60 * DK, GUN = 24 * SAAT;
const OMUR = 10 * DK, ARA = 30e3, EN_COK_YANLIS = 5;
const SAATTE_ADRES = 5;   // aynı adrese
const SAATTE_IP = 30;     // mobil operatörlerde çok kişi aynı IP'yi paylaşır
const GUNDE_TOPLAM = 150; // günlük gönderim hakkının kalanı üye e-postalarına ayrılır

const json = (veri, durum = 200) => new Response(JSON.stringify(veri), { status: durum, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const epostaSuz = (e) => {
  const s = String(e || '').trim().toLowerCase();
  return s.length <= 200 && /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(s) ? s : null;
};

/* ---- Firebase ---- */
const b64 = (v) => btoa(typeof v === 'string' ? v : String.fromCharCode(...new Uint8Array(v))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function imzala(anahtar, govde) {
  const der = Uint8Array.from(atob(anahtar.private_key.replace(/-----[^-]+-----|\s/g, '')), (c) => c.charCodeAt(0));
  const k = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const simdi = Math.floor(Date.now() / 1000);
  const metin = `${b64(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid: anahtar.private_key_id }))}.${b64(JSON.stringify({ iss: anahtar.client_email, iat: simdi, exp: simdi + 3600, ...govde }))}`;
  return `${metin}.${b64(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', k, new TextEncoder().encode(metin)))}`;
}
async function iste(adres, secenek) {
  const y = await fetch(adres, { method: 'POST', ...secenek }), v = await y.json();
  if (!y.ok) throw new Error(String(v.error?.message || v.error_description || v.error || y.status).slice(0, 120));
  return v;
}
// Servis hesabı adına, yalnızca istenen izinle kısa süreli Google erişimi.
export async function googleErisim(env, scope) {
  const aud = 'https://oauth2.googleapis.com/token';
  return (await iste(aud, {
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: await imzala(JSON.parse(env.FIREBASE_ANAHTAR), { aud, scope }),
    }),
  })).access_token;
}
// { token, yeni }: adresin hesabını bulur, yoksa açar ve oturum belgesini imzalar.
async function oturumAc(env, eposta) {
  const anahtar = JSON.parse(env.FIREBASE_ANAHTAR), em = env.AUTH_EMULATOR;
  const erisim = em ? 'owner' : await googleErisim(env, 'https://www.googleapis.com/auth/cloud-platform');
  const kok = `${em ? `${em}/identitytoolkit.googleapis.com` : 'https://identitytoolkit.googleapis.com'}/v1/projects/${PROJE}/accounts`;
  const cagir = (son, veri) => iste(kok + son, { headers: { Authorization: `Bearer ${erisim}`, 'Content-Type': 'application/json' }, body: JSON.stringify(veri) });
  const bul = async () => (await cagir(':lookup', { email: [eposta] })).users?.[0];
  let u = await bul(), yeni = false;
  if (!u) {
    try { u = await cagir('', { email: eposta, emailVerified: true }); yeni = true; }
    catch (e) { u = await bul(); if (!u) throw e; } // aynı anda başka sekmede açılmış olabilir
  } else if (!u.emailVerified) await cagir(':update', { localId: u.localId, emailVerified: true });
  if (u.disabled) throw new Error('hesap kapali');
  return { yeni, token: await imzala(anahtar, { sub: anahtar.client_email, aud: 'https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit', uid: u.localId }) };
}

// POST /api/giris  { adim: 'kod', eposta }            -> { tamam }
//                  { adim: 'dogrula', eposta, kod }   -> { token, yeni }
export async function girisApi(request, env, url) {
  if (request.method !== 'POST') return json({ hata: 'yontem' }, 405);
  if (request.headers.get('Origin') !== url.origin) return json({ hata: 'kaynak' }, 403);
  if (!env.FIREBASE_ANAHTAR || !env.GIRIS_KOD) return json({ hata: 'kapali' }, 503);
  let g;
  try {
    const ham = await request.text();
    if (ham.length > 1000) return json({ hata: 'boyut' }, 413);
    g = JSON.parse(ham);
  } catch { return json({ hata: 'bicim' }, 400); }
  const eposta = epostaSuz(g?.eposta);
  if (!eposta) return json({ hata: 'eposta' }, 400);
  const nesne = (ad) => env.GIRIS_KOD.get(env.GIRIS_KOD.idFromName(ad));
  const adres = nesne(`adres:${eposta}`);

  if (g.adim === 'kod') {
    if (!await nesne(`ip:${request.headers.get('CF-Connecting-IP') || '-'}`).say(SAATTE_IP, SAAT)) return json({ hata: 'sinir' }, 429);
    const v = await adres.kodVer();
    if (v.hata) return json(v, 429);
    if (!await nesne('gun').say(GUNDE_TOPLAM, GUN)) { console.error('Giriş kodu günlük sınırı doldu'); return json({ hata: 'sinir' }, 429); }
    const m = kodMaili(v.kod);
    try { await env.EMAIL.send({ to: eposta, from: GONDEREN, replyTo: YANIT, subject: m.konu, html: m.html, text: m.metin }); }
    catch (e) {
      console.error('Giriş kodu gönderilemedi:', e?.code, e?.message); // adres yazılmaz
      await adres.gitmedi();
      return json({ hata: 'gonderilemedi' }, 502);
    }
    return json({ tamam: true });
  }
  if (g.adim === 'dogrula') {
    const s = await adres.bak(String(g.kod || '').replace(/\D/g, '').slice(0, 6));
    if (s.hata) return json(s, 400);
    try {
      const o = await oturumAc(env, eposta);
      await adres.bitir();
      return json(o);
    } catch (e) { console.error('Kodla oturum açılamadı:', e?.message); return json({ hata: 'oturum' }, 502); }
  }
  return json({ hata: 'adim' }, 400);
}

/* ---- Adres başına kod; ayrıca IP ve gün sayaçları. Kayıtlar süresi dolunca silinir. ---- */
export class GirisKod extends DurableObject {
  async kodVer() {
    const simdi = Date.now(), r = await this.ctx.storage.get('r') || { giden: [] };
    r.giden = r.giden.filter((t) => simdi - t < SAAT);
    const son = r.giden.at(-1) || 0;
    if (simdi - son < ARA) return { hata: 'bekle', sn: Math.ceil((ARA - (simdi - son)) / 1000) };
    if (r.giden.length >= SAATTE_ADRES) return { hata: 'sinir' };
    // Tekrar istenince süresi dolmamış kod aynen gider: iki mailden hangisi açılırsa açılsın çalışır.
    if (!r.kod || simdi > r.bitis || r.yanlis >= EN_COK_YANLIS) {
      const ust = 4294000000; // 1.000.000'un katı: her kod eşit olasılıkta
      let n; do { [n] = crypto.getRandomValues(new Uint32Array(1)); } while (n >= ust);
      r.kod = String(n % 1e6).padStart(6, '0'); r.yanlis = 0;
    }
    r.bitis = simdi + OMUR; r.giden.push(simdi);
    await this.ctx.storage.put('r', r);
    await this.ctx.storage.setAlarm(simdi + SAAT);
    return { kod: r.kod };
  }
  async gitmedi() { const r = await this.ctx.storage.get('r'); if (r) { r.giden.pop(); await this.ctx.storage.put('r', r); } }
  async bak(kod) {
    const r = await this.ctx.storage.get('r');
    if (!r?.kod || Date.now() > r.bitis) return { hata: 'suresi' };
    if (r.yanlis >= EN_COK_YANLIS) return { hata: 'cok' };
    if (kod === r.kod) return { tamam: true };
    r.yanlis++;
    await this.ctx.storage.put('r', r);
    return r.yanlis >= EN_COK_YANLIS ? { hata: 'cok' } : { hata: 'yanlis', kalan: EN_COK_YANLIS - r.yanlis };
  }
  async bitir() { const r = await this.ctx.storage.get('r'); if (r) { delete r.kod; await this.ctx.storage.put('r', r); } }

  async say(ust, sure) {
    const simdi = Date.now();
    let s = await this.ctx.storage.get('s');
    if (!s || simdi - s.bas > sure) { s = { n: 0, bas: simdi }; await this.ctx.storage.setAlarm(simdi + sure + DK); }
    if (s.n >= ust) return false;
    s.n++;
    await this.ctx.storage.put('s', s);
    return true;
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}
