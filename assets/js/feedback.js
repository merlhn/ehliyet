/* Geri bildirim penceresi: 1-5 puan tek dokunuşla seçilir, yazı isteğe bağlıdır.
   İki yerden açılır: "Geri bildirim" düğmeleri ve hesaptaki ilk deneme kaydedilince (sayfa 'deneme-kaydedildi' yollar).
   Kayıt: feedback koleksiyonu. Kurallar boş mesaj kabul etmez; yazı yoksa yerine YAZISIZ yazılır. */
(function () {
  var ANAHTAR = 'ehliyet-ilk-deneme-anket', YAZISIZ = '(yalnızca puan)';
  var GENEL = { baslik: 'Geri bildirim', soru: 'ehliyet.digital\'i nasıl buluyorsun?', ornek: 'Beğendiğin, değişmesini istediğin ya da hatalı bulduğun bir şey', eposta: true };
  var ILK_DENEME = { baslik: 'İlk denemen nasıl geçti?', soru: 'Bu deneme sana ne kadar faydalı oldu?', ornek: 'Neyi beğendin, neyi değiştirelim?', etiket: '[İlk deneme anketi] ', iptal: 'Şimdi değil' };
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
    '.fb-row{margin-bottom:14px}.fb-label{display:block;font-size:13.5px;font-weight:500;margin:0 0 6px}.fb-opt{color:#6a6f76;font-weight:400}' +
    '.fb-field{width:100%;box-sizing:border-box;font-family:inherit;font-size:16px;padding:10px 12px;background:#fff}textarea.fb-field{min-height:76px;resize:vertical;line-height:1.45}' +
    '.fb-hata{margin:0 0 12px;font-size:13.5px;color:#c0362c}' +
    '.fb-actions{display:flex;gap:10px;justify-content:flex-end}.fb-btn{font-family:inherit;font-weight:500;font-size:14px;cursor:pointer;border:1px solid transparent}.fb-btn:disabled{opacity:.4;cursor:default}' +
    '.fb-tamam{margin:8px 0 18px;font-size:14.5px;line-height:1.5;color:#565b62}';
  var ort = null, onceki = null;

  function oku(k) { try { return localStorage.getItem(k) === '1'; } catch (e) { return false; } }
  function kapat() {
    if (!ort) return;
    ort.remove(); ort = null;
    document.documentElement.style.overflow = '';
    if (onceki && onceki.focus) onceki.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });

  function ac(t) {
    if (ort) return;
    if (!document.getElementById('fb-css')) {
      var css = document.createElement('style');
      css.id = 'fb-css'; css.textContent = CSS; document.head.appendChild(css);
    }
    onceki = document.activeElement;
    var puanlar = '';
    for (var i = 1; i <= 5; i++) puanlar += '<label><input type="radio" name="fbPuan" value="' + i + '" aria-label="5 üzerinden ' + i + '"><span aria-hidden="true">' + i + '</span></label>';
    ort = document.createElement('div');
    ort.className = 'fb-overlay';
    ort.innerHTML = '<div class="fb-modal" role="dialog" aria-modal="true" aria-labelledby="fbBaslik" tabindex="-1">' +
      '<div class="fb-head"><h2 class="fb-title" id="fbBaslik">' + t.baslik + '</h2><button class="fb-close" type="button" aria-label="Kapat"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>' +
      '<form class="fb-form" novalidate><fieldset class="fb-puan"><legend>' + t.soru + '</legend><div class="fb-puanlar">' + puanlar + '</div><div class="fb-uclar" aria-hidden="true"><span>Kötü</span><span>Çok iyi</span></div></fieldset>' +
      '<div class="fb-row"><label class="fb-label" for="fbMsg">Eklemek istediğin bir şey var mı? <span class="fb-opt">(isteğe bağlı)</span></label><textarea id="fbMsg" class="fb-field" maxlength="1500" placeholder="' + t.ornek + '"></textarea></div>' +
      (t.eposta && !oku('ehliyet-oturum') ? '<div class="fb-row" id="fbEpostaSatir" hidden><label class="fb-label" for="fbEmail">E-posta <span class="fb-opt">(yanıt istersen)</span></label><input id="fbEmail" type="email" maxlength="200" autocomplete="email" class="fb-field" placeholder="ornek@eposta.com"></div>' : '') +
      '<p class="fb-hata" role="alert" hidden>Gönderilemedi. Biraz sonra tekrar dene.</p>' +
      '<div class="fb-actions"><button type="button" class="fb-btn fb-btn-ghost" data-kapat>' + (t.iptal || 'Vazgeç') + '</button><button type="submit" class="fb-btn fb-btn-primary" disabled>Gönder</button></div></form></div>';
    document.body.appendChild(ort);
    document.documentElement.style.overflow = 'hidden';
    var pencere = ort, kutu = ort.firstChild, form = ort.querySelector('form'), alan = ort.querySelector('#fbMsg');
    var gonder = ort.querySelector('[type=submit]'), satir = ort.querySelector('#fbEpostaSatir'), hata = ort.querySelector('.fb-hata');
    // Yazı alanına odaklanmıyoruz: telefonda klavye açılıp puanları kapatır.
    kutu.focus({ preventScroll: true });
    function puan() { var s = form.querySelector('[name=fbPuan]:checked'); return s ? Number(s.value) : null; }
    // Puan ya da yazı, biri yeterli.
    form.addEventListener('input', function () {
      var yazdi = !!alan.value.trim();
      gonder.disabled = !puan() && !yazdi;
      if (satir) satir.hidden = !yazdi;
    });
    kutu.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var l = kutu.querySelectorAll('button:not(:disabled),textarea,input:not([type=radio]),[name=fbPuan]:checked'), g = Array.prototype.filter.call(l, function (x) { return x.offsetParent; });
      if (e.shiftKey && (document.activeElement === g[0] || document.activeElement === kutu)) { e.preventDefault(); g[g.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === g[g.length - 1]) { e.preventDefault(); g[0].focus(); }
    });
    ort.addEventListener('mousedown', function (e) { if (e.target === pencere) kapat(); });
    ort.querySelector('.fb-close').addEventListener('click', kapat);
    ort.querySelector('[data-kapat]').addEventListener('click', kapat);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (gonder.disabled) return;
      var eposta = satir && !satir.hidden ? satir.querySelector('input').value.trim() : '';
      gonder.disabled = true; gonder.textContent = 'Gönderiliyor…'; hata.hidden = true;
      import('/assets/js/firebase.js').then(function (m) {
        return m.geriBildirimKaydet({ mesaj: (t.etiket || '') + (alan.value.trim() || YAZISIZ), email: eposta, puan: puan() });
      }).then(function () {
        kutu.innerHTML = '<h2 class="fb-title" id="fbBaslik">Teşekkürler!</h2><p class="fb-tamam" role="status">Geri bildirimin bize ulaştı.</p><div class="fb-actions"><button type="button" class="fb-btn fb-btn-primary">Kapat</button></div>';
        var k = kutu.querySelector('button'); k.addEventListener('click', kapat); k.focus();
      }).catch(function (err) {
        console.error('Geri bildirim gönderilemedi:', err);
        gonder.disabled = false; gonder.textContent = 'Gönder'; hata.hidden = false;
      });
    });
  }

  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest || !e.target.closest('.foot-feedback, [data-feedback], [data-pk-feedback]')) return;
    e.preventDefault();
    ac(GENEL);
  });
  window.addEventListener('deneme-kaydedildi', function (e) {
    if (!e.detail || e.detail.sayi !== 1 || oku(ANAHTAR)) return;
    setTimeout(function () { // önce sonuç görülsün
      if (oku(ANAHTAR) || ort) return;
      try { localStorage.setItem(ANAHTAR, '1'); } catch (x) {}
      ac(ILK_DENEME);
    }, 5000);
  });
})();
