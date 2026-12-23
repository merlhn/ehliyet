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

document.head.insertAdjacentHTML('beforeend', `<style>
.suren-not{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px 14px;padding:10px 16px;background:#f6f7f9;border-bottom:1px solid #ececec;font-size:13.5px;line-height:1.4;color:#08090a}
.suren-not button{background:none;border:0;padding:6px 0;font:inherit;font-weight:500;color:inherit;text-decoration:underline;cursor:pointer}
</style>`);
