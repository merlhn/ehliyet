!function(){var e,t,r=0;function a(){if(t.innerHTML='<div class="fb-head"><h2 class="fb-title">Geri bildirim gönder</h2><button class="fb-close" type="button" aria-label="Kapat"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><p class="fb-sub">Bir hatayı bildir, öneride bulun ya da aklındakini yaz. Okuyoruz.</p><form class="fb-form" novalidate><div class="fb-row"><label class="fb-label">Genel değerlendirme <span class="fb-opt">(isteğe bağlı)</span></label><div class="fb-stars" role="radiogroup" aria-label="Puan (1-5)"></div></div><div class="fb-row"><label class="fb-label" for="fbMsg">Yorumun</label><textarea id="fbMsg" class="fb-field" placeholder="Yaz..." required></textarea><p class="fb-err" id="fbMsgErr">Lütfen bir şeyler yaz.</p></div><div class="fb-row"><label class="fb-label" for="fbEmail">E-posta <span class="fb-opt">(isteğe bağlı — sana dönebilmemiz için)</span></label><input id="fbEmail" type="email" class="fb-field" placeholder="ornek@eposta.com"></div><div class="fb-actions"><button type="button" class="fb-btn fb-btn-ghost fb-cancel">Vazgeç</button><button type="submit" class="fb-btn fb-btn-primary fb-submit">Gönder</button></div></form>',t.querySelector(".fb-close").addEventListener("click",n),t.querySelector(".fb-cancel").addEventListener("click",n),t.querySelector(".fb-form").addEventListener("submit",i),function(){try{return"1"===localStorage.getItem("ehliyet-oturum")}catch(e){return!1}}()){var e=t.querySelector("#fbEmail");e&&e.closest(".fb-row").remove()}r=0;for(var a=t.querySelector(".fb-stars"),o=1;o<=5;o++){var l=document.createElement("button");l.type="button",l.className="fb-star",l.setAttribute("data-puan",o),l.setAttribute("role","radio"),l.setAttribute("aria-label",o+" yıldız"),l.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',l.addEventListener("click",function(){var e=Number(this.getAttribute("data-puan"));r=r===e?0:e;for(var t=a.querySelectorAll(".fb-star"),o=0;o<t.length;o++){var n=Number(t[o].getAttribute("data-puan"))<=r;t[o].classList.toggle("dolu",n),t[o].setAttribute("aria-checked",String(n&&Number(t[o].getAttribute("data-puan"))===r))}}),a.appendChild(l)}}function o(r){r&&r.preventDefault&&r.preventDefault(),function(){if(!e){var r=document.createElement("style");r.textContent=".fb-overlay{position:fixed;inset:0;z-index:1000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(8,9,10,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}.fb-overlay.open{display:flex}.fb-modal{width:100%;max-width:460px;background:#fff;border:1px solid #ececec;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.18);padding:26px;transform:translateY(10px);opacity:0;transition:transform .18s,opacity .18s;font-family:inherit}.fb-overlay.open .fb-modal{transform:none;opacity:1}.fb-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:6px}.fb-title{font-size:19px;font-weight:600;letter-spacing:-.02em;margin:0;color:#08090a}.fb-close{border:none;background:none;cursor:pointer;color:#6a6f76;padding:4px;margin:-4px -4px 0 0;border-radius:8px;line-height:0}.fb-close:hover{background:#f3f3f3;color:#08090a}.fb-sub{font-size:14px;color:#6a6f76;line-height:1.5;margin:0 0 18px}.fb-label{display:block;font-size:13px;font-weight:500;color:#3a3d42;margin:0 0 6px}.fb-opt{color:#9aa0a6;font-weight:400}.fb-field{width:100%;font-family:inherit;font-size:14.5px;color:#08090a;border:1px solid #ececec;border-radius:12px;padding:11px 13px;outline:none;transition:.15s;background:#fff}.fb-field::placeholder{color:#aab0b6}.fb-field:focus{border-color:#08090a;box-shadow:0 0 0 3px rgba(8,9,10,.06)}textarea.fb-field{min-height:120px;resize:vertical;line-height:1.55}.fb-row{margin-bottom:14px}.fb-stars{display:flex;gap:4px}.fb-star{border:none;background:none;cursor:pointer;padding:3px;line-height:0;color:#d8dadd;border-radius:8px;transition:.12s}.fb-star:hover{background:#f5f5f5}.fb-star.dolu{color:#08090a}.fb-err{color:#c0362c;font-size:13px;margin:7px 0 0;display:none}.fb-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:20px}.fb-btn{font-family:inherit;font-weight:500;font-size:14px;line-height:1;cursor:pointer;border-radius:999px;padding:11px 20px;transition:.15s;border:1px solid transparent}.fb-btn-primary{background:#08090a;color:#fff;border-color:#08090a}.fb-btn-primary:hover{background:#26282c}.fb-btn-primary:disabled{opacity:.5;cursor:default}.fb-btn-ghost{background:#fff;color:#08090a;border-color:#ececec}.fb-btn-ghost:hover{background:#fafafa;border-color:#c8c8c8}.fb-success{text-align:center;padding:12px 4px 4px}.fb-check{width:52px;height:52px;border-radius:50%;background:#eaf7ee;color:#16a34a;display:flex;align-items:center;justify-content:center;margin:0 auto 16px}.fb-success h3{margin:0 0 8px;font-size:19px;font-weight:600;letter-spacing:-.02em;color:#08090a}.fb-success p{margin:0 auto;font-size:14.5px;color:#6a6f76;line-height:1.55;max-width:300px}@media(max-width:520px){.fb-modal{padding:22px;border-radius:16px}}",document.head.appendChild(r),(e=document.createElement("div")).className="fb-overlay",e.setAttribute("role","dialog"),e.setAttribute("aria-modal","true"),e.innerHTML='<div class="fb-modal"><div class="fb-content"></div></div>',document.body.appendChild(e),t=e.querySelector(".fb-content"),e.addEventListener("mousedown",function(t){t.target===e&&n()}),document.addEventListener("keydown",function(t){"Escape"===t.key&&e.classList.contains("open")&&n()})}}(),a(),e.classList.add("open"),document.documentElement.style.overflow="hidden",setTimeout(function(){var e=t.querySelector("#fbMsg");e&&e.focus()},60)}function n(){e&&(e.classList.remove("open"),document.documentElement.style.overflow="")}function i(e){e.preventDefault();var a=t.querySelector("#fbMsg"),o=t.querySelector("#fbEmail"),i=(a.value||"").trim();if(!i)return t.querySelector("#fbMsgErr").style.display="block",void a.focus();var l,s=t.querySelector(".fb-submit");s.disabled=!0,s.textContent="Gönderiliyor...",(l={message:i,email:o?(o.value||"").trim():"",rating:r||null},import("/assets/js/firebase.js").then(function(e){return e.geriBildirimKaydet({mesaj:l.message,email:l.email,puan:l.rating})})).then(function(){if(typeof gtag==="function"){gtag("event","feedback_submit",{rating:r||0,has_message:!!i})}t.innerHTML='<div class="fb-success"><div class="fb-check"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div><h3>Teşekkürler!</h3><p>Geri bildirimin bize ulaştı. Zaman ayırdığın için sağ ol.</p><button type="button" class="fb-btn fb-btn-primary fb-done" style="margin-top:20px">Kapat</button></div>',t.querySelector(".fb-done").addEventListener("click",n)}).catch(function(e){console.error("Geri bildirim hatası:",e),s.disabled=!1,s.textContent="Gönder",alert("Bir sorun oluştu, lütfen biraz sonra tekrar dene.")})}document.addEventListener("click",function(e){(e.target&&e.target.closest?e.target.closest(".foot-feedback, [data-feedback], [data-pk-feedback]"):null)&&o(e)})}();
// İlk deneme sonrası kısa anket. Sınav sayfaları sonuç kaydedilince 'deneme-kaydedildi'
// olayını yollar; hesaptaki ilk denemede (sayi === 1) bir kez açılır. Cevaplar mevcut
// feedback koleksiyonuna mesaj metni olarak yazılır (kurallar yeni alan kabul etmez).
// Analytics: ilk_deneme_anket_view, ilk_deneme_anket_submit, ilk_deneme_anket_dismiss.
(function () {
  var ANAHTAR = 'ehliyet-ilk-deneme-anket';
  function gosterildi() { try { return localStorage.getItem(ANAHTAR) === '1'; } catch (e) { return false; } }
  function isaretle() { try { localStorage.setItem(ANAHTAR, '1'); } catch (e) {} }
  function olay(ad, p) { try { typeof gtag === 'function' && gtag('event', ad, p || {}); } catch (e) {} }

  window.addEventListener('deneme-kaydedildi', function (e) {
    if (!e.detail || e.detail.sayi !== 1 || gosterildi()) return;
    setTimeout(ac, 2500);
  });

  function ac() {
    if (gosterildi()) return;
    isaretle();
    var css = document.createElement('style');
    css.textContent =
      '.ia-ort{position:fixed;inset:0;z-index:1001;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,9,10,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
      '.ia-kutu{width:100%;max-width:440px;max-height:calc(100vh - 40px);overflow:auto;background:#fff;border:1px solid #ececec;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.18);padding:24px;font-family:inherit;color:#08090a}' +
      '.ia-kutu h2{margin:0 0 6px;font-size:19px;font-weight:600;letter-spacing:-.02em}' +
      '.ia-kutu p{margin:0 0 16px;font-size:14px;line-height:1.5;color:#6a6f76}' +
      '.ia-etiket{display:block;margin:0 0 8px;font-size:14px;font-weight:600}' +
      '.ia-satir{margin:0 0 18px}' +
      '.ia-yildiz{display:flex;gap:6px}' +
      '.ia-yildiz button{border:0;background:none;padding:2px;cursor:pointer;color:#d6d8db}' +
      '.ia-yildiz button.dolu{color:#f59e0b}' +
      '.ia-cip{display:flex;flex-wrap:wrap;gap:8px}' +
      '.ia-cip button{font:inherit;font-size:13.5px;padding:7px 12px;border:1px solid #d6d8db;border-radius:999px;background:#fff;cursor:pointer;color:#08090a}' +
      '.ia-cip button.secili{border-color:#08090a;background:#08090a;color:#fff}' +
      '.ia-kutu textarea{width:100%;min-height:70px;box-sizing:border-box;font:inherit;font-size:14px;padding:10px;border:1px solid #d6d8db;border-radius:10px;resize:vertical}' +
      '.ia-alt{display:flex;justify-content:flex-end;gap:10px}' +
      '.ia-btn{font:inherit;font-size:13.5px;font-weight:500;padding:9px 16px;border-radius:999px;border:1px solid #08090a;background:#08090a;color:#fff;cursor:pointer}' +
      '.ia-btn:disabled{opacity:.4;cursor:default}' +
      '.ia-btn.ia-ikincil{background:#fff;color:#08090a;border-color:#ececec}';
    document.head.appendChild(css);
    var puan = 0, ne = '';
    var ZAMAN = ['Bu ay', '1-3 ay içinde', 'Daha sonra', 'Henüz belli değil'];
    var yildiz = '';
    for (var i = 1; i <= 5; i++) yildiz += '<button type="button" data-p="' + i + '" aria-label="' + i + ' yıldız"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg></button>';
    var ort = document.createElement('div');
    ort.className = 'ia-ort';
    ort.setAttribute('role', 'dialog');
    ort.setAttribute('aria-modal', 'true');
    ort.innerHTML = '<div class="ia-kutu"><h2>İlk denemen nasıl geçti?</h2><p>İki kısa soru. Cevapların siteyi geliştirmemize yardım ediyor.</p>' +
      '<div class="ia-satir"><span class="ia-etiket">Bu deneme sınavı sana ne kadar faydalı oldu?</span><div class="ia-yildiz">' + yildiz + '</div></div>' +
      '<div class="ia-satir"><span class="ia-etiket">Gerçek sınava ne zaman gireceksin?</span><div class="ia-cip">' +
      ZAMAN.map(function (z) { return '<button type="button">' + z + '</button>'; }).join('') + '</div></div>' +
      '<div class="ia-satir"><label class="ia-etiket" for="iaYorum">Neyi eklememizi ya da düzeltmemizi istersin? <span style="font-weight:400;color:#6a6f76">(isteğe bağlı)</span></label><textarea id="iaYorum" maxlength="1500"></textarea></div>' +
      '<div class="ia-alt"><button type="button" class="ia-btn ia-ikincil" data-kapat>Şimdi değil</button><button type="button" class="ia-btn" data-gonder disabled>Gönder</button></div></div>';
    document.body.appendChild(ort);
    olay('ilk_deneme_anket_view');
    var gonder = ort.querySelector('[data-gonder]');
    function guncelle() { gonder.disabled = !(puan || ne); }
    ort.querySelectorAll('.ia-yildiz button').forEach(function (b) {
      b.addEventListener('click', function () {
        puan = +b.getAttribute('data-p');
        ort.querySelectorAll('.ia-yildiz button').forEach(function (x) { x.classList.toggle('dolu', +x.getAttribute('data-p') <= puan); });
        guncelle();
      });
    });
    ort.querySelectorAll('.ia-cip button').forEach(function (b) {
      b.addEventListener('click', function () {
        ne = b.textContent;
        ort.querySelectorAll('.ia-cip button').forEach(function (x) { x.classList.toggle('secili', x === b); });
        guncelle();
      });
    });
    function kapat() { ort.remove(); }
    ort.querySelector('[data-kapat]').addEventListener('click', function () { olay('ilk_deneme_anket_dismiss'); kapat(); });
    gonder.addEventListener('click', function () {
      var yorum = (ort.querySelector('#iaYorum').value || '').trim();
      var mesaj = '[İlk deneme anketi] Faydalı: ' + (puan || '-') + '/5 | Sınav: ' + (ne || '-') + ' | Yorum: ' + (yorum || '-');
      gonder.disabled = true;
      gonder.textContent = 'Gönderiliyor...';
      import('/assets/js/firebase.js').then(function (m) {
        return m.geriBildirimKaydet({ mesaj: mesaj, email: '', puan: puan || null });
      }).then(function () {
        olay('ilk_deneme_anket_submit', { rating: puan || 0, sinav_zamani: ne || '', has_message: !!yorum });
        ort.querySelector('.ia-kutu').innerHTML = '<h2>Teşekkürler!</h2><p>Cevabın bize ulaştı.</p><div class="ia-alt"><button type="button" class="ia-btn" data-tamam>Kapat</button></div>';
        ort.querySelector('[data-tamam]').addEventListener('click', kapat);
      }).catch(function (err) {
        console.error('Anket gönderilemedi:', err);
        gonder.disabled = false;
        gonder.textContent = 'Tekrar dene';
      });
    });
  }
})();
