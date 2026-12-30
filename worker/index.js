// ehliyet.digital — Cloudflare Worker.
// Statik sayfaları sunar; eski adresleri yönlendirir, /api uçlarını çalıştırır ve
// Google girişinin kullandığı /__/auth yolunu Firebase'e aktarır.
import dersOzeti from '../api/lesson-summary.js';
import deneme from '../api/mock-exam.js';
import sorular from '../api/questions.js';
import hapBilgiler from '../api/quick-facts.js';
import dashboard from './dashboard.html';
import { girisApi } from './giris.js';
import { mailApi, mailCikis } from './mail.js';
import { mailAdi, mailKaydi } from './mail-olcum.js';
import yonlendirmeler from './yonlendirmeler.json';

export { GirisKod } from './giris.js';
export { UyeMail } from './mail.js';

const ANA_HOST = 'ehliyet.digital';
const DASHBOARD_HOST = `dashboard.${ANA_HOST}`;
const FIREBASE = 'https://ehliyet-52d4d.firebaseapp.com';
// WhatsApp topluluğunun davet bağlantısı. Sitedeki bütün davetler /topluluk adresini
// kullanır; bağlantı yenilenirse yalnızca burası değişir.
const TOPLULUK = 'https://chat.whatsapp.com/FjMV7UVbsDRJBij6kJUTo8';
const API = {
  '/api/lesson-summary': dersOzeti,
  '/api/mock-exam': deneme,
  '/api/questions': sorular,
  '/api/quick-facts': hapBilgiler,
};
const GUVENLIK = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
};

// api/ altındaki (req, res) biçimli işleyicileri Worker yanıtına çevirir.
function apiCalistir(isleyici, url) {
  const basliklar = new Headers();
  let durum = 200, govde = null;
  const res = {
    setHeader: (ad, deger) => basliklar.set(ad, deger),
    status: (kod) => { durum = kod; return res; },
    json: (veri) => { basliklar.set('Content-Type', 'application/json; charset=utf-8'); govde = JSON.stringify(veri); },
  };
  isleyici({ query: Object.fromEntries(url.searchParams) }, res);
  return new Response(govde, { status: durum, headers: basliklar });
}

function kalici(url, yol) {
  const hedef = new URL(url);
  hedef.pathname = yol;
  return new Response(null, { status: 308, headers: { Location: hedef.toString() } });
}

function eskiAdres(yol) {
  const tam = yonlendirmeler.tam[yol.replace(/\/$/, '')];
  if (tam) return tam;
  const onek = Object.keys(yonlendirmeler.onek).find((o) => yol.startsWith(o));
  return onek ? yonlendirmeler.onek[onek] : null;
}

// Safari videoları yalnızca parça parça (Range) indirerek oynatır; statik dosya
// sunucusu bunu desteklemediği için parçayı burada kesiyoruz. Tek aralık desteklenir.
async function aralikSun(request, env) {
  const basliklar = new Headers(request.headers);
  const aralik = /^bytes=(\d*)-(\d*)$/.exec(basliklar.get('Range') || '');
  const kosul = basliklar.get('If-Range');
  basliklar.delete('Range');
  basliklar.delete('If-Range');
  const tam = await env.ASSETS.fetch(new Request(request, { headers: basliklar }));
  const yanit = new Response(tam.body, tam);
  yanit.headers.set('Accept-Ranges', 'bytes');
  if (tam.status !== 200 || request.method !== 'GET' || !aralik || (!aralik[1] && !aralik[2])) return yanit;
  if (kosul && kosul !== tam.headers.get('ETag')) return yanit;

  const veri = await yanit.arrayBuffer();
  const boy = veri.byteLength;
  const bas = aralik[1] ? Number(aralik[1]) : Math.max(0, boy - Number(aralik[2]));
  const son = aralik[1] && aralik[2] ? Math.min(Number(aralik[2]), boy - 1) : boy - 1;
  const h = new Headers(yanit.headers);
  h.delete('Content-Length');
  if (bas > son) {
    h.set('Content-Range', `bytes */${boy}`);
    return new Response(null, { status: 416, headers: h });
  }
  h.set('Content-Range', `bytes ${bas}-${son}/${boy}`);
  return new Response(veri.slice(bas, son + 1), { status: 206, headers: h });
}

