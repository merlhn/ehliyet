/* Ziyaretçi sayısı (dashboard'daki conversion rate). Üye olmayan ziyaretçi, tarayıcı başına 30 günde
   bir kez sayılır; kayıtta yalnızca gün ve sunucu saati vardır, kimlik ya da numara yoktur.
   Botlar sayılmasın diye ilk hareketi ya da 5 saniye görünür kalmayı bekler.
   mobile-nav.js yükler; onu kullanmayan hap bilgi dizinleri doğrudan yükler. */
(() => {
  const ANAHTAR = 'ehliyet-ziyaret', OMUR = 30 * 864e5, HAREKET = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
  if (window.ziyaretBekliyor) return;
  window.ziyaretBekliyor = true;
  const sayildi = () => localStorage.getItem('ehliyet-oturum') === '1' || Date.now() - Number(localStorage.getItem(ANAHTAR) || 0) < OMUR;
  let sure;
  function say() {
    clearTimeout(sure);
    HAREKET.forEach(h => removeEventListener(h, say, true));
    document.removeEventListener('visibilitychange', bekle);
    try {
      if (sayildi()) return;
      localStorage.setItem(ANAHTAR, String(Date.now()));
      if (location.hostname !== 'ehliyet.digital') return;
      const kok = 'projects/ehliyet-52d4d/databases/(default)/documents';
      const no = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
      fetch('https://firestore.googleapis.com/v1/' + kok + ':commit', {
        method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ writes: [{
          update: { name: `${kok}/visits/${no}`, fields: { gun: { stringValue: new Date(Date.now() + 108e5).toISOString().slice(0, 10) } } },
          updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false }
        }] })
      }).catch(() => {});
    } catch (_) {}
  }
  function bekle() { clearTimeout(sure); if (!document.hidden) sure = setTimeout(say, 5000); }
  // Depolama kapalıysa sayılmaz; yoksa her sayfa yeni ziyaretçi olurdu.
  try { if (sayildi()) return; } catch (_) { return; }
  HAREKET.forEach(h => addEventListener(h, say, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', bekle);
  bekle();
})();
