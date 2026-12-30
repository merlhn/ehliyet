/* İki ayrı pencere:
   1. Geri bildirim: "Geri bildirim" düğmeleri açar. Puan ya da yazı yeterli, istenince kapanır.
   2. Değerlendirme: hesaptaki ilk deneme kaydedilince bir kez açılır (sayfa 'deneme-kaydedildi' yollar). Puan verilmeden
      kapanmaz, kapatmak isteyene uyarı çıkar. 2-5 tek dokunuşla gönderilir, 1'de isteğe bağlı yazı alanı açılır.
   Kayıt: feedback koleksiyonu. Kurallar boş mesaj kabul etmez; yazı yoksa yerine YAZISIZ yazılır. */
(function () {
  var ANAHTAR = 'ehliyet-ilk-deneme-anket', YAZISIZ = '(yalnızca puan)', ETIKET = '[İlk deneme anketi] ';
  var CSS =
    '.fb-overlay{position:fixed;inset:0;z-index:1001;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,9,10,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
    '.fb-modal{width:100%;max-width:420px;max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;background:#fff;padding:24px;font-family:inherit;color:#08090a;outline:none}' +
    '.fb-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}' +
    '.fb-title{font-size:19px;font-weight:600;letter-spacing:-.02em;margin:0}' +
    '.fb-close{border:0;background:none;cursor:pointer;color:#6a6f76;padding:8px;margin:-8px -8px 0 0;border-radius:8px;line-height:0}.fb-close:hover{background:#f3f3f3;color:#08090a}' +
    '.fb-puan{border:0;margin:0 0 18px;padding:0;min-width:0}.fb-puan legend{padding:0;margin:4px 0 12px;font-size:14.5px;line-height:1.45;color:#565b62}' +
    '.fb-puanlar{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}' +
    '.fb-puanlar label{position:relative;cursor:pointer}.fb-puanlar input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}' +
    '.fb-puanlar span{display:flex;align-items:center;justify-content:center;height:52px;border:1px solid #cdd2d9;border-radius:12px;font-size:18px;font-weight:600;transition:background .12s,border-color .12s}' +
    '.fb-puanlar input:hover+span{border-color:#08090a}.fb-puanlar input:checked+span{background:#1c1d20;border-color:#1c1d20;color:#fff}.fb-puanlar input:focus-visible+span{outline:2px solid #1c1d20;outline-offset:2px}' +
    '.fb-uclar{display:flex;justify-content:space-between;margin-top:6px;font-size:12.5px;color:#6a6f76}' +
    '.fb-modal [hidden]{display:none}.fb-row{margin-bottom:14px}.fb-label{display:block;font-size:13.5px;font-weight:500;margin:0 0 6px}.fb-opt{color:#6a6f76;font-weight:400}' +
    '.fb-field{width:100%;box-sizing:border-box;font-family:inherit;font-size:16px;padding:10px 12px;background:#fff}textarea.fb-field{min-height:76px;resize:vertical;line-height:1.45}' +
    '.fb-hata{margin:0 0 12px;font-size:13.5px;color:#c0362c}' +
    '.fb-actions{display:flex;gap:10px;justify-content:flex-end}.fb-btn{font-family:inherit;font-weight:500;font-size:14px;cursor:pointer;border:1px solid transparent}.fb-btn:disabled{opacity:.4;cursor:default}' +
    '.fb-deger .fb-head{align-items:flex-start}.fb-deger .fb-title{line-height:1.35}.fb-deger .fb-puan{margin:14px 0 0}.fb-deger .fb-uclar{font-size:13.5px}.fb-deger .fb-row{margin:18px 0 14px}' +
    '.fb-deger #fbNeden .fb-row[hidden]+.fb-actions{margin-top:16px}.fb-uyari{margin:14px 0 0;padding:10px 12px;border-radius:10px;background:#fff4d6;color:#5c4200;font-size:14px;line-height:1.4}' +
    '.fb-tamam{margin:8px 0 18px;font-size:14.5px;line-height:1.5;color:#565b62}';
  var ort = null, onceki = null, kapatIste = null;

  function oku(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
  function kapat() {
    if (!ort) return;
    ort.remove(); ort = null; kapatIste = null;
    document.documentElement.style.overflow = '';
    if (onceki && onceki.focus) onceki.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ort) kapatIste(); });

  function puanlar(bas, son) {
    var h = '';
    for (var i = 1; i <= 5; i++) h += '<label><input type="radio" name="fbPuan" value="' + i + '" aria-label="5 üzerinden ' + i + (i === 1 ? ', ' + bas : i === 5 ? ', ' + son : '') + '"><span aria-hidden="true">' + i + '</span></label>';
    return '<div class="fb-puanlar">' + h + '</div><div class="fb-uclar" aria-hidden="true"><span>' + bas + '</span><span>' + son + '</span></div>';
  }
  function secili() { var s = ort && ort.querySelector('[name=fbPuan]:checked'); return s ? Number(s.value) : null; }
  function yolla(mesaj, eposta, puan) {
    return import('/assets/js/firebase.js').then(function (m) { return m.geriBildirimKaydet({ mesaj: mesaj, email: eposta, puan: puan }); });
  }
  // Ortak kabuk: arka plan, odak ve kapatma isteği. iste: çarpı, Esc ve arka plana dokunma ne yapsın.
  function kur(sinif, baslik, icerik, iste) {
    if (!document.getElementById('fb-css')) {
      var css = document.createElement('style');
      css.id = 'fb-css'; css.textContent = CSS; document.head.appendChild(css);
    }
    onceki = document.activeElement; kapatIste = iste;
    ort = document.createElement('div');
    ort.className = 'fb-overlay';
    ort.innerHTML = '<div class="fb-modal ' + sinif + '" role="dialog" aria-modal="true" aria-labelledby="fbBaslik" tabindex="-1">' +
      '<div class="fb-head"><h2 class="fb-title" id="fbBaslik">' + baslik + '</h2><button class="fb-close" type="button" aria-label="Kapat"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>' + icerik + '</div>';
    document.body.appendChild(ort);
    document.documentElement.style.overflow = 'hidden';
    var pencere = ort, kutu = ort.firstChild;
    // Yazı alanına odaklanmıyoruz: telefonda klavye açılıp puanları kapatır.
    kutu.focus({ preventScroll: true });
    kutu.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var g = Array.prototype.filter.call(kutu.querySelectorAll('button:not(:disabled),textarea,input:not([type=radio]),[name=fbPuan]:checked'), function (x) { return x.offsetParent; });
      var ilk = g[0], son = g[g.length - 1], radyo = !kutu.querySelector('[name=fbPuan]:checked') && kutu.querySelector('[name=fbPuan]');
      if (radyo && son === ilk) son = null; // tek düğme çarpı: puanlara geçişi tarayıcı yapar
      if (e.shiftKey && (document.activeElement === ilk || document.activeElement === kutu)) { e.preventDefault(); (son || radyo).focus(); }
      else if (!e.shiftKey && (document.activeElement === son || (!son && document.activeElement.name === 'fbPuan'))) { e.preventDefault(); ilk.focus(); }
    });
    ort.addEventListener('mousedown', function (e) { if (e.target === pencere) kapatIste(); });
    ort.querySelector('.fb-close').addEventListener('click', function () { kapatIste(); });
    return kutu;
  }
  function tesekkur(kutu) {
    if (!kutu.isConnected) return;
    kapatIste = kapat;
    kutu.innerHTML = '<h2 class="fb-title" id="fbBaslik">Teşekkürler!</h2><p class="fb-tamam" role="status">Geri bildirimin bize ulaştı.</p><div class="fb-actions"><button type="button" class="fb-btn fb-btn-primary">Kapat</button></div>';
    var k = kutu.querySelector('button'); k.addEventListener('click', kapat); k.focus();
  }
  var HATA = '<p class="fb-hata" role="alert" hidden>Gönderilemedi. Biraz sonra tekrar dene.</p>';

  function geriBildirimAc() {
    if (ort) return;
    var kutu = kur('', 'Geri bildirim', '<form class="fb-form" novalidate><fieldset class="fb-puan"><legend>ehliyet.digital\'i nasıl buluyorsun?</legend>' + puanlar('Kötü', 'Çok iyi') + '</fieldset>' +
      '<div class="fb-row"><label class="fb-label" for="fbMsg">Eklemek istediğin bir şey var mı? <span class="fb-opt">(isteğe bağlı)</span></label><textarea id="fbMsg" class="fb-field" maxlength="1500" placeholder="Beğendiğin, değişmesini istediğin ya da hatalı bulduğun bir şey"></textarea></div>' +
      (oku('ehliyet-oturum') ? '' : '<div class="fb-row" id="fbEpostaSatir" hidden><label class="fb-label" for="fbEmail">E-posta <span class="fb-opt">(yanıt istersen)</span></label><input id="fbEmail" type="email" maxlength="200" autocomplete="email" class="fb-field" placeholder="ornek@eposta.com"></div>') + HATA +
      '<div class="fb-actions"><button type="button" class="fb-btn fb-btn-ghost" data-kapat>Vazgeç</button><button type="submit" class="fb-btn fb-btn-primary" disabled>Gönder</button></div></form>', kapat);
    var form = kutu.querySelector('form'), alan = kutu.querySelector('#fbMsg'), gonder = kutu.querySelector('[type=submit]'), satir = kutu.querySelector('#fbEpostaSatir'), hata = kutu.querySelector('.fb-hata');
    kutu.querySelector('[data-kapat]').addEventListener('click', kapat);
    // Puan ya da yazı, biri yeterli.
    form.addEventListener('input', function () {
      var yazdi = !!alan.value.trim();
      gonder.disabled = !secili() && !yazdi;
      if (satir) satir.hidden = !yazdi;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (gonder.disabled) return;
      gonder.disabled = true; gonder.textContent = 'Gönderiliyor…'; hata.hidden = true;
      yolla(alan.value.trim() || YAZISIZ, satir && !satir.hidden ? satir.querySelector('input').value.trim() : '', secili()).then(function () { tesekkur(kutu); }).catch(function (err) {
        console.error('Geri bildirim gönderilemedi:', err);
        gonder.disabled = false; gonder.textContent = 'Gönder'; hata.hidden = false;
      });
    });
  }

  function degerlendirmeAc() {
    var gidiyor = false, bitti = false;
    var kutu = kur('fb-deger', 'ehliyet.digital\'in sana sunduğu tecrübeyi 5 üzerinden değerlendir', '<form class="fb-form" novalidate><fieldset class="fb-puan" aria-labelledby="fbBaslik">' + puanlar('Çok kötü', 'Çok iyi') + '</fieldset>' +
      '<p class="fb-uyari" role="alert" hidden></p>' +
      '<div id="fbNeden" hidden><div class="fb-row"><label class="fb-label" for="fbMsg">Neyi beğenmedin, neyi değiştirelim? <span class="fb-opt">(isteğe bağlı)</span></label><textarea id="fbMsg" class="fb-field" maxlength="1500"></textarea></div>' +
      '<div class="fb-actions"><button type="submit" class="fb-btn fb-btn-primary">Gönder</button></div></div></form>', function () {
        if (!secili()) { uyari.textContent = 'Bu kartı kapatmak için değerlendir.'; uyari.hidden = false; return; }
        if (!gidiyor && !bitti) gonder(); // 1 seçip Gönder'e basmadan kapatanın puanı kaybolmasın
        kapat(); // puan verildiyse bağlantı kopuk olsa da kapanır
      });
    var form = kutu.querySelector('form'), uyari = kutu.querySelector('.fb-uyari'), neden = kutu.querySelector('#fbNeden'), alan = kutu.querySelector('#fbMsg');
    function gonder() {
      if (gidiyor || bitti) return;
      gidiyor = true; uyari.hidden = true;
      var p = secili();
      form.querySelectorAll('input,button').forEach(function (x) { x.disabled = true; });
      yolla(ETIKET + ((p === 1 && alan.value.trim()) || YAZISIZ), '', p).then(function () { bitti = true; tesekkur(kutu); }).catch(function (err) {
        console.error('Değerlendirme gönderilemedi:', err);
        form.querySelectorAll('input,button').forEach(function (x) { x.disabled = false; });
        neden.hidden = false; neden.firstChild.hidden = p !== 1; // yeniden denemek için Gönder görünür
        uyari.textContent = 'Gönderilemedi. Tekrar dene ya da pencereyi kapat.'; uyari.hidden = false; bitti = false;
      }).then(function () { gidiyor = false; });
    }
    var isaretci = false; // klavyede oklarla gezerken her adım gönderilmesin; Enter gönderir
    form.addEventListener('pointerdown', function () { isaretci = true; });
    form.addEventListener('keydown', function () { isaretci = false; });
    form.addEventListener('change', function (e) {
      if (e.target.name !== 'fbPuan') return;
      uyari.hidden = true;
      var bir = secili() === 1;
      neden.hidden = !bir && isaretci; neden.firstChild.hidden = !bir;
      if (!bir && isaretci) gonder();
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); if (secili()) gonder(); });
  }

  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest || !e.target.closest('.foot-feedback, [data-feedback], [data-pk-feedback]')) return;
    e.preventDefault();
    geriBildirimAc();
  });
  window.addEventListener('deneme-kaydedildi', function (e) {
    if (!e.detail || e.detail.sayi !== 1 || oku(ANAHTAR)) return;
    setTimeout(function () { // önce sonuç görülsün
      if (oku(ANAHTAR) || ort) return;
      try { localStorage.setItem(ANAHTAR, '1'); } catch (x) {}
      degerlendirmeAc();
    }, 5000);
  });
})();
