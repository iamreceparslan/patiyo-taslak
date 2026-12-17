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
  let type = grid.dataset.default || 'kopek';

  function renderGrid() {
    grid.innerHTML = data.filter(b => b.type === type).map((b, i) => `
      <button class="bcard${b.photo ? '' : ' nophoto'}" type="button" data-slug="${esc(b.slug)}" style="animation-delay:${Math.min(i, 12) * 40}ms">
        ${b.photo ? `<span class="bcard__phw"><img class="bcard__ph" src="${esc(b.photo)}" alt="${esc(b.name)} örnek fotoğrafı" loading="lazy" width="720" height="540"></span>` : `<span class="bcard__em" aria-hidden="true">${emoji(b)}</span>`}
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
    const pw = $('bdPhotoWrap');
    if (b.photo) { $('bdPhoto').src = b.photo; $('bdPhoto').alt = `${b.name} örnek fotoğrafı`; const c = b.credit || {}; const who = c.artist && c.artist !== 'Wikimedia Commons' ? `${esc(c.artist)} · ` : ''; $('bdCredit').innerHTML = `Foto: ${who}${c.page ? `<a href="${esc(c.page)}" target="_blank" rel="noopener">${esc(c.license || 'Lisans')}</a>` : esc(c.license || '')} · Wikimedia Commons`; pw.hidden = false; } else { pw.hidden = true; }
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
