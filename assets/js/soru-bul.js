/* "Hızlı Soru-Cevap": ehliyetle ilgili hazır soru-cevaplarda arama yapar. Sohbet değildir: yazdıkça eşleşen sorular
   listelenir, dokununca cevap açılır. Düğmesini assets/js/mobile-nav.js çizer, bu dosya ilk tıklamada yüklenir.
   Cevaplar iki yerden gelir: assets/data/soru-bankasi.json (sitenin kendi sayfalarından) ve icerik/cevaplar kaydı
   (dashboard'daki Sorular bölümünde sonradan yazılanlar).
   Cevabı bulunamayan soru "sorular" koleksiyonuna kimliksiz yazılır: soru metni, tür, sayfa yolu, gün, sunucu saati.
   Açılan cevaba verilen 👍 / 👎 "cevapoy" koleksiyonuna kimliksiz yazılır.
   Dashboard da aynı eşleştirmeyi kullanır (window.ehliyetSoru.dizin / ara). */
(function () {
  /* ---- Eşleştirme ---- */
  const HARF = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  const DOLGU = new Set(("ne nedir neler nelerdir neye neyi nasil mi mu midir mudur ve ile bir bu su o da de den dan icin kadar kac hangi hangisi " +
    "anlama gelir demek ifade eder olur oluyor edilir yapilir verilir gerekir lazim var yok ben benim beni ise ama gibi zaman nerede nereden nereye " +
    "ehliyet ehliyette sinav sinavi sinavinda sinavindan sinavda trafikte 2026 2027 arasindaki kisi kisiye mesafe mesafede diger meb").split(" "));
  /* Aynı anlama gelen kelimeler tek köke iner */
  const ES = [[/^(ucret|fiyat|para|tl$|lira|tutar|oden|oder|odem|odey|masraf)/, "ucret"], [/^(kalinca|kaldi|kalir|kalan|kalma|kaldim)/, "kalmak"],
    [/^(fasila|aralik|yanip|sonen|sonuyor|sonmesi|yanar|yanan)/, "yanipson"], [/^t(e|a)s?z?ker/, "teskereci"], [/^(digergam|digerkam|ozgeci)/, "digerkam"],
    [/^direks/, "direksiyon"], [/^(teker|lastik)/, "teker"], [/^(yazili|esinav)/, "yazili"], [/^(saniye|sn$)/, "saniye"], [/^(dakika|dk$)/, "dakika"],
    [/^(motosiklet|motor$|motorsiklet)/, "motor"], [/^(stop|istop)/, "stop"], [/^(solunum|nefes)/, "solunum"], [/^(nabiz|nabz)/, "nabiz"],
    [/^(bayil)/, "bayilma"], [/^(koma)/, "koma"], [/^(sok)(ta|un|unda|a|u)?$/, "sok"], [/^(ikinci|2$)/, "2"], [/^(bebek)/, "bebek"],
    [/^(yas$|yasi|yasin|dogum)/, "yas"], [/^(alkol)/, "alkol"], [/^(yenile)/, "yenile"], [/^(durag|durak$|duraklara$|duraga)/, "durak"], [/^(duraklam|duraklan)/, "durakla"]];
  const sade = (s) => s.toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (h) => HARF[h]).replace(/e-?\s?sinav/g, "esinav").replace(/['’](\p{L}+)/gu, "").replace(/[^a-z0-9 ]+/g, " ").trim();
  /* "ne kadar" ücret, "ne zaman" tarih sorusudur: aynı konudaki soruları bu ayırır */
  const niyet = (t) => t.replace(/\bne kadar\b(?! (sur|zaman|kaldir|yukari|uzak|gider|once|sonra|dayan))/g, "ucret").replace(/\bne zaman\b/g, "nezaman");
  const kokBul = (w) => { for (const [k, v] of ES) if (k.test(w)) return v; return w.length > 5 ? w.slice(0, 5) : w; };
  const kelimeler = (s) => { return [...new Set(niyet(sade(s)).split(/\s+/).filter((w) => w && !DOLGU.has(w)).map(kokBul))]; };
  const ham = (s) => new Set(sade(s).split(/\s+/));
  const yakin = (a, b) => {                       // en çok bir harf farkı (yazım hatası)
    if (a === b) return 1;
    if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return 0;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; }
    return x - i < 1 && y - i < 1 ? 0.8 : 0;
  };
  function dizin(sorular) {
    const say = {}, k = [];
    sorular.forEach((s, i) => { const gor = new Set(); [s.soru, ...(s.yazim || [])].forEach((m) => { const t = kelimeler(m); if (t.length) k.push({ i, t, h: ham(m) }); t.forEach((w) => gor.add(w)); }); gor.forEach((w) => { say[w] = (say[w] || 0) + 1; }); });
    return { sorular, k, agirlik: (w) => Math.log(1 + sorular.length / (say[w] || 0.7)) };
  }
  function ara(d, metin) {
    const q = kelimeler(metin); if (!q.length) return [];
    const h = ham(metin), top = q.reduce((a, w) => a + d.agirlik(w), 0), enIyi = {};
    for (const { i, t, h: hk } of d.k) {
      let ort = 0, es = 0;
      q.forEach((w, n) => { let p = 0, hangi = w; for (const u of t) { const y = yakin(w, u) || (n === q.length - 1 && w.length > 2 && u.startsWith(w) ? 0.9 : 0); if (y > p) { p = y; hangi = u; } } if (p) { ort += p * d.agirlik(w === hangi ? w : hangi) ; es += p * d.agirlik(hangi); } });
      const pay = Math.min(1, ort / top), karsi = Math.min(1, es / t.reduce((a, w) => a + d.agirlik(w), 0)), ayni = [...h].filter((w) => hk.has(w)).length / new Set([...h, ...hk]).size,
        puan = pay * 0.65 + karsi * 0.35 + ayni * 0.03;   // eşitlikte kelimesi kelimesine yakın olan öne geçer
      if (!(enIyi[i] >= puan)) enIyi[i] = puan;
    }
    return Object.entries(enIyi).map(([i, puan]) => ({ s: d.sorular[i], puan })).filter((x) => x.puan >= 0.42).sort((a, b) => b.puan - a.puan);
  }
  if (typeof module !== "undefined") { module.exports = { dizin, ara, kelimeler }; return; }

  /* ---- Yeni sorular ---- */
  const KOK = "projects/ehliyet-52d4d/databases/(default)/documents", API = "https://firestore.googleapis.com/v1/" + KOK;
  const CANLI = location.hostname === "ehliyet.digital";
  const sahip = () => { try { return !!localStorage.getItem("ehliyet-sahip"); } catch { return false; } };
  const temiz = (s) => s.replace(/\S+@\S+/g, "[e-posta]").replace(/(?:\d[\s().-]?){10,}/g, "[numara]").replace(/\s+/g, " ").trim().slice(0, 160);
  const rastgele = () => [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
  const d = (v) => ({ stringValue: v });
  /* Canlı site dışında ve site sahibinin tarayıcısında kayıt yazılmaz. */
  async function kayitYaz(koleksiyon, alanlar) {
    if (!CANLI || sahip()) return;
    alanlar.gun = d(new Date(Date.now() + 108e5).toISOString().slice(0, 10));
    const y = await fetch(API + ":commit", { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ writes: [{ update: { name: KOK + "/" + koleksiyon + "/" + rastgele(), fields: alanlar },
        updateTransforms: [{ fieldPath: "t", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] }) });
    if (!y.ok) throw new Error("kayit " + y.status);
  }
  const yazilan = new Set();
  /* tur: arandi (cevap bulunamadı), yanlis (cevap işine yaramadı), gonderildi (kullanıcı "Soruyu gönder"e bastı). */
  function kaydet(metin, tur) {
    const soru = temiz(metin), ad = sade(soru);
    if (ad.length < 3 || yazilan.has(ad) || yazilan.size >= 15) return Promise.resolve();
    yazilan.add(ad);
    return kayitYaz("sorular", { soru: d(soru), tur: d(tur), sayfa: d(location.pathname.slice(0, 200)) }).catch((e) => { yazilan.delete(ad); throw e; });
  }
  /* Cevap oyu: soru, oy (iyi / kotu), varsa neden (baska: aradığı bu değildi, eksik: cevap eksik ya da yanlış) ve cevap
     metninin özeti. Cevap değişince özet de değişir; dashboard yalnız bugünkü cevabın oylarını sayar. */
  const surum = (s) => { let h = 2166136261; for (const c of s.cevap) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h >>> 0).toString(16).padStart(8, "0"); };
  const OYLAR = "ehliyet-cevap-oy", oylar = () => { try { return JSON.parse(localStorage.getItem(OYLAR)) || []; } catch { return []; } };
  const oyNo = (s) => surum({ cevap: s.soru }) + surum(s);
  const oyVer = (s, oy, neden) => {
    if (oylar().includes(oyNo(s))) return;
    try { localStorage.setItem(OYLAR, JSON.stringify([...oylar(), oyNo(s)].slice(-300))); } catch {}
    kayitYaz("cevapoy", { soru: d(s.soru), surum: d(surum(s)), oy: d(oy), ...(neden && { neden: d(neden) }) }).catch(() => {});
  };
  /* Sonradan yazılan cevaplar: pencere açılınca tek kayıt okunur, 10 dakika sekmede saklanır. */
  async function eklenenler() {
    if (!CANLI) return [];
    try { const k = JSON.parse(sessionStorage.getItem("ehliyet-sc")); if (k && Date.now() - k.t < 6e5) return k.v; } catch {}
    try {
      const y = await fetch(API + "/icerik/cevaplar", { signal: AbortSignal.timeout(2500) }); if (!y.ok) return [];
      const v = JSON.parse((await y.json()).fields.liste.stringValue);
      try { sessionStorage.setItem("ehliyet-sc", JSON.stringify({ t: Date.now(), v })); } catch {}
      return v;
    } catch { return []; }
  }
  /* Eklenen kayıt ya yeni bir soru-cevaptır ya da hazır bir sorunun başka söylenişidir ({ bagli, yazim }). */
  const birlestir = (hazir, ek) => {
    const l = hazir.map((s) => ({ ...s, yazim: [...(s.yazim || [])] })), ad = new Map(l.map((s) => [s.soru, s]));
    ek.forEach((e) => { if (e.bagli) ad.get(e.bagli)?.yazim.push(...e.yazim); else l.push(e); });
    return l;
  };

  /* ---- Görünüm ---- */
  const STIL = `
.sb-ortu{position:fixed;inset:0;z-index:1001;display:flex;align-items:flex-start;justify-content:center;padding:10vh 20px 20px;background:rgba(8,9,10,.45)}
.sb-pencere{display:flex;flex-direction:column;width:100%;max-width:600px;max-height:76vh;background:#fff;color:#1c1d20;border-radius:16px;box-shadow:0 24px 60px rgba(8,9,10,.28);overflow:hidden}
.sb-ust{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 10px 0 18px}
.sb-ust h2{margin:0;padding:0;border:0;font-size:16px;font-weight:600;letter-spacing:-.015em;line-height:1.3}
.sb-kapat{width:40px;height:40px;border:0;background:none;color:#69727f;font-size:24px;line-height:1;cursor:pointer;border-radius:10px}
.sb-kutu{position:relative;margin:8px 18px 12px}.sb-kutu svg{width:18px;height:18px;position:absolute;left:14px;top:15px;color:#69727f;pointer-events:none}
.sb-kutu input{width:100%;box-sizing:border-box;height:48px;padding:0 14px 0 42px;border:1px solid var(--girdi,#d3d8df);border-radius:12px;background:#fff;color:#08090a;font:inherit;font-size:16px}
.sb-kutu input:focus{outline:2px solid #202123;outline-offset:-1px}.sb-kutu input::placeholder{color:#6f7785}
.sb-govde{overflow-y:auto;padding:0 18px 18px;overscroll-behavior:contain}
.sb-baslik{margin:2px 0 4px;font-size:13px;font-weight:500;color:#69727f}
.sb-soru{border-bottom:1px solid #e9ecf0}.sb-soru:last-child{border-bottom:0}
.sb-soru>button{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:10px 0;border:0;background:none;color:#1c1d20;font:inherit;font-size:15px;font-weight:500;line-height:1.4;text-align:left;cursor:pointer}
.sb-soru>button::after{content:"";width:8px;height:8px;flex:none;margin:0 4px 3px 0;border:solid #69727f;border-width:0 1.8px 1.8px 0;transform:rotate(45deg)}
.sb-soru>button[aria-expanded=true]::after{transform:rotate(-135deg);margin-bottom:-4px}
.sb-soru>button[aria-expanded=true]{font-weight:600}
.sb-cevap{padding:0 0 16px;font-size:15px;line-height:1.6}.sb-cevap p{margin:0 0 10px}.sb-cevap .sb-not{font-size:13px;color:#69727f}
.sb-detay{display:inline-flex;align-items:center;min-height:40px;color:#08090a;font-weight:600;text-decoration:underline;text-underline-offset:3px}
.sb-oy{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-top:6px;font-size:13.5px;color:#69727f}
.sb-oy button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border:1px solid #cad0d9;border-radius:999px;background:#fff;color:#1c1d20;font:inherit;font-size:13.5px;font-weight:500;cursor:pointer}.sb-oy button:hover{background:#f4f5f7}.sb-oy svg{width:17px;height:17px;flex:none}
.sb-yok{margin-top:12px;padding:14px 16px;border-radius:12px;background:#f4f5f7;font-size:14.5px;line-height:1.5}.sb-yok b{display:block;font-weight:600;color:#08090a}
.sb-gonder{margin-top:10px;min-height:44px;padding:0 18px;border:0;border-radius:999px;background:#202123;color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer}
@media(max-width:640px){.sb-ortu{padding:0;align-items:flex-end}.sb-pencere{max-width:none;height:calc(100dvh - 48px);max-height:none;border-radius:18px 18px 0 0}.sb-govde{flex:1;padding-bottom:calc(24px + env(safe-area-inset-bottom))}}
.sb-alt{margin:14px 0 0;font-size:12.5px;line-height:1.5;color:#69727f}`;
  const BUYUTEC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>';
  const el = (ad, sinif, metin) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (metin) e.textContent = metin; if (ad === "button") e.type = "button"; return e; };

  /* Aranan soru cevapsız kaldıysa bekler: kullanıcı "Soruyu gönder"e basarsa öyle, basmadan başka soruya geçer ya da
     pencereyi kapatırsa "arandi" olarak bir kez yazılır. Listeden bir cevap açarsa hiç yazılmaz. */
  let bekleyen = null;
  const birak = () => { if (bekleyen) { const b = bekleyen; bekleyen = null; kaydet(b.metin, b.tur).catch(() => {}); } };
  /* 👎 verip nedenini seçmeden çıkanın oyu nedensiz yazılır. */
  let yarimOy = null;
  const oyBirak = () => { if (yarimOy) { const s = yarimOy; yarimOy = null; oyVer(s, "kotu"); } };
  addEventListener("pagehide", () => { birak(); oyBirak(); });
  const PARMAK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3m7-2V5a3 3 0 0 0-3-3l-4 9v11h11.3a2 2 0 0 0 2-1.7l1.4-9A2 2 0 0 0 19.7 9z"/></svg>';
  function oyAlani(s, aranan, liste) {
    const o = el("div", "sb-oy"); o.setAttribute("role", "status");
    if (oylar().includes(oyNo(s))) { o.textContent = "Bu cevabı değerlendirdin, teşekkürler."; return o; }
    const e = el("button"), h = el("button");
    e.innerHTML = PARMAK + "Evet"; h.innerHTML = PARMAK + "Hayır"; h.firstChild.style.transform = "rotate(180deg)";
    o.append(el("span", "", "Bu cevap işine yaradı mı?"), e, h);
    e.onclick = () => { oyVer(s, "iyi"); o.textContent = "Teşekkürler, sevindik."; };
    h.onclick = () => {
      if (!aranan) { oyVer(s, "kotu", "eksik"); o.textContent = "Teşekkürler, bu cevabı gözden geçireceğiz."; return; }
      yarimOy = s;
      const b = el("button", "", "Aradığım bu değildi"), c = el("button", "", "Cevap eksik ya da yanlış");
      o.replaceChildren(el("span", "", "Sorun neydi?"), b, c); b.focus();
      b.onclick = () => { yarimOy = null; oyVer(s, "kotu", "baska"); o.textContent = "Anladık."; bekleyen = { metin: aranan, tur: "yanlis", kesin: true }; yokKutusu(liste, aranan).scrollIntoView({ block: "nearest" }); };
      c.onclick = () => { yarimOy = null; oyVer(s, "kotu", "eksik"); o.textContent = "Teşekkürler, bu cevabı gözden geçireceğiz."; };
    };
    return o;
  }

  let veri, ortu, acan;
  async function yukle() {
    if (!veri) {
      const [h, e] = await Promise.all([fetch("/assets/data/soru-bankasi.json?v=5").then((y) => { if (!y.ok) throw new Error("banka " + y.status); return y.json(); }), eklenenler()]);
      const l = birlestir(h.sorular, e); veri = { l, onerilen: h.onerilen, ilgili: h.ilgili || {}, d: dizin(l) };
    }
    return veri;
  }
  function soruSatiri(s, aranan, acik, liste) {
    const k = el("div", "sb-soru"), b = el("button", "", s.soru), c = el("div", "sb-cevap");
    k.append(b, c);
    c.append(el("p", "", s.cevap));
    if (s.saglik) c.append(el("p", "sb-not", "Sınava hazırlık içindir. Acil durumda 112'yi ara."));
    /* Cevabın sayfası başka yerdeyse oraya, zaten o sayfadaysak ilgili konuya götürür. */
    const burada = s.link === location.pathname, [yol, ad] = burada ? s.ilgili || veri.ilgili[s.link] || [] : [s.link, s.ad];
    if (yol) { const a = el("a", "sb-detay", (burada ? "İlgili konu: " : "Detaylı oku: ") + ad); a.href = yol; c.append(a); }
    c.append(oyAlani(s, aranan, liste));
    const ac = (v) => { b.setAttribute("aria-expanded", v); c.hidden = !v; };
    b.onclick = () => { const v = b.getAttribute("aria-expanded") !== "true"; liste.querySelectorAll(".sb-soru").forEach((x) => x !== k && x.kapat()); ac(v); if (v && bekleyen?.tur === "arandi") bekleyen = null; };
    k.kapat = () => ac(false); ac(!!acik);
    return k;
  }
  function yokKutusu(liste, aranan) {
    liste.querySelector(".sb-yok")?.remove();
    const y = el("div", "sb-yok"), g = el("button", "sb-gonder", "Soruyu gönder");
    y.setAttribute("role", "status");
    y.append(el("b", "", liste.querySelector(".sb-soru") ? "Aradığın bunlar değil mi?" : "Bu sorunun cevabı henüz yok"), el("span", "", "“" + aranan + "” sorusunu bize gönder, cevabını hazırlayıp buraya ekleyelim."), el("br"), g);
    g.onclick = async () => {
      g.disabled = true; bekleyen = null;
      try { await kaydet(aranan, "gonderildi"); y.replaceChildren(el("b", "", "Sorunu aldık"), el("span", "", "Cevabını hazırlayınca buraya ekleyeceğiz. Başka bir soru arayabilirsin.")); }
      catch { g.disabled = false; g.textContent = "Gönderilemedi, tekrar dene"; }
    };
    liste.append(y); return y;
  }
  async function ac() {
    if (ortu) return;
    if (!document.getElementById("sb-stil")) { const st = el("style"); st.id = "sb-stil"; st.textContent = STIL; document.head.append(st); }
    acan = document.activeElement; ortu = el("div", "sb-ortu");
    const p = el("div", "sb-pencere"); p.setAttribute("role", "dialog"); p.setAttribute("aria-modal", "true"); p.setAttribute("aria-labelledby", "sb-baslik");
    p.innerHTML = '<div class="sb-ust"><h2 id="sb-baslik">Sorunu yaz, cevabını hemen gör</h2><button type="button" class="sb-kapat" aria-label="Kapat">×</button></div>' +
      '<form class="sb-kutu" role="search">' + BUYUTEC + '<input type="search" enterkeyhint="search" autocomplete="off" maxlength="160" aria-label="Sorunu yaz" placeholder="Örn. nabız nereden kontrol edilir?"></form><div class="sb-govde"></div>';
    ortu.append(p); document.body.append(ortu);
    const eskiTasma = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    const g = p.querySelector(".sb-govde"), i = p.querySelector("input");
    let v = null;
    const not = () => g.append(el("p", "sb-alt", "Cevabı bulunamayan sorular isimsiz kaydedilir. Adını, numaranı ya da sağlık bilgini yazma."));
    const ciz = (bitti) => {
      if (!v) return;
      const m = i.value.trim(); oyBirak(); if (bekleyen?.kesin && bekleyen.metin !== m) birak();   // Enter'la aranmış soru cevapsız kaldı
      g.replaceChildren(); g.scrollTop = 0;
      if (m.length < 2) {
        const konu = v.l.filter((s) => s.link === location.pathname).slice(0, 5), no = konu.length > 1 ? konu : v.onerilen.map((n) => v.l.find((s) => s.soru === n)).filter(Boolean);
        g.append(el("p", "sb-baslik", konu.length > 1 ? "Bu konudan sorular" : "En çok sorulanlar"), ...no.map((s) => soruSatiri(s, "", false, g))); not();
        return;
      }
      const s = ara(v.d, m), emin = s[0] && s[0].puan >= 0.72;
      if (s.length) {
        g.append(el("p", "sb-baslik", bitti && !emin ? "Bunu mu arıyordun?" : "Eşleşen sorular"));
        const yakinlar = s.filter((x) => x.puan >= s[0].puan * 0.6).slice(0, emin ? 4 : 3);
        yakinlar.forEach((x, n) => g.append(soruSatiri(x.s, m, bitti && emin && !n, g)));
      }
      if (emin) bekleyen = null;
      else if (bitti || !s.length && m.length > 7) { if (sade(m).length > 7) bekleyen = { metin: m, tur: "arandi", kesin: bitti }; yokKutusu(g, m); }
      else bekleyen = null;
      not();
    };
    const tus = (e) => {
      if (e.key === "Escape") return kapat();
      if (e.key !== "Tab") return;
      const o = [...p.querySelectorAll("button,input,a")].filter((x) => x.offsetParent), ilk = o[0], son = o[o.length - 1];
      if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); } else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
    };
    const kapat = () => { birak(); oyBirak(); document.removeEventListener("keydown", tus); document.documentElement.style.overflow = eskiTasma; ortu.remove(); ortu = null; acan?.focus?.(); };
    document.addEventListener("keydown", tus);
    ortu.addEventListener("mousedown", (e) => { if (e.target === ortu) kapat(); });
    p.querySelector(".sb-kapat").onclick = kapat;
    i.addEventListener("input", () => ciz(false));
    p.querySelector("form").addEventListener("submit", (e) => { e.preventDefault(); ciz(true); });
    i.focus();   // iPhone klavyeyi yalnız dokunuşun hemen ardından açar; veri beklenmez
    g.append(el("p", "sb-baslik", "Yükleniyor…"));
    try { v = await yukle(); ciz(false); } catch { g.replaceChildren(el("p", "sb-baslik", "Sorular yüklenemedi. Bağlantını kontrol edip yeniden aç.")); }
  }
  window.ehliyetSoru = { ac, dizin, ara, kelimeler, birlestir, surum };
})();
