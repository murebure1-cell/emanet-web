// Izrada posmrtnice: pametno popunjavanje (AI na serveru, a bez njega lokalno prepoznavanje),
// živi pregled, PDF i objava na stranici.
const $ = id => document.getElementById(id);
const FIELDS = ['spol','titula','ime','prezime','imeOca','godinaRodjenja','datumSmrti','mjestoSmrti','godinaZivota','dzenazaDatum','dzenazaVrijeme','mezarje','mjestoDzenaze','napomena','ozalosceni','zivot'];
let template = 't-bijela', photo = '';

const PRIMJER = `Selam alejkum. Preselio je na ahiret naš otac Hasan Hodžić, sin Mehmeda, rođen 1951. godine. Umro je 3.12.2026. u Beču.
Dženaza će biti u subotu 5.12.2026. u 13:30 sati na mezarju Goduš u Sapni.
Dženaza-namaz klanjat će se i u Beču, u džamiji u Hubergasse, 4.12. poslije podne-namaza.
Ožalošćeni: supruga Fatima, sinovi Emir i Adnan, kćerka Amra, braća, sestre i ostala rodbina.`;

// ---------- lokalno prepoznavanje (radi i bez interneta) ----------
const U = 'A-ZČĆŽŠĐ', L = 'a-zčćžšđ';
const WORD = `[${U}][${L}]+`;
const iso = (d, m, y) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
function genitiv(ime) { // Mehmed -> Mehmeda, Salko -> Salke, Alija -> Alije
  if (/[ao]$/.test(ime)) return ime.slice(0, -1) + 'e';
  return ime + 'a';
}
// Diktiran tekst: "6. decembra 2026" -> "6.12.2026", a datum bez godine dobija tekuću godinu.
const MJESECI_RIJEC = [/^jan/, /^feb/, /^mar/, /^apr/, /^maj|^mai/, /^jun/, /^jul/, /^aug|^avg/, /^sep/, /^okt/, /^nov/, /^dec|^dez/];
function govorUTekst(t) {
  return t.replace(/\b(\d{1,2})\.?\s+(januar\w*|februar\w*|mart\w*|april\w*|maj\w*|mai|jun\w*|jul\w*|august\w*|avgust\w*|septemb\w*|oktob\w*|novemb\w*|decemb\w*|dezemb\w*)\.?(?:\s+((?:19|20)\d{2}))?\.?/gi,
    (_, d, mj, y) => `${d}.${MJESECI_RIJEC.findIndex(re => re.test(mj.toLowerCase())) + 1}.${y || new Date().getFullYear()}.`)
    .replace(/\b(\d{1,2})\s+(?:sati\s+)?i\s+(\d{2})(?:\s+minuta)?\b/g, '$1:$2');
}
function parseLocal(t) {
  t = govorUTekst(t);
  const r = {};
  const glavni = t.split(/ožalošćeni/i)[0]; // srodnici iz liste ožalošćenih ne određuju spol
  r.spol = /\b(preselila|umrla|preminula|naša\s+(?:draga|majka|mati|nana|nena|sestra|supruga|kćerka|kći|tetka|strina|ujna))\b/i.test(glavni) ? 'z' : 'm';

  // ime: "Ime (Oca) Prezime" ili "Prezime (Oca) Ime"
  let m = t.match(new RegExp(`(${WORD}|[${U}]{2,})\\s*\\((${WORD})\\)\\s*(${WORD}|[${U}]{2,})`));
  const cap = w => w.charAt(0) + w.slice(1).toLowerCase();
  if (m) {
    let [, a, oc, b] = m; a = cap(a); b = cap(b);
    if (/i[cć]$/i.test(a) && !/i[cć]$/i.test(b)) [a, b] = [b, a];
    Object.assign(r, {ime: a, imeOca: oc, prezime: b});
  } else {
    m = t.match(new RegExp(`(?:[Ii]me i prezime|[Rr]ahmetli(?:ja)?|[Nn]a[šs]a?\\s+(?:dragi\\s+|draga\\s+)?(?:otac|babo|majka|mati|brat|sestra|djed|dedo|nana|nena|suprug|supruga|sin|kćerka|amidža|daidža|tetka|ujak|ujna|strina))\\s*:?\\s*(${WORD})\\s+(${WORD})`));
    if (m) { r.ime = m[1]; r.prezime = m[2]; }
  }
  if (!r.imeOca) {
    m = t.match(new RegExp(`(?:sin|kći|kćerka|kćer)\\s+(${WORD})`));
    if (m) r.imeOca = m[1];
    m = t.match(new RegExp(`ime oca\\s*:?\\s*(${WORD})`, 'i'));
    if (m) r.imeOca = genitiv(m[1]);
  }

  // godine i datumi
  m = t.match(/\b((?:19|20)\d{2})\s*[-–]\s*((?:19|20)\d{2})\b/);
  if (m) r.godinaRodjenja = m[1];
  m = t.match(/rođen(?:a|ja)?\s*(?:je\s*)?(?:je\s*)?:?\s*(?:\d{1,2}\.\s*\d{1,2}\.\s*)?((?:19|20)\d{2})/i) || t.match(/godište\s*:?\s*((?:19|20)\d{2})/i);
  if (m) r.godinaRodjenja = m[1];

  const dates = [...t.matchAll(/\b(\d{1,2})\.\s*(\d{1,2})\.\s*((?:19|20)\d{2})/g)].map(x => ({i: x.index, v: iso(x[1], x[2], x[3])}));
  const after = (re) => { const k = t.search(re); return k < 0 ? null : dates.find(d => d.i > k && d.i - k < 90); };
  const smrt = after(/preselio|preselila|umro|umrla|preminuo|preminula|smrti/i);
  const dz = after(/dženaz[aue]\s+(?:će|ce|je|biti|u\b)|ukop/i);
  if (smrt) r.datumSmrti = smrt.v;
  if (dz && dz !== smrt) r.dzenazaDatum = dz.v;
  if (!r.datumSmrti && dates[0] && dates[0] !== dz) r.datumSmrti = dates[0].v;
  if (!r.dzenazaDatum && dates[1]) r.dzenazaDatum = dates[1].v;

  m = t.match(/(?:dženaz|ukop)[^\n]{0,80}?\b(\d{1,2}):(\d{2})/i) || t.match(/(?:dženaz|ukop)[^\n]{0,80}?\bu\s+(\d{1,2})(?:\.(\d{2}))?\s*(?:h\b|sati|časova)/i);
  if (m) r.dzenazaVrijeme = `${m[1].padStart(2, '0')}:${m[2] || '00'}`;

  m = t.match(new RegExp(`(?:[Pp]reselio|[Pp]reselila|[Uu]mro|[Uu]mrla|[Pp]reminuo|[Pp]reminula)[^\\n]{0,50}?\\bu\\s+(${WORD})`));
  if (m) r.mjestoSmrti = m[1];
  m = t.match(new RegExp(`mezarj[eua]\\s+(${WORD}(?:\\s+${WORD})?)`));
  if (m) r.mezarje = m[1].replace(/\s+u$/, '');
  m = t.match(new RegExp(`mezarj[^\\n]{0,40}?\\bu\\s+(${WORD})`));
  if (m) r.mjestoDzenaze = m[1];
  if (!r.mjestoDzenaze) { // "dženaza ... u rodnom mjestu Labuništa"
    m = t.match(new RegExp(`[Dd]ženaz[^\\n]*?\\bmjestu\\s+(${WORD})`));
    if (m) r.mjestoDzenaze = m[1];
  }
  if (r.mezarje && r.mjestoDzenaze && r.mezarje.endsWith(' ' + r.mjestoDzenaze)) r.mezarje = r.mezarje.slice(0, -r.mjestoDzenaze.length - 1);

  m = t.match(/([^.\n]*(?:dženaza[- ]namaz|klanjat)[^\n]*?\.)(?:\s|$)/i);
  if (m) r.napomena = m[1].trim();
  m = t.match(/ožalošćeni\s*:?\s*([\s\S]+)$/i);
  if (m) r.ozalosceni = m[1].trim();
  return r;
}
// mala samoprovjera na primjeru
(() => {
  const p = parseLocal(PRIMJER);
  console.assert(p.ime === 'Hasan' && p.prezime === 'Hodžić' && p.imeOca === 'Mehmeda', 'ime', p);
  console.assert(p.datumSmrti === '2026-12-03' && p.dzenazaDatum === '2026-12-05' && p.dzenazaVrijeme === '13:30', 'datumi', p);
  console.assert(p.mezarje === 'Goduš' && p.mjestoDzenaze === 'Sapni' && p.mjestoSmrti === 'Beču' && p.godinaRodjenja === '1951', 'mjesta', p);
  const q = parseLocal('MUJČIĆ (Hasiba) BESIM 1954 – 2026, preminula');
  console.assert(q.ime === 'Besim' && q.prezime === 'Mujčić' && q.godinaRodjenja === '1954' && q.spol === 'z', 'obrnut redoslijed', q);
})();

