(() => {
  'use strict';
  // ---- images: if one fails to load (GitHub Pages sometimes answers 503), try again up to 6 times;
  // after that, show "click to try again" on it instead of a blank box
  const clean = (img) => img.getAttribute('src').replace(/[?&]r=\d+$/, '');
  const retryImg = (img) => {
    const n = +(img.dataset.retry || 0);
    const box = img.closest('.stage, .card');
    if (n >= 6) { if (box) box.classList.add('img-failed'); return; }
    img.dataset.retry = String(n + 1);
    const base = clean(img);
    setTimeout(() => { img.src = base + (base.includes('?') ? '&' : '?') + 'r=' + (n + 1); }, 700 * 2 ** n);
  };
  const again = (img) => {
    const box = img.closest('.stage, .card');
    if (box) box.classList.remove('img-failed');
    img.dataset.retry = '0'; img.loading = 'eager';
    img.src = clean(img) + '?r=' + Date.now();
  };
  document.addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement) retryImg(e.target); }, true);
  document.addEventListener('load', (e) => {
    const box = e.target instanceof HTMLImageElement && e.target.closest('.stage, .card');
    if (box) box.classList.remove('img-failed');
  }, true);
  document.addEventListener('click', (e) => {
    const box = e.target.closest('.img-failed');
    if (!box) return;
    e.preventDefault();
    const img = box.querySelector('img');
    if (img) again(img);
  }, true);
  // images that failed before this script ran, or while the connection was down
  const broken = () => [...document.querySelectorAll('img')].filter((img) => img.complete && img.naturalWidth === 0 && img.getAttribute('src'));
  window.addEventListener('load', () => broken().forEach((img) => { if (!img.dataset.retry) retryImg(img); }));
  window.addEventListener('online', () => broken().forEach(again));

  const input = document.getElementById('gfind'), box = document.getElementById('ghits');
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const escH = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const labels = {};
  document.querySelectorAll('.card').forEach((c) => {
    const a = c.querySelector('a');
    labels[a.getAttribute('href').split('/')[1]] = c.querySelector('.lab').textContent;
  });
  let data = null, t;
  input.addEventListener('input', () => {
    clearTimeout(t);
    t = setTimeout(async () => {
      const q = norm(input.value.trim());
      if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
      if (!data) data = await (await fetch('assets/search.json')).json();
      const out = [];
      for (const s of data) {
        const at = norm(s.x).indexOf(q);
        if (at < 0) continue;
        const a = Math.max(0, at - 50);
        out.push(`<a href="lectures/${s.l}/#${s.n}"><b>${escH(labels[s.l] || s.l)}, slide ${s.n}: ${escH(s.t)}</b>` +
          `<small>…${escH(s.x.slice(a, at))}<mark>${escH(s.x.slice(at, at + q.length))}</mark>${escH(s.x.slice(at + q.length, at + q.length + 70))}…</small></a>`);
        if (out.length >= 80) break;
      }
      box.innerHTML = out.length ? out.join('') : '<a>No slides found</a>';
      box.hidden = false;
    }, 150);
  });
})();
