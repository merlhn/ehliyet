!function(){var e=document.createElement("style");e.textContent="@media(max-width:720px){.link-arrow,.hap-detay,.grup-link,.cat-go{padding:8px 0;margin:-8px 0;min-height:44px;align-items:center}.hap-detay{display:inline-flex}.grup-link{display:inline-flex}}.menu-toggle{display:none;align-items:center;justify-content:center;width:36px;height:36px;border:none;background:none;cursor:pointer;color:#08090a;padding:0}@media(max-width:860px){.nav{display:none!important;position:absolute;top:100%;left:0;right:0;background:#fff;border-bottom:1px solid #ececec;padding:12px 20px;flex-direction:column;gap:0;box-shadow:0 8px 24px rgba(0,0,0,.08);z-index:50}.nav.open{display:flex!important}.nav a{padding:12px 0;border-bottom:1px solid #f5f5f5;font-size:14px!important;white-space:normal}.nav a:last-child{border-bottom:none}.menu-toggle{display:flex}header{position:relative;gap:8px!important;padding-left:12px!important}}",document.head.appendChild(e);var t=document.querySelector("header"),n=t&&t.querySelector(".nav");if(t&&n){var o=document.createElement("button");o.className="menu-toggle",o.setAttribute("aria-label","Menü"),o.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',t.insertBefore(o,t.firstElementChild);var i='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';o.addEventListener("click",function(e){e.stopPropagation();var t=n.classList.toggle("open");o.innerHTML=t?'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>':i}),n.addEventListener("click",function(e){"A"===e.target.tagName&&(n.classList.remove("open"),o.innerHTML=i)}),document.addEventListener("click",function(e){n.classList.contains("open")&&!t.contains(e.target)&&(n.classList.remove("open"),o.innerHTML=i)})}}();
/* Giriş kodu olmayan sayfalarda (soru, hap bilgi) üyenin günlük login kaydı: günde bir kez firebase.js yüklenir. */
try{const g=new Date(Date.now()+108e5).toISOString().slice(0,10);if("ehliyet.digital"===location.hostname&&"1"===localStorage.getItem("ehliyet-oturum")&&!(localStorage.getItem("ehliyet-login")||"").startsWith(g))import("/assets/js/firebase.js").catch(()=>{})}catch{}
/* Ziyaretçi sayısı: ayrıntı ziyaret.js içinde. */
try{if("1"!==localStorage.getItem("ehliyet-oturum")&&Date.now()-Number(localStorage.getItem("ehliyet-ziyaret")||0)>=2592e6)import("/assets/js/ziyaret.js").catch(()=>{})}catch{}

/* Telefonda ekranın altında sabit "Deneme çöz" çubuğu. Sayfa biraz kaydırılınca çıkar (üstteki çağrı ekrandan
   çıktıktan sonra), × ile o oturum boyunca kapanır. Üyeyi paneldeki denemelerine götürür. Topluluk butonu ve
   test sayfasındaki skor rozeti çubuğun üstüne kayar. */
!function(){
  try{
    if(/^\/panel\//.test(location.pathname)||"1"===sessionStorage.getItem("ehliyet-alt-cubuk"))return;
    var uye="1"===localStorage.getItem("ehliyet-oturum"),
        s=document.createElement("style");
    s.textContent=".alt-cubuk{display:none}"+
      "@media(max-width:720px){"+
      ".alt-cubuk{position:fixed;left:0;right:0;bottom:0;z-index:39;display:flex;align-items:stretch;background:#08090a;color:#fff;"+
      "padding-bottom:env(safe-area-inset-bottom);box-shadow:0 -6px 20px rgba(0,0,0,.18);transform:translateY(110%);transition:transform .22s ease;visibility:hidden}"+
      ".alt-cubuk.gorunur{transform:none;visibility:visible}"+
      ".alt-cubuk a{flex:1;min-width:0;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 4px 10px 16px;color:#fff;text-decoration:none}"+
      ".alt-cubuk-yazi{min-width:0;display:flex;flex-direction:column;gap:2px;font-size:14px;font-weight:600;line-height:1.25;letter-spacing:-.01em}"+
      ".alt-cubuk-yazi small{font-size:12px;font-weight:400;color:#b9bcc2}"+
      ".alt-cubuk-dugme{flex-shrink:0;display:inline-flex;align-items:center;min-height:42px;padding:0 16px;border-radius:999px;background:#fff;color:#08090a;font-size:14px;font-weight:600;white-space:nowrap}"+
      ".alt-cubuk button{flex-shrink:0;width:44px;border:0;background:none;color:#b9bcc2;font-size:22px;line-height:1;cursor:pointer;font-family:inherit}"+
      ".topluluk-buton{transition:bottom .22s ease}"+
      "body.alt-cubuk-acik .topluluk-buton{bottom:calc(74px + env(safe-area-inset-bottom))}"+
      "body.alt-cubuk-acik .test-skor{bottom:calc(134px + env(safe-area-inset-bottom))}"+
      "body.alt-cubuk-acik .site-footer{padding-bottom:150px}"+
      "}@media print{.alt-cubuk{display:none!important}}";
    document.head.appendChild(s);
    var c=document.createElement("div");
    c.className="alt-cubuk";
    c.innerHTML=uye
      ?'<a href="/panel/?g=sinavlar"><span class="alt-cubuk-yazi">Sıradaki denemen hazır<small>Kaldığın yerden devam et</small></span><span class="alt-cubuk-dugme">Denemelerim →</span></a>'
      :'<a href="/deneme-sinavi/#basla"><span class="alt-cubuk-yazi">Ücretsiz deneme sınavı<small>50 soru · giriş gerekmez</small></span><span class="alt-cubuk-dugme">Deneme çöz →</span></a>';
    var k=document.createElement("button");
    k.type="button";k.setAttribute("aria-label","Kapat");k.textContent="×";
    c.appendChild(k);document.body.appendChild(c);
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
