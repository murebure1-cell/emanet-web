// Stranica sjećanja: riječ o životu rahmetlije i dova. Podaci iz arhive (?a=) ili iz baze objava (?p=).
(async () => {
  const q = new URLSearchParams(location.search);
  let s = null, d = {};
  if (q.get('a')) { s = ARHIVA.find(a => a.id === q.get('a')); if (s && jezikDE) s = {...s, zivot: s.zivot_de}; }
  if (q.get('p')) {
    const x = await fetch('/api/objave?id=' + encodeURIComponent(q.get('p')), {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null);
    if (x) { d = jezikDE && x.de ? {...x.d, ...Object.fromEntries(Object.entries(x.de).filter(([, v]) => v))} : x.d; s = {spol: d.spol, titula: d.titula, ime: d.ime, prezime: d.prezime, godinaRodjenja: d.godinaRodjenja,
      godinaSmrti: (d.datumSmrti || '').slice(0, 4), datum: d.datumSmrti, zivot: d.zivot, foto: x.foto}; }
  }
  if (!s) return;
  const z = s.spol === 'z';
  const ime = `${s.titula ? s.titula + ' ' : ''}${s.ime} ${s.prezime}`;
  document.title = jezikDE ? `Gedenken an ${ime} | EMANET` : `Sjećanje na rahm. ${ime} | EMANET`;
  const M = m => jezikDE ? mjestoDE(m) : m;

  const cinjenice = [];
  if (jezikDE) {
    if (d.datumSmrti) cinjenice.push(`Verstorben am ${datumRijecima(d.datumSmrti)}${d.mjestoSmrti ? ' in ' + M(d.mjestoSmrti) : ''}${d.godinaZivota ? ', im ' + d.godinaZivota + '. Lebensjahr' : ''}.`);
    else if (s.datum) cinjenice.push(`Verabschiedet am ${datumRijecima(s.datum)}.`);
    if (d.dzenazaDatum) cinjenice.push(`Beerdigung am ${datumRijecima(d.dzenazaDatum)}${d.dzenazaVrijeme ? ' um ' + d.dzenazaVrijeme + ' Uhr' : ''}${d.mezarje ? ', Friedhof ' + d.mezarje : ''}${d.mjestoDzenaze ? ' in ' + M(d.mjestoDzenaze) : ''}.`);
  } else {
  if (d.datumSmrti) cinjenice.push(`${z ? 'Preselila' : 'Preselio'} na ahiret ${datumRijecima(d.datumSmrti)}${d.mjestoSmrti ? ' u ' + d.mjestoSmrti : ''}${d.godinaZivota ? ', u ' + d.godinaZivota + '. godini života' : ''}.`);
  else if (s.datum) cinjenice.push(`${z ? 'Ispraćena' : 'Ispraćen'} ${datumRijecima(s.datum)}`);
  if (d.dzenazaDatum) cinjenice.push(`Dženaza ${datumRijecima(d.dzenazaDatum)}${d.dzenazaVrijeme ? ' u ' + d.dzenazaVrijeme + ' sati' : ''}${d.mezarje ? ', mezarje ' + d.mezarje : ''}${d.mjestoDzenaze ? ' u ' + d.mjestoDzenaze : ''}.`);
  }

  cinjenice.forEach((c, i) => cinjenice[i] = c.replace(/\.\.$/, '.'));
  const zivot = (s.zivot || '').split(/\n+/).filter(Boolean);
  const nj = z ? 'nju' : 'njega', nje = z ? 'je' : 'ga';

  document.getElementById('sadrzaj').innerHTML = `
    <svg class="mjesec" viewBox="0 0 40 40" aria-hidden="true"><circle cx="17" cy="20" r="14" fill="currentColor"/><circle cx="22" cy="17.5" r="12" fill="#163a34"/><path fill="currentColor" d="m30 13 1.5 4.2 4.4.1-3.5 2.7 1.3 4.3-3.7-2.6-3.7 2.6 1.3-4.3-3.5-2.7 4.4-.1z"/></svg>
    <p class="kicker">${jezikDE ? (z ? 'Im Gedenken an die Verstorbene' : 'Im Gedenken an den Verstorbenen') : 'Sjećanje na rahmetliju'}</p>
    <h1>${escH(ime)}</h1>
    ${s.godinaRodjenja || s.godinaSmrti ? `<div class="godine">${escH(s.godinaRodjenja || '')}${s.godinaRodjenja ? ' – ' : ''}${escH(s.godinaSmrti || '')}</div>` : ''}
    ${s.foto ? `<img class="foto" src="${escH(s.foto)}" alt="${escH(ime)}">` : ''}
    ${cinjenice.length ? `<div class="cinjenice">${cinjenice.map(c => `<p>${escH(c)}</p>`).join('')}</div>` : ''}
    <section class="zivot" aria-labelledby="zT">
      <h2 id="zT">${jezikDE ? (z ? 'Über ihr Leben' : 'Über sein Leben') : (z ? 'O njenom životu' : 'O njegovom životu')}</h2>
      ${zivot.length ? zivot.map(p => `<p>${escH(p)}</p>`).join('') : `<p class="prazno">${jezikDE ? `Die Familie hat noch keine Worte über ${z ? 'ihr' : 'sein'} Leben hinzugefügt.` : `Porodica još nije dodala riječ o ${z ? 'njenom' : 'njegovom'} životu.`}</p>`}
    </section>
    <section class="dova" aria-label="Dova">
      <p class="ar" lang="ar" dir="rtl">${z ? 'اللَّهُمَّ اغْفِرْ لَهَا وَارْحَمْهَا وَعَافِهَا وَاعْفُ عَنْهَا' : 'اللَّهُمَّ اغْفِرْ لَهُ وَارْحَمْهُ وَعَافِهِ وَاعْفُ عَنْهُ'}</p>
      <p class="prijevod">${jezikDE ? (z ? 'O Allah, vergib ihr, erbarme Dich ihrer, bewahre sie und verzeih ihr ihre Fehler.' : 'O Allah, vergib ihm, erbarme Dich seiner, bewahre ihn und verzeih ihm seine Fehler.') : z ? 'Allahu, oprosti joj, smiluj joj se, sačuvaj je i pređi preko njenih grešaka.' : 'Allahu, oprosti mu, smiluj mu se, sačuvaj ga i pređi preko njegovih grešaka.'}</p>
      <p class="izvor">${jezikDE ? 'Bittgebet für Verstorbene, überliefert bei Muslim' : 'Dova za umrlog, prenosi Muslim'}</p>
      <p class="poziv">${jezikDE ? `Sprechen wir ein Bittgebet für ${z ? 'sie' : 'ihn'} und gedenken wir ${z ? 'ihrer' : 'seiner'} in unseren Gebeten. Lesen wir die Fatiha.` : `Uputimo dovu za ${nj} i sjetimo ${nje} se u svojim dovama. Proučimo El-Fatihu.`}</p>
    </section>
    ${d.ozalosceni ? `<p class="ozal"><b>${jezikDE ? 'In Trauer' : 'Ožalošćeni'}</b>${escH(d.ozalosceni)}</p>` : ''}
    <div class="akcije">
      <button class="btn" type="button" id="dijeli">Podijelite sjećanje</button>
      <a class="btn ghost" href="posmrtnice.html#objavljene">Sve posmrtnice</a>
    </div>`;

  const b = document.getElementById('dijeli');
  if (b) b.onclick = async () => {
    const data = jezikDE ? {title: `Gedenken an ${ime}`, text: `Sprechen wir ein Bittgebet für ${ime}.`, url: location.href} : {title: `Sjećanje na rahm. ${ime}`, text: `Uputimo dovu za rahm. ${ime}.`, url: location.href};
    try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(location.href); b.textContent = 'Link je kopiran'; } } catch {}
  };
})();