// ---------- forma ----------
const read = () => Object.fromEntries(FIELDS.map(f => [f, $(f).value.trim()]));
function write(d, flash) {
  FIELDS.forEach(f => {
    if (d[f] == null || d[f] === '') return;
    $(f).value = d[f];
    if (flash) { $(f).classList.remove('filled'); void $(f).offsetWidth; $(f).classList.add('filled'); }
  });
  autoAge(); render();
}
let ageAuto = true;
function autoAge() {
  const b = +$('godinaRodjenja').value, d = +($('datumSmrti').value || '').slice(0, 4);
  if (ageAuto && b && d && d >= b) $('godinaZivota').value = d - b;
}
$('godinaZivota').addEventListener('input', () => ageAuto = false);
FIELDS.forEach(f => $(f).addEventListener('input', () => { if (f !== 'godinaZivota') autoAge(); render(); }));

// ---------- pregled ----------
const esc = s => s.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ph = (v, p) => v ? esc(v) : `<span class="ph">${p}</span>`;
const DANI = ['nedjelju','ponedjeljak','utorak','srijedu','četvrtak','petak','subotu'];
const fmt = v => { if (!v) return ''; const [y, m, d] = v.split('-'); return `${+d}. ${+m}. ${y}${jezikDE ? '' : '.'}`; };
const dan = v => v ? (jezikDE ? DANI_DE : DANI)[new Date(v + 'T12:00').getDay()] : '';

