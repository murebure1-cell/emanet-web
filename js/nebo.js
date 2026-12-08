// Noćno nebo u uvodu: zvijezde (uvijek isti raspored), rijetka zvijezda padalica i blagi paralaks pri skrolanju.
(() => {
  const NS = 'http://www.w3.org/2000/svg', g = document.getElementById('stars'), shoot = document.getElementById('shoot');
  if (!g) return;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // stalni raspored
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 1440, y = Math.pow(rnd(), 1.4) * 470; // gušće pri vrhu neba
    if (Math.hypot(x - 1130, y - 190) < 95) continue;       // ne preko mlađaka
    const c = document.createElementNS(NS, 'circle'), sjajna = rnd() < .08;
    c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1));
    c.setAttribute('r', (sjajna ? 1.5 + rnd() * .6 : .5 + rnd() * .8).toFixed(2));
    c.style.setProperty('--o', (sjajna ? .95 : .35 + rnd() * .5).toFixed(2));
    if (sjajna) c.classList.add('sjaj');
    if (rnd() < .45) { c.classList.add('tw'); c.style.setProperty('--d', (3.5 + rnd() * 5).toFixed(1) + 's'); c.style.setProperty('--l', (-rnd() * 8).toFixed(1) + 's'); }
    g.append(c);
  }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !shoot) return;

  // zvijezda padalica: rijetko (svakih 9–17 s) i samo dok je uvod vidljiv
  let vidljivo = true;
  new IntersectionObserver(([e]) => vidljivo = e.isIntersecting).observe(g.closest('svg'));
  function padalica() {
    if (vidljivo && !document.hidden) {
      const x = 200 + Math.random() * 900, y = 40 + Math.random() * 160, len = 120 + Math.random() * 90;
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', x); l.setAttribute('y1', y); l.setAttribute('x2', x + len * .87); l.setAttribute('y2', y + len * .5);
      l.setAttribute('stroke', 'url(#padGrad)'); l.setAttribute('stroke-width', '1.4');
      l.style.strokeDasharray = len * 1.1; l.style.setProperty('--len', len * 1.1);
      shoot.append(l); setTimeout(() => l.remove(), 1600);
    }
    setTimeout(padalica, 9000 + Math.random() * 8000);
  }
  setTimeout(padalica, 3500);

  // paralaks: zvijezde i mlađak se pomjeraju sporije od brda
  const nebo = [g, ...document.querySelectorAll('.hero-sky .moon, .hero-sky .moon-glow, .hero-sky .moon-halo')];
  let raf = 0;
  addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; if (scrollY < innerHeight * 1.2) nebo.forEach(n => n.style.translate = `0 ${scrollY * .18}px`); });
  }, {passive: true});
})();
