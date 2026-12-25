/*
 * "Sonraki adım" kartı: sonuç ekranlarında ve panel ana sayfasında tek bir öneri gösterir.
 *
 *   Sınav bitti        → en zayıf konudan 10 soru (konu %80'in altındaysa), değilse sıradaki sınav
 *   Konu turu bitti    → sıradaki çözülmemiş sınav
 *   Bütün sınavlar bitti → konu denemeleri
 *
 * Aynı kartta gerçek sınav tarihi sorulur (users/{uid}.sinavTarihi: 'YYYY-AA-GG' ya da 'belirsiz').
 */
(function () {
  const SINAV_SAYISI = 10, ESIK = 0.8, YENIDEN_SOR = 14 * 24 * 60 * 60 * 1000;
  const SLUG = { 'İlk Yardım': 'ilk-yardim', 'Trafik ve Çevre': 'trafik-ve-cevre', 'Araç Tekniği': 'arac-teknigi', 'Trafik Adabı': 'trafik-adabi' };
  const EK = { 1: 'e', 2: 'ye', 3: 'e', 4: 'e', 5: 'e', 6: 'ya', 7: 'ye', 8: 'e', 9: 'a', 10: 'a' };
  let son = null;           // { sinav, dogru, toplam, bolumler } — önerinin dayandığı deneme
  let cozulenler = [];      // çözülmüş denemelerin adları
  let tarih;                // undefined: henüz bilinmiyor, null: sorulacak, metin: cevaplandı
  let durum = '', duzenle = false;

  const sinavNo = ad => Number((/^Sınav (\d+)$/.exec(ad || '') || [])[1]) || 0;
  const bugun = () => new Date().toLocaleDateString('sv');

  function siradakiSinav() {
    const bu = sinavNo(son.sinav);
    for (let i = 1; i <= SINAV_SAYISI; i++) {
      const n = ((bu || 1) + i - 1) % SINAV_SAYISI + 1;
      if (n !== bu && !cozulenler.includes('Sınav ' + n)) return n;
    }
    return null;
  }
  // En düşük oranlı konu; eşitlikte yanlışı çok olan.
  function enZayif() {
    return Object.entries(son.bolumler || {}).filter(([ad, v]) => SLUG[ad] && v.toplam)
      .map(([ad, v]) => ({ ad, ...v, oran: v.dogru / v.toplam }))
      .sort((a, b) => a.oran - b.oran || (b.toplam - b.dogru) - (a.toplam - a.dogru))[0];
  }
  function adim() {
    const no = sinavNo(son.sinav), n = siradakiSinav(), z = no && enZayif();
    if (z && z.oran < ESIK) {
      // Bu sınavın ve sıradakinin soruları tura girmez: ilki az önce görüldü, ikincisi bozulmasın.
      const haric = [no, n].filter(Boolean).join('-');
      return { baslik: `En zayıf konun ${z.ad}`,
        metin: `${z.toplam} soruda ${z.dogru} doğru yaptın. 10 soruyla tamamla${n ? `, sonra Sınav ${n}'${EK[n]} geç` : ''}.`,
        dugme: '10 soruya başla', href: `/panel/konu-denemesi/?k=${SLUG[z.ad]}&n=10&x=${haric}` };
    }
    if (n) return { baslik: `Sırada Sınav ${n} var`,
      metin: (no ? 'Bütün konularda iyisin. ' : `${son.toplam} soruda ${son.dogru} doğru yaptın. `) + '50 soru, 45 dakika.',
      dugme: `Sınav ${n}'${EK[n]} geç`, href: `/panel/sinav-${n}/kilavuz/` };
    return { baslik: 'Bütün sınavları çözdün',
      metin: 'Konu denemeleriyle eksiklerini kapat.', dugme: 'Konu denemelerine git', href: '/panel/?g=sinavlar' };
  }

  function tarihHTML() {
    if (tarih === undefined) return '';
    if (tarih && !duzenle) {
      const gun = Math.round((new Date(tarih) - new Date(bugun())) / 864e5);
      const yazi = tarih === 'belirsiz' ? 'Sınav tarihin henüz belli değil.'
        : gun === 0 ? 'Sınavın bugün. Başarılar!' : `Sınavına ${gun} gün kaldı.`;
      return `<div class="sa-tarih"><span>${yazi}</span><button type="button" class="sa-yazi" data-sa="degistir">${tarih === 'belirsiz' ? 'Tarih gir' : 'Değiştir'}</button></div>`;
    }
    return `<div class="sa-tarih"><label for="saTarih">Gerçek sınavın ne zaman?</label>
      <span class="sa-alan"><input type="date" id="saTarih" min="${bugun()}"${tarih && tarih !== 'belirsiz' ? ` value="${tarih}"` : ''}>
      <button type="button" class="sa-kaydet" data-sa="kaydet">Kaydet</button></span>
      <button type="button" class="sa-yazi" data-sa="belirsiz">Henüz belli değil</button>
      <span class="sa-durum" role="status">${durum}</span></div>`;
  }
  function kart() {
    const a = adim();
    return `<div class="sonraki-adim" id="sonrakiAdim"><p class="sa-baslik">${a.baslik}</p><p class="sa-metin">${a.metin}</p>
      <a class="sa-git" href="${a.href}" rel="nofollow">${a.dugme}</a>${tarihHTML()}</div>`;
  }
  function yenile() {
    const el = document.getElementById('sonrakiAdim');
    if (el && son) el.outerHTML = kart();
  }
  async function tarihiOku() {
    try {
      const m = await import('/assets/js/firebase.js');
      const u = m.auth.currentUser;
      if (!u || !m.sinavTarihiKaydet) return;
      const p = await m.profiliGetir(u.uid) || {};
      const eski = p.sinavTarihiAt?.toMillis ? Date.now() - p.sinavTarihiAt.toMillis() > YENIDEN_SOR : false;
      const t = p.sinavTarihi;
      // Geçmiş tarih ve iki haftadan eski "belli değil" yeniden sorulur.
      tarih = !t || (t === 'belirsiz' ? eski : t < bugun()) ? null : t;
      yenile();
    } catch (_) {}
  }
  async function tarihYaz(deger) {
    const kutu = document.querySelector('#sonrakiAdim .sa-durum');
    if (deger !== 'belirsiz' && !(/^\d{4}-\d{2}-\d{2}$/.test(deger) && deger >= bugun())) {
      if (kutu) kutu.textContent = 'Bugün ya da sonrası için bir tarih seç.';
      return;
    }
    document.querySelectorAll('#sonrakiAdim [data-sa]').forEach(b => { b.disabled = true; });
    try {
      const m = await import('/assets/js/firebase.js');
      await m.sinavTarihiKaydet(m.auth.currentUser.uid, deger);
      tarih = deger; duzenle = false; durum = '';
    } catch (e) {
      console.error('Sınav tarihi kaydedilemedi:', e);
      durum = 'Kaydedilemedi, tekrar dene.';
    }
    yenile();
  }

  /* WhatsApp topluluğu daveti: sonuç ekranında ve panel ana sayfasında görünür. */
  window.toplulukHTML = () => `<div class="topluluk"><div><p class="tp-baslik">Birlikte hazırlanalım</p>
      <p class="tp-metin">WhatsApp topluluğumuzda senin gibi sınava hazırlananlarla tanış, takıldığın soruyu sor.</p>
      <p class="tp-not">Ücretsiz. Telefon numaran gruptaki üyelere görünür.</p></div>
      <a class="tp-git" href="/topluluk" target="_blank" rel="nofollow noopener">Topluluğa katıl</a></div>`;

  /* Sonuç ekranı: motorun Q, answers ve SINAV_ADI değişkenlerini okur. */
  window.sonrakiAdimHTML = function () {
    const bolumler = {};
    Q.forEach((q, i) => {
      const b = bolumler[q.section] ??= { toplam: 0, dogru: 0 };
      b.toplam++;
      if (answers[i] === q.correct) b.dogru++;
    });
    son = { sinav: SINAV_ADI, dogru: scoreObj().correct, toplam: Q.length, bolumler };
    return kart() + window.toplulukHTML();
  };
  /* Panel ana sayfası: denemeler yeniden eskiye sıralıdır. */
  window.sonrakiAdimPanel = function (kutu, denemeler) {
    const d = denemeler && denemeler[0];
    if (!d) { kutu.innerHTML = ''; return; }
    son = { sinav: d.sinav, dogru: d.dogru, toplam: d.dogru + d.yanlis + d.bos, bolumler: d.bolumler };
    cozulenler = denemeler.map(x => x.sinav);
    kutu.innerHTML = kart();
    tarihiOku();
  };
  window.addEventListener('deneme-kaydedildi', async () => {
    try {
      const m = await import('/assets/js/firebase.js');
      if (!m.auth.currentUser) return;
      cozulenler = (await m.denemeleriGetir(m.auth.currentUser.uid)).map(d => d.sinav);
      yenile();
    } catch (_) {}
    tarihiOku();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('#sonrakiAdim [data-sa]');
    if (!b) return;
    if (b.dataset.sa === 'degistir') { duzenle = true; yenile(); }
    else tarihYaz(b.dataset.sa === 'belirsiz' ? 'belirsiz' : document.getElementById('saTarih').value);
  });

  document.head.insertAdjacentHTML('beforeend', `<style>
.sonraki-adim{margin:18px auto 10px;max-width:660px;padding:20px 18px;border-radius:14px;background:#08090a;color:#fff;text-align:center;box-sizing:border-box}
.sonraki-adim p{margin:0;color:#fff}
.sonraki-adim .sa-baslik{font-size:18px;font-weight:600;letter-spacing:-.015em}
.sonraki-adim .sa-metin{margin:6px 0 14px;font-size:14.5px;line-height:1.55;color:#d6d8db}
.sonraki-adim .sa-git{display:inline-flex;align-items:center;min-height:44px;padding:0 24px;border-radius:999px;background:#fff;color:#08090a;font-size:15px;font-weight:600;text-decoration:none}
.topluluk{display:flex;align-items:center;justify-content:space-between;gap:14px 20px;margin:14px auto 18px;max-width:660px;padding:18px 20px;border:1px solid #ececec;border-radius:14px;background:#fff;text-align:left;box-sizing:border-box}
.topluluk p{margin:0}
.topluluk .tp-baslik{font-size:16px;font-weight:600;letter-spacing:-.015em;color:#08090a}
.topluluk .tp-metin{margin-top:4px;font-size:14px;line-height:1.5;color:#444}
.topluluk .tp-not{margin-top:4px;font-size:12.5px;line-height:1.5;color:#6a6f76}
.topluluk .tp-git{flex-shrink:0;display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 20px;border-radius:999px;background:#15803d;color:#fff;font-size:14.5px;font-weight:600;text-decoration:none}
.topluluk .tp-git:hover{background:#166534}
#anasayfa-root .topluluk{max-width:none;margin:0 0 40px}
@media(max-width:560px){.topluluk{flex-direction:column;align-items:stretch}}
.sa-tarih{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 12px;margin-top:18px;padding-top:14px;border-top:1px solid #33363b;font-size:14px;color:#fff}
.sa-alan{display:inline-flex;gap:8px}
.sa-alan input{min-width:140px;height:40px;padding:0 10px;border:1px solid #d6d8db;border-radius:10px;background:#fff;color:#08090a;font:inherit;font-size:16px;box-sizing:border-box}
.sa-kaydet{height:40px;padding:0 14px;border:1px solid #fff;border-radius:10px;background:transparent;color:#fff;font:inherit;font-weight:600;cursor:pointer}
.sa-yazi{min-height:40px;padding:0 4px;border:0;background:none;color:#d6d8db;font:inherit;text-decoration:underline;cursor:pointer}
.sa-durum:empty{display:none}.sa-durum{flex-basis:100%;color:#ffb4ab}
#sonraki-adim-yer .sonraki-adim{max-width:none;margin:0 0 20px}
</style>`);
})();