function render() {
  stanjeUredjivanja();
  const d = read(), z = d.spol === 'z';
  $('obit').className = 'obit ' + template;
  $('oPhoto').hidden = !photo; $('oPhotoPh').hidden = !!photo; if (photo) $('oPhoto').src = photo;
  $('oPhotoPh').textContent = jezikDE ? 'Foto' : 'Fotografija';
  qrKod();
  const god = (d.datumSmrti || '').slice(0, 4);
  $('oYears').innerHTML = `${ph(d.godinaRodjenja, '19__')} – ${ph(god, '20__')}`;
  $('oNapomena').textContent = d.napomena; $('oNapomena').hidden = !d.napomena;
  const tit = d.titula ? esc(d.titula) + ' ' : '';
  if (jezikDE) { // njemačka verzija, isti raspored
    $('oTop').textContent = '„WIR GEHÖREN ALLAH, UND ZU IHM KEHREN WIR ZURÜCK“';
    $('oBot').textContent = 'Kontakt für Beerdigungen in Österreich: +43 650 531 25 58';
    $('oRahmet').textContent = `Möge Allah ${z ? 'ihr' : 'ihm'} Seine weite Barmherzigkeit schenken`;
    $('oIntro').textContent = `Mit traurigem Herzen teilen wir der Gemeinde, allen Freunden und Bekannten mit, dass ${z ? 'unsere liebe' : 'unser lieber'}`;
    $('oName').innerHTML = `${tit}${ph(d.ime.toUpperCase(), 'VORNAME')} ${ph(d.prezime.toUpperCase(), 'NACHNAME')}`;
    $('oSmrt').innerHTML = `am ${ph(fmt(d.datumSmrti), '__. __. ____')}${d.godinaZivota ? `, im ${esc(d.godinaZivota)}. Lebensjahr,` : ''}${d.mjestoSmrti ? ` in ${esc(mjestoDE(d.mjestoSmrti))}` : ''} verstorben ist.`;
    $('oDzenaza').innerHTML = `Die Beerdigung findet ${d.dzenazaDatum ? 'am ' + dan(d.dzenazaDatum) + ', ' : ''}${ph(fmt(d.dzenazaDatum), '__. __. ____')}`
      + (d.dzenazaVrijeme ? ` um ${esc(d.dzenazaVrijeme)} Uhr` : '')
      + (d.mezarje ? ` auf dem Friedhof ${esc(d.mezarje)}` : '')
      + (d.mjestoDzenaze ? ` in ${esc(mjestoDE(d.mjestoDzenaze))}` : '') + ' statt.';
    $('oMoj').innerHTML = `<b>In Trauer:</b>${ph(d.ozalosceni, 'Ehefrau, Kinder, Geschwister und alle Angehörigen')}`;
  } else {
    $('oTop').textContent = '„SVI SMO ALLAHOVI I SVI SE NJEMU VRAĆAMO“';
    $('oBot').textContent = 'Kontakt telefon za dženaze u Austriji: +43 650 531 25 58';
    $('oRahmet').textContent = z ? 'Rahmetullahi alejha rahmeten wasiaten' : 'Rahmetullahi alejhi rahmeten wasiaten';
    $('oIntro').textContent = `Tužnim srcem javljamo džematlijama, svim prijateljima i poznanicima da je ${z ? 'naša draga' : 'naš dragi'}`;
    $('oName').innerHTML = `${tit}${ph(d.prezime.toUpperCase(), 'PREZIME')} ${d.imeOca || !(d.ime || d.prezime) ? `(${ph(d.imeOca.toUpperCase(), 'OCA')}) ` : ''}${ph(d.ime.toUpperCase(), 'IME')}`;
    $('oSmrt').innerHTML = `dana ${ph(fmt(d.datumSmrti), '__. __. ____.')} godine${d.godinaZivota ? `, u svojoj ${esc(d.godinaZivota)}. godini života,` : ''}${d.mjestoSmrti ? ` u ${esc(d.mjestoSmrti)}` : ''} ${z ? 'preselila' : 'preselio'} je na ahiret.`;
    $('oDzenaza').innerHTML = `Dženaza će se obaviti ${d.dzenazaDatum ? 'u ' + dan(d.dzenazaDatum) + ', ' : ''}${ph(fmt(d.dzenazaDatum), '__. __. ____.')} godine`
      + (d.dzenazaVrijeme ? ` u ${esc(d.dzenazaVrijeme)} sati` : '')
      + (d.mezarje ? ` na mezarju ${esc(d.mezarje)}` : '')
      + (d.mjestoDzenaze ? ` u ${esc(d.mjestoDzenaze)}` : '') + '.';
    $('oMoj').innerHTML = `<b>Ožalošćeni:</b>${ph(d.ozalosceni, 'supruga, djeca, braća, sestre i ostala rodbina')}`;
  }
  fit();
}
// Sadržaj uvijek stane na A5: smanjuje slova dok sve ne stane (npr. uz fotografiju ili dugu listu ožalošćenih).
function fit() {
  const o = $('obit'), l = $('oList'); let k = 1.25; // kreće krupnije i smanjuje dok sve ne stane
  o.style.setProperty('--k', k);
  while (l.scrollHeight > l.clientHeight + 1 && k > .55) o.style.setProperty('--k', k = +(k - .03).toFixed(2));
}

