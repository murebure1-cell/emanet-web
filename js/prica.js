// "Kako brinemo": dok čitate korake, fotografija lijevo se tiho smjenjuje, a zlatna linija prati napredak.
(() => {
  const steps = [...document.querySelectorAll('.care-step')], figs = [...document.querySelectorAll('.care-media figure')];
  const box = document.querySelector('.care-steps'), line = document.getElementById('careLine');
  const setActive = i => {
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    figs.forEach((f, k) => f.classList.toggle('on', k === i));
  };
  // korak je aktivan kad pređe sredinu ekrana
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(+e.target.dataset.i); }), {rootMargin: '-45% 0px -45% 0px'});
  steps.forEach(s => io.observe(s));
  setActive(0);
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const r = box.getBoundingClientRect(), mid = innerHeight / 2;
      line.style.transform = `scaleY(${Math.min(1, Math.max(0, (mid - r.top) / r.height))})`;
      ticking = false;
    });
  }, {passive: true});
})();
