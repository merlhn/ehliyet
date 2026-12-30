import{initializeApp as e}from"https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";import{getAuth as t,GoogleAuthProvider as a,signInWithPopup as o,signInWithRedirect as sr,getRedirectResult as rr,signOut as i,onAuthStateChanged as r,reauthenticateWithPopup as ra,deleteUser as du}from"https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";const s=e({apiKey:"AIzaSyDmyoZ-Wa-zqzimqaIV--9tN2TFdvhRcmo",authDomain:"localhost"===location.hostname||"127.0.0.1"===location.hostname?"ehliyet-52d4d.firebaseapp.com":"ehliyet.digital",projectId:"ehliyet-52d4d",storageBucket:"ehliyet-52d4d.firebasestorage.app",messagingSenderId:"40944921621",appId:"1:40944921621:web:66cc2e67bb8cb45464f21c"});export const auth=t(s);let n;function c(){return n??=import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js").then(e=>({...e,db:e.getFirestore(s)})),n}const l=new a;l.setCustomParameters({prompt:"select_account"});export function girisYap(e){akisSec(e);return o(auth,l)}const ak="ehliyet-giris-akisi";export function girisYonlendir(e){akisSec("sonuc");try{sessionStorage.setItem(ak,e||"1")}catch{}return sr(auth,l)}try{const e=sessionStorage.getItem(ak);e&&(sessionStorage.removeItem(ak),rr(auth).catch(e=>{console.error("Giriş başarısız:",e)}))}catch{}export function cikisYap(){return i(auth)}const u="ehliyet-oturum";export function oturumBekleniyorMu(){try{return"1"===localStorage.getItem(u)}catch{return!1}}export function kullaniciDinle(e){return r(auth,t=>{try{t?localStorage.setItem(u,"1"):localStorage.removeItem(u)}catch{}e(t)})}const mi="ehliyet-mail-izni",mh="ehliyet-hosgeldin",ls=(e,t)=>{try{return void 0===t?localStorage.getItem(e):null===t?localStorage.removeItem(e):localStorage.setItem(e,t)}catch{return null}};export async function mailOlay(e,t){const a=auth.currentUser;if(!a)throw new Error("oturum yok");const o=await fetch("/api/mail",{method:"POST",keepalive:!0,headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await a.getIdToken(),olay:e,veri:t})});if(!o.ok)throw new Error("mail "+o.status);return o.json()}export function mailIzniSec(e){ls(mi,e?"1":null)}async function mg(e,t){const a=ls(mh)===e.uid,o="1"===ls(mi);if(!a&&!o)return;try{if(!1===(await mailOlay("giris",{yeni:a,izin:o,sinavTarihi:t})).acik)return;ls(mh,null);ls(mi,null)}catch(e){console.error("E-posta kaydı yapılamadı:",e)}}export async function profiliHazirla(e){const{db:t,doc:a,getDoc:o,setDoc:i,serverTimestamp:r}=await c(),s=a(t,"users",e.uid);let yeniMi=false;const eski=await o(s);if(eski.exists())await i(s,{sonGirisAt:r()},{merge:!0});else{yeniMi=true;ls(mh,e.uid);const{ad:t,soyad:a}=function(e){const t=String(e||"").trim().split(/\s+/).filter(Boolean);return t.length?{ad:t.slice(0,-1).join(" ")||t[0],soyad:t.length>1?t.at(-1):""}:{ad:"",soyad:""}}(e.displayName);await uyeYaz(s,e.uid,{email:e.email,ad:t,soyad:a,telefon:"",ehliyetTuru:"",fotoUrl:e.photoURL||"",olusturulmaAt:r(),sonGirisAt:r()});"sonuc"===akisOku()&&window.huniYaz?.("signed_up")}mg(e,eski.exists()?eski.data().sinavTarihi:null);return{ref:s,yeniMi}}export async function profiliGetir(e){const{db:t,doc:a,getDoc:o}=await c(),i=await o(a(t,"users",e));return i.exists()?i.data():null}export async function profiliKaydet(e,{ad:t,soyad:a,telefon:o,ehliyetTuru:i}){const{db:r,doc:s,setDoc:n}=await c();return n(s(r,"users",e),{ad:t??"",soyad:a??"",telefon:o??"",ehliyetTuru:i??""},{merge:!0})}export async function sinavTarihiKaydet(e,t){const{db:a,doc:o,setDoc:i,serverTimestamp:r}=await c();await i(o(a,"users",e),{sinavTarihi:t,sinavTarihiAt:r()},{merge:!0});mailOlay("tarih",{sinavTarihi:t}).catch(()=>{})}export async function denemeKaydet(e,t){const{db:a,addDoc:o,collection:i,serverTimestamp:r}=await c();const n=await o(i(a,"users",e,"denemeler"),{...t,...(window.sinavNo?{denemeNo:window.sinavNo}:{}),kaydedilmeAt:r()});const{sinav:s,dogru:l,yanlis:u,bos:d,puan:m,bolumler:p}=t;mailOlay("deneme",{sinav:s,dogru:l,yanlis:u,bos:d,puan:m,bolumler:p}).catch(()=>{});return n}export async function geriBildirimKaydet({mesaj:e,email:t,puan:a}){const{db:o,addDoc:i,collection:r,serverTimestamp:s}=await c();return i(r(o,"feedback"),{mesaj:String(e).slice(0,2e3),email:String(t||auth.currentUser?.email||"").slice(0,200),puan:Number.isInteger(a)&&a>=1&&a<=5?a:null,sayfa:location.pathname,uid:auth.currentUser?.uid??null,olusturulmaAt:s()})}export async function denemeleriGetir(e,t){const{db:a,collection:o,query:i,orderBy:r,getDocs:s,limit:n}=await c(),l=[r("kaydedilmeAt","desc")];t&&l.push(n(t));const u=i(o(a,"users",e,"denemeler"),...l);return(await s(u)).docs.map(e=>({id:e.id,...e.data()}))}export const googleVarMi=e=>e.providerData.some(e=>"google.com"===e.providerId);export async function hesabiSil(e){googleVarMi(e)&&await ra(e,l);await mailOlay("sil");const{db:t,doc:a,deleteDoc:o,collection:i,getDocs:r,query:q,where:w}=await c(),s=await r(i(t,"users",e.uid,"denemeler"));await Promise.all(s.docs.map(e=>o(e.ref)));const ev=await r(q(i(t,"events"),w("uid","==",e.uid)));await Promise.all(ev.docs.map(e=>o(e.ref)));await o(a(t,"users",e.uid));await du(e)}
/* Kullanım kayıtları (events): dashboard.ehliyet.digital bunları okur. Yalnız canlı sitede yazılır.
   login = üyenin o gün siteyi giriş yapmış hâlde ilk açışı; günde en fazla bir kayıt (Türkiye günü). */
const olayAcik="ehliyet.digital"===location.hostname,trGun=()=>new Date(Date.now()+108e5).toISOString().slice(0,10);
async function olayYaz(uid,id,veri){const{db,doc,setDoc,serverTimestamp}=await c();return setDoc(doc(db,"events",id),{...veri,uid,gun:trGun(),t:serverTimestamp()})}
/* Üyelik hangi akıştan geldi: "sonuc" = Sınav 1 sonuç ekranı, yoksa giriş penceresi.
   Girişten sonra sayfa değişebildiği için sessionStorage'da da tutulur. */
let akis=null;
function akisSec(e){akis="sonuc"===e?"sonuc":"pencere";try{sessionStorage.setItem("ehliyet-kayit-akisi",akis)}catch{}}
function akisOku(){if(akis)return akis;try{return sessionStorage.getItem("ehliyet-kayit-akisi")}catch{return null}}
/* Üye kaydı ile sign up kaydı birlikte yazılır: ikisi de olur ya da hiçbiri. Kayıt reddedilirse üyelik yine de açılır. */
async function uyeYaz(ref,uid,veri){
  const{db,doc,setDoc,writeBatch,serverTimestamp}=await c(),a=akisOku();
  if(olayAcik&&a)try{
    const b=writeBatch(db);b.set(ref,veri);
    b.set(doc(db,"events","signup_"+uid),{ad:"sonuc"===a?"sign_up_exam_result":"sign_up_login_modal",uid,gun:trGun(),t:serverTimestamp()});
    return await b.commit();
  }catch(e){console.error("sign up kaydı yazılamadı:",e)}
  return setDoc(ref,veri);
}
let loginSuruyor=false;
async function loginYaz(){
  const u=auth.currentUser,gun=trGun(),v=u&&gun+"|"+u.uid;
  if(!u||!olayAcik||loginSuruyor||document.hidden||ls("ehliyet-login")===v)return;
  loginSuruyor=true;
  try{await olayYaz(u.uid,"login_"+gun+"_"+u.uid,{ad:"login"});ls("ehliyet-login",v)}
  /* Aynı gün başka cihazdan yazılmışsa kurallar ikinci kaydı reddeder. */
  catch(e){"permission-denied"===e.code?ls("ehliyet-login",v):console.error("login kaydı yazılamadı:",e)}
  loginSuruyor=false;
}
/* mail_login: e-postadaki bağlantıyla gelen (mail-gelis.js) ve 24 saat içinde girişli olan üye. */
async function mailGirisYaz(){
  const u=auth.currentUser;let k=null;try{k=JSON.parse(ls("ehliyet-mail")||"null")}catch{}
  if(!u||!olayAcik||document.hidden||!k||k.y||!(Date.now()-k.t<864e5))return;
  const isaret=y=>ls("ehliyet-mail",JSON.stringify({m:k.m,t:k.t,...(y?{y:1}:{})}));
  isaret(true);
  try{await olayYaz(u.uid,"maillogin_"+trGun()+"_"+k.m+"_"+u.uid,{ad:"mail_login",mail:k.m})}
  catch(e){"permission-denied"!==e.code&&(isaret(false),console.error("mail_login kaydı yazılamadı:",e))}
}
const olaylar=()=>{loginYaz();mailGirisYaz()};
const loginSonra=()=>"requestIdleCallback"in window?requestIdleCallback(olaylar,{timeout:4e3}):setTimeout(olaylar,1500);
if(olayAcik){r(auth,u=>u&&loginSonra());document.addEventListener("visibilitychange",()=>document.hidden||loginSonra())}
/* exam_started: yalnız üyeler. Sonuç kaydı aynı numarayı denemeNo olarak taşır. */
export async function sinavBasladi(no,sinav){await auth.authStateReady();const u=auth.currentUser;if(!u||!olayAcik)return false;await olayYaz(u.uid,"exam_"+no,{ad:"exam_started",sinav:String(sinav).slice(0,80)});return true}