// ---------- šabloni ----------
document.querySelectorAll('.tpl button').forEach(b => b.onclick = () => {
  template = b.dataset.t;
  document.querySelectorAll('.tpl button').forEach(x => x.setAttribute('aria-pressed', x === b));
  render();
});

// ---------- fotografija (smanjena da stane u objavu) ----------
$('foto').onchange = e => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => {
    const s = Math.min(1, 700 / img.width), c = document.createElement('canvas');
    c.width = img.width * s; c.height = img.height * s;
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    photo = c.toDataURL('image/jpeg', .85); URL.revokeObjectURL(img.src); render();
  };
  img.src = URL.createObjectURL(f);
};

// ---------- pametno popunjavanje ----------
const status = (el, msg, cls = '') => { $(el).textContent = t(msg); $(el).className = 'status ' + cls; };
// Diktiranje glasom (npr. u vožnji): govor se upisuje u polje, a kad se zaustavi, podaci se popune sami.
const Govor = window.SpeechRecognition || window.webkitSpeechRecognition;
let diktat = null;
if (!Govor) $('govorBtn').hidden = true;
$('govorBtn').onclick = () => {
  if (diktat) { diktat.stop(); return; }
  const btn = $('govorBtn'), pocetak = $('raw').value.trim() ? $('raw').value.trim() + ' ' : '';
  let gotovo = '', jezici = jezikDE ? ['de-AT', 'de-DE'] : ['bs-BA', 'hr-HR', 'sr-Latn-RS'];
  const kreni = () => {
    diktat = new Govor(); diktat.lang = jezici[0]; diktat.continuous = true; diktat.interimResults = true;
    diktat.onresult = e => {
      let sad = '';
      for (let i = e.resultIndex; i < e.results.length; i++) { const x = e.results[i]; if (x.isFinal) gotovo += x[0].transcript.trim() + '. '; else sad += x[0].transcript; }
      $('raw').value = pocetak + gotovo + sad;
    };
    diktat.onerror = e => {
      if (e.error === 'language-not-supported' && jezici.length > 1) { jezici.shift(); diktat.onend = null; diktat = null; kreni(); return; }
      status('status', e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'Dozvolite mikrofon za ovu stranicu u postavkama preglednika.' : e.error === 'no-speech' ? 'Nisam ništa čuo. Kliknite ponovo i govorite.' : 'Diktiranje je prekinuto. Pokušajte ponovo.', 'warn');
    };
    diktat.onend = () => {
      diktat = null; btn.classList.remove('slusam'); btn.textContent = t('Diktirajte glasom');
      if (gotovo) { status('status', ''); $('fillBtn').click(); }
    };
    diktat.start();
  };
  kreni();
  btn.classList.add('slusam'); btn.textContent = t('Zaustavite diktiranje');
  status('status', 'Slušam. Recite npr.: ime i prezime, ime oca, rođen, umro, gdje i kada je dženaza, mezarje. Kliknite „Zaustavite diktiranje“ kad završite.');
};
$('exampleBtn').onclick = () => { $('raw').value = PRIMJER; $('raw').focus(); };
$('fillBtn').onclick = async () => {
  const tekst = $('raw').value.trim();
  if (!tekst) { status('status', 'Prvo zalijepite tekst s podacima.', 'warn'); $('raw').focus(); return; }
  const btn = $('fillBtn'); btn.disabled = true; btn.classList.add('busy');
  status('status', 'Čitam podatke...');
  let data = null, ai = false;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 30000);
    const r = await fetch('/api/posmrtnica', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({tekst}), signal: ctl.signal});
    clearTimeout(to);
    if (r.ok) { data = await r.json(); ai = true; }
  } catch { /* nema servera ili interneta: ide lokalno prepoznavanje */ }
  if (!data) data = parseLocal(tekst);
  ageAuto = true; write(data, true);
  const prazna = ['ime','prezime','datumSmrti','dzenazaDatum','mezarje'].filter(f => !$(f).value);
  status('status', t(ai ? 'Popunjeno pomoću AI. ' : 'Popunjeno automatski. ')
    + t(prazna.length ? 'Dopunite prazna polja i provjerite ostala.' : 'Provjerite podatke prije objave.'), prazna.length ? 'warn' : 'ok');
  btn.disabled = false; btn.classList.remove('busy');
};

