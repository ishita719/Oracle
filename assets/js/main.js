/* Oracle CPA — site interactions */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- hero background: Surrey highlights film ---------- */
  // 30 s seamless loop of five Surrey shots; the corner label follows the shot on screen.
  const SHOTS = [[0, 'Surrey City Centre, British Columbia'], [7, 'Surrey skyline at sunset'], [12, 'Over the Fraser River'], [18, 'Surrey Civic Plaza, City Centre'], [24, 'Surrey Central SkyTrain']];
  const hv = $('.hero-media video'), placeEl = $('#hero-place');
  const setPlace = t => {
    if (!placeEl || placeEl.textContent === t) return;
    placeEl.classList.toggle('swap', false); void placeEl.offsetWidth;
    placeEl.textContent = t; placeEl.classList.toggle('swap', true);
  };
  hv.loop = true; hv.src = 'assets/video/surrey-hero.mp4'; hv.classList.add('on', 'film');
  hv.addEventListener('timeupdate', () => { let p = SHOTS[0][1]; for (const [t, n] of SHOTS) if (hv.currentTime >= t - .5) p = n; setPlace(p); });
  if (!reduce) { const p = hv.play(); if (p) p.catch(() => {}); }

  /* ---------- header ---------- */
  const header = $('.site-header'), toTop = $('.to-top');
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 700);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  const toggle = $('.menu-toggle');
  toggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  $$('.nav a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); toggle.setAttribute('aria-expanded', false); }));

  // active nav link
  const links = $$('.nav a[href^="#"]:not(.btn)');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => { const s = $(l.getAttribute('href')); if (s) spy.observe(s); });

  /* ---------- scroll reveal ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal, .stage').forEach(el => io.observe(el));

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = reduce ? 0 : 1600;
    const tick = t => { const k = dur ? Math.min(1, (t - t0) / dur) : 1; el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: .6 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* ---------- lazy background video in About ---------- */
  const lv = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; lv.unobserve(e.target);
    const v = e.target; v.src = v.dataset.src; if (!reduce) v.play().catch(() => {});
  }), { rootMargin: '200px' });
  $$('video[data-src]').forEach(v => lv.observe(v));

  /* ---------- testimonials ---------- */
  const track = $('.t-track'), slides = $$('.t-slide'), dots = $('.t-dots');
  let ti = 0, timer;
  slides.forEach((_, i) => {
    const b = document.createElement('button'); b.setAttribute('aria-label', 'Review ' + (i + 1));
    b.addEventListener('click', () => { go(i); restart(); }); dots.appendChild(b);
  });
  function go(i) { ti = (i + slides.length) % slides.length; track.style.transform = `translateX(-${ti * 100}%)`; $$('button', dots).forEach((b, k) => b.classList.toggle('on', k === ti)); slides.forEach((s, k) => s.classList.toggle('cur', k === ti)); }
  function restart() { clearInterval(timer); if (!reduce) timer = setInterval(() => go(ti + 1), 7000); }
  go(0); restart();

  /* ---------- FAQ: one open at a time ---------- */
  // (one-at-a-time FAQ with smooth open/close now lives in motion2.js)

  /* ---------- contact form (opens the visitor's email app) ---------- */
  const form = $('#contact-form'), note = $('#form-note');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(form);
    if (!f.get('name') || !f.get('email') || !f.get('message')) { note.textContent = 'Please add your name, email and a message.'; note.style.color = '#C13BD6'; return; }
    const body = `Name: ${f.get('name')}\nEmail: ${f.get('email')}\nPhone: ${f.get('phone') || '-'}\nInterested in: ${f.get('service')}\n\n${f.get('message')}`;
    location.href = `mailto:info@oraclecpa.ca?subject=${encodeURIComponent('Website enquiry: ' + f.get('service'))}&body=${encodeURIComponent(body)}`;
    note.textContent = 'Opening your email app to send the message…'; note.style.color = '';
  });

  $('#year').textContent = new Date().getFullYear();
})();
