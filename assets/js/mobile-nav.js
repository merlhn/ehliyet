!function(){var e=document.createElement("style");e.textContent="@media(max-width:720px){.link-arrow,.hap-detay,.grup-link,.cat-go{padding:8px 0;margin:-8px 0;min-height:44px;align-items:center}.hap-detay{display:inline-flex}.grup-link{display:inline-flex}}.menu-toggle{display:none;align-items:center;justify-content:center;width:36px;height:36px;border:none;background:none;cursor:pointer;color:#08090a;padding:0}@media(max-width:860px){.nav{display:none!important;position:absolute;top:100%;left:0;right:0;background:#fff;border-bottom:1px solid #ececec;padding:12px 20px;flex-direction:column;gap:0;box-shadow:0 8px 24px rgba(0,0,0,.08);z-index:50}.nav.open{display:flex!important}.nav a{padding:12px 0;border-bottom:1px solid #f5f5f5;font-size:14px!important;white-space:normal}.nav a:last-child{border-bottom:none}.menu-toggle{display:flex}header{position:relative;gap:8px!important;padding-left:12px!important}}",document.head.appendChild(e);var t=document.querySelector("header"),n=t&&t.querySelector(".nav");if(t&&n){var o=document.createElement("button");o.className="menu-toggle",o.setAttribute("aria-label","Menü"),o.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',t.insertBefore(o,t.firstElementChild);var i='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';o.addEventListener("click",function(e){e.stopPropagation();var t=n.classList.toggle("open");o.innerHTML=t?'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>':i}),n.addEventListener("click",function(e){"A"===e.target.tagName&&(n.classList.remove("open"),o.innerHTML=i)}),document.addEventListener("click",function(e){n.classList.contains("open")&&!t.contains(e.target)&&(n.classList.remove("open"),o.innerHTML=i)})}}();
/* iPhone, yazısı 16px'ten küçük alana dokununca sayfayı yakınlaştırır; bu ayar onu kapatır (parmakla
   yakınlaştırma iPhone'da çalışmaya devam eder). Android'de parmakla yakınlaştırmayı da kapatacağı için yalnız iPhone/iPad. */
try{if(/iP(hone|ad|od)/.test(navigator.userAgent)||("MacIntel"===navigator.platform&&navigator.maxTouchPoints>1)){const v=document.querySelector('meta[name="viewport"]');if(v&&!/maximum-scale/.test(v.content)){
  const m=v.content+", maximum-scale=1",dik=matchMedia("(orientation:portrait)"),
    /* viewport-fit=cover olmadan iPhone alttaki çizginin payını (safe-area-inset-bottom) 0 verir, sabit çubuklar dibe
       yapışır. Yalnız dik tutuşta: yan tutuşta sayfa çentiğin altına girerdi. */
    ayarla=()=>{v.content=m+(dik.matches?", viewport-fit=cover":"")},
    /* Chrome payı 0 bildirebilir. Tarayıcının alt çubuğu gizlenip sayfa ekranın dibine inince (düğmesiz iPhone,
       dik tutuş) payı biz veririz; yoksa ekranın yuvarlak köşeleri çubuğun uçlarını keser. */
    pay=()=>{const dipte=dik.matches&&screen.height>=780&&screen.width<500&&screen.height-innerHeight<110;
      document.documentElement.style.setProperty("--alt-pay",dipte?"max(34px,env(safe-area-inset-bottom))":"env(safe-area-inset-bottom)")};
  ayarla();pay();dik.addEventListener("change",()=>{ayarla();pay()});addEventListener("resize",pay)}}}catch{}
/* Giriş kodu olmayan sayfalarda (soru, hap bilgi) üyenin günlük login kaydı: günde bir kez firebase.js yüklenir. */
try{const g=new Date(Date.now()+108e5).toISOString().slice(0,10);if("ehliyet.digital"===location.hostname&&"1"===localStorage.getItem("ehliyet-oturum")&&!(localStorage.getItem("ehliyet-login")||"").startsWith(g))import("/assets/js/firebase.js").catch(()=>{})}catch{}
/* Site sahibinin tarayıcısı (dashboard açılınca çerez yazılır): Sınav 1 funnel'ı ve Google Analytics saymaz. */
try{if(/(^|; )sahip=1/.test(document.cookie))localStorage.setItem("ehliyet-sahip","1");if(localStorage.getItem("ehliyet-sahip"))window["ga-disable-G-34HL041XN0"]=true}catch{}

/* Telefonda ve bilgisayarda ekranın altında sabit "Deneme çöz" çubuğu. Sayfa biraz kaydırılınca çıkar (üstteki çağrı ekrandan
   çıktıktan sonra), × ile o oturum boyunca kapanır. Üyeyi paneldeki denemelerine götürür. Test
   sayfasındaki skor rozeti çubuğun üstüne kayar. */
!function(){
  try{
    if(/^\/panel\//.test(location.pathname)||"1"===sessionStorage.getItem("ehliyet-alt-cubuk"))return;
    var uye="1"===localStorage.getItem("ehliyet-oturum"),
        s=document.createElement("style");
    s.textContent=""+
      ".alt-cubuk{position:fixed;left:0;right:0;bottom:0;z-index:39;display:flex;align-items:stretch;background:#08090a;color:#fff;"+
      "padding-bottom:var(--alt-pay,env(safe-area-inset-bottom));box-shadow:0 -6px 20px rgba(0,0,0,.18);transform:translateY(110%);transition:transform .22s ease;visibility:hidden}"+
      ".alt-cubuk.gorunur{transform:none;visibility:visible}"+
      ".alt-cubuk a{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 4px 10px 16px;color:#fff;text-decoration:none}"+
      ".alt-cubuk-yazi{min-width:0;display:flex;flex-direction:column;gap:2px;font-size:14px;font-weight:600;line-height:1.25;letter-spacing:-.01em}"+
      ".alt-cubuk-yazi small{font-size:12px;font-weight:400;color:#b9bcc2}"+
      ".alt-cubuk-dugme{flex-shrink:0;display:inline-flex;align-items:center;min-height:42px;padding:0 16px;border-radius:999px;background:#fff;color:#08090a;font-size:14px;font-weight:600;white-space:nowrap}"+
      ".alt-cubuk .alt-cubuk-geri{flex-shrink:0;align-self:center;width:auto;height:42px;margin-left:8px;padding:0 4px 0 12px;border-left:1px solid #dfe3e8;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;font-weight:500;line-height:1.1;white-space:nowrap}"+
      ".alt-cubuk .alt-cubuk-geri svg{width:19px;height:19px}"+
      ".alt-cubuk button{flex-shrink:0;width:44px;border:0;background:none;color:#b9bcc2;font-size:22px;line-height:1;cursor:pointer;font-family:inherit}"+
      "body.alt-cubuk-acik .test-skor{bottom:calc(74px + var(--alt-pay,env(safe-area-inset-bottom)))}"+
      "body.alt-cubuk-acik .site-footer{padding-bottom:calc(74px + var(--alt-pay,env(safe-area-inset-bottom)))}"+
      "@media(min-width:861px){.alt-cubuk{justify-content:center}.alt-cubuk a{max-width:930px;padding:11px 0}.alt-cubuk .alt-cubuk-geri{flex-direction:row;gap:7px;margin-left:16px;padding:0 0 0 16px;font-size:14px}"+
      ".alt-cubuk .alt-cubuk-kapat{position:absolute;right:12px;top:0;bottom:0}}"+
      "@media(min-width:861px) and (max-width:1180px){.alt-cubuk a{margin-left:36px}.alt-cubuk .alt-cubuk-geri{margin-right:68px}}"+
      ".alt-cubuk-yazi i{font-style:normal}"+
      "@media(max-width:520px){.alt-cubuk-yazi{white-space:nowrap}.alt-cubuk-yazi i{display:none}.alt-cubuk-dugme{padding:0 13px}.alt-cubuk .alt-cubuk-kapat{width:36px}}"+
      "@media(max-width:350px){.alt-cubuk-yazi small{display:none}.alt-cubuk a{padding-left:12px;gap:8px}}"+
      "@media print{.alt-cubuk{display:none!important}}";
    document.head.appendChild(s);
    var c=document.createElement("div");
    c.className="alt-cubuk";
    c.innerHTML=uye
      ?'<a href="/panel/?g=sinavlar"><span class="alt-cubuk-yazi"><span>Sıradaki denemen<i> hazır</i></span><small>Kaldığın yerden devam et</small></span><span class="alt-cubuk-dugme">Denemelerim →</span></a>'
      :'<a href="/deneme-sinavi/#basla"><span class="alt-cubuk-yazi"><span>Ücretsiz deneme<i> sınavı</i></span><small>Gerçek sınav simülasyonu</small></span><span class="alt-cubuk-dugme">Deneme çöz →</span></a>';
    var gb=document.createElement("button");
    gb.type="button";gb.className="alt-cubuk-geri";gb.setAttribute("data-feedback","");
    gb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>Geri bildirim';
    // Formu açan feedback.js her sayfada yüklü değil; yoksa ilk tıklamada yüklenir.
    gb.addEventListener("click",function(){
      if(document.querySelector('script[src*="/feedback.js"]'))return;
      var f=document.createElement("script");f.src="/assets/js/feedback.js";f.onload=function(){gb.click()};document.head.appendChild(f);
    });
    var k=document.createElement("button");
    k.className="alt-cubuk-kapat";
    k.type="button";k.setAttribute("aria-label","Kapat");k.textContent="×";
    c.appendChild(gb);c.appendChild(k);document.body.appendChild(c);
    var acik=null,
        ayarla=function(){
          var g=window.scrollY>320;
          if(g===acik)return;
          acik=g;c.classList.toggle("gorunur",g);document.body.classList.toggle("alt-cubuk-acik",g);
        };
    k.addEventListener("click",function(){
      try{sessionStorage.setItem("ehliyet-alt-cubuk","1")}catch(e){}
      window.removeEventListener("scroll",ayarla);document.body.classList.remove("alt-cubuk-acik");c.remove();
    });
    window.addEventListener("scroll",ayarla,{passive:!0});ayarla();
  }catch(e){}
}();

/* Sağ kenarda, dikeyde ortalanmış "Oynayarak öğren" düğmesi: uçan araba oyununu tam ekran açar (assets/js/oyun.js ilk
   tıklamada yüklenir). Sınav çözülen sayfalarda ve panelde yoktur. */
!function(){
  try{
    if(/^\/(panel|deneme-sinavi)\/|^\/ehliyet-sinav-sorulari\/test-\d+\//.test(location.pathname))return;
    var s=document.createElement("style");
    s.textContent=".oyun-dugme{position:fixed;right:0;top:50%;transform:translateY(-50%) rotate(180deg);z-index:25;writing-mode:vertical-rl;display:flex;align-items:center;gap:8px;font:inherit;font-size:14px;font-weight:600;letter-spacing:-.01em;line-height:1;color:#08090a;background:#ffd43b;border:0;border-radius:0 12px 12px 0;padding:16px 11px;cursor:pointer;box-shadow:2px -2px 14px rgba(8,9,10,.16);transition:padding .15s}.oyun-dugme:hover{padding-left:15px}.oyun-dugme svg{width:30px;height:17px;transform:rotate(180deg);flex:none;overflow:visible}@media(max-width:640px){.oyun-dugme{font-size:12.5px;padding:12px 8px;gap:6px}.oyun-dugme svg{width:26px;height:15px}}@media print{.oyun-dugme{display:none}}";
    document.head.appendChild(s);
    var b=document.createElement("button");b.type="button";b.className="oyun-dugme";
    b.innerHTML='<span>Oynayarak öğren</span><svg viewBox="0 0 128 70" aria-hidden="true"><path d="M22 44 2 38l8 6-10 5 22 1z" fill="#ff8a00"/><path d="M46 34 28 12h18l22 22z" fill="#fff" stroke="#08090a" stroke-width="5" stroke-linejoin="round"/><path d="M18 50V40c0-3 2-5 5-6l19-3 9-13c2-3 5-4 8-4h22c4 0 7 2 9 5l8 13 14 3c4 1 6 4 6 8v7c0 2-2 4-4 4H22c-2 0-4-2-4-4z" fill="#fff" stroke="#08090a" stroke-width="5" stroke-linejoin="round"/><path d="M56 30l7-10c1-1 2-2 4-2h9v12zM81 18h8c2 0 3 1 4 2l6 10H81z" fill="#08090a"/><circle cx="40" cy="56" r="10" fill="#08090a"/><circle cx="98" cy="56" r="10" fill="#08090a"/></svg>';   // uçan araba ikonu yazının üstünde durur
    b.addEventListener("click",function(){
      if(window.ehliyetOyun)return window.ehliyetOyun.ac();
      var f=document.createElement("script");f.src="/assets/js/oyun.js?v=4";f.onload=function(){window.ehliyetOyun.ac()};document.head.appendChild(f);
    });
    document.body.appendChild(b);
    if(location.hash==="#oyun")b.click();   // paylaşılan bağlantı oyunu doğrudan açar
  }catch(e){}
}();

/* Sağ altta "Hızlı Soru-Cevap" düğmesi: hazır cevaplarda arama penceresini açar (assets/js/soru-bul.js ilk tıklamada
   yüklenir). Sınav çözülen sayfalarda ve panelde yoktur. */
!function(){
  try{
    if(/^\/(panel|deneme-sinavi)\/|^\/ehliyet-sinav-sorulari\/test-\d+\//.test(location.pathname))return;
    var s=document.createElement("style");
    s.textContent=".sb-dugme{position:fixed;right:16px;bottom:calc(16px + var(--alt-pay,env(safe-area-inset-bottom)));z-index:38;display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 14px;border:1px solid #cad0d9;border-radius:999px;background:#fff;color:#08090a;font:inherit;font-size:14px;font-weight:600;letter-spacing:-.01em;line-height:1;cursor:pointer;box-shadow:0 4px 16px rgba(8,9,10,.14);transition:bottom .22s ease}.sb-dugme:hover{background:#f4f5f7}.sb-dugme svg{width:18px;height:18px;flex:none}body.alt-cubuk-acik .sb-dugme{bottom:calc(76px + var(--alt-pay,env(safe-area-inset-bottom)))}@media(max-width:640px){.sb-dugme{right:12px}}@media print{.sb-dugme{display:none}}";
    document.head.appendChild(s);
    var b=document.createElement("button");b.type="button";b.className="sb-dugme";b.setAttribute("aria-haspopup","dialog");
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><span>Hızlı Soru-Cevap</span>';
    b.addEventListener("click",function(){
      if(window.ehliyetSoru)return window.ehliyetSoru.ac();
      if(b.disabled)return;b.disabled=true;
      var f=document.createElement("script");f.src="/assets/js/soru-bul.js?v=5";f.onload=function(){b.disabled=false;b.focus();window.ehliyetSoru.ac()};f.onerror=function(){b.disabled=false;f.remove()};document.head.appendChild(f);
    });
    document.body.appendChild(b);
  }catch(e){}
}();
