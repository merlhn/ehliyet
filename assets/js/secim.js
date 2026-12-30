(() => {
/* Açılır liste: <div class="secim"><select id="x"></div> ve <label for="x"> çiftini kendi listemize
   çevirir (görünüm tasarim.css'te). Sayfadakiler kendiliğinden kurulur; sonradan eklenen için
   window.secimKur(select) çağrılır. JS yüklenmezse sistemin kendi listesi çalışır. Değer select'te durur; dışarıdan
   değiştirilince 'change' olayı gönderilirse düğmedeki yazı da yenilenir. */
function secimKur(select) {
  const kutu = select.parentElement;
  if (kutu.classList.contains('hazir')) return;
  const etiket = select.labels[0];
  etiket.id ||= select.id + '-etiket';
  kutu.classList.add('hazir');
  const dugme = document.createElement('button');
  dugme.type = 'button'; dugme.className = 'secim-dugme'; dugme.id = select.id + '-dugme';
  dugme.setAttribute('role', 'combobox');
  dugme.setAttribute('aria-haspopup', 'listbox');
  dugme.setAttribute('aria-expanded', 'false');
  dugme.setAttribute('aria-labelledby', etiket.id);
  dugme.setAttribute('aria-controls', select.id + '-liste');
  dugme.innerHTML = '<span></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  etiket.htmlFor = dugme.id;

  const liste = document.createElement('ul');
  liste.className = 'secim-liste'; liste.id = select.id + '-liste'; liste.hidden = true;
  liste.setAttribute('role', 'listbox');
  liste.setAttribute('aria-labelledby', etiket.id);
  const ogeler = [...select.options].map((o, i) => {
    const li = document.createElement('li');
    li.id = `${select.id}-${i}`; li.setAttribute('role', 'option');
    const [kod, ad] = o.text.split(' — ');
    if (ad) { const b = document.createElement('b'); b.textContent = kod; li.append(b); }
    const yazi = document.createElement('span'); yazi.textContent = ad || kod; li.append(yazi);
    li.addEventListener('click', () => { sec(i); kapat(); dugme.focus(); });
    li.addEventListener('mousemove', () => etkinYap(i, false));
    liste.append(li);
    return li;
  });
  kutu.append(dugme, liste);

  let etkin = 0, arama = '', aramaZamani = 0;
  const yaz = () => {
    dugme.firstElementChild.textContent = select.options[select.selectedIndex]?.text || '';
    dugme.classList.toggle('bos', !select.value);
    ogeler.forEach((li, i) => li.setAttribute('aria-selected', String(i === select.selectedIndex)));
  };
  function etkinYap(i, kaydir = true) {
    etkin = Math.max(0, Math.min(ogeler.length - 1, i));
    ogeler.forEach((li, n) => li.classList.toggle('etkin', n === etkin));
    dugme.setAttribute('aria-activedescendant', ogeler[etkin].id);
    if (kaydir) ogeler[etkin].scrollIntoView({ block: 'nearest' });
  }
  function sec(i) { select.selectedIndex = i; select.dispatchEvent(new Event('change', { bubbles: true })); }
  function ac() {
    liste.hidden = false;
    liste.classList.remove('yukari');
    const d = dugme.getBoundingClientRect(), y = liste.offsetHeight + 12;
    liste.classList.toggle('yukari', window.innerHeight - d.bottom < y && d.top > y);
    dugme.setAttribute('aria-expanded', 'true');
    etkinYap(Math.max(0, select.selectedIndex));
  }
  function kapat() {
    liste.hidden = true;
    dugme.setAttribute('aria-expanded', 'false');
    dugme.removeAttribute('aria-activedescendant');
  }

  select.addEventListener('change', yaz);
  dugme.addEventListener('click', () => (liste.hidden ? ac() : kapat()));
  document.addEventListener('click', (e) => { if (!kutu.contains(e.target) && !etiket.contains(e.target)) kapat(); });
  dugme.addEventListener('blur', () => setTimeout(() => { if (!kutu.contains(document.activeElement)) kapat(); }, 150));
  liste.addEventListener('mousedown', (e) => e.preventDefault()); // odak düğmede kalsın
  dugme.addEventListener('keydown', (e) => {
    const acik = !liste.hidden;
    if (e.key === 'Tab') { kapat(); return; }
    if (e.key === 'Escape') { if (acik) { e.stopPropagation(); kapat(); } return; }
    if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      if (!acik) { ac(); return; }
      if (e.key === 'ArrowDown') etkinYap(etkin + 1);
      else if (e.key === 'ArrowUp') etkinYap(etkin - 1);
      else if (e.key === 'Home') etkinYap(0);
      else if (e.key === 'End') etkinYap(ogeler.length - 1);
      else { sec(etkin); kapat(); }
      return;
    }
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      arama = (Date.now() - aramaZamani > 700 ? '' : arama) + e.key.toLocaleLowerCase('tr');
      aramaZamani = Date.now();
      const i = [...select.options].findIndex(o => o.text.toLocaleLowerCase('tr').startsWith(arama));
      if (i >= 0) { if (!acik) ac(); etkinYap(i); }
    }
  });
  yaz();
}

window.secimKur = secimKur;
document.querySelectorAll('.secim > select').forEach(secimKur);
})();
