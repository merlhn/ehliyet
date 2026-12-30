// Giriş kodu e-postası (worker/giris.js); siteden giden tek e-posta. Kod konuda da yazar:
// bildirimden okunur, maili açmak gerekmez.
const SITE = 'https://ehliyet.digital';
export const kodMaili = (kod) => ({
  konu: `Giriş kodun: ${kod}`,
  html: `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Giriş kodun</title></head>
<body style="margin:0;padding:0;background:#f4f5f6">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f6"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif">
<tr><td style="padding:26px 26px 0;font-size:15px;font-weight:600;color:#08090a">ehliyet.digital</td></tr>
<tr><td style="padding:22px 26px 22px"><p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#26282c">Giriş kodun:</p>
<p style="margin:0 0 16px;padding:16px;border-radius:12px;background:#f4f5f6;text-align:center;font-size:32px;font-weight:700;letter-spacing:.2em;color:#08090a">${kod}</p>
<p style="margin:0;font-size:15px;line-height:1.6;color:#26282c">Kodu, sitede ya da uygulamada açık olan ekrana yaz. 10 dakika geçerlidir.</p></td></tr>
<tr><td style="padding:18px 26px 24px;border-top:1px solid #ececec;font-size:12.5px;line-height:1.6;color:#5c6167">Bu kodu sen istemediysen e-postayı yok sayabilirsin. Kodu kimseyle paylaşma.<br><a href="${SITE}/gizlilik/" style="color:#5c6167">Gizlilik</a></td></tr>
</table></td></tr></table></body></html>`,
  metin: `Giriş kodun: ${kod}\n\nKodu, sitede ya da uygulamada açık olan ekrana yaz. 10 dakika geçerlidir.\n\nBu kodu sen istemediysen e-postayı yok sayabilirsin. Kodu kimseyle paylaşma.\n`,
});
