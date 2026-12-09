// Admin panel EMANET: jedna stranica, ekrani se biraju preko # u adresi (#pregled, #predmet/<id>, #upiti ...).
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const MJ = ['jan.', 'feb.', 'mar.', 'apr.', 'maj', 'jun', 'jul', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'];
const datum = iso => { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${+d}. ${+m}. ${y}.`; };
const kadJe = ms => { const d = new Date(ms), s = (Date.now() - ms) / 60000;
  if (s < 1) return 'upravo'; if (s < 60) return `prije ${Math.round(s)} min`;
  return `${d.getDate()}. ${d.getMonth() + 1}. u ${d.toTimeString().slice(0, 5)}`; };
const DANI = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];
const MJESECI = ['januar', 'februar', 'mart', 'april', 'maj', 'juni', 'juli', 'august', 'septembar', 'oktobar', 'novembar', 'decembar'];
const danasRijecima = (d = new Date()) => `${DANI[d.getDay()][0].toUpperCase() + DANI[d.getDay()].slice(1)}, ${d.getDate()}. ${MJESECI[d.getMonth()]} ${d.getFullYear()}.`;
const danas = () => new Date().toISOString().slice(0, 10);
const STATUS = {novo: 'Tek otvoren', dokumenti: 'Dokumenti', 'na-putu': 'Na putu', zavrsen: 'Završen'};
const STATUS_UPITA = {novo: 'Novo', 'u-toku': 'U razgovoru', zavrseno: 'Završeno'};
let ja = null;

async function api(metoda, a, tijelo, upit = '') {
  const r = await fetch(`/api/admin?a=${a}${upit}`, {method: metoda, credentials: 'same-origin',
    headers: tijelo ? {'Content-Type': 'application/json', 'x-emanet': '1'} : {'x-emanet': '1'}, body: tijelo && JSON.stringify(tijelo)});
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 && a !== 'prijava') { prikaziPrijavu(); throw new Error(j.error || 'Prijavite se ponovo.'); }
  if (!r.ok) throw Object.assign(new Error(j.error || 'Nešto nije uspjelo. Pokušajte ponovo.'), {j, status: r.status});
  return j;
}
let tt;
function toast(t, greska) {
  const el = $('toast'); el.textContent = t; el.className = greska ? 'greska' : ''; el.hidden = false;
  clearTimeout(tt); tt = setTimeout(() => el.hidden = true, greska ? 6000 : 3000);
}
const pokusaj = fn => async (...x) => { try { await fn(...x); } catch (e) { toast(e.message, true); } };

// ---------- prijava ----------
function prikaziPrijavu() { $('app').hidden = true; $('prijava').hidden = false; $('pIme').focus(); }
$('prijavaForma').onsubmit = async e => {
  e.preventDefault(); $('pPoruka').textContent = '';
  const btn = e.target.querySelector('button'); btn.disabled = true;
  try { ja = await api('POST', 'prijava', {ime: $('pIme').value, lozinka: $('pLozinka').value}); $('pLozinka').value = ''; pokreni(); }
  catch (err) { $('pPoruka').textContent = err.message; }
  btn.disabled = false;
};
$('odjava').onclick = async () => { await api('POST', 'odjava').catch(() => {}); ja = null; location.hash = ''; prikaziPrijavu(); };

function pokreni() {
  $('prijava').hidden = true; $('app').hidden = false;
  $('jaIme').textContent = ja.prikaz;
  if (!location.hash) location.hash = '#pregled'; else ruta();
}
(async () => { try { ja = await api('GET', 'ja'); pokreni(); } catch { prikaziPrijavu(); } })();

// ---------- ekrani ----------
const S = () => $('sadrzaj');
async function ruta() {
  if (!ja) return;
  const [ekran, id] = location.hash.slice(1).split('/');
  document.querySelectorAll('.meni a').forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + (ekran === 'predmet' || ekran === 'novi' ? 'predmeti' : ekran === 'posmrtnica' ? 'posmrtnice' : ekran)));
  S().onclick = null; S().innerHTML = '<p class="prazno">Učitavam…</p>';
  const ekrani = {pregled, predmeti, predmet: () => predmet(id), novi: () => noviPredmet(id), upiti, posmrtnice, posmrtnica: () => posmrtnicaUPanelu(id), obavijesti, osoblje};
  try { await (ekrani[ekran] || pregled)(); } catch (e) { S().innerHTML = `<p class="prazno">${esc(e.message)}</p>`; }
  osvjeziBrojeve();
}
addEventListener('hashchange', ruta);

async function osvjeziBrojeve() {
  try {
    const [p, u] = await Promise.all([api('GET', 'predmeti'), api('GET', 'upiti')]);
    const n = p.filter(x => x.status !== 'zavrsen').length, nu = u.filter(x => x.status === 'novo').length;
    $('brPredmeta').textContent = n; $('brPredmeta').hidden = !n;
    $('brUpita').textContent = nu; $('brUpita').hidden = !nu;
  } catch {}
}

const traka = p => `<div class="traka"><i style="width:${Math.round(100 * p.gotovo / p.ukupno)}%"></i></div>`;
const relacija = x => [x.od, x.do].filter(Boolean).map(esc).join(' → ');

async function pregled() {
  const [p, u] = await Promise.all([api('GET', 'predmeti'), api('GET', 'upiti')]);
  const aktivni = p.filter(x => x.status !== 'zavrsen'), novi = u.filter(x => x.status === 'novo');
  const dz = p.filter(x => x.dzenazaDatum && x.dzenazaDatum >= danas()).sort((a, b) => a.dzenazaDatum.localeCompare(b.dzenazaDatum));
  const sat = new Date().getHours(), pozdrav = sat < 11 ? 'Dobro jutro' : sat < 18 ? 'Dobar dan' : 'Dobro veče';
  S().innerHTML = `
    <div class="zaglavlje"><div><h2>${pozdrav}, ${esc(ja.prikaz.split(' ')[0])}</h2>
      <small>${danasRijecima()}</small></div>
      <a class="dugme zl" href="#novi">Otvori novi predmet</a></div>
    <div class="brojke">
      <a class="ploca brojka" href="#upiti"><b>${novi.length}</b><span>${novi.length === 1 ? 'novi upit čeka' : 'novih upita čeka'} odgovor</span></a>
      <a class="ploca brojka" href="#predmeti"><b>${aktivni.length}</b><span>predmeta u toku</span></a>
      <a class="ploca brojka" href="#predmeti"><b>${p.filter(x => x.status === 'na-putu').length}</b><span>prevoz na putu</span></a>
    </div>
    <div class="dvije">
      <div class="ploca"><h3>Predmeti u toku <a href="#predmeti">Svi predmeti</a></h3>
        ${aktivni.map(x => `<a class="stavka" href="#predmet/${x.id}"><strong>${esc(x.ime)} ${esc(x.prezime)}</strong><span class="oznaka o-${x.status}">${STATUS[x.status]}</span>
          <span class="mut">${relacija(x) || 'relacija nije upisana'}${x.sljedece ? ' · sljedeće: ' + esc(x.sljedece) : ''}</span><span class="mut">${x.gotovo} od ${x.ukupno}</span>${traka(x)}</a>`).join('')
          || '<p class="prazno">Nema predmeta u toku. Novi predmet otvarate dugmetom gore desno ili iz upita.</p>'}
      </div>
      <div class="ploca"><h3>Dženaze koje dolaze</h3>
        ${dz.map(x => { const [, m, d] = x.dzenazaDatum.split('-'); return `<a class="dzenaza" href="#predmet/${x.id}"><div class="dan"><b>${+d}</b>${MJ[m - 1]}</div>
          <div><strong>${esc(x.ime)} ${esc(x.prezime)}</strong><div class="mut">${[x.mjestoDzenaze, x.mezarje, x.dzenazaVrijeme].filter(Boolean).map(esc).join(' · ') || 'mjesto još nije upisano'}</div></div></a>`; }).join('')
          || '<p class="prazno">Nijedna dženaza još nije upisana.</p>'}
      </div>
    </div>`;
}

async function predmeti() {
  const p = await api('GET', 'predmeti');
  const crtaj = sve => {
    const q = $('tPred').value.trim().toLowerCase(), f = $('fPred').value;
    const x = p.filter(z => (f === 'svi' || (f === 'aktivni' ? z.status !== 'zavrsen' : z.status === 'zavrsen'))
      && (!q || `${z.ime} ${z.prezime} ${z.od} ${z.do} ${z.kontakt}`.toLowerCase().includes(q)));
    $('lPred').innerHTML = x.map(z => `<tr><td><a href="#predmet/${z.id}"><strong>${esc(z.ime)} ${esc(z.prezime)}</strong></a><div class="mut">${esc(z.kontakt)}</div></td>
      <td>${relacija(z)}</td><td>${datum(z.dzenazaDatum)}</td><td><span class="oznaka o-${z.status}">${STATUS[z.status]}</span></td><td class="mut">${z.gotovo} od ${z.ukupno}</td></tr>`).join('')
      || '<tr><td colspan="5" class="prazno">Nema predmeta za ovaj izbor.</td></tr>';
  };
  S().innerHTML = `
    <div class="zaglavlje"><div><h2>Predmeti</h2><small>${p.length} ukupno</small></div><a class="dugme zl" href="#novi">Otvori novi predmet</a></div>
    <div class="trazi"><input class="polje" id="tPred" placeholder="Traži po imenu, relaciji ili kontaktu" aria-label="Traži predmete">
      <select class="polje" id="fPred" style="flex:0 0 160px" aria-label="Prikaži"><option value="aktivni">U toku</option><option value="zavrseni">Završeni</option><option value="svi">Svi</option></select></div>
    <div class="ploca tabela"><table><thead><tr><th>Rahmetlija</th><th>Relacija</th><th>Dženaza</th><th>Stanje</th><th>Urađeno</th></tr></thead><tbody id="lPred"></tbody></table></div>`;
  $('tPred').oninput = $('fPred').onchange = crtaj; crtaj();
}

// Obrazac za podatke predmeta (novi ili izmjena).
const POLJA = [
  ['Rahmetlija', [['ime', 'Ime'], ['prezime', 'Prezime'], ['imeOca', 'Ime oca'], ['spol', 'Spol', [['m', 'muški'], ['z', 'ženski']]],
    ['godinaRodjenja', 'Godina rođenja', 'number'], ['datumSmrti', 'Datum smrti', 'date'], ['mjestoSmrti', 'Mjesto smrti']]],
  ['Porodica', [['kontakt', 'Kontakt osoba'], ['srodstvo', 'Srodstvo (sin, kćerka…)'], ['telefon', 'Telefon', 'tel']]],
  ['Prevoz', [['od', 'Od (preuzimanje)'], ['do', 'Do (odredište)'], ['polazak', 'Polazak', 'datetime-local'], ['dolazak', 'Dolazak (procjena)', 'datetime-local'], ['vozilo', 'Vozilo i vozač']]],
  ['Dženaza', [['dzenazaDatum', 'Datum', 'date'], ['dzenazaVrijeme', 'Vrijeme', 'time'], ['mjestoDzenaze', 'Mjesto'], ['mezarje', 'Mezarje']]],
];
const obrazac = (d = {}) => POLJA.map(([g, polja]) => `<div class="ploca" style="margin-bottom:14px"><h3>${g}</h3><div class="unutra mreza">
  ${polja.map(([k, n, tip]) => `<div><label for="f_${k}">${n}</label>${Array.isArray(tip)
    ? `<select class="polje" id="f_${k}">${tip.map(([v, t]) => `<option value="${v}"${d[k] === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`
    : `<input class="polje" id="f_${k}" type="${tip || 'text'}" value="${esc(d[k])}"${k === 'ime' || k === 'prezime' ? ' required' : ''}>`}</div>`).join('')}
  </div></div>`).join('');
const procitajObrazac = () => Object.fromEntries(POLJA.flatMap(([, p]) => p.map(([k]) => [k, $('f_' + k).value])));

async function noviPredmet(upitId) {
  let d = {}, upit = null;
  if (upitId) { upit = (await api('GET', 'upiti')).find(u => u.id === upitId); if (upit) d = {kontakt: upit.ime, telefon: upit.telefon, od: upit.od, do: upit.do}; }
  S().innerHTML = `<div class="zaglavlje"><div><h2>Novi predmet</h2><small>${upit ? 'Iz upita: ' + esc(upit.ime) : 'Upišite ono što znate; ostalo se dopunjava kasnije.'}</small></div></div>
    <form id="fNovi">${obrazac(d)}<div class="red"><button class="dugme zl">Otvori predmet</button><a class="dugme svj" href="#predmeti">Odustani</a></div></form>`;
  $('fNovi').onsubmit = pokusaj(async e => {
    e.preventDefault(); const btn = e.target.querySelector('button'); btn.disabled = true;
    try {
      const p = await api('POST', 'predmet', {d: procitajObrazac(), upit: upitId || ''});
      if (upit) await api('POST', 'upit', {id: upit.id, predmet: p.id}).catch(() => {});
      toast('Predmet je otvoren.'); location.hash = '#predmet/' + p.id;
    } finally { btn.disabled = false; }
  });
}

async function predmet(id) {
  let p = await api('GET', 'predmet', null, '&id=' + encodeURIComponent(id));
  const tel = s => s ? `<a href="tel:${esc(s.replace(/[^\d+]/g, ''))}">${esc(s)}</a> · <a href="https://wa.me/${esc(s.replace(/\D/g, '').replace(/^00/, ''))}" target="_blank" rel="noopener">WhatsApp</a>` : '';
  const vr = s => s ? esc(s.replace('T', ' u ')).replace(/^(\d{4})-(\d{2})-(\d{2})/, (_, y, m, d) => `${+d}. ${+m}. ${y}.`) : '';
  const red = (n, v) => v ? `<dt>${n}</dt><dd>${v}</dd>` : '';

  function crtaj() {
    const d = p.d, g = p.koraci.filter(k => k.gotovo).length;
    let grupa = '';
    S().innerHTML = `
      <div class="zaglavlje"><div><h2>${esc(d.ime)} ${esc(d.prezime)}</h2>
        <small>${[d.godinaRodjenja && d.datumSmrti ? `${esc(d.godinaRodjenja)} – ${d.datumSmrti.slice(0, 4)}` : '', d.datumSmrti ? `preselio${d.spol === 'z' ? 'la' : ''} ${datum(d.datumSmrti)}${d.mjestoSmrti ? ' u ' + esc(d.mjestoSmrti) : ''}` : '', `predmet otvorio${''} ${esc(p.otvorio)}`].filter(Boolean).join(' · ')}</small></div>
        <div class="red">
          <select class="polje" id="status" aria-label="Stanje predmeta" style="width:auto">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}"${p.status === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
          <button class="dugme svj" id="uredi" type="button">Uredi podatke</button>
          <button class="dugme zl" id="posm" type="button">Napravi posmrtnicu</button>
        </div></div>
      <div class="predmet">
        <div class="ploca"><h3>Šta je urađeno <span>${g} od ${p.koraci.length}</span></h3>
          <ul class="koraci">${p.koraci.map((k, i) => {
            const zag = k.grupa !== grupa ? `</ul><div class="grupa">${esc(grupa = k.grupa)}</div><ul class="koraci">` : '';
            return `${zag}<li><div class="korak${k.gotovo ? ' da' : ''}"><input type="checkbox" data-k="${i}" id="k${i}"${k.gotovo ? ' checked' : ''}>
              <label for="k${i}" style="margin:0;font-weight:400;font-size:15px"><span class="naziv">${esc(k.naziv)}</span>${k.ko ? `<span class="ko">${k.gotovo ? '✓ ' : ''}${esc(k.ko)}, ${kadJe(k.kad)}</span>` : ''}</label>
              <label class="prilozi">Priloži<input type="file" accept="image/*,application/pdf" data-prilog="${i}"></label></div>
              ${k.dok.length ? `<div class="dok">${k.dok.map(x => `<span><a href="/api/admin?a=dokument&p=${p.id}&d=${x.id}" target="_blank" rel="noopener">${esc(x.ime)}</a><button type="button" data-brisi="${x.id}" aria-label="Ukloni ${esc(x.ime)}">×</button></span>`).join('')}</div>` : ''}</li>`;
          }).join('')}</ul>
        </div>
        <div class="desno">
          <div class="ploca"><h3>Porodica</h3><dl class="unutra podaci">${red('Kontakt', esc([d.kontakt, d.srodstvo].filter(Boolean).join(', '))) + red('Telefon', tel(d.telefon)) || '<dd class="mut">Nije upisano.</dd>'}</dl></div>
          <div class="ploca"><h3>Prevoz</h3><dl class="unutra podaci">${red('Relacija', relacija(d)) + red('Polazak', vr(d.polazak)) + red('Dolazak', vr(d.dolazak)) + red('Vozilo', esc(d.vozilo)) || '<dd class="mut">Nije upisano.</dd>'}</dl></div>
          <div class="ploca"><h3>Dženaza</h3><dl class="unutra podaci">${red('Datum', datum(d.dzenazaDatum) + (d.dzenazaVrijeme ? ' u ' + esc(d.dzenazaVrijeme) : '')) + red('Mjesto', esc(d.mjestoDzenaze)) + red('Mezarje', esc(d.mezarje)) || '<dd class="mut">Termin još nije upisan.</dd>'}</dl></div>
          <div class="ploca"><h3>Bilješke</h3><div class="unutra">
            <div class="biljeske">${p.biljeske.map(b => `<p>${esc(b.tekst)}<em>${esc(b.ko)} · ${kadJe(b.kad)}</em></p>`).join('') || '<p class="mut">Još nema bilješki.</p>'}</div>
            <form id="fBilj" style="margin-top:10px"><textarea class="polje" id="bilj" aria-label="Nova bilješka" placeholder="Npr. sin donosi ćefine u utorak" maxlength="1000"></textarea>
              <button class="dugme mali" style="margin-top:8px">Dodaj bilješku</button></form>
          </div></div>
          ${ja.uloga === 'admin' ? '<button class="dugme opasno mali" id="brisiP" type="button" style="align-self:flex-start">Obriši predmet</button>' : ''}
        </div>
      </div>`;

    S().querySelectorAll('[data-k]').forEach(c => c.onchange = pokusaj(async () => {
      c.disabled = true;
      try { p = await api('POST', 'korak', {id: p.id, k: +c.dataset.k, gotovo: c.checked}); crtaj(); }
      catch (e) { c.checked = !c.checked; c.disabled = false; throw e; }
    }));
    S().querySelectorAll('[data-prilog]').forEach(f => f.onchange = pokusaj(async () => {
      const dat = f.files[0]; if (!dat) return;
      toast('Šaljem dokument…');
      const {podaci, tip, ime} = await pripremi(dat);
      p = await api('POST', 'dokument', {p: p.id, k: +f.dataset.prilog, ime, tip, podaci}); crtaj(); toast('Dokument je priložen.');
    }));
    S().querySelectorAll('[data-brisi]').forEach(b => b.onclick = pokusaj(async () => {
      if (!confirm('Ukloniti ovaj dokument iz predmeta? Ne može se vratiti.')) return;
      p = await api('DELETE', 'dokument', {p: p.id, d: b.dataset.brisi}); crtaj();
    }));
    $('fBilj').onsubmit = pokusaj(async e => { e.preventDefault(); const t = $('bilj').value.trim(); if (!t) return; p = await api('POST', 'korak', {id: p.id, biljeska: t}); crtaj(); });
    $('status').onchange = pokusaj(async () => { await spremi({status: $('status').value}); toast('Stanje je promijenjeno.'); });
    $('uredi').onclick = urediPodatke;
    $('posm').onclick = () => {
      const d = p.d;
      localStorage.setItem('emanet.izPredmeta', JSON.stringify({spol: d.spol, ime: d.ime, prezime: d.prezime, imeOca: d.imeOca, godinaRodjenja: d.godinaRodjenja,
        datumSmrti: d.datumSmrti, mjestoSmrti: d.mjestoSmrti, dzenazaDatum: d.dzenazaDatum, dzenazaVrijeme: d.dzenazaVrijeme, mezarje: d.mezarje, mjestoDzenaze: d.mjestoDzenaze}));
      location.hash = '#posmrtnica/iz-predmeta';
    };
    if ($('brisiP')) $('brisiP').onclick = pokusaj(async () => {
      if (!confirm(`Trajno obrisati predmet ${d.ime} ${d.prezime} sa svim dokumentima? Ovo se ne može vratiti.`)) return;
      await api('DELETE', 'predmet', null, '&id=' + p.id); toast('Predmet je obrisan.'); location.hash = '#predmeti';
    });
  }
  async function spremi(izmjena) {
    try { p = await api('POST', 'predmet', {id: p.id, verzija: p.izmijenjeno, d: p.d, status: p.status, ...izmjena}); crtaj(); }
    catch (e) { if (e.status === 409) { p = e.j.predmet; crtaj(); } throw e; }
  }
  function urediPodatke() {
    S().innerHTML = `<div class="zaglavlje"><div><h2>Podaci predmeta</h2><small>${esc(p.d.ime)} ${esc(p.d.prezime)}</small></div></div>
      <form id="fUredi">${obrazac(p.d)}<div class="red"><button class="dugme zl">Sačuvaj</button><button class="dugme svj" type="button" id="odust">Odustani</button></div></form>`;
    $('odust').onclick = crtaj;
    $('fUredi').onsubmit = pokusaj(async e => { e.preventDefault(); await spremi({d: procitajObrazac()}); toast('Podaci su sačuvani.'); });
  }
  crtaj();
}

// Fotografije se smanje (do 2000 px, JPEG) prije slanja; PDF ide kakav jeste.
async function pripremi(dat) {
  const uBase64 = blob => new Promise((ok, greska) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = greska; r.readAsDataURL(blob); });
  if (dat.type === 'application/pdf') {
    if (dat.size > 3_000_000) throw new Error('PDF je prevelik (najviše 3 MB).');
    return {podaci: await uBase64(dat), tip: dat.type, ime: dat.name};
  }
  if (!dat.type.startsWith('image/')) throw new Error('Može se priložiti fotografija ili PDF.');
  const slika = await createImageBitmap(dat), k = Math.min(1, 2000 / Math.max(slika.width, slika.height));
  const c = document.createElement('canvas'); c.width = Math.round(slika.width * k); c.height = Math.round(slika.height * k);
  c.getContext('2d').drawImage(slika, 0, 0, c.width, c.height);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .85));
  return {podaci: await uBase64(blob), tip: 'image/jpeg', ime: dat.name.replace(/\.\w+$/, '') + '.jpg'};
}

async function upiti() {
  const u = await api('GET', 'upiti');
  const kartica = x => `<div class="kartica${x.status === 'novo' ? ' nova' : ''}"><strong>${esc(x.ime)}</strong>
    <span class="mut">${kadJe(x.kad)}${x.preuzeo ? ' · preuzeo/la ' + esc(x.preuzeo) : ''}</span>
    ${relacija(x) ? `<div class="rel">${relacija(x)}</div>` : ''}${x.poruka ? `<div class="tekst">${esc(x.poruka)}</div>` : ''}
    <div class="dno"><a href="tel:${esc(x.telefon.replace(/[^\d+]/g, ''))}">${esc(x.telefon)}</a>
      <span class="red">${x.status === 'novo' ? `<button class="dugme mali zl" data-s="u-toku" data-id="${x.id}">Preuzimam</button>` : ''}
      ${x.predmet ? `<a class="dugme mali" href="#predmet/${x.predmet}">Otvori predmet</a>` : x.status !== 'zavrseno' ? `<a class="dugme mali" href="#novi/${x.id}">Napravi predmet</a>
        <button class="dugme mali svj" data-s="zavrseno" data-id="${x.id}">Završi</button>` : `<span class="oznaka o-zavrseno">Samo informacija</span>`}
      ${ja.uloga === 'admin' ? `<button class="dugme mali opasno" data-del="${x.id}" aria-label="Obriši upit">Obriši</button>` : ''}</span></div></div>`;
  S().innerHTML = `<div class="zaglavlje"><div><h2>Upiti</h2><small>Poruke poslane preko stranice emanet-dzenaze.com</small></div></div>
    <div class="kolone">${Object.entries(STATUS_UPITA).map(([s, n]) => { const x = u.filter(z => z.status === s);
      return `<div class="kolona"><h3>${n} <span>${x.length}</span></h3>${x.map(kartica).join('') || '<p class="mut">Ništa.</p>'}</div>`; }).join('')}</div>`;
  S().onclick = pokusaj(async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.s) { await api('POST', 'upit', {id: b.dataset.id, status: b.dataset.s}); upiti(); osvjeziBrojeve(); }
    if (b.dataset.del && confirm('Trajno obrisati ovaj upit?')) { await api('DELETE', 'upit', null, '&id=' + b.dataset.del); upiti(); osvjeziBrojeve(); }
  });
}

