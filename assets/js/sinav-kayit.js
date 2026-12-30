/*
 * Sınav motorunun ortak eki (açık deneme, panel sınavları, konu denemesi).
 *
 * Süren sınav: cevaplar, bulunulan soru ve kalan süre tarayıcıda 24 saat tutulur; sayfa
 * yenilenir ya da kapanırsa sınav kaldığı yerden açılır. Ara verilen süre sayılmaz.
 *
 * Klasik script: motorun answers, cur, remaining, finished, Q, SINAV_ADI gibi değişkenlerini
 * çağrı anında okur, bu yüzden motordan önce yüklenir. Motor bu işlevleri `window.x?.()` ile
 * çağırır; dosya yüklenemezse sınav yine çalışır.
 */
const SUREN_OMUR = 24 * 60 * 60 * 1000;
const surenAnahtar = () => 'ehliyet-suren-sinav:' + SINAV_ADI;

const noAnahtar = () => 'ehliyet-sinav-no:' + SINAV_ADI;

/* Üyenin yeni başladığı sınavı kaydeder (exam_started). Numara sonuç kaydına da yazılır, böylece
   başlangıç bitişle eşleşir. Hiç cevap yokken yenilenen sayfa ikinci başlangıç sayılmaz. */
window.sinavNo = null;
function sinavBasla(yeniden) {
  window.sinavNo = null;
  try {
    if (localStorage.getItem('ehliyet-oturum') !== '1') return;
    const eski = !yeniden && sessionStorage.getItem(noAnahtar());
    if (eski) { window.sinavNo = eski; return; }
  } catch (_) { return; }
  const no = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12).padEnd(10, '0');
  import('/assets/js/firebase.js').then(m => m.sinavBasladi(no, SINAV_ADI)).then(yazildi => {
    if (!yazildi) return;
    window.sinavNo = no;
    try { sessionStorage.setItem(noAnahtar(), no); } catch (_) {}
  }).catch(e => console.error('Sınav başlangıcı kaydedilemedi:', e));
}

/* Açık Sınav 1'in üyelik hunisi: started → finished → login_click → signed_up. Yalnız üye olmayan
   ziyaretçi. Tarayıcı başına son adımdan itibaren 24 saat geçerli rastgele bir numara; her adım bir
   kez yazılır. Numara üye kaydına ya da sonuca yazılmaz. SDK beklenmesin diye Firestore REST. */
const HUNI = 'ehliyet-huni';
window.huniYaz = function (adim) {
  try {
    if (localStorage.getItem('ehliyet-sahip')) return; // site sahibi, bkz. mobile-nav.js
    let h = JSON.parse(localStorage.getItem(HUNI) || 'null');
    if (h && Date.now() - h.t > SUREN_OMUR) h = null;
    if (!h) {
      if (adim !== 'started' || localStorage.getItem('ehliyet-oturum') === '1') return;
      h = { no: [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''), a: [] };
    }
    if (h.a.includes(adim)) return;
    h.a.push(adim); h.t = Date.now();
    if (adim === 'signed_up') localStorage.removeItem(HUNI); else localStorage.setItem(HUNI, JSON.stringify(h));
    if (location.hostname !== 'ehliyet.digital') return;
    const ad = 'exam1_' + adim, kok = 'projects/ehliyet-52d4d/databases/(default)/documents';
    fetch('https://firestore.googleapis.com/v1/' + kok + ':commit', {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ writes: [{
        update: { name: `${kok}/events/${ad}_${h.no}`, fields: { ad: { stringValue: ad }, gun: { stringValue: new Date(Date.now() + 108e5).toISOString().slice(0, 10) } } },
        updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false }
      }] })
    }).catch(() => {});
  } catch (_) {}
};

/* Tarayıcının kendi uyarı penceresi yerine sitenin penceresi (sınav sayfalarındaki .modal .box
   görünümü). Onaylanınca true, vazgeçilince false döner; `vazgec` verilmezse yalnız bilgi verir.
   Yeni pencere açılırsa (örneğin süre dolarsa) öncekinden vazgeçilmiş sayılır. */
