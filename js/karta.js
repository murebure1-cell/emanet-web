// Globus prevoza: izbor države i grada (polazište i odredište), globus se okrene na rutu,
// put se iscrta po zakrivljenju Zemlje (veliki krug), uz okvirnu udaljenost i trajanje.
(() => {
  const $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg', r = Math.PI / 180;
  const svg = $('map'); if (!svg) return;
  const W = 880, H = 820, CX = W / 2, CY = H / 2;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ime = (o) => jezikDE ? (o.de || o.bs) : o.bs;               // država
  const grad = (c) => jezikDE && c[1] ? c[1] : c[0];                 // grad

  // ---------- projekcija (ortografska = globus) ----------
  const PLANET = 'planet' in svg.dataset && typeof SVIJET !== 'undefined'; // cijela Zemlja kao kugla
  let view = PLANET ? {lon: 5, lat: 38, R: 390} : {lon: 15, lat: 50, R: 430};
  function proj(lon, lat) {
    const l = (lon - view.lon) * r, p = lat * r, p0 = view.lat * r;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
    let x = Math.cos(p) * Math.sin(l), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
    if (cosc < 0) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; } // iza globusa: na rub
    return [CX + view.R * x, CY - view.R * y];
  }
  const pt = (lon, lat) => proj(lon, lat).map(v => v.toFixed(1)).join(' ');
  const vidljiva = (lon, lat) => Math.sin(view.lat * r) * Math.sin(lat * r) + Math.cos(view.lat * r) * Math.cos(lat * r) * Math.cos((lon - view.lon) * r) > 0;
  const linija = l => { let d = '', u = false; for (const [a, b] of l) { if (vidljiva(a, b)) { d += (u ? 'L' : 'M') + pt(a, b); u = true; } else u = false; } return d; }; // prekida se iza kugle

  // ---------- slojevi ----------
  const el = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); p && p.append(n); return n; };
  const gSphere = $('sphere'), gGrat = $('graticule'), gLand = $('countries'), gCity = $('cities');
  const sphere = el('circle', {class: 'globe'}, gSphere), rim = el('circle', {class: 'globe-rim'}, gSphere);
  const IZBOR = new Set(DRZAVE.map(d => d.ne).filter(Boolean));
  const zemlje = KARTA.filter(([n]) => !PLANET || IZBOR.has(n)).map(([n, rings]) => ({n, rings: rings.map(s => { const a = s.split(',').map(Number); const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i] / 100, a[i + 1] / 100]); return o; }),
    path: el('path', {class: IZBOR.has(n) ? 'land sel' : 'land'}, gLand)}));
  const linije = [];
  if (PLANET) {
    for (let lo = -180; lo < 180; lo += 15) { const l = []; for (let la = -80; la <= 80; la += 4) l.push([lo, la]); linije.push(l); }
    for (let la = -60; la <= 75; la += 15) { const l = []; for (let lo = -180; lo <= 180; lo += 4) l.push([lo, la]); linije.push(l); }
  } else {
  for (let lo = -30; lo <= 50; lo += 10) { const l = []; for (let la = 25; la <= 75; la += 2.5) l.push([lo, la]); linije.push(l); }
  for (let la = 30; la <= 70; la += 10) { const l = []; for (let lo = -35; lo <= 55; lo += 2.5) l.push([lo, la]); linije.push(l); }
  }
  const svijet = PLANET ? SVIJET.map(s => { const a = s.split(',').map(Number), o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i] / 10, a[i + 1] / 10]); return o; }) : [];
  const svijetPath = PLANET ? el('path', {class: 'world'}) : null; if (svijetPath) gLand.before(svijetPath);
  const sjena = PLANET ? el('g', {'pointer-events': 'none'}) : null;
  if (sjena) { gLand.after(sjena); ['globe-shade', 'globe-shine', 'globe-atmo'].forEach(c => el('circle', {class: c}, sjena)); }  const gratPath = el('path', {}, gGrat);
  const path = $('routePath'), glow = $('routeGlow'), car = $('car');
  const tacke = [0, 1].map(() => { const g = el('g', {class: 'city on'}, gCity); el('circle', {r: 5}, g); el('text', {}, g); return g; });

  let ruta = null; // [[lon,lat],...]
  function render() {
    sphere.setAttribute('cx', CX); sphere.setAttribute('cy', CY); sphere.setAttribute('r', view.R);
    rim.setAttribute('cx', CX); rim.setAttribute('cy', CY); rim.setAttribute('r', view.R);
    if (svijetPath) svijetPath.setAttribute('d', svijet.filter(ring => ring.some(([a, b]) => vidljiva(a, b))).map(ring => 'M' + ring.map(([a, b]) => pt(a, b)).join('L') + 'Z').join(''));
    if (sjena) for (const c of sjena.children) { c.setAttribute('cx', CX); c.setAttribute('cy', CY); c.setAttribute('r', c.classList.contains('globe-atmo') ? view.R * 1.06 : view.R); }
    for (const z of zemlje) z.path.setAttribute('d', z.rings.map(ring => 'M' + ring.map(([a, b]) => pt(a, b)).join('L') + 'Z').join(''));
    gratPath.setAttribute('d', linije.map(linija).join(''));
    if (ruta) {
      const d = 'M' + ruta.map(([a, b]) => pt(a, b)).join('L');
      path.setAttribute('d', d); glow.setAttribute('d', d);
      [ruta[0], ruta[ruta.length - 1]].forEach(([a, b], i) => {
        const [x, y] = proj(a, b), g = tacke[i], desno = i === 0 ? x <= (proj(...ruta[ruta.length - 1])[0]) : x > proj(...ruta[0])[0];
        g.firstChild.setAttribute('cx', x); g.firstChild.setAttribute('cy', y);
        const t = g.lastChild; t.setAttribute('x', desno ? x - 12 : x + 12); t.setAttribute('y', y + 5); t.setAttribute('text-anchor', desno ? 'end' : 'start');
      });
    }
  }

  // ---------- geometrija ----------
  const vec = ([lo, la]) => [Math.cos(la * r) * Math.cos(lo * r), Math.cos(la * r) * Math.sin(lo * r), Math.sin(la * r)];
  const ll = ([x, y, z]) => [Math.atan2(y, x) / r, Math.atan2(z, Math.hypot(x, y)) / r];
  function velikiKrug(a, b, n = 64) { // tačke na najkraćem putu po sferi
    const A = vec(a), B = vec(b), w = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
    if (w < 1e-6) return [a, b];
    return Array.from({length: n + 1}, (_, i) => { const t = i / n, s1 = Math.sin((1 - t) * w) / Math.sin(w), s2 = Math.sin(t * w) / Math.sin(w);
      return ll(A.map((v, k) => s1 * v + s2 * B[k])); });
  }
  function km(a, b) {
    const dLa = (b[1] - a[1]) * r, dLo = (b[0] - a[0]) * r;
    const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[1] * r) * Math.cos(b[1] * r) * Math.sin(dLo / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }
  console.assert(Math.abs(km([16.37, 48.21], [18.41, 43.86]) - 510) < 20, 'Beč–Sarajevo zračno ~510 km');
  console.assert(Math.abs(velikiKrug([0, 0], [90, 0], 2)[1][0] - 45) < 1e-6, 'veliki krug');

  // ---------- izbor države i grada ----------
  const fC = $('fromC'), f = $('from'), tC = $('toC'), tt = $('to');
  const sortirane = [...DRZAVE].sort((a, b) => ime(a).localeCompare(ime(b), jezikDE ? 'de' : 'bs'));
  for (const s of [fC, tC]) sortirane.forEach(d => s.add(new Option(ime(d), d.k)));
  const drzava = k => DRZAVE.find(d => d.k === k);
  function gradovi(sel, k, izabran) {
    sel.length = 0; drzava(k).g.forEach((c, i) => sel.add(new Option(grad(c), i)));
    sel.value = izabran ?? 0;
  }
  fC.value = 'AT'; gradovi(f, 'AT', 0); tC.value = 'BA'; gradovi(tt, 'BA', 0);
  fC.onchange = () => { gradovi(f, fC.value); nacrtaj(); };
  tC.onchange = () => { gradovi(tt, tC.value); nacrtaj(); };
  f.onchange = tt.onchange = () => nacrtaj();

  // ---------- animacija ----------
  let raf = 0;
  const ease = p => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
  function letiDo(cilj, dur, gotovo) {
    cancelAnimationFrame(raf);
    if (reduce || !dur) { view = cilj; render(); gotovo && gotovo(); return; }
    const od = {...view}, t0 = performance.now();
    let dLon = cilj.lon - od.lon; if (dLon > 180) dLon -= 360; if (dLon < -180) dLon += 360;
    (function k(t) {
      const p = Math.min(1, (t - t0) / dur), e = ease(p), zum = Math.sin(p * Math.PI) * .18; // lagano "odmicanje" usred okreta
      view = {lon: od.lon + dLon * e, lat: od.lat + (cilj.lat - od.lat) * e, R: (od.R + (cilj.R - od.R) * e) * (1 - zum * (od.R === cilj.R ? 1 : .5))};
      render();
      if (p < 1) raf = requestAnimationFrame(k); else gotovo && gotovo();
    })(t0);
  }
  function crtajPut() {
    if (reduce) { path.style.strokeDasharray = 'none'; car.setAttribute('opacity', 0); return; }
    const L = path.getTotalLength(), t0 = performance.now(), dur = 2400;
    path.style.strokeDasharray = L; car.setAttribute('opacity', 1);
    (function k(t) {
      const p = Math.min(1, (t - t0) / dur), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      path.style.strokeDashoffset = L * (1 - e);
      const q = path.getPointAtLength(L * e); car.setAttribute('transform', `translate(${q.x} ${q.y})`);
      if (p < 1) raf = requestAnimationFrame(k); else { car.setAttribute('opacity', .9); if (PLANET) njisi(); }
    })(t0);
  }
  function countUp(node, to) {
    if (reduce) { node.textContent = to; return; }
    const t0 = performance.now();
    (function k(t) { const p = Math.min(1, (t - t0) / 1600); node.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(k); })(t0);
  }

  let prvi = true;
  let okret = 0;
  // planeta: nakon crtanja rute globus se polako njiše oko nje, kao da lebdi i okreće se
  function njisi() {
    const c = {...view}, t0 = performance.now();
    (function k(t) { const s = (t - t0) / 1000; view = {...c, lon: c.lon + 9 * Math.sin(s / 7), lat: c.lat + 2 * Math.sin(s / 11)}; render();
      const [x, y] = proj(...ruta[ruta.length - 1]); car.setAttribute('transform', `translate(${x} ${y})`); okret = requestAnimationFrame(k); })(t0);
  }
  function nacrtaj() {
    cancelAnimationFrame(okret);
    const DA = drzava(fC.value), DB = drzava(tC.value), A = DA.g[f.value], B = DB.g[tt.value];
    const a = [A[3], A[2]], b = [B[3], B[2]];
    ruta = velikiKrug(a, b);
    tacke[0].lastChild.textContent = grad(A); tacke[1].lastChild.textContent = grad(B);
    zemlje.forEach(z => z.path.classList.toggle('on', z.n === DA.ne || z.n === DB.ne));

    // pogled: sredina rute, zum prema dužini puta
    const sred = ruta[Math.floor(ruta.length / 2)], d = km(a, b);
    const cilj = {lon: sred[0], lat: sred[1], R: PLANET ? 390 : Math.max(420, Math.min(1700, 230 / Math.max(.02, Math.sin(d / 6371 / 2))))};
    path.style.strokeDasharray = 1e5; path.style.strokeDashoffset = 1e5; car.setAttribute('opacity', 0);
    letiDo(cilj, prvi ? 2600 : 1400, crtajPut);
    prvi = false;

    const avion = DA.avion || DB.avion, cesta = Math.round(d * 1.3 / 10) * 10;
    if (avion) { $('km').textContent = Math.round(d / 10) * 10; $('hrs').textContent = '✈'; }
    else { countUp($('km'), cesta); $('hrs').textContent = Math.round(cesta / 80) + '–' + (Math.round(cesta / 80) + 2); }
    $('kmLbl').textContent = avion ? t('kilometara zračnom linijom') : t('kilometara cestom, okvirno');
    $('hrsLbl').textContent = avion ? t('prevoz avionom, termin po dogovoru') : t('sati vožnje, okvirno');

    const od = `${grad(A)} (${ime(DA)})`, doo = `${grad(B)} (${ime(DB)})`;
    const msg = jezikDE ? `Selam, ich brauche Informationen zur Überführung auf der Strecke ${od} – ${doo}.` : `Selam, trebam informacije o prevozu umrlog na relaciji ${od} – ${doo}.`;
    const wa = $('waBtn'); if (wa) wa.href = 'https://wa.me/436505312558?text=' + encodeURIComponent(msg);
  }

  render(); // globus iz daljine dok se ne dođe do njega
  if (PLANET && !reduce) (function vrti() { view = {...view, lon: view.lon + .08}; render(); okret = requestAnimationFrame(vrti); })(); // Zemlja se polako okreće dok se ne izabere ruta
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { nacrtaj(); o.disconnect(); } }, {threshold: .35}).observe(svg);
})();