// ---------- PDF ----------
$('pdfBtn').onclick = async () => {
  const d = read();
  if (!d.ime || !d.prezime) { status('status2', 'Upišite ime i prezime prije preuzimanja.', 'warn'); return; }
  if (!window.html2canvas || !window.jspdf) { status('status2', 'Alat za PDF se još učitava, pokušajte ponovo za trenutak.', 'warn'); return; }
  const btn = $('pdfBtn'); btn.disabled = true; btn.classList.add('busy');
  try {
    await document.fonts.ready;
    const canvas = await html2canvas($('obit'), {scale: Math.max(2, 3508 / $('obit').offsetWidth), useCORS: true, backgroundColor: '#fff', onclone: doc => { doc.getElementById('obit').style.boxShadow = 'none'; }});
    const pdf = new jspdf.jsPDF({orientation: 'landscape', unit: 'mm', format: 'a4'});
    pdf.addImage(canvas.toDataURL('image/jpeg', .95), 'JPEG', 0, 0, 297, 210);
    const ime = `${d.prezime}-${d.ime}`.normalize('NFD').replace(/[^\w-]/g, '').toLowerCase();
    pdf.save(`posmrtnica-${ime}.pdf`);
    status('status2', 'PDF je preuzet.', 'ok');
  } catch (e) {
    status('status2', 'PDF nije napravljen. Osvježite stranicu i pokušajte ponovo.', 'warn'); console.error(e);
  }
  btn.disabled = false; btn.classList.remove('busy');
};

