// Dashboard'un trafik verisi: Google Analytics'teki günlük aktif kullanıcı sayısı.
// GET dashboard.ehliyet.digital/api/trafik?bas=YYYY-AA-GG  ->  { gunler: { 'YYYY-AA-GG': sayı } }
// Yalnızca site sahibinin Google oturumuna cevap verir. FIREBASE_ANAHTAR'daki servis hesabı Analytics'te
// "Viewer" olmalı, projesinde Google Analytics Data API açık olmalı.
import { googleErisim, PROJE } from './giris.js';

const MULK = '546103768', SAHIP = 'omerlhn@gmail.com';
const JWK = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const json = (veri, durum = 200) => Response.json(veri, { status: durum, headers: { 'Cache-Control': 'no-store' } });
const coz = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const nesne = (s) => JSON.parse(new TextDecoder().decode(coz(s)));

// Firebase oturum belgesi: imza, süre, proje ve hesap (firestore.rules'taki sahip() ile aynı koşul).
export async function sahipMi(belge) {
  try {
    const [b, g, imza] = belge.split('.'), bas = nesne(b), v = nesne(g), simdi = Date.now() / 1000;
    if (bas.alg !== 'RS256' || v.aud !== PROJE || v.iss !== `https://securetoken.google.com/${PROJE}` || !(v.exp > simdi) || !(v.iat <= simdi + 60)) return false;
    if (v.email !== SAHIP || v.email_verified !== true || v.firebase?.sign_in_provider !== 'google.com') return false;
    const anahtar = (await (await fetch(JWK, { cf: { cacheTtl: 3600 } })).json()).keys.find((k) => k.kid === bas.kid);
    if (!anahtar) return false;
    const k = await crypto.subtle.importKey('jwk', anahtar, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', k, coz(imza), new TextEncoder().encode(`${b}.${g}`));
  } catch { return false; }
}

export async function trafikApi(request, env, url) {
  if (request.method !== 'GET') return json({ hata: 'yontem' }, 405);
  if (!await sahipMi((request.headers.get('Authorization') || '').replace(/^Bearer /, ''))) return json({ hata: 'yetki' }, 401);
  if (!env.FIREBASE_ANAHTAR) return json({ hata: 'kapali' }, 503);
  const bas = url.searchParams.get('bas');
  if (!/^\d{4}-\d\d-\d\d$/.test(bas || '')) return json({ hata: 'tarih' }, 400);
  try {
    const erisim = await googleErisim(env, 'https://www.googleapis.com/auth/analytics.readonly');
    const y = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${MULK}:runReport`, {
      method: 'POST', headers: { Authorization: `Bearer ${erisim}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ dateRanges: [{ startDate: bas, endDate: 'today' }], dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }], limit: '1000' }),
    });
    const v = await y.json();
    if (!y.ok) {
      console.error('Analytics okunamadı:', y.status, String(v.error?.message).slice(0, 200));
      const kapali = v.error?.details?.some((d) => d.reason === 'SERVICE_DISABLED');
      return json({ hata: kapali ? 'api-kapali' : y.status === 403 ? 'analytics-yetki' : 'analytics' }, 502);
    }
    const gunler = {};
    for (const r of v.rows || []) gunler[r.dimensionValues[0].value.replace(/^(\d{4})(\d\d)(\d\d)$/, '$1-$2-$3')] = Number(r.metricValues[0].value);
    return json({ gunler });
  } catch (e) { console.error('Analytics okunamadı:', e?.message); return json({ hata: 'analytics' }, 502); }
}
