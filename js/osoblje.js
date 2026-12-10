// Prijava osoblja unutar same stranice/aplikacije: "Admin login" u meniju i "Prijava za osoblje" u podnožju otvaraju prozor za prijavu.
// Nakon prijave na vrhu stoji traka osoblja (nova posmrtnica, admin panel, odjava), a posmrtnice se objavljuju bez šifre.
// Prijava koristi istu sesiju (kolačić) kao admin.html, pa je osoba prijavljena i u admin panelu.
(() => {
  if (document.documentElement.classList.contains('u-panelu')) return; // posmrtnica otvorena unutar admin panela

  const css = document.createElement('style');
  css.textContent = `
.os-dlg{margin:auto;border:1px solid rgba(194,162,103,.35);border-radius:18px;background:#12302b;color:#eef0ec;padding:1.6rem 1.5rem 1.3rem;width:min(380px,calc(100% - 24px));font-family:"Hanken Grotesk",system-ui,sans-serif;box-shadow:0 30px 60px -20px rgba(0,0,0,.7)}
.os-dlg::backdrop{background:rgba(5,12,11,.7)}
.os-dlg h2{font:400 1.5rem/1.2 "Marcellus",serif;margin:0 0 .2rem}
.os-dlg p{margin:0 0 1rem;font-size:.92rem;color:#9fb2ab}
.os-dlg label{display:block;font-size:.82rem;font-weight:500;color:#9fb2ab;margin:.8rem 0 .3rem}
.os-dlg input{width:100%;box-sizing:border-box;font:400 1rem "Hanken Grotesk",system-ui,sans-serif;padding:.7rem .85rem;border-radius:10px;border:1px solid rgba(194,162,103,.3);background:#0b1d1a;color:#eef0ec}
.os-dlg input:focus{outline:none;border-color:#c2a267;box-shadow:0 0 0 3px rgba(194,162,103,.15)}
.os-dlg .acts{display:flex;gap:.6rem;justify-content:flex-end;margin-top:1.3rem}
.os-dlg button{font:500 .95rem "Hanken Grotesk",system-ui,sans-serif;border-radius:999px;padding:.65rem 1.2rem;cursor:pointer;border:1px solid #c2a267;background:#c2a267;color:#0b1d1a}
.os-dlg button.no{background:transparent;color:#eef0ec;border-color:rgba(238,240,236,.3)}
.os-dlg button:disabled{opacity:.6;cursor:wait}
.os-dlg .greska{color:#e8a092;font-size:.9rem;min-height:1.3em;margin:.7rem 0 0}
.os-traka{position:fixed;left:0;right:0;bottom:0;z-index:95;display:flex;align-items:center;justify-content:center;gap:.45rem;padding:.45rem .6rem calc(.45rem + env(safe-area-inset-bottom));background:#3a3016;border-top:1px solid #c2a267;color:#eef0ec;font:400 .85rem "Hanken Grotesk",system-ui,sans-serif}
.os-traka .ko{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-right:.3rem}
.os-traka b{color:#c2a267;font-weight:600}
.os-traka a,.os-traka button{flex:none;white-space:nowrap;font:500 .84rem "Hanken Grotesk",system-ui,sans-serif;border-radius:999px;padding:.4rem .8rem;cursor:pointer;text-decoration:none;border:1px solid #c2a267;background:#c2a267;color:#0b1d1a}
.os-traka .no{background:transparent;color:#eef0ec;border-color:rgba(238,240,236,.3)}
.os-traka[hidden]{display:none}
@media (max-width:560px){.os-traka .ko span{display:none}.os-traka a,.os-traka button{padding:.4rem .65rem;font-size:.8rem}}
@media (max-width:380px){.os-traka .ko{display:none}}
body.os-prijavljen{padding-bottom:var(--os-visina,56px)}
body.os-prijavljen .app-sheet.on{bottom:calc(var(--os-visina,56px) + 12px)}`;
  document.head.appendChild(css);

  const naPosmrtnicama = /\/posmrtnice\.html$/.test(location.pathname);
  let ja = null;

  // Postojeći linkovi "Admin login" (meni na mobitelu) i "Prijava za osoblje" (podnožje) otvaraju prijavu ovdje,
  // umjesto odlaska na admin.html. Kad je osoba prijavljena, vode u admin panel.
  const linkovi = [...document.querySelectorAll('#menu a[href$="admin.html"], footer a[href$="admin.html"]')]
    .map(a => ({a, tekst: a.textContent}));
  linkovi.forEach(({a}) => a.addEventListener('click', e => { if (!ja) { e.preventDefault(); otvori(); } }));
  const oznaciLinkove = () => linkovi.forEach(({a, tekst}) => a.textContent = ja ? 'Admin panel' : tekst);

  // Prozor za prijavu.
  const dlg = document.createElement('dialog');
  dlg.className = 'os-dlg';
  dlg.innerHTML = `<form method="dialog" id="osForma" novalidate>
    <h2>Prijava za osoblje</h2>
    <p>Prijavite se da biste objavljivali posmrtnice i otvarali admin panel.</p>
    <label for="osIme">Korisničko ime</label>
    <input id="osIme" autocomplete="username" autocapitalize="none" spellcheck="false" required>
    <label for="osLozinka">Lozinka</label>
    <input id="osLozinka" type="password" autocomplete="current-password" required>
    <p class="greska" id="osGreska" role="alert"></p>
    <div class="acts"><button type="button" class="no" id="osOdustani">Odustani</button><button id="osPrijavi">Prijavi se</button></div>
  </form>`;
  document.body.appendChild(dlg);
  const $ = id => document.getElementById(id);
  const otvori = () => {
    const m = document.getElementById('menu'), mb = document.getElementById('menuBtn');
    if (m) m.classList.remove('open'); if (mb) mb.setAttribute('aria-expanded', false);
    $('osGreska').textContent = ''; dlg.showModal(); $('osIme').focus(); };
  $('osOdustani').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  $('osForma').addEventListener('submit', async e => {
    e.preventDefault();
    const ime = $('osIme').value.trim(), lozinka = $('osLozinka').value;
    if (!ime || !lozinka) { $('osGreska').textContent = 'Upišite korisničko ime i lozinku.'; return; }
    $('osPrijavi').disabled = true; $('osGreska').textContent = '';
    try {
      const r = await fetch('/api/admin?a=prijava', {method: 'POST', credentials: 'same-origin',
        headers: {'Content-Type': 'application/json', 'x-emanet': '1'}, body: JSON.stringify({ime, lozinka})});
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { $('osGreska').textContent = j.error || 'Prijava nije uspjela. Pokušajte ponovo.'; return; }
      $('osLozinka').value = '';
      dlg.close();
      prijavljen(j);
    } catch { $('osGreska').textContent = 'Nema veze sa serverom. Provjerite internet i pokušajte ponovo.'; }
    finally { $('osPrijavi').disabled = false; }
  });

  // Traka osoblja na dnu ekrana.
  const traka = document.createElement('div');
  traka.className = 'os-traka'; traka.hidden = true; traka.setAttribute('role', 'region'); traka.setAttribute('aria-label', 'Osoblje');
  document.body.appendChild(traka);

  // Stranica dobija prazan prostor na dnu tačno koliko je traka visoka, da ništa ne ostane ispod nje.
  const visina = () => document.body.style.setProperty('--os-visina', traka.offsetHeight + 'px');
  addEventListener('resize', () => { if (!traka.hidden) visina(); }, {passive: true});

  function prijavljen(k) {
    ja = k;
    oznaciLinkove();
    traka.innerHTML = `<span class="ko"><span>Prijavljeni ste: </span><b></b></span>
      ${naPosmrtnicama ? '' : '<a href="/posmrtnice.html">+ Posmrtnica</a>'}
      <a href="/admin.html" class="no">Admin panel</a><button type="button" class="no" id="osOdjava">Odjava</button>`;
    traka.querySelector('b').textContent = k.prikaz || k.ime;
    traka.hidden = false; document.body.classList.add('os-prijavljen'); visina();
    $('osOdjava').onclick = odjava;
    document.dispatchEvent(new CustomEvent('emanet:osoblje', {detail: k}));
  }
  async function odjava() {
    await fetch('/api/admin?a=odjava', {method: 'POST', credentials: 'same-origin', headers: {'x-emanet': '1'}}).catch(() => {});
    ja = null;
    oznaciLinkove();
    traka.hidden = true; document.body.classList.remove('os-prijavljen');
    document.dispatchEvent(new CustomEvent('emanet:osoblje', {detail: null}));
  }

  // ?prijava=1 (npr. prečica "Login admin" na ikoni aplikacije) odmah otvara prijavu.
  const traziPrijavu = new URLSearchParams(location.search).get('prijava') === '1';
  fetch('/api/admin?a=ja', {credentials: 'same-origin'}).then(r => r.ok ? r.json() : null).catch(() => null)
    .then(k => { if (k) prijavljen(k); else if (traziPrijavu) otvori(); });
})();
