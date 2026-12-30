/*
 * E-postaya kod göndererek giriş formu: Sınav 1 sonuç ekranı, giriş penceresi ve hesap silme onayı.
 * Sunucu tarafı worker/giris.js. Kod beklerken sayfa yenilenirse form kaldığı adımda açılır.
 */
const SDK = 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
const BEKLEYEN = 'ehliyet-kod', OMUR = 10 * 60e3, ARA = 30;
const HATA = {
  eposta: 'E-posta adresini kontrol et.',
  bekle: 'Kod az önce gönderildi. Birkaç saniye sonra tekrar dene.',
  sinir: 'Çok fazla kod istendi. Bir süre sonra tekrar dene ya da Google ile devam et.',
  gonderilemedi: 'Kod gönderilemedi. Adresini kontrol edip tekrar dene.',
  suresi: 'Kodun süresi doldu. Yeni kod iste.',
  cok: 'Çok fazla yanlış deneme oldu. Yeni kod iste.',
  genel: 'Şu an olmadı. Tekrar dene ya da Google ile devam et.',
};
const oku = () => { try { const b = JSON.parse(localStorage.getItem(BEKLEYEN) || 'null'); return b && Date.now() - b.t < OMUR ? b : null; } catch { return null; } };
const yaz = (b) => { try { b ? localStorage.setItem(BEKLEYEN, JSON.stringify(b)) : localStorage.removeItem(BEKLEYEN); } catch {} };

async function api(veri) {
  let y;
  try { y = await fetch('/api/giris', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(veri) }); }
  catch { throw { hata: 'genel' }; }
  const v = await y.json().catch(() => ({}));
  if (!y.ok) throw { ...v, hata: v.hata || 'genel' };
  return v;
}
export const kodIste = (eposta) => api({ adim: 'kod', eposta });
/* once(sonuc): oturum açılmadan hemen önce çalışır. */
export async function kodlaGir(eposta, kod, once) {
  const s = await api({ adim: 'dogrula', eposta, kod });
  const [{ signInWithCustomToken }, { auth }] = await Promise.all([import(SDK), import('./firebase.js')]);
  once?.(s);
  return (await signInWithCustomToken(auth, s.token)).user;
}
export const kodHatasi = (e) => (e?.hata === 'yanlis' ? `Kod yanlış. ${e.kalan} hakkın kaldı.` : HATA[e?.hata] || HATA.genel);

if (!document.getElementById('kod-giris-css')) {
  const s = document.createElement('style');
  s.id = 'kod-giris-css';
  s.textContent = `
.kg{text-align:left}
.kg-ya{display:flex;align-items:center;gap:12px;margin:16px 0 14px;font-size:13px;color:#6a6f76}
.kg-ya::before,.kg-ya::after{content:'';flex:1;height:1px;background:#ececec}
.kg label{display:block;margin:0 0 6px;font-size:13.5px;font-weight:500;color:#08090a}
.kg input{display:block;width:100%;box-sizing:border-box;min-height:48px;padding:0 16px;border:1px solid #cfd2d6;border-radius:12px;background:#fff;color:#08090a;font:inherit;font-size:16px}
.kg input:focus{outline:2px solid #08090a;outline-offset:1px;border-color:#08090a}
.kg input.kg-kod{text-align:center;font-size:24px;font-weight:600;letter-spacing:.3em;padding-left:calc(16px + .3em)}
.kg-dugme{display:block;width:100%;min-height:48px;margin:10px 0 0;border:1px solid #08090a;border-radius:999px;background:#fff;color:#08090a;font:inherit;font-size:15px;font-weight:500;cursor:pointer}
.kg-dugme:hover{background:#f5f5f5}
.kg-dugme:disabled{opacity:.6;cursor:default}
.kg .kg-not{margin:0 0 12px;font-size:14px;line-height:1.5;color:#444}
.kg .kg-not b{word-break:break-word}
.kg .kg-ipucu{margin:0 0 12px;padding:11px 14px;border-radius:12px;background:#f3f4f6;font-size:14px;line-height:1.45;color:#08090a}
.kg .kg-hata{margin:10px 0 0;font-size:13.5px;line-height:1.45;color:#c0392b}
.kg-alt{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 16px;margin:8px 0 0}
.kg-alt button{min-height:40px;padding:0;border:0;background:none;color:#08090a;font:inherit;font-size:13.5px;text-decoration:underline;cursor:pointer}
.kg-alt button:disabled{color:#6a6f76;text-decoration:none;cursor:default}`;
  document.head.appendChild(s);
}

/*
 * kap: formun yazılacağı öğe. akis: 'sonuc' | 'pencere' (üyeliğin geldiği ekran).
 * ara: Google düğmesiyle form arasındaki yazı. onay: kod adımındaki düğme.
 * izin(): duyuru onayı işaretli mi. tamam(user): giriş bitti. olay(ad): ölçüm adımı.
 */
