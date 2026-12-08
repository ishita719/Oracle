/* Oracle CPA — motion layer 3: hero iris, border light trails, staggered lists,
   chips, testimonial quotes, cursor glows, dotted grid and the menu-link wipe */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;

  /* ---------- hero film opens through an iris centred on the seal ---------- */
  const hero = $('.hero'), seal = $('.hero-seal');
  if (hero && !reduce) {
    root.classList.add('iris');
    const centre = () => {
      if (!seal) return;
      const h = hero.getBoundingClientRect(), s = seal.getBoundingClientRect();
      if (!s.width) return;
      hero.style.setProperty('--ix', ((s.left + s.width / 2 - h.left) / h.width * 100).toFixed(1) + '%');
      hero.style.setProperty('--iy', ((s.top + s.height / 2 - h.top) / h.height * 100).toFixed(1) + '%');
    };
    let opened = false;
    const open = () => {
      if (opened) return; opened = true; centre();
      root.classList.add('iris-open');
      setTimeout(() => root.classList.add('iris-done'), 1900);
    };
    // wait for the preloader to lift (motion.js removes js-loading), never longer than 3 s
    if (!root.classList.contains('js-loading')) setTimeout(open, 200);
    else {
      const mo = new MutationObserver(() => { if (!root.classList.contains('js-loading')) { mo.disconnect(); setTimeout(open, 150); } });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
      setTimeout(open, 3000);
    }
  } else root.classList.add('iris-done');

  /* ---------- light trails around borders ---------- */
  if (!reduce) {
    const addTrail = el => { if (!el) return; const t = document.createElement('span'); t.className = 'trail'; t.setAttribute('aria-hidden', 'true'); el.appendChild(t); };
    $$('.service').forEach(addTrail);
    addTrail($('.stats .container'));
    addTrail($('.cta-band'));
  }

  /* ---------- stagger indexes for list items, chips and badges ---------- */
  $$('.service').forEach(s => $$('li', s).forEach((li, i) => li.style.setProperty('--li', i)));
  $$('.chips span').forEach((c, i) => c.style.setProperty('--ci', i));
  $$('.hero-badges svg').forEach((b, i) => b.style.setProperty('--bi', i));

  /* ---------- testimonial quote marks ---------- */
  $$('.t-card').forEach(c => {
    const q = document.createElement('span'); q.className = 't-quote'; q.setAttribute('aria-hidden', 'true'); q.textContent = '“';
    c.prepend(q);
  });

  /* ---------- cursor glow in the CTA band and dotted grid in soft sections ---------- */
  if (fine && !reduce) {
    const track = (el, layer) => {
      el.prepend(layer);
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        layer.style.setProperty('--gx', (e.clientX - r.left) + 'px'); layer.style.setProperty('--gy', (e.clientY - r.top) + 'px');
      });
    };
    const band = $('.cta-band');
    if (band) { const g = document.createElement('span'); g.className = 'cta-glow'; g.setAttribute('aria-hidden', 'true'); track(band, g); }
    $$('.section.soft').forEach(sec => { const d = document.createElement('span'); d.className = 'dotgrid'; d.setAttribute('aria-hidden', 'true'); track(sec, d); });
  }

  /* ---------- brand wipe when a menu link jumps to a section ---------- */
  if (!reduce) {
    const wipe = document.createElement('div'); wipe.className = 'page-wipe'; wipe.setAttribute('aria-hidden', 'true');
    wipe.innerHTML = '<img src="assets/img/oracle-cpa-emblem.svg" alt="Oracle CPA emblem">';
    document.body.appendChild(wipe);
    let busy = false;
    $$('.nav a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'), target = id.length > 1 && $(id);
      if (!target || busy) return;
      e.preventDefault(); busy = true;
      wipe.classList.remove('run'); void wipe.offsetWidth; wipe.classList.add('run');
      setTimeout(() => {   // jump while the panel covers the screen
        const y = target.getBoundingClientRect().top + scrollY - 70;
        scrollTo({ top: y, behavior: 'instant' });
        history.replaceState(null, '', id);
      }, 500);
      setTimeout(() => { wipe.classList.remove('run'); busy = false; }, 1100);
    }));
  }
})();
