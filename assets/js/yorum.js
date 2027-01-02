/* İçerik sayfalarının sonundaki puan ve yorum alanı: <section class="yorum-alan" data-sayfa="/yol/">.
   1. Puan: "Bu yazı ne kadar işine yaradı?" + beş yıldız. Tek dokunuşla kaydedilir, tarayıcı başına sayfada bir kez.
      Ortalama, puan verildikten sonra gösterilir (önce gösterilirse verilecek puanı etkiler).
   2. Yorum ya da soru: pencere açılır. Ad tarayıcıda gizlenir (Ay*** To***), tam ad hiç gönderilmez. Yorum
      'bekliyor' olarak kaydedilir; site sahibi dashboard'dan yayınlar ve yanıtlar.
   3. Yorumlar: yayındaki yorumlar ve yanıtları. Alan ekrana yaklaşınca okunur.
   Kayıt: Firestore puanlar ve yorumlar koleksiyonları (SDK yüklenmesin diye REST). Canlı site dışında ve site
   sahibinin tarayıcısında kayıt yazılmaz; pencere yine çalışır. */
(function () {
  var alan = document.querySelector('.yorum-alan[data-sayfa]');
  if (!alan) return;
  var SAYFA = alan.getAttribute('data-sayfa');
  var KOK = 'projects/ehliyet-52d4d/databases/(default)/documents', API = 'https://firestore.googleapis.com/v1/' + KOK;
  var CANLI = location.hostname === 'ehliyet.digital';
  var YILDIZ = '<svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17.1 6.6 20l1.1-6.1-4.5-4.3 6.1-.8z" stroke-width="1.7" stroke-linejoin="round"/></svg>';
  var CSS =
    '.yorum-alan{margin:56px 0 0;font-family:inherit;color:#1c1d20}' +
    '.yr-kart{border:1px solid #e9ecf0;border-radius:14px;padding:20px 22px 6px;background:#fff}' +
    '.yorum-alan h2.yr-soru{margin:0;padding:0;border:0;font-size:16.5px;font-weight:600;letter-spacing:-.01em;line-height:1.35}' +
    '.yorum-alan p.yr-ozet{margin:3px 0 0;font-size:13.5px;color:#69727f;min-height:0}' +
    '.yr-yildizlar{display:flex;gap:4px;margin:12px 0 0 -5px;border:0;padding:0;min-width:0}' +
    '.yr-yildizlar button{border:0;background:none;padding:5px;margin:0;cursor:pointer;line-height:0;border-radius:8px;color:#e8a100}' +
    '.yr-yildizlar button svg{fill:none;stroke:currentColor;transition:fill .1s}' +
    '.yr-yildizlar button.dolu svg{fill:currentColor}' +
    '.yr-yildizlar[data-kilit] button{cursor:default}' +
    '.yorum-alan p.yr-ipucu{margin:6px 0 14px;font-size:13.5px;color:#69727f}' +
    '.yr-yaz{display:flex;align-items:center;gap:10px;width:100%;margin:0;padding:15px 0;border:0;border-top:1px solid #e9ecf0;background:none;font:inherit;font-size:15px;font-weight:600;color:#1c1d20;cursor:pointer;text-align:left}' +
    '.yr-yaz span{flex:1}.yr-yaz svg{flex:none;color:#69727f}.yr-yaz:hover span{text-decoration:underline}' +
    '.yr-liste{margin:44px 0 0}' +
    '.yr-bas{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 18px}' +
    '.yorum-alan .yr-bas h2{margin:0;padding:0;border:0;font-size:22px;letter-spacing:-.02em;display:flex;align-items:center;gap:10px}' +
    '.yr-bas h2 i{font-style:normal;font-size:13px;font-weight:600;padding:2px 8px;border-radius:7px;background:#f4f5f7;color:#69727f}' +
    '.yr-btn{font:inherit;font-size:14px;font-weight:500;padding:9px 16px;border:1px solid #cad0d9;border-radius:9px;background:#fff;color:#1c1d20;cursor:pointer}.yr-btn:hover{border-color:#202123}' +
    '.yr-yorum{padding:18px 0;border-top:1px solid #e9ecf0}' +
    '.yr-ust{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 10px}' +
    '.yr-kim{display:inline-flex;align-items:center;gap:8px;padding:3px 12px 3px 3px;border-radius:999px;background:#f4f5f7;font-size:14px;font-weight:600}' +
    '.yr-kim b{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:#202123;color:#fff;font-size:12px;font-weight:600}' +
    '.yr-kim.biz b{background:#ffd43b;color:#202123}' +
    '.yr-zaman{font-size:13px;color:#69727f;white-space:nowrap}' +
    '.yorum-alan p.yr-metin{margin:0;font-size:15px;line-height:1.6;color:#3b3f46;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.yr-yanit{margin:16px 0 0 24px;padding:16px 0 0 18px;border-left:2px solid #e9ecf0}' +
    '.yr-ortu{position:fixed;inset:0;z-index:1001;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,9,10,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}' +
    '.yr-pencere{width:100%;max-width:520px;max-height:calc(100vh - 32px);overflow:auto;box-sizing:border-box;background:#fff;border-radius:14px;padding:24px;outline:none;color:#1c1d20}' +
    '.yr-pbas{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}' +
    '.yr-pbas h2{margin:0;font-size:19px;font-weight:600;letter-spacing:-.02em;line-height:1.3}' +
    '.yr-kapat{border:0;background:none;cursor:pointer;color:#6a6f76;padding:8px;margin:-8px -8px 0 0;border-radius:8px;line-height:0}.yr-kapat:hover{background:#f3f3f3;color:#08090a}' +
    '.yr-acik{margin:6px 0 16px;font-size:14px;line-height:1.5;color:#565b62}' +
    '.yr-puansatir{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px 8px 16px;border-radius:10px;background:#fff8e1;margin:0 0 16px}' +
    '.yr-puansatir>span{font-size:14.5px;font-weight:600;color:#5c4200}.yr-puansatir .yr-yildizlar{margin:0}' +
    '.yr-satir{margin:0 0 14px}.yr-satir label{display:block;font-size:13.5px;font-weight:600;margin:0 0 6px}' +
    '.yr-girdi{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #d3d8df;border-radius:9px;background:#fff;color:#1c1d20}' +
    'textarea.yr-girdi{min-height:96px;resize:vertical;line-height:1.45}' +
    '.yr-onay{display:flex;align-items:flex-start;gap:10px;margin:0 0 16px;font-size:13px;line-height:1.45;color:#565b62;cursor:pointer}' +
    '.yr-onay input{flex:none;width:18px;height:18px;margin:1px 0 0;accent-color:#202123}.yr-onay a{color:inherit;text-decoration:underline}' +
    '.yr-hata{margin:0 0 12px;font-size:13.5px;color:#c0362c}' +
    '.yr-gonder{width:100%;font:inherit;font-size:15px;font-weight:600;padding:12px;border:0;border-radius:10px;background:#202123;color:#fff;cursor:pointer}.yr-gonder:disabled{opacity:.35;cursor:default}' +
    '.yr-pencere [hidden]{display:none}' +
    '@media(max-width:640px){.yorum-alan{margin-top:40px}.yr-kart{padding:16px 16px 4px}.yorum-alan h2.yr-soru{font-size:15.5px}.yorum-alan .yr-bas h2{font-size:19px}.yr-yanit{margin-left:8px;padding-left:14px}.yr-pencere{padding:18px}.yr-puansatir{padding-left:12px}.yr-yildizlar button svg{width:28px;height:28px}}';

  function sakla(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function rastgele() { return [].map.call(crypto.getRandomValues(new Uint8Array(12)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function el(etiket, sinif, metin) { var e = document.createElement(etiket); if (sinif) e.className = sinif; if (metin != null) e.textContent = metin; return e; }
  var yazar = CANLI && !sakla('ehliyet-sahip'); // canlı site dışında ve site sahibinde kayıt yazılmaz

  function yaz(koleksiyon, alanlar) {
    if (!yazar) return Promise.resolve(true);
    var gun = new Date(Date.now() + 108e5).toISOString().slice(0, 10);
    alanlar.sayfa = { stringValue: SAYFA }; alanlar.gun = { stringValue: gun };
    return fetch(API + ':commit', {
      method: 'POST', headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ writes: [{ update: { name: KOK + '/' + koleksiyon + '/' + rastgele(), fields: alanlar },
        updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }], currentDocument: { exists: false } }] })
    }).then(function (y) { if (!y.ok) throw new Error('kayit ' + y.status); return true; });
  }
  function sayfaSuzgeci() { return { fieldFilter: { field: { fieldPath: 'sayfa' }, op: 'EQUAL', value: { stringValue: SAYFA } } }; }
  function sor(yol, govde) {
    return fetch(API + ':' + yol, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(govde) })
      .then(function (y) { if (!y.ok) throw new Error('okuma ' + y.status); return y.json(); });
  }
  function ortalamaAl() {
    if (!CANLI) return Promise.resolve(null);
    return sor('runAggregationQuery', { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: 'puanlar' }], where: sayfaSuzgeci() },
      aggregations: [{ alias: 'n', count: {} }, { alias: 'ort', avg: { field: { fieldPath: 'puan' } } }] } })
      .then(function (v) {
        var a = v[0] && v[0].result && v[0].result.aggregateFields; if (!a) return null;
        var n = Number(a.n.integerValue || 0), ort = a.ort && (a.ort.doubleValue != null ? a.ort.doubleValue : a.ort.integerValue);
        return n && ort != null ? { n: n, ort: Number(ort) } : null;
      }).catch(function () { return null; });
  }
  function yorumlariAl() {
    if (!CANLI) { try { return Promise.resolve(JSON.parse(sakla('yorum-demo') || '[]')); } catch (e) { return Promise.resolve([]); } }
    return sor('runQuery', { structuredQuery: { from: [{ collectionId: 'yorumlar' }], limit: 100, where: { compositeFilter: { op: 'AND', filters: [sayfaSuzgeci(),
      { fieldFilter: { field: { fieldPath: 'durum' }, op: 'EQUAL', value: { stringValue: 'yayinda' } } }] } } } })
      .then(function (v) {
        return v.filter(function (x) { return x.document; }).map(function (x) {
          var f = x.document.fields || {}, s = function (k) { return f[k] && f[k].stringValue || ''; }, z = function (k) { return f[k] && f[k].timestampValue ? Date.parse(f[k].timestampValue) : 0; };
          return { ad: s('ad'), metin: s('metin'), t: z('t'), yanit: s('yanit'), yanitT: z('yanitT') };
        });
      }).catch(function () { return []; });
  }

  // "Ayşe Topal" -> "Ay*** To***": sayfada ve kayıtta yalnızca bu hâli bulunur.
  function gizle(ad) {
    return ad.replace(/[*]/g, '').trim().split(/\s+/).filter(Boolean).slice(0, 4).map(function (k) { return Array.from(k).slice(0, 2).join('') + '***'; }).join(' ');
  }
  function once(t) {
    var g = Math.floor((Date.now() - t) / 864e5);
    if (!t || g < 1) return 'bugün';
    if (g < 7) return g + ' gün önce';
    if (g < 30) return Math.floor(g / 7) + ' hafta önce';
    if (g < 365) return Math.floor(g / 30) + ' ay önce';
    return Math.floor(g / 365) + ' yıl önce';
  }

  // Beş yıldız: sec(puan) dokunulunca çağrılır. kilitle() sonrası değişmez.
  function yildizlar(etiket, sec) {
    var kutu = el('div', 'yr-yildizlar'), secili = 0, kilit = false, d = [];
    kutu.setAttribute('role', 'group'); kutu.setAttribute('aria-label', etiket);
    function boya(n) { d.forEach(function (b, i) { b.classList.toggle('dolu', i < n); }); }
    for (var i = 1; i <= 5; i++) (function (n) {
      var b = el('button'); b.type = 'button'; b.innerHTML = YILDIZ; b.setAttribute('aria-label', '5 üzerinden ' + n); b.setAttribute('aria-pressed', 'false');
      b.addEventListener('mouseenter', function () { if (!kilit) boya(n); });
      b.addEventListener('mouseleave', function () { if (!kilit) boya(secili); });
      b.addEventListener('click', function () { if (kilit) return; api.koy(n); sec(n); });
      d.push(b); kutu.appendChild(b);
    })(i);
    var api = { kutu: kutu, deger: function () { return secili; },
      koy: function (n) { secili = n; boya(n); d.forEach(function (b, i) { b.setAttribute('aria-pressed', i === n - 1 ? 'true' : 'false'); }); },
      kilitle: function () { kilit = true; kutu.setAttribute('data-kilit', ''); d.forEach(function (b) { b.tabIndex = -1; }); } };
    return api;
  }

  var PUAN_ANAHTAR = 'ehliyet-puan:' + SAYFA, verilen = Number(sakla(PUAN_ANAHTAR)) || 0;
  var stil = el('style'); stil.textContent = CSS; document.head.appendChild(stil);

  var kart = el('div', 'yr-kart'), ozet = el('p', 'yr-ozet'), ipucu = el('p', 'yr-ipucu', 'Puan vermek için bir yıldıza dokun');
  var soru = el('h2', 'yr-soru', 'Bu yazı ne kadar işine yaradı?');
  var ana = yildizlar('Bu yazıya puan ver', function (n) { puanVer(n); });
  var yazDugme = el('button', 'yr-yaz'); yazDugme.type = 'button';
  yazDugme.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg><span>Yorum yaz veya soru sor</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
  yazDugme.addEventListener('click', pencereAc);
  ozet.hidden = true;
  kart.appendChild(soru); kart.appendChild(ozet); kart.appendChild(ana.kutu); kart.appendChild(ipucu); kart.appendChild(yazDugme);
  var liste = el('div', 'yr-liste'); liste.hidden = true;
  alan.appendChild(kart); alan.appendChild(liste);

  function ozetGoster() {
    ortalamaAl().then(function (o) {
      if (!o) return;
      ozet.textContent = '5 üzerinden ortalama ' + o.ort.toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' · ' + o.n.toLocaleString('tr-TR') + ' değerlendirme';
      ozet.hidden = false;
    });
  }
  function puanIsle(n) {
    verilen = n; sakla(PUAN_ANAHTAR, String(n));
    ana.koy(n); ana.kilitle(); ipucu.textContent = 'Puanın: 5 üzerinden ' + n + '. Teşekkürler!';
  }
  function puanVer(n) {
    if (verilen) return Promise.resolve();
    puanIsle(n);
    return yaz('puanlar', { puan: { integerValue: String(n) } }).then(ozetGoster, function () {});
  }
  if (verilen) { ana.koy(verilen); ana.kilitle(); ipucu.textContent = 'Puanın: 5 üzerinden ' + verilen + '. Teşekkürler!'; }

  function yorumCiz(y) {
    var k = el('div', 'yr-yorum'), ust = el('div', 'yr-ust'), kim = el('span', 'yr-kim');
    kim.appendChild(el('b', null, Array.from(y.ad)[0] || '?')); kim.appendChild(document.createTextNode(y.ad));
    ust.appendChild(kim); ust.appendChild(el('span', 'yr-zaman', once(y.t)));
    k.appendChild(ust); k.appendChild(el('p', 'yr-metin', y.metin));
    if (y.yanit) {
      var yn = el('div', 'yr-yanit'), yu = el('div', 'yr-ust'), biz = el('span', 'yr-kim biz');
      biz.appendChild(el('b', null, 'e')); biz.appendChild(document.createTextNode('ehliyet.digital'));
      yu.appendChild(biz); yu.appendChild(el('span', 'yr-zaman', once(y.yanitT || y.t)));
      yn.appendChild(yu); yn.appendChild(el('p', 'yr-metin', y.yanit)); k.appendChild(yn);
    }
    return k;
  }
  function listeCiz(l) {
    if (!l.length) return;
    l.sort(function (a, b) { return b.t - a.t; });
    var bas = el('div', 'yr-bas'), h = el('h2', null, 'Yorumlar'), dugme = el('button', 'yr-btn', 'Yorum yaz');
    h.appendChild(el('i', null, String(l.length))); dugme.type = 'button'; dugme.addEventListener('click', pencereAc);
    bas.appendChild(h); bas.appendChild(dugme); liste.appendChild(bas);
    l.forEach(function (y) { liste.appendChild(yorumCiz(y)); });
    liste.hidden = false;
  }
  var okundu = false;
  function oku() { if (okundu) return; okundu = true; yorumlariAl().then(listeCiz); if (verilen) ozetGoster(); }
  if ('IntersectionObserver' in window) {
    var goz = new IntersectionObserver(function (g) { if (g.some(function (x) { return x.isIntersecting; })) { goz.disconnect(); oku(); } }, { rootMargin: '400px' });
    goz.observe(alan);
  } else oku();

  var ortu = null, onceki = null;
  function kapat() {
    if (!ortu) return;
    ortu.remove(); ortu = null; document.documentElement.style.overflow = '';
    if (onceki && onceki.focus) onceki.focus();
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ortu) kapat(); });
  function pencereAc() {
    if (ortu) return;
    onceki = document.activeElement;
    ortu = el('div', 'yr-ortu');
    ortu.innerHTML = '<div class="yr-pencere" role="dialog" aria-modal="true" aria-labelledby="yrBaslik" tabindex="-1">' +
      '<div class="yr-pbas"><h2 id="yrBaslik">Yorumun ya da sorun</h2><button class="yr-kapat" type="button" aria-label="Kapat"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>' +
      '<p class="yr-acik">Yorumun, adın gizlenerek (örneğin Ay*** To***) bu sayfadaki yorumlar bölümünde yayımlanabilir.</p>' +
      '<form novalidate><div class="yr-puansatir"><span>Puanın</span></div>' +
      '<div class="yr-satir"><label for="yrAd">Ad Soyad</label><input id="yrAd" class="yr-girdi" type="text" maxlength="60" autocomplete="name" placeholder="Adını ve soyadını yaz"></div>' +
      '<div class="yr-satir"><label for="yrMetin">Yorumun veya sorun</label><textarea id="yrMetin" class="yr-girdi" maxlength="1500" placeholder="Görüşünü ya da sorunu yaz"></textarea></div>' +
      '<label class="yr-onay"><input type="checkbox" id="yrOnay"><span>Yorumumun, adım gizlenerek bu sayfada yayımlanmasını kabul ediyorum. Ayrıntı: <a href="/gizlilik/" target="_blank" rel="noopener">Gizlilik Politikası</a>.</span></label>' +
      '<p class="yr-hata" role="alert" hidden>Gönderilemedi. Biraz sonra tekrar dene.</p>' +
      '<button type="submit" class="yr-gonder" disabled>Gönder</button></form></div>';
    document.body.appendChild(ortu); document.documentElement.style.overflow = 'hidden';
    var pencere = ortu.firstChild, form = pencere.querySelector('form'), ad = pencere.querySelector('#yrAd'), metin = pencere.querySelector('#yrMetin'),
      onay = pencere.querySelector('#yrOnay'), gonder = pencere.querySelector('.yr-gonder'), hata = pencere.querySelector('.yr-hata');
    var ic = yildizlar('Puanın', function () {});
    if (verilen) { ic.koy(verilen); ic.kilitle(); }
    pencere.querySelector('.yr-puansatir').appendChild(ic.kutu);
    function hazir() { return gizle(ad.value).length >= 4 && metin.value.trim().length >= 3 && onay.checked; }
    function denetle() { gonder.disabled = !hazir(); }
    [ad, metin, onay].forEach(function (x) { x.addEventListener('input', denetle); x.addEventListener('change', denetle); });
    pencere.querySelector('.yr-kapat').addEventListener('click', kapat);
    ortu.addEventListener('mousedown', function (e) { if (e.target === ortu) kapat(); });
    pencere.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var g = Array.prototype.filter.call(pencere.querySelectorAll('button:not(:disabled):not([tabindex="-1"]),input,textarea,a'), function (x) { return x.offsetParent; });
      var ilk = g[0], son = g[g.length - 1];
      if (e.shiftKey && (document.activeElement === ilk || document.activeElement === pencere)) { e.preventDefault(); son.focus(); }
      else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
    });
    pencere.focus({ preventScroll: true });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!hazir() || gonder.disabled) return;
      gonder.disabled = true; hata.hidden = true;
      var puan = ic.deger();
      yaz('yorumlar', { ad: { stringValue: gizle(ad.value) }, metin: { stringValue: metin.value.trim() }, durum: { stringValue: 'bekliyor' },
        puan: puan ? { integerValue: String(puan) } : { nullValue: null } })
        .then(function () {
          if (puan && !verilen) puanVer(puan);
          if (!pencere.isConnected) return;
          pencere.innerHTML = '<div class="yr-pbas"><h2 id="yrBaslik">Teşekkürler!</h2></div><p class="yr-acik" role="status">Yorumun bize ulaştı. İncelendikten sonra bu sayfada yayımlanır.</p><button type="button" class="yr-gonder">Kapat</button>';
          var k = pencere.querySelector('button'); k.addEventListener('click', kapat); k.focus();
        }, function () { hata.hidden = false; gonder.disabled = false; });
    });
  }
})();