// ---------- objava ----------
// Objave idu u bazu na serveru (/api/objave): vide ih svi posjetioci. Objava i brisanje traže šifru osoblja.
let editingId = null, objave = [], prijavljen = false;
// QR kod na posmrtnici: vodi na stranicu sjećanja ovog rahmetlije (prije objave na početnu stranicu EMANET-a).
const SAJT = 'https://emanet-dzenaze.com';
let zadnjiQr = '';
function qrKod() {
  if (!window.qrcode) return;
  const url = editingId ? `${SAJT}/sjecanje.html?p=${encodeURIComponent(editingId)}` : SAJT + '/';
  $('oQrTxt').textContent = editingId ? (jezikDE ? 'Gedenken und Bittgebet' : 'Sjećanje i dova') : 'emanet-dzenaze.com';
  if (url === zadnjiQr) return;
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  $('oQr').innerHTML = `<img src="${q.createDataURL(8, 2)}" alt="QR kod">`; // bitmapa: oštra i u PDF-u
  $('oQr').dataset.url = zadnjiQr = url;
}
const SIFRA = 'emanet.sifra';
$('sifra').value = localStorage.getItem(SIFRA) || '';
async function api(method, url, body) {
  const r = await fetch(url, {method, headers: {'Content-Type': 'application/json', 'x-sifra': $('sifra').value.trim()}, body: body && JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(t(j.error || 'Objava trenutno ne radi. Pokušajte ponovo.'));
  localStorage.setItem(SIFRA, $('sifra').value.trim());
  return j;
}
async function list() {
  const ul = $('pubList'), sve = await svaSjecanja();
  objave = sve.filter(x => x.objava).map(x => x.objava);
  $('pubEmpty').hidden = sve.length > 0;
  ul.innerHTML = sve.map(x => `<li>
      <h3>${x.titula ? esc(x.titula) + ' ' : ''}${esc(x.ime)} ${esc(x.prezime)}</h3>
      <div class="y">${esc(x.godinaRodjenja || '')}${x.godinaRodjenja ? ' – ' : ''}${esc(x.godinaSmrti || '')}</div>
      <p>${x.objava && x.objava.d.dzenazaDatum
        ? (jezikDE ? 'Beerdigung am ' + dan(x.objava.d.dzenazaDatum) + ', ' + fmt(x.objava.d.dzenazaDatum) + (x.objava.d.mjestoDzenaze ? ' in ' + esc(x.mjestoDzenaze || mjestoDE(x.objava.d.mjestoDzenaze)) : '')
                  : 'Dženaza u ' + dan(x.objava.d.dzenazaDatum) + ', ' + fmt(x.objava.d.dzenazaDatum) + (x.objava.d.mjestoDzenaze ? ' u ' + esc(x.objava.d.mjestoDzenaze) : ''))
        : (jezikDE ? 'Verabschiedet am ' : 'Ispraćaj ') + datumRijecima(x.datum)}</p>
      <div class="row"><a class="btn" href="${x.url}">Sjećanje i dova</a>${x.objava ? `<button class="btn ghost" data-open="${x.objava.id}" type="button">Uredi</button><button class="btn ghost" data-del="${x.objava.id}" type="button">Ukloni</button>` : ''}</div>
    </li>`).join('');
}
$('pubList').onclick = async e => {
  const o = e.target.dataset.open, del = e.target.dataset.del;
  if (o) {
    const x = objave.find(i => i.id === o); if (!x) return;
    editingId = x.id; template = x.t === 't-krem' ? 't-krem' : 't-bijela'; photo = x.foto || '';
    FIELDS.forEach(f => $(f).value = x.d[f] || ''); vrlineReset();
    document.querySelectorAll('.tpl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === template));
    ageAuto = false; render(); scrollTo({top: 0, behavior: 'smooth'});
  }
  if (del && confirm(t('Ukloniti ovu posmrtnicu i njenu stranicu sjećanja sa stranice za sve posjetioce?'))) {
    if (!$('sifra').value.trim() && !prijavljen) { status('status2', 'Upišite šifru za objavu, pa kliknite Ukloni ponovo.', 'warn'); $('sifra').focus(); return; }
    try { await api('DELETE', '/api/objave?id=' + encodeURIComponent(del)); if (editingId === del) { editingId = null; render(); } status('status2', 'Posmrtnica je uklonjena.', 'ok'); list(); }
    catch (err) { status('status2', err.message, 'warn'); }
  }
};
$('pubBtn').onclick = async () => {
  const d = read();
  if (!d.ime || !d.prezime || !d.dzenazaDatum) { status('status2', 'Za objavu su potrebni ime, prezime i datum dženaze.', 'warn'); return; }
  if (!$('sifra').value.trim() && !prijavljen) { status('status2', 'Upišite šifru za objavu (dobija je osoblje EMANET-a).', 'warn'); $('sifra').focus(); return; }
  const btn = $('pubBtn'), izmjena = !!editingId; btn.disabled = true; status('status2', izmjena ? 'Spremam izmjene...' : 'Objavljujem...');
  try {
    const rec = await api('POST', '/api/objave', {id: editingId, d, t: template, foto: photo});
    editingId = rec.id; photo = rec.foto; render(); await list();
    if (izmjena) { status('status2', 'Izmjene su sačuvane. Posjetioci sada vide ispravljenu posmrtnicu i stranicu sjećanja.', 'ok'); btn.disabled = false; return; }
    status('status2', t('Objavljeno. Posmrtnicu i stranicu sjećanja sada vide svi posjetioci.') + (rec.poslano ? (jezikDE ? ` Benachrichtigung an ${rec.poslano} Gerät(e) gesendet.` : ` Obavijest je poslana na ${rec.poslano} ${rec.poslano % 10 === 1 && rec.poslano % 100 !== 11 ? 'uređaj' : 'uređaja'}.`) : ''), 'ok');
  } catch (err) { status('status2', err.message, 'warn'); }
  btn.disabled = false;
};
$('newBtn').onclick = () => {
  if (!confirm(t('Započeti novu posmrtnicu? Neobjavljene izmjene će se izgubiti.'))) return;
  FIELDS.forEach(f => $(f).value = f === 'spol' ? 'm' : ''); $('raw').value = ''; $('foto').value = '';
  photo = ''; editingId = null; ageAuto = true; vrlineReset(); status('status', ''); status('status2', ''); render();
};

// Kad se ispravlja objavljena posmrtnica, to piše na vrhu, a dugme za objavu postaje "Sačuvajte izmjene".
function stanjeUredjivanja() {
  const ur = $('uredjivanje'), btn = $('pubBtn');
  if (!ur || !btn) return;
  ur.hidden = !editingId;
  if (editingId) $('urIme').textContent = `${$('ime').value} ${$('prezime').value}`.trim();
  btn.textContent = t(editingId ? 'Sačuvajte izmjene' : 'Objavite na stranici');
  btn.classList.toggle('ghost', !editingId);
}
$('urOdustani').onclick = () => $('newBtn').click();

// ---------- riječ o rahmetliji (ide na stranicu sjećanja, ne na posmrtnicu) ----------
const VRLINE = {
  dobro: ['bio je poznat po dobru i lijepoj riječi', 'bila je poznata po dobru i lijepoj riječi'],
  sadaka: ['rado je udjeljivao sadaku i pomagao svakome kome je bilo teško', 'rado je udjeljivala sadaku i pomagala svakome kome je bilo teško'],
  vakif: ['kao vakif ostavio je trajno dobro svojoj zajednici', 'kao vakifa ostavila je trajno dobro svojoj zajednici'],
  hadz: ['Allah mu je dao da obavi hadž', 'Allah joj je dao da obavi hadž'],
  dzamija: ['bio je redovan u džamiji i drag svom džematu', 'bila je redovna u namazu i draga svom džematu'],
  porodica: ['bio je brižan roditelj, kojem je porodica bila sve', 'bila je brižna majka, kojoj je porodica bila sve'],
  komsija: ['bio je dobar komšija, uvijek spreman pomoći', 'bila je dobra komšinica, uvijek spremna pomoći'],
  rad: ['cijeli život je pošteno i vrijedno radio', 'cijeli život je pošteno i vrijedno radila'],
  dijaspora: ['iako je dugo živio daleko od rodnog kraja, srce mu je ostalo u zavičaju', 'iako je dugo živjela daleko od rodnog kraja, srce joj je ostalo u zavičaju'],
};
const vrlineReset = () => document.querySelectorAll('.vrline button').forEach(b => b.setAttribute('aria-pressed', false));
document.querySelectorAll('.vrline button').forEach(b => b.onclick = () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'));
const VRLINE_DE = {
  dobro: ['war für seine Güte und sein freundliches Wort bekannt', 'war für ihre Güte und ihr freundliches Wort bekannt'],
  sadaka: ['gab gerne Almosen und half allen, denen es schwer ging', 'gab gerne Almosen und half allen, denen es schwer ging'],
  vakif: ['hinterließ als Stifter (Vakif) seiner Gemeinschaft ein bleibendes Gut', 'hinterließ als Stifterin (Vakifa) ihrer Gemeinschaft ein bleibendes Gut'],
  hadz: ['durfte mit Allahs Hilfe die Pilgerfahrt (Hadsch) verrichten', 'durfte mit Allahs Hilfe die Pilgerfahrt (Hadsch) verrichten'],
  dzamija: ['war regelmäßig in der Moschee und seiner Gemeinde lieb', 'war beständig im Gebet und ihrer Gemeinde lieb'],
  porodica: ['war ein fürsorglicher Vater, dem die Familie alles bedeutete', 'war eine fürsorgliche Mutter, der die Familie alles bedeutete'],
  komsija: ['war ein guter Nachbar, immer bereit zu helfen', 'war eine gute Nachbarin, immer bereit zu helfen'],
  rad: ['arbeitete sein ganzes Leben ehrlich und fleißig', 'arbeitete ihr ganzes Leben ehrlich und fleißig'],
  dijaspora: ['lebte lange fern der Heimat, doch sein Herz blieb dort', 'lebte lange fern der Heimat, doch ihr Herz blieb dort'],
};
function predloziZivotDE(d, izabrane) {
  const z = d.spol === 'z' ? 1 : 0, ime = [d.titula, d.ime, d.prezime].filter(Boolean).join(' ');
  let uvod = `${z ? 'Die verstorbene' : 'Der verstorbene'} ${ime}`.trim();
  uvod += d.godinaRodjenja ? ` wurde ${d.godinaRodjenja} geboren` : '';
  uvod += d.mjestoSmrti ? `${d.godinaRodjenja ? ' und ist' : ' ist'} in ${mjestoDE(d.mjestoSmrti)} verstorben` : '';
  const on = z ? 'Sie' : 'Er';
  return [uvod + '.'].concat(izabrane.map(v => `${on} ${VRLINE_DE[v][z]}.`)).join(' ')
    + `\nGedenken wir ${z ? 'ihrer' : 'seiner'} in unseren Bittgebeten. Möge Allah ${z ? 'ihre' : 'seine'} guten Taten annehmen und ${z ? 'ihr' : 'ihm'} das schöne Paradies schenken.`;
}
function predloziZivot(d, izabrane) {
  const z = d.spol === 'z' ? 1 : 0, ime = [d.titula, d.ime, d.prezime].filter(Boolean).join(' ') || (z ? 'naša draga' : 'naš dragi');
  const veliko = t => t.charAt(0).toUpperCase() + t.slice(1);
  let uvod = `Rahmetli ${ime}`;
  if (d.godinaRodjenja) uvod += ` ${z ? 'rođena' : 'rođen'} je ${d.godinaRodjenja}. godine`;
  if (d.mjestoSmrti) uvod += `${d.godinaRodjenja ? ', a' : ''} ${z ? 'preselila' : 'preselio'} je na ahiret u ${d.mjestoSmrti}`;
  const recenice = [uvod + '.'].concat(izabrane.map(v => veliko(VRLINE[v][z]) + '.'));
  return recenice.join(' ') + `
Sjetimo ${z ? 'je' : 'ga'} se u svojim dovama. Neka Allah dž.š. primi sva ${z ? 'njena' : 'njegova'} dobra djela i podari ${z ? 'joj' : 'mu'} lijepi džennet.`;
}
$('zivotBtn').onclick = () => {
  const izabrane = [...document.querySelectorAll('.vrline button[aria-pressed="true"]')].map(b => b.dataset.v);
  if ($('zivot').value.trim() && !confirm(t('Zamijeniti postojeći tekst prijedlogom?'))) return;
  $('zivot').value = (jezikDE ? predloziZivotDE : predloziZivot)(read(), izabrane); $('zivot').focus();
};
console.assert(predloziZivot({spol: 'm', ime: 'Hasan', prezime: 'Hodžić', godinaRodjenja: '1951', mjestoSmrti: 'Beču'}, ['vakif']).startsWith('Rahmetli Hasan Hodžić rođen je 1951. godine, a preselio je na ahiret u Beču. Kao vakif'), 'zivot');

render(); list();
document.fonts && document.fonts.ready.then(fit);

// Prijava/odjava osoblja na samoj stranici (js/osoblje.js) odmah mijenja polje za šifru.
function oznaciPrijavu() {
  const s = $('sifra');
  s.disabled = prijavljen;
  s.placeholder = prijavljen ? 'Prijavljeni ste kao osoblje, šifra nije potrebna' : '';
  s.closest('.sifra').hidden = prijavljen;
}
document.addEventListener('emanet:osoblje', e => { prijavljen = !!e.detail; oznaciPrijavu(); });

// Iz admin panela: ?uredi=<id> otvara objavljenu posmrtnicu, ?iz=predmet popunjava podatke iz predmeta.
// Prijavljeno osoblje objavljuje bez zajedničke šifre.
(async () => {
  prijavljen = await fetch('/api/admin?a=ja', {credentials: 'same-origin'}).then(r => r.ok).catch(() => false);
  oznaciPrijavu();
  const q = new URLSearchParams(location.search);
  if (q.get('iz') === 'predmet') {
    let d = null; try { d = JSON.parse(localStorage.getItem('emanet.izPredmeta')); } catch {}
    localStorage.removeItem('emanet.izPredmeta');
    if (d) { FIELDS.forEach(f => { if (d[f]) $(f).value = d[f]; }); ageAuto = true; autoAge(); render(); }
  }
  const u = q.get('uredi');
  if (u) { await list(); const b = $('pubList').querySelector(`[data-open="${CSS.escape(u)}"]`); if (b) b.click(); }
})();
