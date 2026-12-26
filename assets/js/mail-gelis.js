/* E-postadaki bağlantıyla gelen ziyaret. Worker bu dosyayı yalnızca adreste geçerli bir ?m=<mail> varken
   sayfaya ekler. Aynı mailden aynı tarayıcıda günde bir kez sayılır; kayıtta kimlik yoktur.
   Girişli üyenin mail_login kaydını firebase.js yazar (tıklamadan sonraki 24 saat içinde). */
(() => {
  try {
    const adres = new URL(location.href), m = adres.searchParams.get('m');
    if (!/^[a-z]{3,12}$/.test(m || '')) return;
    // İşaret adresten silinir: yenileme ya da paylaşılan bağlantı mail sayılmasın.
    adres.searchParams.delete('m');
    history.replaceState(history.state, '', adres);
    const gun = (t) => new Date(t + 108e5).toISOString().slice(0, 10), simdi = Date.now();
    let onceki = null;
    try { onceki = JSON.parse(localStorage.getItem('ehliyet-mail') || 'null'); } catch (_) {}
    if (onceki && onceki.m === m && gun(onceki.t) === gun(simdi)) return;
    localStorage.setItem('ehliyet-mail', JSON.stringify({ m, t: simdi }));
    if (location.hostname !== 'ehliyet.digital') return;
    const kok = 'projects/ehliyet-52d4d/databases/(default)/documents';
    const no = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
    fetch('https://firestore.googleapis.com/v1/' + kok + ':commit', {
      method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ writes: [{
        update: { name: `${kok}/events/mail_click_${no}`, fields: { ad: { stringValue: 'mail_click' }, mail: { stringValue: m }, gun: { stringValue: gun(simdi) } } },
        updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false }
      }] })
    }).catch(() => {});
    // Giriş kodu olmayan sayfada da mail_login yazılabilsin.
    if (localStorage.getItem('ehliyet-oturum') === '1') import('/assets/js/firebase.js').catch(() => {});
  } catch (_) {}
})();
