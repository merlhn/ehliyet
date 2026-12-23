// Sayfa içi mini test: <section class="mini-test" data-konu="..."> içine o konudan 5 soru koyar.
// Sorular /assets/data/mini-test.json'dan, bölüm görünür olmaya yaklaşınca yüklenir
// (tools/mini-test-ekle.py üretir). Analytics: ilk cevapta mini_test_start, bitişte mini_test_complete.
// Panel, dersi sayfaya sonradan koyduğu için window.miniTestKur(section) ile kurar.
window.miniTestKur = function (kok) {
  if (!kok) return;
  var PANEL = kok.hasAttribute('data-panel');
  var KONU = kok.getAttribute('data-konu');
  var AD = { 'ilk-yardim': 'İlk Yardım', 'trafik-ve-cevre': 'Trafik ve Çevre', 'arac-teknigi': 'Araç Tekniği', 'trafik-adabi': 'Trafik Adabı' };
  var ADET = 5, sorular = [], sira = 0, dogru = 0, basladi = false;

  var css = document.createElement('style');
  css.textContent =
    '.mini-test{margin:40px 0 8px;padding:24px;border:1px solid #ececec;border-radius:16px;background:#fafafa;font-family:inherit}' +
    '.mt-ust{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:0 0 14px}' +
    '.mt-baslik{margin:0;font-size:18px;font-weight:600;letter-spacing:-.015em;color:#08090a}' +
    '.mt-sayac{font-size:13px;color:#6a6f76;white-space:nowrap}' +
    '.mt-soru{margin:0 0 14px;font-size:16px;line-height:1.6;color:#08090a;white-space:pre-line}' +
    '.mt-secenekler{display:flex;flex-direction:column;gap:8px}' +
    '.mt-secenek{display:flex;gap:10px;text-align:left;font:inherit;font-size:15px;line-height:1.45;padding:11px 14px;border:1px solid #d6d8db;border-radius:10px;background:#fff;color:#08090a;cursor:pointer}' +
    '.mt-secenek:hover:not(:disabled){border-color:#08090a}' +
    '.mt-secenek:disabled{cursor:default}' +
    '.mt-secenek b{flex-shrink:0;font-weight:600}' +
    '.mt-secenek.mt-dogru{border-color:#16a34a;background:#f0fdf4}' +
    '.mt-secenek.mt-yanlis{border-color:#dc2626;background:#fef2f2}' +
    '.mt-alt{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:16px}' +
    '.mt-btn{display:inline-flex;align-items:center;font:inherit;font-size:13.5px;font-weight:500;padding:9px 16px;border-radius:999px;border:1px solid #08090a;background:#08090a;color:#fff;cursor:pointer;text-decoration:none}' +
    '.mt-btn.mt-ikincil{background:#fff;color:#08090a;border-color:#ececec}' +
    '.mt-sonuc{margin:0 0 6px;font-size:22px;font-weight:600;color:#08090a}' +
    '.mt-not{margin:0;font-size:15px;line-height:1.6;color:#3a3d42}' +
    '.mini-test.mt-dar{width:min(1044px,100% - 40px);margin:40px auto 56px;box-sizing:border-box}' +
    '@media(max-width:640px){.mini-test{padding:18px}}';
  if (!document.getElementById('mini-test-css')) { css.id = 'mini-test-css'; document.head.appendChild(css); }
  // Kategori sayfalarında <main> kenar boşluğu bırakmaz; kutu içerikle hizalanır.
  if (kok.getBoundingClientRect().left < 8) kok.classList.add('mt-dar');

  function olay(ad, p) { try { typeof gtag === 'function' && gtag('event', ad, p); } catch (e) {} }
  function kacis(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }

  function karistir(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function soruCiz() {
    var q = sorular[sira];
    var h = '<div class="mt-ust"><p class="mt-baslik">Bu konudan 5 soru çöz</p><span class="mt-sayac">' + (sira + 1) + ' / ' + sorular.length + '</span></div>' +
      '<p class="mt-soru">' + kacis(q.s) + '</p><div class="mt-secenekler">';
    q.o.forEach(function (o, i) {
      h += '<button type="button" class="mt-secenek" data-i="' + i + '"><b>' + 'ABCD'[i] + ')</b><span>' + kacis(o) + '</span></button>';
    });
    kok.innerHTML = h + '</div><div class="mt-alt" hidden></div>';
    kok.querySelectorAll('.mt-secenek').forEach(function (b) { b.addEventListener('click', cevapla); });
  }

  function cevapla(e) {
    var q = sorular[sira], secilen = +e.currentTarget.getAttribute('data-i');
    if (!basladi) { basladi = true; olay('mini_test_start', { konu: KONU, sayfa: location.pathname }); }
    if (secilen === q.c) dogru++;
    kok.querySelectorAll('.mt-secenek').forEach(function (b) {
      var i = +b.getAttribute('data-i');
      b.disabled = true;
      if (i === q.c) b.classList.add('mt-dogru');
      else if (i === secilen) b.classList.add('mt-yanlis');
    });
    var alt = kok.querySelector('.mt-alt');
    alt.hidden = false;
    var son = sira === sorular.length - 1;
    alt.innerHTML = '<button type="button" class="mt-btn">' + (son ? 'Sonucu gör' : 'Sonraki soru') + '</button>';
    alt.querySelector('button').addEventListener('click', function () { sira++; son ? sonucCiz() : soruCiz(); });
  }

  function sonucCiz() {
    olay('mini_test_complete', { konu: KONU, dogru: dogru, sayfa: location.pathname });
    var oran = dogru / sorular.length;
    var not = oran >= 0.8 ? 'Bu konuda iyisin. Şimdi gerçek sınav formatında 50 soruluk teste geç.'
      : oran >= 0.6 ? 'Fena değil, ama sınavda geçmek için %70 gerekir. Konu testiyle eksiklerini kapat.'
      : 'Bu konuya biraz daha çalışmalısın. Ders notunu tekrar et, ardından konu testini çöz.';
    kok.innerHTML = '<p class="mt-sonuc">' + sorular.length + ' sorudan ' + dogru + ' doğru</p><p class="mt-not">' + not + '</p>' +
      '<div class="mt-alt">' + (PANEL ? '' : '<a class="mt-btn" href="/deneme-sinavi/#basla">50 soruluk Test 1\'i çöz</a>') +
      '<a class="mt-btn' + (PANEL ? '' : ' mt-ikincil') + '" href="/panel/konu-denemesi/?k=' + KONU + '" rel="nofollow">' + AD[KONU] + ' konu testi</a>' +
      '<button type="button" class="mt-btn mt-ikincil" data-tekrar>Yeni 5 soru</button></div>';
    kok.querySelector('[data-tekrar]').addEventListener('click', function () { basla(havuz); });
  }

  var havuz = null;
  function basla(tum) {
    havuz = tum; sira = 0; dogru = 0; basladi = false;
    sorular = karistir(tum.slice()).slice(0, ADET);
    soruCiz();
  }

  function yukle() {
    fetch('/assets/data/mini-test.json').then(function (r) { return r.json(); }).then(function (v) {
      if (v[KONU] && v[KONU].length) basla(v[KONU]); else kok.remove();
    }).catch(function () { kok.remove(); });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (g) {
      if (g[0].isIntersecting) { io.disconnect(); yukle(); }
    }, { rootMargin: '600px 0px' });
    io.observe(kok);
  } else yukle();
};
window.miniTestKur(document.querySelector('.mini-test[data-konu]'));