async function yanitla(request, env, url, ctx) {
  const yol = url.pathname;

  // Site sahibinin ekranı. Sayfa boş bir kabuktur; veriyi Firestore yalnızca onun hesabına verir.
  if (url.hostname === DASHBOARD_HOST) {
    return yol === '/'
      ? new Response(dashboard, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } })
      : new Response('Not found', { status: 404 });
  }

  if (yol.startsWith('/__/auth/')) {
    return fetch(new Request(FIREBASE + yol + url.search, request), { redirect: 'manual' });
  }
  if (yol === '/api/giris') return girisApi(request, env, url);
  if (yol === '/api/mail') return mailApi(request, env);
  if (yol === '/mail-cikis/') return mailCikis(request, env, url);
  if (yol === '/api' || yol.startsWith('/api/')) {
    const isleyici = API[yol.replace(/\/$/, '')];
    return isleyici ? apiCalistir(isleyici, url) : new Response('Not found', { status: 404 });
  }

  if (yol === '/topluluk' || yol === '/topluluk/') {
    const mail = request.method === 'GET' && url.hostname === ANA_HOST && mailAdi(url);
    if (mail) ctx.waitUntil(mailKaydi('mail_topluluk', mail));
    // Geçici yönlendirme: tarayıcı eski bağlantıyı hatırlamasın.
    return new Response(null, { status: 302, headers: { Location: TOPLULUK, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  }

  if (yol.endsWith('.mp4')) return aralikSun(request, env);

  const eski = eskiAdres(yol);
  if (eski) return kalici(url, eski);
  if (yol.endsWith('/index.html')) return kalici(url, yol.slice(0, -'index.html'.length));
  // Uzantısız ve / ile bitmeyen her yol /'li adrese gider; kopya adres oluşmaz.
  if (/^\/(?!__\/)[^.]*[^/.]$/.test(yol)) return kalici(url, yol + '/');

  const yanit = await env.ASSETS.fetch(request);
  // E-postadan gelen ziyaret: sayan betik yalnızca bu sayfalara eklenir.
  if (mailAdi(url) && yanit.status === 200 && /^text\/html/i.test(yanit.headers.get('Content-Type') || '')) {
    return new HTMLRewriter().on('head', { element: (e) => { e.prepend('<script src="/assets/js/mail-gelis.js" defer></script>', { html: true }); } }).transform(yanit);
  }
  return yanit;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === `www.${ANA_HOST}` || ([ANA_HOST, DASHBOARD_HOST].includes(url.hostname) && url.protocol === 'http:')) {
      if (url.hostname !== DASHBOARD_HOST) url.hostname = ANA_HOST;
      url.protocol = 'https:';
      return new Response(null, { status: 308, headers: { Location: url.toString() } });
    }

    const kaynak = await yanitla(request, env, url, ctx);
    const yanit = new Response(kaynak.body, kaynak);
    for (const [ad, deger] of Object.entries(GUVENLIK)) yanit.headers.set(ad, deger);
    // Google giriş sayfası gizli çerçevede açılır; orada X-Frame-Options girişi bozar.
    if (!url.pathname.startsWith('/__/auth/')) yanit.headers.set('X-Frame-Options', 'DENY');
    // Cloudflare metin dosyalarına karakter kodlaması yazmıyor; Türkçe harfler bozulmasın.
    const tur = yanit.headers.get('Content-Type');
    if (tur && /^(text\/(html|plain)|application\/(json|manifest\+json))$/i.test(tur)) {
      yanit.headers.set('Content-Type', `${tur}; charset=utf-8`);
    }
    // Geçici workers.dev adresi Google'da kopya site olarak görünmesin.
    if (url.hostname.endsWith('.workers.dev')) yanit.headers.set('X-Robots-Tag', 'noindex');
    return yanit;
  },
};
