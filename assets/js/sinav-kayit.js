/*
 * Sınav motorunun ortak eki (açık deneme, panel sınavları, konu denemesi).
 *
 * 1) Süren sınav: cevaplar, bulunulan soru ve kalan süre tarayıcıda 24 saat tutulur; sayfa
 *    yenilenir ya da kapanırsa sınav kaldığı yerden açılır. Ara verilen süre sayılmaz.
 * 2) Sonuç ekranında sıradaki çözülmemiş sınava yönlendirme.
 *
 * Klasik script: motorun answers, cur, remaining, finished, Q, SINAV_ADI gibi değişkenlerini
 * çağrı anında okur, bu yüzden motordan önce yüklenir. Motor bu işlevleri `window.x?.()` ile
 * çağırır; dosya yüklenemezse sınav yine çalışır.
 */
const SUREN_OMUR = 24 * 60 * 60 * 1000;
const surenAnahtar = () => 'ehliyet-suren-sinav:' + SINAV_ADI;

function surenSakla() {
  if (!window.SINAV_DEVAM_EDIYOR || finished) return;
  try {
    if (!answers.some(a => a !== null)) { localStorage.removeItem(surenAnahtar()); return; }
    localStorage.setItem(surenAnahtar(), JSON.stringify({ answers, cur, remaining, t: Date.now() }));
  } catch (_) {}
}
function surenSil() {
  document.getElementById('surenNot')?.remove();
  try { localStorage.removeItem(surenAnahtar()); } catch (_) {}
}
/* Saklı sınav varsa motora yükler. startTimer'dan önce çağrılır; başlangıç event'i yeniden gitmez. */
function surenYukle() {
  let b = null;
  try { b = JSON.parse(localStorage.getItem(surenAnahtar()) || 'null'); } catch (_) {}
  const gecerli = b && Array.isArray(b.answers) && b.answers.length === Q.length
    && b.answers.every((a, i) => a === null || (Number.isInteger(a) && a >= 0 && a < Q[i].options.length))
    && b.remaining > 0 && b.remaining <= DURATION && Date.now() - b.t < SUREN_OMUR;
  if (!gecerli) { surenSil(); return false; }
  answers = b.answers; remaining = b.remaining; _examStarted = true;
  cur = Number.isInteger(b.cur) && b.cur >= 0 && b.cur < Q.length ? b.cur : 0;
  document.getElementById('surenNot')?.remove();
  const not = document.createElement('div');
  not.id = 'surenNot'; not.className = 'suren-not'; not.setAttribute('role', 'status');
  not.innerHTML = `<span>Kaldığın yerden devam ediyorsun: ${answers.filter(a => a !== null).length} soru cevaplı.</span><button type="button">Baştan başla</button>`;
  not.querySelector('button').onclick = () => { if (confirm('Cevapların silinecek ve sınav baştan başlayacak. Emin misin?')) restart(); };
  app.before(not);
  return true;
}
window.addEventListener('pagehide', surenSakla);
document.addEventListener('visibilitychange', () => { if (document.hidden) surenSakla(); });

/* ---- Sıradaki sınav ---- */
const SINAV_SAYISI = 6;
let cozulenler = null; // kayıtlı denemelerin sınav adları; kayıt bitince dolar
function siradakiNo() {
  const bu = Number((SINAV_ADI.match(/^Sınav (\d+)$/) || [])[1]) || 0;
  for (let i = 1; i <= SINAV_SAYISI; i++) {
    const n = ((bu || 1) + i - 1) % SINAV_SAYISI + 1; // konu denemesinde Sınav 2'den başlar
    if (n !== bu && !(cozulenler || []).includes('Sınav ' + n)) return n;
  }
  return null;
}
function siradakiHTML() {
  const n = siradakiNo(), eksik = PASS_CORRECT - scoreObj().correct;
  const metin = eksik > 0 ? `Geçmek için ${eksik} doğru daha gerekiyordu.` : 'Bu denemeyi geçtin.';
  return `<div class="siradaki" id="siradaki">${n
    ? `<p><b>${metin}</b> Sırada Sınav ${n} var: 50 soru, 45 dakika.</p><a href="/panel/sinav-${n}/kilavuz/" rel="nofollow">Sınav ${n}'${{ 1: 'e', 2: 'ye', 3: 'e', 4: 'e', 5: 'e', 6: 'ya' }[n]} geç</a>`
    : `<p><b>${metin}</b> Altı sınavı da çözdün. Konu denemeleriyle eksiklerini kapat.</p><a href="/panel/?g=sinavlar" rel="nofollow">Konu denemelerine git</a>`}</div>`;
}
document.addEventListener('click', e => {
  if (e.target.closest('#siradaki a') && typeof gtag === 'function') gtag('event', 'sonraki_sinav_tikla', { exam_name: SINAV_ADI });
});
// Sonuç kaydedilince çözülmüş sınavlar öğrenilir ve öneri ilk çözülmemiş sınava çevrilir.
window.addEventListener('deneme-kaydedildi', async () => {
  try {
    const { auth, denemeleriGetir } = await import('/assets/js/firebase.js');
    if (!auth.currentUser) return;
    cozulenler = (await denemeleriGetir(auth.currentUser.uid)).map(d => d.sinav);
    const el = document.getElementById('siradaki');
    if (el) el.outerHTML = siradakiHTML();
  } catch (_) {}
});

document.head.insertAdjacentHTML('beforeend', `<style>
.suren-not{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 14px;padding:10px 16px;background:#f6f7f9;border-bottom:1px solid #ececec;font-size:13.5px;line-height:1.4;color:#08090a}
.suren-not button{background:none;border:0;padding:6px 0;font:inherit;font-weight:500;color:inherit;text-decoration:underline;cursor:pointer}
.siradaki{margin:18px auto 6px;max-width:660px;padding:18px;border-radius:14px;background:#08090a;color:#fff;text-align:center}
.siradaki p{margin:0 0 12px;font-size:14.5px;line-height:1.55;color:#fff}
.siradaki a{display:inline-flex;align-items:center;min-height:44px;padding:0 24px;border-radius:999px;background:#fff;color:#08090a;font-size:15px;font-weight:600;text-decoration:none}
</style>`);
