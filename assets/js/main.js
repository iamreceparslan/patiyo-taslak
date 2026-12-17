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

// Irk rehberi
(() => {
  const grid = document.getElementById('breedGrid'), dlg = document.getElementById('breedDlg');
  if (!grid || !window.PATIYO_BREEDS) return;
  const data = window.PATIYO_BREEDS;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const paws = n => `<span class="paws" role="img" aria-label="5 üzerinden ${n}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const fact = (b, k) => (b.facts.find(f => f[0] === k) || [0, ''])[1];
  const scale = (b, k) => (b.scales.find(f => f[0] === k) || [0, 0])[1];
  const emoji = b => b.type === 'kedi' ? '🐈' : '🐕';
  let type = 'kopek';

  function renderGrid() {
    grid.innerHTML = data.filter(b => b.type === type).map((b, i) => `
      <button class="bcard" type="button" data-slug="${esc(b.slug)}" style="animation-delay:${Math.min(i, 12) * 40}ms">
        <span class="bcard__em" aria-hidden="true">${emoji(b)}</span>
        <b>${esc(b.name)}</b>
        <span>${esc(fact(b, 'Boyut'))} · ${esc(fact(b, 'Kilo'))}</span>
        ${paws(scale(b, 'Enerji'))}<span style="font-size:12px;margin-top:-2px">Enerji</span>
      </button>`).join('');
  }
  document.querySelectorAll('.seg__b').forEach(btn => btn.addEventListener('click', () => {
    type = btn.dataset.type;
    document.querySelectorAll('.seg__b').forEach(x => { const on = x === btn; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
    renderGrid();
  }));

  const sectionHtml = (title, s, open) => {
    const rows = s.rows.length ? `<table>${s.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>` : '';
    const li = s.li.length ? `<ul>${s.li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    return `<details${open ? ' open' : ''}><summary>${title}</summary><div class="acc__body">${s.p ? `<p>${esc(s.p)}</p>` : ''}${li}${rows}</div></details>`;
  };
  function openBreed(slug) {
    const b = data.find(x => x.slug === slug); if (!b) return;
    const $ = id => document.getElementById(id);
    $('bdEm').textContent = emoji(b);
    $('bdType').textContent = b.type === 'kedi' ? 'Kedi ırkı' : 'Köpek ırkı';
    $('bdName').textContent = b.name; $('bdShort').textContent = b.short;
    $('bdFacts').innerHTML = b.facts.filter(f => f[0] !== 'Boy (omuz)' || b.type === 'kopek').map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('');
    $('bdScales').innerHTML = b.scales.map(s => `<div class="scale"><span>${esc(s[0])}</span>${paws(s[1])}</div>`).join('');
    $('bdAcc').innerHTML = sectionHtml('Karakteri', b.karakter, true) + sectionHtml('Bakımı', b.bakim) + sectionHtml('Egzersiz ve oyun', b.egzersiz) + sectionHtml('Sağlık', b.saglik);
    $('bdFaq').innerHTML = b.faq.length ? `<h4>Sık sorulanlar</h4>${b.faq.map(q => `<details><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('')}` : '';
    $('bdFull').href = `https://patiyo.app/irk/${b.type}/${b.slug}/`;
    dlg.querySelector('.breed__sheet').scrollTop = 0;
    dlg.showModal(); document.body.classList.add('lock');
  }
  grid.addEventListener('click', e => { const c = e.target.closest('.bcard'); if (c) openBreed(c.dataset.slug); });
  const close = () => { dlg.close(); };
  dlg.querySelector('.breed__x').addEventListener('click', close);
  dlg.addEventListener('click', e => { if (!e.target.closest('.breed__sheet')) close(); });
  dlg.addEventListener('close', () => document.body.classList.remove('lock'));
  renderGrid();
  // Paylaşılabilir bağlantı: #irk-golden-retriever
  const fromHash = () => { const m = location.hash.match(/^#irk-([a-z0-9-]+)$/); if (m) { const b = data.find(x => x.slug === m[1]); if (b) { if (b.type !== type) document.querySelector(`.seg__b[data-type="${b.type}"]`).click(); openBreed(b.slug); } } };
  addEventListener('hashchange', fromHash); fromHash();
})();
