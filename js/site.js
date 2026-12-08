// Zajedničko za sve stranice: navigacija, meni, godina u podnožju.
const nav = document.getElementById('nav');
if (!nav.classList.contains('solid')) addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), {passive: true});
const menuBtn = document.getElementById('menuBtn'), menu = document.getElementById('menu');
menuBtn.onclick = () => menuBtn.setAttribute('aria-expanded', menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }));
document.getElementById('year').textContent = new Date().getFullYear();