async function posmrtnice() {
  S().onclick = null;
  const r = await fetch('/api/objave', {cache: 'no-store'}), o = r.ok ? await r.json() : [];
  S().innerHTML = `<div class="zaglavlje"><div><h2>Posmrtnice</h2><small>${o.length} objavljeno na stranici</small></div><a class="dugme zl" href="#posmrtnica">Nova posmrtnica</a></div>
    <div class="trazi"><input class="polje" id="tPosm" placeholder="Traži po imenu ili mjestu" aria-label="Traži posmrtnice"></div>
    <div class="ploca tabela"><table><thead><tr><th>Rahmetlija</th><th>Dženaza</th><th>Objavljeno</th><th></th></tr></thead><tbody id="lPosm"></tbody></table></div>`;
  const crtaj = () => {
    const q = $('tPosm').value.trim().toLowerCase();
    $('lPosm').innerHTML = o.filter(x => !q || `${x.d.ime} ${x.d.prezime} ${x.d.mjestoDzenaze}`.toLowerCase().includes(q)).map(x => `<tr>
      <td><span class="slika"${x.foto ? ` style="background-image:url('${esc(x.foto)}')"` : ''}></span><span class="ime"><strong>${esc(x.d.ime)} ${esc(x.d.prezime)}</strong><span class="mut">${esc(x.d.godinaRodjenja)}${x.d.godinaRodjenja ? ' – ' : ''}${(x.d.datumSmrti || '').slice(0, 4)}</span></span></td>
      <td>${datum(x.d.dzenazaDatum)}${x.d.mjestoDzenaze ? ' · ' + esc(x.d.mjestoDzenaze) : ''}</td><td class="mut">${datum(new Date(x.objavljeno).toISOString().slice(0, 10))}</td>
      <td><div class="akcije"><a class="dugme mali svj" href="#posmrtnica/${encodeURIComponent(x.id)}">Uredi i PDF</a>
        <a class="dugme mali svj" href="/sjecanje.html?p=${encodeURIComponent(x.id)}" target="_blank">Sjećanje</a>
        <button class="dugme mali opasno" data-del="${esc(x.id)}">Ukloni</button></div></td></tr>`).join('') || '<tr><td colspan="4" class="prazno">Nema posmrtnica.</td></tr>';
  };
  $('tPosm').oninput = crtaj; crtaj();
  S().onclick = pokusaj(async e => {
    const id = e.target.dataset.del; if (!id) return;
    const x = o.find(z => z.id === id);
    if (!confirm(`Ukloniti posmrtnicu ${x.d.ime} ${x.d.prezime} i njenu stranicu sjećanja sa stranice za sve posjetioce?`)) return;
    const r = await fetch('/api/objave?id=' + encodeURIComponent(id), {method: 'DELETE', credentials: 'same-origin'});
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Uklanjanje nije uspjelo.');
    toast('Posmrtnica je uklonjena.'); posmrtnice();
  });
}

