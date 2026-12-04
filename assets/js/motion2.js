/* Oracle CPA — motion layer 2: smart header, nav pill, decode labels, odometer, gems, FAQ, ripple, footer wordmark */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const onView = (els, fn, th = .4) => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { threshold: th });
    els.forEach(el => io.observe(el));
  };

  /* ---------- smart header: hide on the way down, show on the way up ---------- */
  const header = $('.site-header');
  let lastY = scrollY;
  /* ---------- back-to-top ring ---------- */
  const toTop = $('.to-top');
  let ringFg = null;
  if (toTop) {
    toTop.insertAdjacentHTML('afterbegin', '<svg class="ring" viewBox="0 0 58 58" aria-hidden="true"><defs><linearGradient id="ttg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C13BD6"/><stop offset="1" stop-color="#2FC4B0"/></linearGradient></defs><circle class="bg" cx="29" cy="29" r="27"/><circle class="fg" cx="29" cy="29" r="27"/></svg>');
    ringFg = $('.ring .fg', toTop);
  }
  /* ---------- footer wordmark ---------- */
  const foot = $('footer .container');
  let word = null;
  if (foot) {
    word = document.createElement('div'); word.className = 'foot-word'; word.setAttribute('aria-hidden', 'true');
    word.textContent = word.dataset.text = 'ORACLE CPA';
    const bottom = $('.foot-bottom', foot); foot.insertBefore(word, bottom);
  }
  const journey = $('#journey');
  function onScroll() {
    const y = scrollY, h = innerHeight, max = document.documentElement.scrollHeight - h;
    if (!reduce && header && !document.body.classList.contains('menu-open')) {
      if (y > 600 && y > lastY + 4) header.classList.add('hide');
      else if (y < lastY - 4 || y < 200) header.classList.remove('hide');
    }
    if (ringFg) ringFg.style.strokeDashoffset = (169.6 * (1 - (max > 0 ? y / max : 0))).toFixed(1);
    if (word) {
      const r = word.getBoundingClientRect();
      // fills as it rises into view and is always complete at the very bottom of the page
      const f = y >= max - 4 ? 1 : clamp((h - r.top) / (h * .32), 0, 1);
      word.style.setProperty('--fill', reduce ? 1 : f.toFixed(3));
    }
    if (journey && !reduce) {
      const r = journey.getBoundingClientRect();
      if (r.bottom > 0 && r.top < h) journey.style.setProperty('--par', ((r.top + r.height / 2 - h / 2) * -.12).toFixed(1));
    }
    $$('.gem').forEach(g => {
      const r = g.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < h) g.style.setProperty('--py', ((r.top + r.height / 2 - h / 2) * g._speed).toFixed(1));
    });
    lastY = y;
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });

  /* ---------- sliding pill behind nav links ---------- */
  const nav = $('.nav');
  if (nav && fine) {
    const pill = document.createElement('span'); pill.className = 'nav-pill'; nav.prepend(pill); nav.classList.add('has-pill');
    const links = $$('a:not(.btn)', nav);
    const moveTo = a => {
      if (!a || innerWidth <= 1080) { pill.style.opacity = 0; return; }
      pill.style.width = a.offsetWidth + 'px'; pill.style.height = a.offsetHeight + 'px';
      pill.style.transform = `translate(${a.offsetLeft}px,${a.offsetTop}px)`; pill.style.opacity = 1;
    };
    const current = () => links.find(l => l.classList.contains('active'));
    links.forEach(l => l.addEventListener('mouseenter', () => moveTo(l)));
    nav.addEventListener('mouseleave', () => moveTo(current()));
    new MutationObserver(() => { if (!nav.matches(':hover')) moveTo(current()); }).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', () => moveTo(current()));
  }

  /* ---------- section labels decode letter by letter ---------- */
  if (!reduce) {
    const CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    onView($$('.eyebrow').filter(e => !e.closest('.hero')), el => {
      const node = [...el.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
      if (!node) return;
      const final = node.textContent, t0 = performance.now(), dur = 900;
      el.classList.add('decoding');
      const tick = t => {
        const k = clamp((t - t0) / dur, 0, 1), done = Math.floor(k * final.length);
        node.textContent = final.split('').map((c, i) => i < done || c === ' ' ? c : CH[Math.random() * CH.length | 0]).join('');
        if (k < 1) requestAnimationFrame(tick); else { node.textContent = final; el.classList.remove('decoding'); }
      };
      setTimeout(() => requestAnimationFrame(tick), 250);
    }, .8);
  }

  /* ---------- odometer stats ---------- */
  $$('.stat em[data-odo]').forEach(em => {
    const val = em.dataset.odo; em.classList.add('odo'); em.textContent = ''; em.setAttribute('aria-label', val);
    val.split('').forEach((d, k) => {
      const col = document.createElement('span'); col.className = 'odo-col'; col.setAttribute('aria-hidden', 'true');
      const strip = document.createElement('span'); strip.className = 'odo-strip'; strip.style.setProperty('--k', k);
      // two full turns before landing, so every digit visibly rolls
      const seq = []; for (let i = 0; i < 20; i++) seq.push(i % 10); seq.push(+d);
      strip.innerHTML = seq.map(n => `<span>${n}</span>`).join('');
      strip.dataset.to = seq.length - 1;
      col.appendChild(strip); em.appendChild(col);
    });
  });
  onView($$('.stat em.odo'), em => $$('.odo-strip', em).forEach(s => { s.style.transform = `translateY(-${s.dataset.to}em)`; }), .6);
  if (reduce) $$('.odo-strip').forEach(s => { s.style.transition = 'none'; s.style.transform = `translateY(-${s.dataset.to}em)`; });

  /* ---------- colour curtain that wipes off the about video and team card ---------- */
  if (!reduce) $$('.about-visual.reveal, .team-card.reveal').forEach(el => {
    const c = document.createElement('span'); c.className = 'curtain'; c.setAttribute('aria-hidden', 'true'); el.appendChild(c);
  });

  /* ---------- floating faceted gems ---------- */
  if (!reduce) {
    const spots = { '#services': [[3, 12, 26], [94, 30, 16], [88, 82, 30]], '#journey': [[5, 70, 18], [95, 18, 24]], '#process': [[4, 20, 22], [93, 65, 16]], '#faq': [[2, 85, 26], [96, 10, 18]], '#locations': [[94, 22, 20], [4, 60, 14]], '#about': [[48, 6, 14]] };
    Object.entries(spots).forEach(([sel, list]) => {
      const sec = $(sel); if (!sec) return;
      list.forEach(([x, y, s], i) => {
        const g = document.createElement('span'); g.className = 'gem'; g.setAttribute('aria-hidden', 'true');
        g.style.cssText = `left:${x}%;top:${y}%;--s:${s}px;--t:${7 + i * 2.5}s;--r:${i % 2 ? -50 : 45}deg`;
        g._speed = (.05 + (s / 30) * .12) * (i % 2 ? 1 : -1);
        g.innerHTML = '<i></i>'; sec.appendChild(g);
      });
    });
  }

  /* ---------- FAQ: smooth open/close, one at a time ---------- */
  const items = $$('.faq-item');
  const animate = (d, open) => {
    const a = $('.answer', d);
    if (reduce) { d.open = open; return; }
    if (open) {
      d.open = true;
      const h = a.scrollHeight;
      a.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.7,.2,1)' });
    } else {
      const h = a.scrollHeight;
      const an = a.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.6,0,.4,1)' });
      an.onfinish = () => { d.open = false; };
    }
  };
  items.forEach(d => $('summary', d).addEventListener('click', e => {
    e.preventDefault();
    const willOpen = !d.open;
    items.forEach(o => { if (o !== d && o.open) animate(o, false); });
    animate(d, willOpen);
  }));
  $$('.faq-item .answer').forEach(a => { a.style.overflow = 'hidden'; });

  /* ---------- ripple on buttons ---------- */
  if (!reduce) document.addEventListener('pointerdown', e => {
    const b = e.target.closest('.btn'); if (!b) return;
    const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span'); s.className = 'ripple';
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.appendChild(s); setTimeout(() => s.remove(), 750);
  });

  onScroll();
})();
