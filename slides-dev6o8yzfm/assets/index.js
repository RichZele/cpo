(() => {
  'use strict';
  // ---- images: if one fails to load (GitHub Pages sometimes answers 503), try again up to 6 times
  const retryImg = (img) => {
    const n = +(img.dataset.retry || 0);
    if (n >= 6) return;
    img.dataset.retry = String(n + 1);
    const base = img.getAttribute('src').replace(/[?&]r=\d+$/, '');
    setTimeout(() => { img.src = base + (base.includes('?') ? '&' : '?') + 'r=' + (n + 1); }, 700 * 2 ** n);
  };
  document.addEventListener('error', (e) => { if (e.target instanceof HTMLImageElement) retryImg(e.target); }, true);
  // images that failed before this script ran, or while offline
  const recheck = () => document.querySelectorAll('img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('loading') !== 'lazy') { img.dataset.retry = '0'; retryImg(img); }
  });
  window.addEventListener('load', recheck);
  window.addEventListener('online', () => document.querySelectorAll('img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) { img.dataset.retry = '0'; retryImg(img); }
  }));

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
