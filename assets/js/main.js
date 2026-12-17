const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Mobil menü
const toggle = document.querySelector('.nav-toggle'), nav = document.querySelector('.nav');
toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', nav.classList.toggle('open')));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }));

// İlerleme çubuğu + küçülen başlık
const bar = document.querySelector('.progress span'), header = document.querySelector('.header');
let tick = false;
const upd = () => {
  tick = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  header.classList.toggle('is-scrolled', scrollY > 40);
};
addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
upd();

// Kaydırınca beliren öğeler
if (!calm && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('rv-in'); io.unobserve(el);
    setTimeout(() => { el.classList.remove('rv', 'rv-in'); el.style.transitionDelay = ''; }, 1500);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  const seen = new Map();
  document.querySelectorAll('.head, .tile, .checks li, .news, .safety .cat').forEach(el => {
    if (el.getBoundingClientRect().top < innerHeight * 0.92) return;
    const i = seen.get(el.parentElement) || 0; seen.set(el.parentElement, i + 1);
    el.style.transitionDelay = `${Math.min(i, 5) * 90}ms`; el.classList.add('rv'); io.observe(el);
  });
}

// Hero: etiketler fareyle hafifçe kayar
const stage = document.querySelector('.stage');
if (stage && !calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const chips = stage.querySelectorAll('.chip');
  addEventListener('pointermove', e => {
    const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
    chips.forEach(c => { const d = +c.dataset.depth || 10; c.style.transform = `translate(${(x * d).toFixed(1)}px, ${(y * d).toFixed(1)}px)`; });
  }, { passive: true });
}

// Haber listesi formu (taslak: yalnızca doğrulama; yayında Supabase'e bağlanacak)
const form = document.getElementById('waitlist');
form.addEventListener('submit', e => {
  e.preventDefault();
  const msg = form.querySelector('.msg'), mail = form.email.value.trim();
  msg.className = 'msg';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) { msg.textContent = 'Lütfen geçerli bir e-posta adresi gir.'; msg.classList.add('err'); return; }
  if (!form.querySelector('input[type=checkbox]').checked) { msg.textContent = 'Devam etmek için onay kutusunu işaretle.'; msg.classList.add('err'); return; }
  msg.textContent = 'Teşekkürler! 🐾 Bu bir taslak olduğu için e-postan kaydedilmedi.'; msg.classList.add('ok'); form.reset();
});
