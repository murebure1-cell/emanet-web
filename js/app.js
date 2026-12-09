// Aplikacija (PWA): instalacija na telefon, pop-up s ponudom za instalaciju i obavijesti.
(() => {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const ODBIJENO = 'emanet.app.odbijeno', DAN = 864e5;
  let deferred = null, reg = null;

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').then(r => reg = r).catch(() => {});

  const css = document.createElement('style');
  css.textContent = `
.app-sheet{position:fixed;left:50%;bottom:16px;z-index:90;width:min(440px,calc(100% - 24px));transform:translate(-50%,140%);transition:transform .45s cubic-bezier(.2,.8,.2,1);background:#12302b;color:#eef0ec;border:1px solid rgba(194,162,103,.35);border-radius:18px;box-shadow:0 30px 60px -20px rgba(0,0,0,.7);padding:1.1rem 1.1rem 1rem;font-family:"Hanken Grotesk",system-ui,sans-serif}
.app-sheet.on{transform:translate(-50%,0)}
.app-sheet .top{display:flex;gap:.9rem;align-items:center}
.app-sheet .top img{width:52px;height:52px;border-radius:12px;background:#fff;flex:none}
.app-sheet b{display:block;font:400 1.15rem/1.2 "Marcellus",serif}
.app-sheet p{margin:.15rem 0 0;font-size:.9rem;line-height:1.45;color:#9fb2ab}
.app-sheet .acts{display:flex;gap:.6rem;justify-content:flex-end;margin-top:.9rem}
.app-sheet button{font:500 .92rem "Hanken Grotesk",system-ui,sans-serif;border-radius:999px;padding:.6rem 1.1rem;cursor:pointer;border:1px solid #c2a267;background:#c2a267;color:#0b1d1a}
.app-sheet button.no{background:transparent;color:#eef0ec;border-color:rgba(238,240,236,.3)}
.app-link{background:none;border:0;padding:0;font:inherit;color:#eef0ec;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
@media (prefers-reduced-motion:reduce){.app-sheet{transition:none}}`;
  document.head.appendChild(css);

  const sheet = document.createElement('div');
  sheet.className = 'app-sheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-labelledby', 'appSheetT');
  sheet.innerHTML = `<div class="top"><img src="/assets/ikone/icon-192.png" alt=""><div><b id="appSheetT"></b><p id="appSheetP"></p></div></div>
    <div class="acts"><button type="button" class="no" id="appNo">Ne sada</button><button type="button" id="appYes"></button></div>`;
  document.body.appendChild(sheet);
  const $ = id => document.getElementById(id);
  let onYes = null;
  function show(t, p, yes, fn) {
    $('appSheetT').textContent = t; $('appSheetP').textContent = p;
    $('appYes').textContent = yes; $('appYes').hidden = !yes; $('appNo').textContent = yes ? 'Ne sada' : 'Zatvori'; onYes = fn;
    sheet.classList.add('on');
  }
  const hide = () => sheet.classList.remove('on');
  $('appYes').onclick = () => { hide(); onYes && onYes(); };
  $('appNo').onclick = () => { hide(); localStorage.setItem(ODBIJENO, Date.now()); };

  function ponudiInstalaciju(rucno) {
    if (standalone) return ponudiObavijesti(true);
    if (deferred) return show('Instalirajte aplikaciju EMANET', 'Dežurni broj, prevoz i posmrtnice uvijek pri ruci, direktno s početnog ekrana telefona.', 'Instaliraj', async () => {
      deferred.prompt(); const c = await deferred.userChoice; deferred = null;
      if (c.outcome === 'accepted') setTimeout(() => ponudiObavijesti(), 1500);
    });
    if (ios) return show('Dodajte EMANET na početni ekran', 'U Safariju dodirnite dugme Podijeli (kvadrat sa strelicom), zatim „Dodaj na početni ekran“.', '', null);
    if (rucno) show('Instalacija aplikacije', 'Otvorite meni preglednika (tri tačke) i izaberite „Instaliraj aplikaciju“ ili „Dodaj na početni ekran“.', '', null);
  }

  function ponudiObavijesti(rucno) {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return rucno && show('Obavijesti', 'Ovaj preglednik ne podržava obavijesti.', '', null);
    if (Notification.permission === 'granted') return rucno && obavijest('Obavijesti su uključene', 'Javit ćemo vam kad bude važnih vijesti.');
    if (Notification.permission === 'denied') return rucno && show('Obavijesti su blokirane', 'Uključite ih u postavkama preglednika za ovu stranicu.', '', null);
    show('Uključite obavijesti', 'Primajte obavijesti o novim posmrtnicama i dženazama, kao u pravoj aplikaciji.', 'Uključi', async () => {
      if (await Notification.requestPermission() === 'granted') {
        const ok = await pretplati();
        obavijest('Obavijesti su uključene', ok ? 'Javit ćemo vam kad bude objavljena nova posmrtnica.' : 'Hvala. EMANET će vas obavijestiti o važnim vijestima.');
      }
    });
  }

  // Lokalna obavijest (radi kad je dozvola data); poziva je i alat za posmrtnice.
  async function obavijest(title, body, url = '/') {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const r = reg || await navigator.serviceWorker.ready;
    r.showNotification(t(title), {body: t(body), icon: '/assets/ikone/icon-192.png', badge: '/assets/ikone/icon-192.png', data: {url}});
  }
  window.emanetObavijest = obavijest;

  // Prava push pretplata: server šalje obavijest o novoj posmrtnici i kad je aplikacija zatvorena.
  const b64 = s => Uint8Array.from(atob((s + '='.repeat((4 - s.length % 4) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  async function pretplati() {
    try {
      if (!('PushManager' in window) || Notification.permission !== 'granted') return false;
      const r = reg || await navigator.serviceWorker.ready;
      let sub = await r.pushManager.getSubscription();
      if (!sub) {
        const {kljuc} = await fetch('/api/pretplata').then(x => x.json());
        sub = await r.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: b64(kljuc)});
      }
      const res = await fetch('/api/pretplata', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({pretplata: sub.toJSON()})});
      return res.ok;
    } catch { return false; }
  }
  // Ko je već dao dozvolu: obnovi pretplatu (npr. nakon nove verzije ili isteka).
  if ('Notification' in window && Notification.permission === 'granted') navigator.serviceWorker && navigator.serviceWorker.ready.then(pretplati);

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  addEventListener('appinstalled', () => { deferred = null; hide(); });

  // Pop-up nakon par sekundi, osim ako ga je posjetilac nedavno odbio (7 dana).
  const odbijeno = +localStorage.getItem(ODBIJENO) || 0;
  if (Date.now() - odbijeno > 7 * DAN) setTimeout(() => standalone ? ponudiObavijesti() : ponudiInstalaciju(), 5000);

  // Stalni linkovi u podnožju.
  const f = document.querySelector('footer .wrap');
  if (f) {
    const s = document.createElement('span');
    s.innerHTML = standalone ? '<button class="app-link" type="button" id="appNotif">Obavijesti</button>'
      : '<button class="app-link" type="button" id="appInst">Instalirajte aplikaciju</button> · <button class="app-link" type="button" id="appNotif">Obavijesti</button>';
    f.appendChild(s);
    $('appInst') && ($('appInst').onclick = () => ponudiInstalaciju(true));
    $('appNotif').onclick = () => ponudiObavijesti(true);
  }
})();

// Upit s kontakt forme: ide u admin panel, a dežurnom stiže obavijest.
const upitForma = document.getElementById('upitForma');
if (upitForma) upitForma.onsubmit = async e => {
  e.preventDefault();
  const st = document.getElementById('upitStanje'), btn = upitForma.querySelector('button');
  const d = Object.fromEntries(new FormData(upitForma)); d.jezik = jezikDE ? 'de' : 'bs';
  btn.disabled = true; st.className = 'stanje'; st.textContent = t('Šaljem…');
  try {
    const r = await fetch('/api/upit', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(d)});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Upit trenutno nije poslan. Nazovite nas na +43 650 531 25 58.');
    upitForma.reset(); st.className = 'stanje ok'; st.textContent = t('Hvala. Upit je stigao dežurnom, zovemo vas što prije.');
  } catch (err) { st.textContent = t(err.message); }
  btn.disabled = false;
};
