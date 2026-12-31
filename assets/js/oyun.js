/* "Oynayarak öğren": uçan araba bilgi yarışması. Doğru cevap arabayı yükseltir; yanlış cevapta ya da süre
   dolunca araba düşer. Sorular assets/data/oyun.json içinden gelir (tools/oyun-uret.py yazar).
   Sağ kenardaki düğme (mobile-nav.js) bu dosyayı ilk tıklamada yükler ve window.ehliyetOyun.ac() çağırır. */
(function () {
  if (window.ehliyetOyun) return;
  var REKOR = "ehliyet-oyun-rekor", veri = null, kok = null, d = null, kare = 0;

  var CSS = "" +
    "#oyun{position:fixed;inset:0;z-index:2000;display:flex;flex-direction:column;background:#0b1020;color:#08090a;font-family:inherit;overscroll-behavior:contain}" +
    "#oyun *{box-sizing:border-box}" +
    "#oyun .oy-sahne{position:relative;flex:0 0 55%;min-height:240px;overflow:hidden;background:linear-gradient(#5db4ff 0%,#a8dcff 62%,#dff3ff 100%)}" +
    "#oyun .oy-bulut{position:absolute;left:100%;height:34px;width:110px;border-radius:40px;background:#fff;opacity:calc(.92*var(--oy-isik,1));transition:opacity 1.6s;animation:oy-kay linear infinite}" +
    "#oyun .oy-bulut:before,#oyun .oy-bulut:after{content:'';position:absolute;background:#fff;border-radius:50%}" +
    "#oyun .oy-bulut:before{width:52px;height:52px;left:16px;top:-24px}#oyun .oy-bulut:after{width:40px;height:40px;right:18px;top:-16px}" +
    "@keyframes oy-kay{to{transform:translateX(calc(-100vw - 260px))}}" +
    "#oyun .oy-tepe{filter:brightness(var(--oy-isik,1));transition:filter 1.6s;position:absolute;left:-5%;right:-5%;bottom:40px;height:70px;background:radial-gradient(120px 70px at 12% 100%,#6fbf73 98%,transparent),radial-gradient(180px 60px at 40% 100%,#5cae62 98%,transparent),radial-gradient(140px 76px at 68% 100%,#6fbf73 98%,transparent),radial-gradient(200px 58px at 94% 100%,#5cae62 98%,transparent)}" +
    "#oyun .oy-yol{position:absolute;left:0;right:0;bottom:0;height:44px;background:#2b2e33}" +
    "#oyun .oy-yol:after{content:'';position:absolute;left:0;right:-80px;top:11px;height:4px;background:repeating-linear-gradient(90deg,#ffd43b 0 34px,transparent 34px 80px);animation:oy-serit .5s linear infinite}" +
    "@keyframes oy-serit{to{transform:translateX(-80px)}}" +
    "#oyun .oy-araba{z-index:2;position:absolute;left:14%;top:0;width:128px;height:70px;will-change:transform;transition:none}" +
    "#oyun .oy-araba svg{width:100%;height:100%;display:block;overflow:visible}" +
    "#oyun .oy-alev{transform-origin:22px 44px;animation:oy-alev .14s ease-in-out infinite alternate}" +
    "@keyframes oy-alev{from{transform:scaleX(.7)}to{transform:scaleX(1.15)}}" +
    "#oyun.dustu .oy-alev{display:none}#oyun.dustu .oy-bulut,#oyun.dustu .oy-sehir,#oyun.dustu .oy-yol:after,#oyun.bekle .oy-yol:after,#oyun.bekle .oy-sehir,#oyun.bekle .oy-bulut,#oyun.bekle .oy-alev{animation-play-state:paused}" +
    "#oyun .oy-ust{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:10px;padding:calc(52px + env(safe-area-inset-top)) 14px 0;z-index:3}" +
    "#oyun .oy-rozet{background:rgba(8,9,10,.78);color:#fff;border-radius:999px;padding:7px 13px;font-size:14px;font-weight:600;line-height:1;white-space:nowrap}" +
    "#oyun .oy-rozet b{color:#ffd43b;font-weight:700}" +
    "#oyun .oy-kapat{margin-left:auto;width:40px;height:40px;border-radius:50%;border:0;background:rgba(8,9,10,.78);color:#fff;font-size:20px;line-height:1;cursor:pointer}" +
    "#oyun .oy-panel{position:relative;flex:1;min-height:0;background:#fff;border-radius:22px 22px 0 0;margin-top:-18px;z-index:2;display:flex;flex-direction:column;overflow:hidden}" +
    "#oyun .oy-sure{position:absolute;left:0;right:0;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 14px 0}#oyun .oy-sure div{flex:1;height:10px;border-radius:999px;background:rgba(8,9,10,.3);overflow:hidden}#oyun .oy-sure i{display:block;height:100%;width:100%;border-radius:999px;background:#ffd43b;transform-origin:left}#oyun .oy-sure b{flex:none;min-width:58px;text-align:center;font-size:18px;font-weight:700;letter-spacing:-.02em;line-height:1;font-variant-numeric:tabular-nums;color:#fff;background:rgba(8,9,10,.78);border-radius:999px;padding:7px 10px}#oyun .oy-sure b small{font-size:12px;font-weight:600;color:rgba(255,255,255,.75);margin-left:3px}#oyun .oy-sure.az i{background:#e5252a}#oyun .oy-sure.az b{background:#c0392b}#oyun.bekle .oy-sure,#oyun.dustu .oy-sure{visibility:hidden}" +
    "#oyun .oy-ic{flex:1;min-height:0;overflow-y:auto;padding:20px 20px calc(20px + env(safe-area-inset-bottom));width:100%;max-width:720px;margin:0 auto;display:flex;flex-direction:column}" +
    "#oyun .oy-ders{font-size:12.5px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#6a6f76;margin:0 0 8px}" +
    "#oyun .oy-soru{font-size:clamp(19px,2.6vw,24px);font-weight:600;line-height:1.3;letter-spacing:-.015em;margin:0 0 16px}" +
    "#oyun .oy-levha{display:block;height:clamp(84px,15vh,150px);width:auto;max-width:100%;margin:0 auto 16px}" +
    "#oyun .oy-siklar{display:grid;gap:10px;margin-top:4px}" +
    "#oyun .oy-sik{display:flex;align-items:center;gap:12px;width:100%;text-align:left;font:inherit;font-size:16.5px;font-weight:500;line-height:1.35;color:#08090a;background:#fff;border:1.5px solid #dcdfe3;border-radius:14px;padding:14px 16px;min-height:56px;cursor:pointer;transition:border-color .12s,background .12s}" +
    "#oyun .oy-sik:hover{border-color:#08090a}#oyun .oy-sik:disabled{cursor:default}" +
    "#oyun .oy-sik span{flex:none;width:26px;height:26px;border-radius:8px;background:#f1f2f4;display:grid;place-items:center;font-size:13px;font-weight:700;color:#6a6f76}" +
    "#oyun .oy-sik.dogru{border-color:#2f8a53;background:#eaf6ee}#oyun .oy-sik.dogru span{background:#2f8a53;color:#fff}" +
    "#oyun .oy-sik.yanlis{border-color:#c0392b;background:#fdecea}#oyun .oy-sik.yanlis span{background:#c0392b;color:#fff}" +
    "#oyun .oy-orta{margin:auto 0;text-align:center}" +
    "#oyun .oy-orta h2{font-size:clamp(26px,4.4vw,38px);font-weight:700;letter-spacing:-.03em;line-height:1.1;margin:0 0 10px}" +
    "#oyun .oy-orta p{font-size:16.5px;line-height:1.55;color:#3a3d42;margin:0 0 8px}" +
    "#oyun .oy-skor{display:flex;justify-content:center;gap:28px;margin:14px 0 4px}" +
    "#oyun .oy-skor div{font-size:13px;color:#6a6f76}#oyun .oy-skor b{display:block;font-size:34px;line-height:1.1;font-weight:700;color:#08090a;letter-spacing:-.03em}" +
    "#oyun .oy-cevap{text-align:left;background:#f6f7f8;border-radius:14px;padding:14px 16px;margin:14px 0 4px}" +
    "#oyun .oy-cevap small{display:block;font-size:12.5px;font-weight:600;color:#6a6f76;margin-bottom:4px}" +
    "#oyun .oy-cevap strong{display:block;font-size:17px;line-height:1.35;margin-bottom:6px}#oyun .oy-cevap p{font-size:15px;margin:0;color:#3a3d42}" +
    "#oyun .oy-cevap img{float:right;height:64px;width:auto;margin:0 0 6px 12px}" +
    "#oyun .oy-btn{display:inline-flex;align-items:center;justify-content:center;font:inherit;font-size:16.5px;font-weight:600;border-radius:999px;border:0;padding:15px 30px;min-height:52px;cursor:pointer;background:#ffd43b;color:#08090a;margin-top:16px}" +
    "#oyun .oy-btn:hover{background:#ffcc1f}" +
    "#oyun .oy-ipucu{font-size:13.5px!important;color:#6a6f76!important;margin-top:12px!important}" +
    "@media(max-width:640px){#oyun .oy-sahne{flex-basis:43%;min-height:204px}#oyun .oy-levha{height:clamp(72px,12vh,120px);margin-bottom:12px}#oyun .oy-siklar{gap:8px}#oyun .oy-soru{margin-bottom:12px}#oyun .oy-araba{width:96px;height:53px;left:10%}#oyun .oy-ic{padding:14px 16px calc(16px + env(safe-area-inset-bottom))}#oyun .oy-sik{font-size:15.5px;padding:10px 14px;min-height:48px}#oyun .oy-btn{width:100%}}" +
    "@media(max-height:700px){#oyun .oy-sahne{flex-basis:36%;min-height:180px}#oyun .oy-levha{height:68px;margin-bottom:10px}#oyun .oy-sik{min-height:44px;padding:8px 12px}#oyun .oy-siklar{gap:7px}}" +
    "@media(max-height:560px){#oyun .oy-sahne{flex-basis:31%;min-height:144px}#oyun .oy-levha{height:70px;margin-bottom:10px}}" +
    "@media(prefers-reduced-motion:reduce){#oyun .oy-bulut,#oyun .oy-sehir,#oyun .oy-yol:after,#oyun .oy-alev,#oyun .oy-sahne.sars{animation:none}#oyun .oy-bulut{left:auto}}";

  /* Gökyüzü katmanları, şehir, efektler ve sonuç ekranı. */
  var SEHIR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='90'%3E%3Cpath fill='%2308090a' fill-opacity='.2' d='M0 90V52h22V34h20v56zM50 90V20h26v70zM84 90V46h18V30h16v60zM126 90V58h30v32zM164 90V12h22v78zM194 90V40h28v50zM230 90V62h24v28z'/%3E%3C/svg%3E\")";
  CSS += "#oyun .oy-gok{position:absolute;inset:0;opacity:0;transition:opacity 1.6s}" +
    "#oyun .oy-gun{background:linear-gradient(#3b4a8c 0%,#e9836a 52%,#ffd9a0 100%)}" +
    "#oyun .oy-gece{background:radial-gradient(circle 15px at 82% 24%,#fdf6d8 97%,transparent),radial-gradient(1.5px 1.5px at 12% 20%,#fff 99%,transparent),radial-gradient(1.5px 1.5px at 27% 42%,#fff 99%,transparent),radial-gradient(2px 2px at 44% 14%,#fff 99%,transparent),radial-gradient(1.5px 1.5px at 58% 36%,#fff 99%,transparent),radial-gradient(2px 2px at 68% 10%,#fff 99%,transparent),radial-gradient(1.5px 1.5px at 92% 48%,#fff 99%,transparent),radial-gradient(1.5px 1.5px at 36% 58%,#fff 99%,transparent),linear-gradient(#070b24,#1b2a5c 70%,#33457e)}" +
    "#oyun .oy-sehir{position:absolute;left:0;right:-260px;bottom:72px;height:90px;background:" + SEHIR + " repeat-x;animation:oy-sehir 22s linear infinite}" +
    "@keyframes oy-sehir{to{transform:translateX(-260px)}}" +
    "#oyun .oy-fx{position:absolute;pointer-events:none;z-index:2}" +
    "#oyun .oy-arti{z-index:3;font-weight:800;font-size:20px;line-height:1;color:#08090a;background:#ffd43b;border:2px solid #08090a;border-radius:999px;padding:4px 10px;animation:oy-arti .9s ease-out forwards}" +
    "@keyframes oy-arti{from{opacity:0;transform:translateY(8px) scale(.6)}25%{opacity:1;transform:translateY(-8px) scale(1.15)}to{opacity:0;transform:translateY(-48px) scale(1)}}" +
    "#oyun .oy-kiv{width:8px;height:8px;border-radius:50%;background:#ffd43b;box-shadow:0 0 0 1.5px #08090a;animation:oy-kiv .6s ease-out forwards}" +
    "@keyframes oy-kiv{to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}" +
    "#oyun .oy-duman{width:18px;height:18px;border-radius:50%;background:rgba(60,64,70,.6);animation:oy-duman .8s ease-out forwards}" +
    "@keyframes oy-duman{to{transform:translate(-20px,-28px) scale(2.6);opacity:0}}" +
    "#oyun .oy-toz{width:20px;height:20px;border-radius:50%;background:rgba(222,210,184,.95);animation:oy-toz .75s ease-out forwards}" +
    "@keyframes oy-toz{to{transform:translate(var(--dx),-20px) scale(3);opacity:0}}" +
    "#oyun .oy-sahne.sars{animation:oy-sars .38s}" +
    "@keyframes oy-sars{20%{transform:translate(-6px,4px)}40%{transform:translate(6px,-3px)}60%{transform:translate(-4px,2px)}80%{transform:translate(2px,-1px)}}" +
    "#oyun .oy-seri{left:50%;top:36%;z-index:3;background:#08090a;color:#ffd43b;font-weight:700;font-size:17px;line-height:1;padding:10px 18px;border-radius:999px;white-space:nowrap;animation:oy-seri 1.7s ease-out forwards}" +
    "@keyframes oy-seri{from{opacity:0;transform:translateX(-50%) scale(.6)}15%{opacity:1;transform:translateX(-50%) scale(1.1)}25%{transform:translateX(-50%) scale(1)}80%{opacity:1;transform:translateX(-50%)}to{opacity:0;transform:translate(-50%,-14px)}}" +
    "#oyun .oy-tabela{z-index:1;left:100%;bottom:38px;width:42px;animation:oy-gec 2.8s linear forwards}" +
    "#oyun .oy-tabela img{display:block;width:42px;height:auto}#oyun .oy-tabela:after{content:'';display:block;width:4px;height:24px;margin:0 auto;background:#6a6f76}" +
    "@keyframes oy-gec{to{transform:translateX(calc(-100vw - 90px))}}" +
    "#oyun .oy-hazir{font-size:14px!important;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#6a6f76!important;margin:0!important}" +
    "#oyun .oy-geri{font-size:clamp(72px,14vw,120px)!important;font-weight:800;letter-spacing:-.05em;line-height:1!important;color:#08090a!important;margin:0!important;animation:oy-zip .45s ease-out}" +
    "#oyun.say .oy-sure{visibility:hidden}" +
    /* Son 2 saniye: alev tekler, sayı atar; araba da titrer (dongu içinde). */
    "#oyun.tehlike .oy-alev{animation:oy-tekle .22s steps(2) infinite}@keyframes oy-tekle{from{opacity:1;transform:scaleX(.9)}to{opacity:.15;transform:scaleX(.35)}}" +
    "#oyun.tehlike .oy-sn{animation:oy-at .5s ease-in-out infinite}@keyframes oy-at{50%{transform:scale(1.18)}}#oyun .oy-sn{display:inline-block;transform-origin:center}" +
    "#oyun .oy-son{flex:none;text-align:center;margin:auto 0}" +
    /* Sonuç ekranı kaydırmadan sığsın: sahne aynı boyda kalır; alt taraf sıkışır, geniş ekranda skor ve kart yan yana durur. */
    "#oyun.sonuc .oy-sure{display:none}" +
    "@media(max-height:700px){#oyun .oy-puan{font-size:52px;margin-top:6px}#oyun .oy-puan-alt{margin-bottom:6px}#oyun .oy-cevap{margin-top:12px;padding:10px 14px}#oyun .oy-cevap strong{font-size:16px;margin-bottom:3px}#oyun .oy-cevap p{font-size:14px}#oyun .oy-cevap img{height:48px}#oyun .oy-alt{padding-top:10px}#oyun .oy-btn{min-height:46px;padding:11px 24px}#oyun.sonuc .oy-ic{padding-top:14px;padding-bottom:calc(12px + env(safe-area-inset-bottom))}}" +
    "@media(max-height:600px){#oyun .oy-puan{font-size:44px;margin-top:4px}#oyun .oy-puan-alt{display:none}#oyun .oy-rekor{font-size:13px;padding:5px 12px;margin-top:4px}#oyun .oy-cevap{margin-top:10px}}" +
    "@media(max-height:520px){#oyun .oy-puan{font-size:40px}#oyun .oy-puan-alt{display:none}#oyun .oy-neden{font-size:11.5px;padding:4px 10px}}" +
    "#oyun .oy-neden{display:inline-block;font-size:13px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:#c0392b;background:#fdecea;border-radius:999px;padding:6px 12px;margin:0}" +
    "#oyun .oy-puan{font-size:clamp(64px,11vw,88px);font-weight:800;letter-spacing:-.05em;line-height:1;margin:10px 0 0}" +
    "#oyun .oy-puan-alt{font-size:15px;color:#6a6f76;margin:2px 0 10px}" +
    "#oyun .oy-rekor{display:inline-block;font-size:14.5px;font-weight:600;color:#3a3d42;background:#f1f2f4;border-radius:999px;padding:7px 14px;margin:0}" +
    "#oyun .oy-rekor.yeni{background:#ffd43b;color:#08090a;animation:oy-zip .5s ease-out}" +
    "@keyframes oy-zip{from{transform:scale(.6)}60%{transform:scale(1.12)}to{transform:scale(1)}}" +
    "#oyun .oy-cevap{text-align:left;background:#eaf6ee;border:1.5px solid #2f8a53;border-radius:16px;padding:14px 16px;margin:18px 0 0}" +
    "#oyun .oy-cevap em{display:block;font-style:normal;font-size:12.5px;font-weight:700;letter-spacing:.03em;text-transform:uppercase;color:#2f8a53;margin-bottom:6px}" +
    "#oyun .oy-cevap small{color:#3a3d42;font-weight:500;font-size:13.5px}#oyun .oy-cevap strong{font-size:18px}" +
    "#oyun .oy-senin{display:block;font-size:14px;color:#c0392b;margin:8px 0 0!important}#oyun .oy-senin s{color:#c0392b}" +
    "#oyun .oy-alt{position:sticky;bottom:0;margin-top:0;padding-top:14px;background:linear-gradient(transparent,#fff 14px);display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    "#oyun .oy-alt .oy-btn:only-child{grid-column:1/-1}#oyun .oy-alt .oy-btn{padding-left:12px;padding-right:12px}" +
    "#oyun .oy-alt .oy-btn{margin-top:0;width:100%}" +
    "#oyun .oy-btn.ikinci{background:#fff;border:1.5px solid #dcdfe3}#oyun .oy-btn.ikinci:hover{background:#f6f7f8;border-color:#08090a}" +
    "@media(min-width:641px){#oyun .oy-siklar{grid-template-columns:1fr 1fr}#oyun .oy-q.levhali{display:grid;grid-template-columns:auto 1fr;column-gap:32px;align-items:start}#oyun .oy-q.levhali>*{grid-column:2}#oyun .oy-q.levhali .oy-levha{grid-column:1;grid-row:1/span 3;align-self:center;height:min(24vh,200px);max-width:260px;margin:0}#oyun .oy-son{display:grid;grid-template-columns:minmax(190px,auto) 1fr;gap:28px;align-items:center}#oyun .oy-son .oy-cevap{margin-top:0}}";

  /* Özgün çizim: kanatlı, arkadan alev çıkaran küçük sarı araba. */
  var ARABA = '<svg viewBox="0 0 128 70" aria-hidden="true">' +
    '<g class="oy-alev"><path d="M22 44 2 38l8 6-10 5 22 1z" fill="#ff8a00"/><path d="M22 44 9 41l5 3-6 3 14 1z" fill="#ffd43b"/></g>' +
    '<path d="M46 34 28 12h18l22 22z" fill="#c9ccd1" stroke="#08090a" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M18 50V40c0-3 2-5 5-6l19-3 9-13c2-3 5-4 8-4h22c4 0 7 2 9 5l8 13 14 3c4 1 6 4 6 8v7c0 2-2 4-4 4H22c-2 0-4-2-4-4z" fill="#ffd43b" stroke="#08090a" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M56 30l7-10c1-1 2-2 4-2h9v12zM81 18h8c2 0 3 1 4 2l6 10H81z" fill="#bfe6ff" stroke="#08090a" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<path d="M70 44 52 62h20l20-18z" fill="#e3e5e8" stroke="#08090a" stroke-width="2.5" stroke-linejoin="round"/>' +
    '<circle cx="40" cy="54" r="9" fill="#08090a"/><circle cx="40" cy="54" r="3.5" fill="#c9ccd1"/>' +
    '<circle cx="98" cy="54" r="9" fill="#08090a"/><circle cx="98" cy="54" r="3.5" fill="#c9ccd1"/>' +
    '<rect x="112" y="38" width="7" height="5" rx="2" fill="#fff" stroke="#08090a" stroke-width="2"/></svg>';

  /* Game analytics (dashboard.ehliyet.digital > Game analytics). Her olay events koleksiyonuna ad + gün + sunucu
     saatiyle tek kayıt yazar: game_click (oyun açıldı), game_round_started, game_round_finished (soru = o round'da
     verilen cevap sayısı); bunların kayıt adı rastgeledir. game_player tekil oyuncuyu sayar: tarayıcıda saklanan
     rastgele numara (ehliyet-oyuncu) kayıt adına girer, böylece bir tarayıcı günde bir kez sayılır. Ad, hesap ya da
     cihaz bilgisi yok. Site sahibinin tarayıcısı ve yerel ortam sayılmaz. SDK yüklenmesin diye Firestore REST. */
  function rastgele() { return [].map.call(crypto.getRandomValues(new Uint8Array(12)), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  function olay(ad, soru, kim) {
    try {
      if (location.hostname !== "ehliyet.digital" || localStorage.getItem("ehliyet-sahip")) return;
      var kok = "projects/ehliyet-52d4d/databases/(default)/documents", gun = new Date(Date.now() + 108e5).toISOString().slice(0, 10);
      var alan = { ad: { stringValue: ad }, gun: { stringValue: gun } };
      if (soru != null) alan.soru = { integerValue: String(soru) };
      if (kim) alan.kim = { stringValue: kim };
      return fetch("https://firestore.googleapis.com/v1/" + kok + ":commit", {
        method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ writes: [{ update: { name: kok + "/events/" + ad + "_" + (kim ? gun + "_" + kim : rastgele()), fields: alan },
          updateTransforms: [{ fieldPath: "t", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] })
      }).catch(function () {});
    } catch (e) {}
  }
  function oyuncu() {
    try {
      var gun = new Date(Date.now() + 108e5).toISOString().slice(0, 10), no = localStorage.getItem("ehliyet-oyuncu");
      if (localStorage.getItem("ehliyet-oyuncu-gun") === gun) return;
      if (!/^[a-f0-9]{24}$/.test(no)) { no = rastgele(); localStorage.setItem("ehliyet-oyuncu", no); }
      var s = olay("game_player", null, no);
      if (s) s.then(function (y) { if (y && (y.ok || y.status === 409)) localStorage.setItem("ehliyet-oyuncu-gun", gun); });
    } catch (e) {}
  }

  function el(etiket, sinif, html) { var e = document.createElement(etiket); if (sinif) e.className = sinif; if (html != null) e.innerHTML = html; return e; }
  function kacis(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function karistir(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rekor() { try { return +localStorage.getItem(REKOR) || 0; } catch (e) { return 0; } }

  /* Levha sorusu: doğru ad + aynı gruptan üç farklı ad. */
  function levhaSorusu(l) {
    var grup = l[2] === "p" ? "tt" : l[2];
    var havuz = veri.levhalar.filter(function (x) { return x !== l && x[1] !== l[1] && (x[2] === grup || (grup === "tt" && x[2] === "p")); });
    karistir(havuz);
    return { ders: "Trafik İşaretleri", s: "Bu levha ne anlama gelir?", c: [l[1], havuz[0][1], havuz[1][1], havuz[2][1]], a: "Bu levhanın adı: " + l[1] + ".", levha: l[0] };
  }
  /* Deste: bilgi soruları ve levhalar karışık; bitene kadar soru tekrar etmez. */
  function desteKur() {
    var b = karistir(veri.sorular.slice()), l = karistir(veri.levhalar.slice()).slice(0, b.length).map(levhaSorusu), cikti = [];
    for (var i = 0; i < b.length; i++) { cikti.push(b[i]); if (l[i]) cikti.push(l[i]); }
    return cikti.reverse();   // sonraki() sondan alır: bir bilgi sorusu, bir levha
  }

  function kur() {
    var st = el("style"); st.textContent = CSS; document.head.appendChild(st);
    kok = el("div"); kok.id = "oyun"; kok.setAttribute("role", "dialog"); kok.setAttribute("aria-modal", "true"); kok.setAttribute("aria-label", "Oynayarak öğren");
    var bulut = ""; [[12, 26, 0], [38, 34, -9], [22, 44, -19], [52, 30, -27]].forEach(function (b) { bulut += '<div class="oy-bulut" style="top:' + b[0] + '%;animation-duration:' + b[1] + 's;animation-delay:' + b[2] + 's"></div>'; });
    kok.innerHTML = '<div class="oy-sahne"><div class="oy-gok oy-gun"></div><div class="oy-gok oy-gece"></div>' + bulut + '<div class="oy-sehir"></div><div class="oy-tepe"></div><div class="oy-yol"></div><div class="oy-araba">' + ARABA + '</div>' +
      '<div class="oy-sure"><div><i></i></div><b class="oy-sn" aria-hidden="true"></b></div><div class="oy-ust"><span class="oy-rozet">Skor <b class="oy-s">0</b></span><span class="oy-rozet">En iyi <b class="oy-r">0</b></span><button class="oy-kapat" type="button" aria-label="Oyunu kapat">✕</button></div></div>' +
      '<div class="oy-panel"><div class="oy-ic" aria-live="polite"></div></div>';
    document.body.appendChild(kok);
    kok.querySelector(".oy-kapat").onclick = kapat;
    document.addEventListener("keydown", tus); window.addEventListener("resize", boyDegisti);
  }
  function tus(e) {
    if (!kok || kok.hidden) return;
    if (e.key === "Escape") return kapat();
    var i = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 }[e.key.toLowerCase()];
    var s = kok.querySelectorAll(".oy-sik:not(:disabled)");
    if (i != null && s[i]) s[i].click();
    else if (e.key === "Enter") { var b = kok.querySelector(".oy-btn"); if (b) b.click(); }
  }
  function ic() { return kok.querySelector(".oy-ic"); }
  function rozet() { kok.querySelector(".oy-s").textContent = d ? d.skor : 0; kok.querySelector(".oy-r").textContent = rekor(); }

  var azHareket = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches, arabaY = 0;
  /* Soru ve şıklar panele sığmıyorsa levha görseli taşan kadar küçülür (en az 44 px); uçuş ekranının boyu değişmez.
     Küçülen boy sonraki levhalarda da kullanılır, pencere boyu değişince baştan hesaplanır.
     Görsel en küçük hâlinde de sığmazsa (çok kısa ekran) son çare olarak uçuş ekranı kısalır. */
  var levhaBoy = 0;
  function sigdir() {
    var i = ic(), r = i.querySelector(".oy-levha");
    if (r && levhaBoy) r.style.height = levhaBoy + "px";
    var fazla = i.scrollHeight - i.clientHeight; if (fazla <= 0) return;
    if (r) { levhaBoy = Math.max(44, r.clientHeight - fazla - 2); r.style.height = levhaBoy + "px"; fazla = i.scrollHeight - i.clientHeight; if (fazla <= 0) return; }
    var s = sahne(), h = Math.max(110, s.clientHeight - fazla - 2);
    s.style.flex = "0 0 " + h + "px"; s.style.minHeight = h + "px";
  }
  function boyDegisti() { if (!kok || kok.hidden) return; var s = sahne(); s.style.flex = ""; s.style.minHeight = ""; levhaBoy = 0; var r = ic().querySelector(".oy-levha"); if (r) r.style.height = ""; if (d && d.acik) sigdir(); }
  function titre(k) { try { if (navigator.vibrate) navigator.vibrate(k); } catch (e) {} }
  function sahne() { return kok.querySelector(".oy-sahne"); }
  /* Sahneye kısa ömürlü bir efekt öğesi koyar; animasyonu bitince kendini siler. */
  function fx(sinif, x, y, html, degisken) {
    if (azHareket && sinif !== "oy-seri") return;
    var e = el("div", "oy-fx " + sinif, html || "");
    if (x != null) e.style.left = x + "px"; if (y != null) e.style.top = y + "px";
    for (var k in degisken || {}) e.style.setProperty(k, degisken[k]);
    e.addEventListener("animationend", function () { e.remove(); });
    sahne().appendChild(e);
  }
  function arabaOrta() { var a = kok.querySelector(".oy-araba"); return [a.offsetLeft + a.clientWidth / 2, arabaY + a.clientHeight / 2, a.clientWidth]; }
  function kivilcim(x, y, adet, cap) { for (var i = 0; i < adet; i++) { var r = Math.PI * 2 * i / adet + Math.random() * .5; fx("oy-kiv", x, y, "", { "--dx": Math.cos(r) * cap + "px", "--dy": Math.sin(r) * cap + "px" }); } }
  /* Skor arttıkça gündüz -> gün batımı -> gece. */
  function gok(skor) {
    var gun = Math.max(0, Math.min(1, (skor - 3) / 3)), gece = Math.max(0, Math.min(1, (skor - 8) / 3));
    kok.querySelector(".oy-gun").style.opacity = gun; kok.querySelector(".oy-gece").style.opacity = gece;
    sahne().style.setProperty("--oy-isik", 1 - .45 * gece);
  }
  function paylas(b) {
    var metin = "Ehliyet oyununda arabayı " + d.skor + " soru havada tuttum. Sen kaç soru dayanırsın?", adres = "https://ehliyet.digital/#oyun";
    if (navigator.share) return navigator.share({ text: metin, url: adres }).catch(function () {});
    var bitti = function () { b.textContent = "Bağlantı kopyalandı"; setTimeout(function () { b.textContent = "Skorunu paylaş"; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(metin + " " + adres).then(bitti, function () {});
  }

  function giris() {
    d = null; kok.className = "bekle"; rozet(); gok(0); ciz(.72, 0); kok.querySelector(".oy-sure i").style.transform = "scaleX(1)";
    ic().innerHTML = '<div class="oy-orta"><h2>Arabayı havada tut</h2><p>Doğru bildikçe araba yükselir. Yanlış cevapta ya da süre dolunca düşer.</p>' +
      '<p>Kaç soru dayanabilirsin?</p><button class="oy-btn" type="button">Başla</button><p class="oy-ipucu">Levhalar, araç tekniği, trafik kuralları ve ilk yardım</p></div>';
    ic().querySelector(".oy-btn").onclick = basla;
  }
  function basla() {
    d = { skor: 0, deste: desteKur(), irtifa: .72, hedef: 1, soru: null, bitis: 0, sure: 0, acik: false };
    olay("game_round_started"); d.hedef = .72; kok.className = "say"; rozet(); gok(0); cancelAnimationFrame(kare); kare = requestAnimationFrame(dongu);
    /* Süre başlamadan kısa bir hazırlık: 3, 2, 1. Oyun bu arada kapatılır ya da yeniden başlatılırsa sayım bırakılır. */
    var oyun = d, n = 3;
    (function say() {
      if (d !== oyun || kok.hidden) return;
      if (n === 0) { kok.className = ""; return sonraki(); }
      ic().innerHTML = '<div class="oy-orta"><p class="oy-hazir">Hazır ol</p><p class="oy-geri">' + n + '</p></div>';
      n--; setTimeout(say, 650);
    })();
  }
  function sonraki() {
    if (!d.deste.length) d.deste = desteKur();
    var q = d.deste.pop(), sira = karistir([0, 1, 2, 3]);
    d.soru = q; d.secilen = null; d.sure = 5000; d.bitis = performance.now() + d.sure; d.acik = true; d.kilit = performance.now() + 300;   // ilk 0,3 sn şıklar tıklanmaz
    var h = '<div class="oy-q' + (q.levha ? " levhali" : "") + '"><p class="oy-ders">' + kacis(q.ders) + '</p><h2 class="oy-soru">' + kacis(q.s) + '</h2>';
    if (q.levha) h += '<img class="oy-levha" src="/assets/img/isaretler/' + q.levha + '.svg" alt="Sorulan trafik levhası">';
    h += '<div class="oy-siklar">' + sira.map(function (i, n) { return '<button class="oy-sik" type="button" data-i="' + i + '"><span>' + "ABCD"[n] + '</span>' + kacis(q.c[i]) + '</button>'; }).join("") + '</div></div>';
    ic().innerHTML = h; ic().scrollTop = 0; sigdir();
    var resim = ic().querySelector(".oy-levha"); if (resim) { resim.onload = sigdir; if (resim.complete) sigdir(); }   // görsel yüklenince boy değişir
    [].forEach.call(ic().querySelectorAll(".oy-sik"), function (b) { b.onclick = function () { cevap(b); }; });
  }
  function cevap(b) {
    if (!d || !d.acik || performance.now() < d.kilit) return; d.acik = false; kok.classList.remove("tehlike");
    var dogru = b.dataset.i === "0";
    [].forEach.call(ic().querySelectorAll(".oy-sik"), function (x) { x.disabled = true; if (x.dataset.i === "0") x.classList.add("dogru"); });
    if (dogru) {
      d.skor++; rozet(); gok(d.skor); d.hedef = 1; titre(d.skor % 5 === 0 ? [20, 40, 20] : 15);
      var o = arabaOrta(); fx("oy-arti", o[0] - 18, o[1] - 34, "+1"); kivilcim(o[0], o[1], 8, 46);
      var l = d.soru.levha || veri.levhalar[Math.floor(Math.random() * veri.levhalar.length)][0];
      fx("oy-tabela", null, null, '<img src="/assets/img/isaretler/' + l + '.svg" alt="">');
      if (d.skor % 5 === 0) fx("oy-seri", null, null, d.skor + " doğru üst üste!");
      setTimeout(function () { if (d && !d.dustu) sonraki(); }, 750);
    } else { b.classList.add("yanlis"); d.secilen = d.soru.c[+b.dataset.i]; dus("Yanlış cevap"); }
  }
  function dus(neden) {
    d.dustu = true; d.acik = false; d.neden = neden; d.dusme = performance.now(); kok.className = "dustu"; olay("game_round_finished", d.skor + (d.secilen ? 1 : 0)); titre([40, 60, 140]);
    var yeni = d.skor > rekor(); if (yeni) { try { localStorage.setItem(REKOR, d.skor); } catch (e) {} }
    setTimeout(function () { if (d && d.dustu) sonuc(yeni); }, 900);
  }
  function sonuc(yeni) {
    var q = d.soru, r = rekor(); rozet(); kok.className = "dustu sonuc"; ciz(0, 42);
    var satir = yeni ? "Yeni rekor!" : d.skor === r && r > 0 ? "Rekorunu yakaladın, bir soru daha!" : r === 0 ? "İlk doğrunu bil, rekorun başlasın" : "Rekorun " + r + ". Geçmene " + (r - d.skor + 1) + " soru kaldı";
    ic().innerHTML = '<div class="oy-son"><div class="oy-ozet"><p class="oy-neden">' + kacis(d.neden) + '</p>' +
      '<p class="oy-puan">' + d.skor + '</p><p class="oy-puan-alt">doğru cevap</p>' +
      '<p class="oy-rekor' + (yeni ? " yeni" : "") + '">' + satir + '</p></div>' +
      '<div class="oy-cevap">' + (q.levha ? '<img src="/assets/img/isaretler/' + q.levha + '.svg" alt="">' : "") + '<em>Doğru cevap</em><small>' + kacis(q.s) + '</small><strong>' + kacis(q.c[0]) + '</strong><p>' + kacis(q.a) + '</p>' +
      (d.secilen ? '<p class="oy-senin">Senin cevabın: <s>' + kacis(d.secilen) + '</s></p>' : "") + '</div></div>' +
      '<div class="oy-alt"><button class="oy-btn" type="button">Tekrar oyna</button>' + (d.skor > 0 ? '<button class="oy-btn ikinci" type="button">Skorunu paylaş</button>' : "") + '</div>';
    var dugme = ic().querySelectorAll(".oy-btn");
    ic().scrollTop = 0; dugme[0].onclick = basla; dugme[0].focus();
    if (dugme[1]) dugme[1].onclick = function () { paylas(dugme[1]); };
    if (yeni) { var g = sahne().clientWidth; for (var k = 0; k < 3; k++) kivilcim(g * (.25 + .25 * k), sahne().clientHeight * .4, 10, 70); }
  }

  /* irtifa 1 = gökyüzü, 0 = yol. Süre azaldıkça araba alçalır; doğru cevapta yeniden yükselir. */
  function ciz(irtifa, aci, kayma) {
    var s = kok.querySelector(".oy-sahne"), a = kok.querySelector(".oy-araba");
    var ust = 58, alt = s.clientHeight - a.clientHeight - 30;
    arabaY = alt - (alt - ust) * irtifa;
    a.style.transform = "translate(" + (kayma || 0) + "px," + arabaY + "px) rotate(" + aci + "deg)";
  }
  function dongu(t) {
    if (!d || kok.hidden) return;
    if (d.dustu) {
      var g = Math.min(1, (t - d.dusme) / 650); d.irtifa = d.irtifa * (1 - g * g); ciz(d.irtifa, 8 + 34 * g);
      var o = arabaOrta();
      if (g < 1) { if (t - (d.duman || 0) > 55) { d.duman = t; fx("oy-duman", o[0] - o[2] * .35, o[1] - 12); } kare = requestAnimationFrame(dongu); return; }
      if (!azHareket) { sahne().classList.remove("sars"); void sahne().offsetWidth; sahne().classList.add("sars"); }
      for (var n = 0; n < 6; n++) fx("oy-toz", o[0] - 10 + (n - 2.5) * 12, o[1] + 6, "", { "--dx": (n - 2.5) * 16 + "px" });
      return;
    }
    var kalan = Math.max(0, d.bitis - t) / d.sure;
    if (d.acik) { d.hedef = .12 + .88 * kalan; kok.querySelector(".oy-sure i").style.transform = "scaleX(" + kalan + ")"; var sn = Math.ceil(kalan * d.sure / 1000); if (sn !== d.sn) { d.sn = sn; kok.querySelector(".oy-sn").innerHTML = sn + "<small>sn</small>"; kok.querySelector(".oy-sure").classList.toggle("az", sn <= 2); kok.classList.toggle("tehlike", sn <= 2); } if (kalan <= 0) { dus("Süre doldu"); kare = requestAnimationFrame(dongu); return; } }
    d.irtifa += (d.hedef - d.irtifa) * .1;
    var titrek = d.acik && d.sn <= 2 && !azHareket;
    ciz(d.irtifa, (d.hedef - d.irtifa) * -60 + Math.sin(t / 260) * 1.6 + (titrek ? Math.sin(t / 28) * 3.5 : 0), titrek ? Math.sin(t / 19) * 2.5 : 0);
    kare = requestAnimationFrame(dongu);
  }

  function kapat() { if (!kok) return; cancelAnimationFrame(kare); d = null; kok.hidden = true; kok.style.display = "none"; document.documentElement.style.overflow = ""; var b = document.querySelector(".oyun-dugme"); if (b) b.focus(); }
  function ac() {
    var hazir = veri ? Promise.resolve() : fetch("/assets/data/oyun.json?v=1").then(function (r) { return r.json(); }).then(function (v) { veri = v; });
    return hazir.then(function () {
      if (!kok) kur();
      olay("game_click"); oyuncu();
      kok.hidden = false; kok.style.display = ""; document.documentElement.style.overflow = "hidden";
      giris(); var b = ic().querySelector(".oy-btn"); if (b) b.focus();
    });
  }
  window.ehliyetOyun = { ac: ac, kapat: kapat };
})();