let onayKapat = null;
window.onaySor = function ({ baslik, metin, onay, vazgec }) {
  onayKapat?.(false);
  return new Promise(bitti => {
    const odak = document.activeElement, ort = document.createElement('div');
    ort.className = 'modal show';
    ort.setAttribute('role', 'dialog'); ort.setAttribute('aria-modal', 'true'); ort.setAttribute('aria-label', baslik);
    ort.innerHTML = `<div class="box"><h2>${baslik}</h2><p>${metin}</p><div class="row">${vazgec ? `<button type="button" class="nav-btn">${vazgec}</button>` : ''}<button type="button" class="nav-btn next">${onay}</button></div></div>`;
    const dugmeler = [...ort.querySelectorAll('button')], evet = dugmeler[dugmeler.length - 1];
    // Pencere açıkken klavye sınava ulaşmasın (harfler şık işaretler, oklar soru değiştirir).
    const tus = e => {
      e.stopImmediatePropagation();
      if (e.key === 'Escape') onayKapat(false);
      if (e.key === 'Tab') { e.preventDefault(); (dugmeler.find(d => d !== document.activeElement) || evet).focus(); }
    };
    onayKapat = sonuc => {
      onayKapat = null;
      window.removeEventListener('keydown', tus, true);
      ort.remove();
      if (odak?.isConnected) odak.focus({ preventScroll: true });
      bitti(sonuc);
    };
    window.addEventListener('keydown', tus, true);
    ort.addEventListener('click', e => { if (e.target === ort) onayKapat(false); });
    if (vazgec) dugmeler[0].onclick = () => onayKapat(false);
    evet.onclick = () => onayKapat(true);
    document.body.append(ort);
    evet.focus();
  });
};
/* Süren sınavdan çıkış onayı; sınav sürmüyorsa sormaz. */
window.sinavdanCikOnay = async () => !window.SINAV_DEVAM_EDIYOR || finished
  || onaySor({ baslik: 'Sınavdan çıkıyor musun?', metin: 'Cevapların 24 saat saklanır, kaldığın yerden devam edebilirsin.', onay: 'Çık', vazgec: 'Sınava dön' });
window.sinavdanCik = async hedef => { if (await sinavdanCikOnay()) location.href = hedef; };

function surenSakla() {
  if (!window.SINAV_DEVAM_EDIYOR || finished) return;
  try {
    if (!answers.some(a => a !== null)) { localStorage.removeItem(surenAnahtar()); return; }
    localStorage.setItem(surenAnahtar(), JSON.stringify({ answers, cur, remaining, no: window.sinavNo, t: Date.now() }));
  } catch (_) {}
}
function surenSil() {
  document.getElementById('surenNot')?.remove();
  try { localStorage.removeItem(surenAnahtar()); if (finished) sessionStorage.removeItem(noAnahtar()); } catch (_) {}
}
/* Saklı sınav varsa motora yükler. startTimer'dan önce çağrılır; başlangıç event'i yeniden gitmez. */
function surenYukle() {
  let b = null;
  try { b = JSON.parse(localStorage.getItem(surenAnahtar()) || 'null'); } catch (_) {}
  const gecerli = b && Array.isArray(b.answers) && b.answers.length === Q.length
    && b.answers.every((a, i) => a === null || (Number.isInteger(a) && a >= 0 && a < Q[i].options.length))
    && b.remaining > 0 && b.remaining <= DURATION && Date.now() - b.t < SUREN_OMUR;
  if (!gecerli) { surenSil(); return false; }
  answers = b.answers; remaining = b.remaining; window.sinavNo = b.no || null;
  cur = Number.isInteger(b.cur) && b.cur >= 0 && b.cur < Q.length ? b.cur : 0;
  document.getElementById('surenNot')?.remove();
  const not = document.createElement('div');
  not.id = 'surenNot'; not.className = 'suren-not'; not.setAttribute('role', 'status');
  not.innerHTML = `<span>Kaldığın yerden devam ediyorsun: ${answers.filter(a => a !== null).length} soru cevaplı.</span><button type="button">Baştan başla</button>`;
  not.querySelector('button').onclick = () => { onaySor({ baslik: 'Baştan başlansın mı?', metin: 'Cevapların silinir ve süre yeniden başlar.', onay: 'Baştan başla', vazgec: 'Vazgeç' }).then(e => { if (e) restart(); }); };
  app.before(not);
  return true;
}
window.addEventListener('pagehide', surenSakla);
document.addEventListener('visibilitychange', () => { if (document.hidden) surenSakla(); });

document.head.insertAdjacentHTML('beforeend', `<style>
.suren-not{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 14px;padding:10px 16px;background:#f6f7f9;border-bottom:1px solid #ececec;font-size:13.5px;line-height:1.4;color:#08090a}
.suren-not button{background:none;border:0;padding:6px 0;font:inherit;font-weight:500;color:inherit;text-decoration:underline;cursor:pointer}
</style>`);
