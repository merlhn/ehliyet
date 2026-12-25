// Üye e-postalarının önizlemesini üretir (gönderim yapmaz).
// Kullanım (depo kökünden):  node tools/mail-onizleme.mjs docs/mail-onizleme.html
import fs from 'node:fs';
const kod = fs.readFileSync(new URL('../worker/mail-sablon.js', import.meta.url), 'utf8');
const { SABLON } = await import('data:text/javascript;base64,' + Buffer.from(kod).toString('base64'));
const sonuc = { sinav: 'Sınav 1', dogru: 31, yanlis: 15, bos: 4, puan: 62, gecti: false, bolumler: {
  'İlk Yardım': { toplam: 12, dogru: 6 }, 'Trafik ve Çevre': { toplam: 23, dogru: 14 }, 'Araç Tekniği': { toplam: 9, dogru: 8 }, 'Trafik Adabı': { toplam: 6, dogru: 5 } } };
const SIRA = [['hosgeldin', 'Üye olunca', 'Herkese'], ['sonuc', 'Deneme bitince (günde en fazla 1)', 'Herkese'], ['topluluk', '2. gün', 'Onay verene'],
  ['calisma', '5. gün', 'Onay verene'], ['genel', '8. gün', 'Onay verene'], ['sinav', 'Sınavdan 2 gün önce', 'Onay verip sınav tarihini girene']];
const k = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const kart = SIRA.map(([ad, ne, kime], i) => { const m = SABLON[ad]({ ad: 'Ayşe', cikis: '#', sonuc });
  return `<section><h2>${i + 1}. ${ne}</h2><p>${kime}<br><b>Konu:</b> ${k(m.konu)}</p><iframe title="${k(m.konu)}" srcdoc="${k(m.html)}" onload="this.style.height=this.contentDocument.documentElement.scrollHeight+'px'"></iframe></section>`; }).join('');
fs.writeFileSync(process.argv[2], `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mail önizleme</title><style>body{margin:0;padding:24px;font-family:system-ui,sans-serif;color:#08090a}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,390px),1fr));gap:28px;align-items:start}h1{margin:0 0 20px}h2{margin:0 0 4px;font-size:17px}p{margin:0 0 10px;font-size:14px;line-height:1.5;color:#444}iframe{width:100%;border:1px solid #ddd;border-radius:12px;height:600px}</style><h1>6 mailin önizlemesi</h1><main>${kart}</main></html>`);