export function kodGirisKur(kap, { akis, izin, tamam, olay = () => {}, ara = 'ya da', onay = 'Onayla' }) {
  let sayac = 0, ipucuAcik = false;
  const hataYaz = (m) => { const h = kap.querySelector('.kg-hata'); if (h) { h.textContent = m; h.hidden = !m; } };
  const b = oku();
  b ? kodAdimi(b.e, b.t) : epostaAdimi('');

  function epostaAdimi(eposta, hata = '') {
    clearInterval(sayac);
    kap.innerHTML = `<div class="kg"><div class="kg-ya">${ara}</div>
      <p class="kg-ipucu" role="status"${ipucuAcik ? '' : ' hidden'}>Google ile olmadı mı? E-postanı yaz, sana giriş kodu gönderelim. Şifre gerekmez.</p>
      <form novalidate><label for="kgEposta">E-posta adresin</label>
      <input id="kgEposta" type="email" name="email" autocomplete="email" inputmode="email" autocapitalize="none" spellcheck="false" maxlength="200" placeholder="ornek@mail.com">
      <button class="kg-dugme" type="submit">Kod gönder</button></form>
      <p class="kg-hata" role="alert" hidden></p></div>`;
    const giris = kap.querySelector('input'), dugme = kap.querySelector('.kg-dugme');
    giris.value = eposta;
    hataYaz(hata);
    kap.querySelector('form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const e = giris.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { hataYaz(HATA.eposta); giris.focus(); return; }
      hataYaz(''); dugme.disabled = true; dugme.textContent = 'Gönderiliyor…';
      olay('login_click'); olay('email_click');
      try { await kodIste(e); olay('code_sent'); }
      catch (h) {
        // Kod zaten yoldaysa kod adımına geçilir.
        if (h.hata !== 'bekle') { olay('code_error'); dugme.disabled = false; dugme.textContent = 'Kod gönder'; hataYaz(kodHatasi(h)); return; }
      }
      const t = Date.now();
      yaz({ e, t }); kodAdimi(e, t, true);
    });
  }

  function kodAdimi(eposta, t, odak) {
    clearInterval(sayac);
    kap.innerHTML = `<div class="kg"><div class="kg-ya">${ara}</div>
      <p class="kg-not"><b></b> adresine 6 haneli kod gönderdik. Gelmediyse spam klasörüne bak.</p>
      <form novalidate><label for="kgKod">Giriş kodu</label>
      <input id="kgKod" class="kg-kod" type="text" name="code" autocomplete="one-time-code" inputmode="numeric" maxlength="7">
      <button class="kg-dugme" type="submit">${onay}</button></form>
      <p class="kg-hata" role="alert" hidden></p>
      <div class="kg-alt"><button type="button" data-tekrar></button><button type="button" data-degistir>E-postayı değiştir</button></div></div>`;
    kap.querySelector('b').textContent = eposta;
    const giris = kap.querySelector('input'), dugme = kap.querySelector('.kg-dugme'), tekrar = kap.querySelector('[data-tekrar]');
    let suruyor = false;
    const geriSay = () => {
      const kalan = Math.ceil(ARA - (Date.now() - t) / 1000);
      tekrar.disabled = kalan > 0;
      tekrar.textContent = kalan > 0 ? `Tekrar gönder (${kalan})` : 'Tekrar gönder';
      if (kalan <= 0) clearInterval(sayac);
    };
    geriSay(); sayac = setInterval(geriSay, 1000);
    if (odak) giris.focus();

    async function onayla() {
      const kod = giris.value.replace(/\D/g, '');
      if (suruyor) return;
      if (kod.length !== 6) { hataYaz('6 haneli kodu yaz.'); return; }
      suruyor = true; hataYaz(''); dugme.disabled = true; dugme.textContent = 'Kontrol ediliyor…';
      try {
        const user = await kodlaGir(eposta, kod, (s) => {
          try {
            sessionStorage.setItem('ehliyet-kayit-akisi', akis);
            izin?.() ? localStorage.setItem('ehliyet-mail-izni', '1') : localStorage.removeItem('ehliyet-mail-izni');
          } catch {}
          if (s.yeni) olay('signed_up_email');
          yaz(null); clearInterval(sayac);
        });
        tamam(user);
      } catch (h) {
        olay(h?.hata === 'yanlis' ? 'code_wrong' : 'code_error');
        if (!h?.hata) console.error('Kodla giriş başarısız:', h);
        suruyor = false; dugme.disabled = false; dugme.textContent = onay;
        hataYaz(kodHatasi(h)); giris.select();
      }
    }
    kap.querySelector('form').addEventListener('submit', (ev) => { ev.preventDefault(); onayla(); });
    giris.addEventListener('input', () => { if (giris.value.replace(/\D/g, '').length === 6) onayla(); });
    tekrar.addEventListener('click', async () => {
      tekrar.disabled = true; hataYaz('');
      try { await kodIste(eposta); t = Date.now(); yaz({ e: eposta, t }); clearInterval(sayac); geriSay(); sayac = setInterval(geriSay, 1000); }
      catch (h) { tekrar.disabled = false; hataYaz(kodHatasi(h)); }
    });
    kap.querySelector('[data-degistir]').addEventListener('click', () => { yaz(null); epostaAdimi(eposta); kap.querySelector('input').focus(); });
  }

  return {
    // Google ile giriş yarıda kalınca e-posta seçeneğini öne çıkarır.
    ipucu() {
      ipucuAcik = true;
      const p = kap.querySelector('.kg-ipucu');
      if (p) p.hidden = false;
      kap.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    },
  };
}