// Alat za posmrtnice (diktiranje, PDF, QR, objava) otvara se unutar panela, bez zaglavlja javne stranice.
function posmrtnicaUPanelu(id) {
  const uredi = id && id !== 'iz-predmeta';
  const src = '/posmrtnice.html?panel=1' + (id === 'iz-predmeta' ? '&iz=predmet' : uredi ? '&uredi=' + encodeURIComponent(decodeURIComponent(id)) : '');
  S().innerHTML = `<div class="zaglavlje"><div><h2>${uredi ? 'Ispravljanje posmrtnice' : 'Nova posmrtnica'}</h2>
      <small>${uredi ? 'Promijenite šta treba, pa kliknite „Sačuvajte izmjene“ ispod posmrtnice.' : 'Zalijepite ili izdiktirajte podatke, provjerite ih, pa preuzmite PDF ili objavite.'}</small></div>
      <a class="dugme svj" href="#posmrtnice">Nazad na posmrtnice</a></div>
    <iframe class="okvir-posm" src="${esc(src)}" title="Izrada posmrtnice" allow="microphone; clipboard-write"></iframe>`;
}

async function obavijesti() {
  S().onclick = null;
  const podrzano = 'serviceWorker' in navigator && 'PushManager' in window;
  S().innerHTML = `<div class="zaglavlje"><div><h2>Obavijesti</h2></div></div>
    <div class="dvije">
      <div class="ploca"><h3>Obavijesti na ovom uređaju</h3><div class="unutra">
        <p>Uključite da vam na ovaj mobitel ili računar stigne obavijest čim neko pošalje upit sa stranice.</p>
        <button class="dugme zl" id="ukljuci" style="margin-top:12px"${podrzano ? '' : ' disabled'}>Uključi obavijesti o upitima</button>
        <p class="poruka" id="ukPor">${podrzano ? '' : 'Ovaj preglednik ne podržava obavijesti. Na iPhoneu prvo dodajte stranicu na početni ekran.'}</p></div></div>
      <div class="ploca"><h3>Pošalji obavijest posjetiocima</h3><form class="unutra" id="fObav">
        <p class="mut">Stiže svima koji su na stranici uključili obavijesti. Nova posmrtnica šalje obavijest sama.</p>
        <label for="oNaslov">Naslov</label><input class="polje" id="oNaslov" maxlength="60" required>
        <label for="oTekst">Tekst</label><textarea class="polje" id="oTekst" maxlength="200" required></textarea>
        <button class="dugme" style="margin-top:12px">Pošalji svima</button></form></div>
    </div>`;
  $('ukljuci').onclick = pokusaj(async () => {
    if (await Notification.requestPermission() !== 'granted') { $('ukPor').textContent = 'Obavijesti su odbijene u pregledniku. Dozvolite ih u postavkama stranice.'; return; }
    const reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
    const {kljuc} = await fetch('/api/pretplata').then(r => r.json());
    const b = atob(kljuc.replace(/-/g, '+').replace(/_/g, '/')), k = Uint8Array.from(b, c => c.charCodeAt(0));
    const s = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: k});
    await api('POST', 'pretplata', {pretplata: s.toJSON()});
    $('ukPor').className = 'poruka ok'; $('ukPor').textContent = 'Uključeno. Novi upiti će stizati na ovaj uređaj.';
  });
  $('fObav').onsubmit = pokusaj(async e => {
    e.preventDefault();
    if (!confirm('Poslati ovu obavijest svim posjetiocima koji su uključili obavijesti?')) return;
    const r = await api('POST', 'obavijest', {naslov: $('oNaslov').value, tekst: $('oTekst').value});
    toast(`Poslano na ${r.poslano} uređaja.`); e.target.reset();
  });
}

