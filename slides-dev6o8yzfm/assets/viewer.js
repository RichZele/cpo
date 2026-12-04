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

  const body = document.body;
  const slides = [...document.querySelectorAll('.slide')];
  const N = slides.length;
  const $ = (id) => document.getElementById(id);
  const jump = $('jump'), count = $('count'), modeBtn = $('mode'), txtBtn = $('txt'), find = $('find'), hits = $('hits');
  let cur = 1;
  let one = localStorage.getItem('tads23-view') !== 'scroll';

  // ---- fit each invisible text line to the width of the text in the image
  function fit(sec) {
    if (!sec || sec.dataset.fit) return;
    const stage = sec.querySelector('.stage');
    const W = stage.clientWidth;
    if (!W) return;
    sec.querySelectorAll('.tl span').forEach((s) => {
      if (s.style.rotate) return;
      const want = W * parseFloat(s.dataset.w) / 100;
      const have = s.getBoundingClientRect().width;
      if (have > 0 && want > 0) s.style.transform = `scaleX(${(want / have).toFixed(4)})`;
    });
    sec.dataset.fit = '1';
  }
  const refit = () => slides.forEach((s) => { delete s.dataset.fit; s.querySelectorAll('.tl span').forEach((x) => { x.style.transform = ''; }); });

  function eager(n) {
    const img = slides[n - 1] && slides[n - 1].querySelector('img');
    if (img) img.loading = 'eager';
  }

  function show(n, scroll = true) {
    cur = Math.max(1, Math.min(N, n));
    slides.forEach((s, i) => s.classList.toggle('cur', i + 1 === cur));
    jump.value = String(cur);
    count.textContent = `${cur} / ${N}`;
    history.replaceState(null, '', `#${cur}`);
    eager(cur); eager(cur + 1);
    if (one) fit(slides[cur - 1]);
    else if (scroll) slides[cur - 1].scrollIntoView({ block: 'start' });
  }

  function setMode(single) {
    one = single;
    localStorage.setItem('tads23-view', one ? 'one' : 'scroll');
    body.classList.toggle('one', one);
    modeBtn.setAttribute('aria-pressed', String(!one));
    show(cur);
  }

  // ---- scroll view: fit slides as they come into view, track the current one
  const io = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      const sec = e.target;
      sec.querySelector('img').loading = 'eager';
      requestAnimationFrame(() => fit(sec));
      if (!one && e.intersectionRatio > 0.5) {
        cur = +sec.dataset.n; jump.value = String(cur); count.textContent = `${cur} / ${N}`;
        history.replaceState(null, '', `#${cur}`);
      }
    });
  }, { threshold: [0.01, 0.5] });
  slides.forEach((s) => io.observe(s));

  // ---- controls
  $('prev').onclick = () => show(cur - 1);
  $('next').onclick = () => show(cur + 1);
  jump.onchange = () => show(+jump.value);
  modeBtn.onclick = () => setMode(!one);
  txtBtn.onclick = () => {
    const open = txtBtn.getAttribute('aria-pressed') !== 'true';
    txtBtn.setAttribute('aria-pressed', String(open));
    document.querySelectorAll('details.panel').forEach((d) => { d.open = open; });
  };
  $('fs').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(() => {});
  };
  document.addEventListener('fullscreenchange', () => {
    const full = !!document.fullscreenElement;
    if (full && !one) setMode(true);
    body.classList.toggle('full', full);
    refit(); show(cur, false);
  });
  let rt;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { refit(); if (one) fit(slides[cur - 1]); }, 150); });
  if (document.fonts) document.fonts.ready.then(() => { refit(); show(cur, false); });

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, select, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || (one && k === ' ')) { show(cur + 1); e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { show(cur - 1); e.preventDefault(); }
    else if (k === 'Home') { show(1); e.preventDefault(); }
    else if (k === 'End') { show(N); e.preventDefault(); }
    else if (k === 'f' || k === 'F') $('fs').click();
    else if (k === 'v' || k === 'V') modeBtn.click();
    else if (k === 't' || k === 'T') txtBtn.click();
  });

  // swipe in single-slide view (ignored while selecting text)
  let x0 = null;
  $('deck').addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  $('deck').addEventListener('touchend', (e) => {
    if (!one || x0 === null || String(getSelection())) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 60) show(cur + (dx < 0 ? 1 : -1));
  });

  // ---- copy buttons on code
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.copy');
    if (!b) return;
    const code = b.parentElement.querySelector('code').textContent;
    navigator.clipboard.writeText(code).then(() => {
      b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy'; }, 1500);
    }, () => { b.textContent = 'Select and copy'; });
  });

  // ---- search in this lecture
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const texts = slides.map((s) => {
    const layer = [...s.querySelectorAll('.tl span')].map((x) => x.textContent).join(' ');
    const panel = s.querySelector('.ptext');
    return (panel ? panel.textContent + ' ' : '') + layer;
  });
  const escH = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let qt;
  find.addEventListener('input', () => {
    clearTimeout(qt);
    qt = setTimeout(() => {
      const q = norm(find.value.trim());
      document.querySelectorAll('.tl span.hit').forEach((x) => x.classList.remove('hit'));
      if (q.length < 2) { hits.hidden = true; hits.innerHTML = ''; return; }
      const out = [];
      texts.forEach((t, i) => {
        const at = norm(t).indexOf(q);
        if (at < 0) return;
        const a = Math.max(0, at - 50);
        const snip = escH(t.slice(a, at)) + '<mark>' + escH(t.slice(at, at + q.length)) + '</mark>' + escH(t.slice(at + q.length, at + q.length + 70));
        const title = slides[i].querySelector('img').alt;
        out.push(`<a href="#${i + 1}" data-n="${i + 1}"><b>${escH(title)}</b><small>…${snip}…</small></a>`);
        slides[i].querySelectorAll('.tl span').forEach((x) => { if (norm(x.textContent).includes(q)) x.classList.add('hit'); });
      });
      hits.innerHTML = out.length ? out.join('') : '<a>No slides found</a>';
      hits.hidden = false;
    }, 150);
  });
  hits.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-n]');
    if (!a) return;
    e.preventDefault();
    show(+a.dataset.n);
  });

  if (/[?&]debug/.test(location.search)) body.classList.add('debug');

  // ---- start
  const h = parseInt(location.hash.replace(/^#s?/, ''), 10);
  if (h) cur = h;
  body.classList.toggle('one', one);
  modeBtn.setAttribute('aria-pressed', String(!one));
  txtBtn.setAttribute('aria-pressed', 'false');
  show(cur);
})();