async function osoblje() {
  S().onclick = null;
  const admin = ja.uloga === 'admin', lista = admin ? await api('GET', 'osoblje') : [];
  S().innerHTML = `<div class="zaglavlje"><div><h2>Osoblje</h2><small>Svako se prijavljuje svojim imenom, pa se u predmetima vidi ko je šta uradio.</small></div></div>
    <div class="dvije">
      ${admin ? `<div class="ploca"><h3>Ko ima pristup</h3>
        <div class="tabela"><table><thead><tr><th>Ime</th><th>Prijava</th><th>Uloga</th><th></th></tr></thead><tbody>
        ${lista.map(o => `<tr><td>${esc(o.prikaz)}</td><td class="mut">${esc(o.ime)}</td><td>${o.uloga === 'admin' ? 'administrator' : 'osoblje'}</td>
          <td><div class="akcije"><button class="dugme mali svj" data-uredi="${esc(o.ime)}">Uredi</button><button class="dugme mali opasno" data-ukloni="${esc(o.ime)}">Ukloni</button></div></td></tr>`).join('')
          || '<tr><td colspan="4" class="prazno">Još niko nije dodan. Dodajte Ishaka, Manuelu i ostale desno.</td></tr>'}</tbody></table></div></div>
      <div class="ploca"><h3 id="osNaslov">Dodaj osobu</h3><form class="unutra" id="fOs">
        <label for="osPrikaz">Ime i prezime</label><input class="polje" id="osPrikaz" required maxlength="60">
        <label for="osIme">Korisničko ime za prijavu</label><input class="polje" id="osIme" required pattern="[a-z0-9._\\-]{2,30}" autocapitalize="none" placeholder="npr. ishak">
        <label for="osLoz">Lozinka (najmanje 8 znakova)</label><input class="polje" id="osLoz" type="text" minlength="8" autocomplete="new-password">
        <label for="osUloga">Uloga</label><select class="polje" id="osUloga"><option value="osoblje">Osoblje</option><option value="admin">Administrator (dodaje ljude, briše)</option></select>
        <div class="red" style="margin-top:14px"><button class="dugme zl">Sačuvaj</button><button class="dugme svj" type="reset" id="osNovi">Očisti</button></div>
        <p class="mut" style="margin-top:10px">Lozinku recite osobi lično; ona je poslije može promijeniti ovdje.</p></form></div>`
      : `<div class="ploca"><h3>Promjena lozinke</h3><form class="unutra" id="fLoz">
        <label for="lStara">Sadašnja lozinka</label><input class="polje" id="lStara" type="password" autocomplete="current-password" required>
        <label for="lNova">Nova lozinka (najmanje 8 znakova)</label><input class="polje" id="lNova" type="password" minlength="8" autocomplete="new-password" required>
        <button class="dugme" style="margin-top:12px">Promijeni lozinku</button></form></div>`}
    </div>`;
  if (!admin) {
    $('fLoz').onsubmit = pokusaj(async e => { e.preventDefault(); await api('POST', 'lozinka', {stara: $('lStara').value, nova: $('lNova').value}); e.target.reset(); toast('Lozinka je promijenjena.'); });
    return;
  }
  $('fOs').onsubmit = pokusaj(async e => {
    e.preventDefault();
    await api('POST', 'osoblje', {ime: $('osIme').value, prikaz: $('osPrikaz').value, lozinka: $('osLoz').value, uloga: $('osUloga').value});
    toast('Sačuvano.'); osoblje();
  });
  $('osNovi').onclick = () => { $('osIme').readOnly = false; $('osNaslov').textContent = 'Dodaj osobu'; };
  S().onclick = pokusaj(async e => {
    const u = e.target.dataset.uredi, x = e.target.dataset.ukloni;
    if (u) { const o = lista.find(z => z.ime === u); $('osPrikaz').value = o.prikaz; $('osIme').value = o.ime; $('osIme').readOnly = true; $('osUloga').value = o.uloga;
      $('osLoz').value = ''; $('osLoz').placeholder = 'prazno = ostaje stara'; $('osNaslov').textContent = 'Uredi: ' + o.prikaz; $('osPrikaz').focus(); }
    if (x && confirm(`Ukloniti pristup za ${x}? Odmah će biti odjavljen/a.`)) { await api('DELETE', 'osoblje', null, '&ime=' + encodeURIComponent(x)); osoblje(); }
  });
}
