/* Oracle CPA — motion layer: preloader, text effects, cursor, tilt, parallax, particles */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- preloader ---------- */
  const pl = $('.preloader'), t0 = performance.now();
  let finished = false;
  const finish = () => {
    if (finished) return; finished = true;
    const wait = reduce ? 0 : Math.max(0, 1350 - (performance.now() - t0));
    setTimeout(() => {
      if (pl) { pl.classList.add('done'); setTimeout(() => pl.remove(), 1000); }
      root.classList.remove('js-loading');
    }, wait);
  };
  if (document.readyState === 'complete') finish(); else addEventListener('load', finish, { once: true });
  setTimeout(finish, 2600); // never hold the page longer than this

  /* ---------- split text into words ---------- */
  function split(el) {
    let i = 0;
    const wrap = node => {
      const w = document.createElement('span'), inner = document.createElement('span');
      w.className = 'w'; inner.style.setProperty('--i', i++);
      node.parentNode.insertBefore(w, node); inner.appendChild(node); w.appendChild(inner);
    };
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const parts = n.textContent.split(/(\s+)/).filter(Boolean), frag = document.createDocumentFragment();
        parts.forEach(p => {
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          const w = document.createElement('span'), inner = document.createElement('span');
          w.className = 'w'; inner.textContent = p; inner.style.setProperty('--i', i++); w.appendChild(inner); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) {
        if (n.classList.contains('rotator') || n.tagName === 'BR') wrap(n); else walk(n);
      }
    });
    walk(el);
  }
  const h1 = $('.hero h1');
  if (h1 && !reduce) { split(h1); h1.classList.remove('rise'); h1.classList.add('split-h1'); }
  if (!reduce) $$('h2.reveal').forEach(h => { split(h); h.classList.add('split'); });

  /* ---------- rotating word in the headline ---------- */
  const rot = $('.rotator');
  if (rot && !reduce) {
    const words = rot.dataset.words.split('|');
    // keep the line from jumping: reserve the widest word
    const measure = () => {
      const probe = rot.cloneNode(); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
      rot.parentNode.appendChild(probe);
      let max = 0; words.forEach(w => { probe.textContent = w; max = Math.max(max, probe.getBoundingClientRect().width); });
      probe.remove(); rot.style.minWidth = Math.ceil(max) + 'px';
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(measure);
    addEventListener('resize', measure);
    let k = 0;
    setTimeout(() => setInterval(() => {
      rot.classList.add('out');
      setTimeout(() => {
        k = (k + 1) % words.length; rot.textContent = words[k];
        rot.classList.remove('out'); rot.classList.add('word-in');
        setTimeout(() => rot.classList.remove('word-in'), 700);
      }, 450);
    }, 2800), 2400);
  }

  /* ---------- scroll progress + hero parallax + marquee lean ---------- */
  const bar = document.createElement('div'); bar.className = 'scroll-progress'; document.body.appendChild(bar);
  const hero = $('.hero'), media = $('.hero-media'), heroInner = $('.hero .container'), marquee = $('.marquee');
  let lastY = scrollY, skew = 0, ticking = false;
  function onScroll() {
    const y = scrollY, h = innerHeight, max = document.documentElement.scrollHeight - h;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (!reduce && hero && y < h * 1.3) {
      media.style.transform = `translate3d(0,${y * .35}px,0) scale(${1 + y / h * .12})`;
      heroInner.style.transform = `translate3d(0,${y * .18}px,0)`;
      heroInner.style.opacity = clamp(1 - y / (h * .85), 0, 1);
    }
    if (!reduce && marquee) {
      const v = y - lastY; skew = clamp(v * .35, -12, 12);
      marquee.style.setProperty('--skew', skew.toFixed(2) + 'deg');
      clearTimeout(onScroll.t); onScroll.t = setTimeout(() => marquee.style.setProperty('--skew', '0deg'), 120);
    }
    lastY = y; ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- second marquee row, running the other way ---------- */
  if (marquee) { const t = $('.marquee-track', marquee).cloneNode(true); t.classList.add('rev'); marquee.appendChild(t); }

  /* ---------- hero particles ---------- */
  if (hero && !reduce) {
    const cv = document.createElement('canvas'); cv.className = 'hero-particles';
    const spot = document.createElement('div'); spot.className = 'hero-spot';
    $('.hero-grid').after(cv, spot);
    const ctx = cv.getContext('2d'); let W, H, dpr, parts = [], running = true;
    const COLORS = ['227,176,92', '47,196,176', '193,59,214', '255,255,255'];
    const resize = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 700 ? 34 : 80;
      parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.8 + .4, vy: -(Math.random() * .35 + .08), vx: (Math.random() - .5) * .15, c: COLORS[Math.random() * COLORS.length | 0], p: Math.random() * Math.PI * 2 }));
    };
    resize(); addEventListener('resize', resize);
    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (const q of parts) {
        q.x += q.vx; q.y += q.vy; q.p += .03;
        if (q.y < -10) { q.y = H + 10; q.x = Math.random() * W; }
        const a = .25 + Math.sin(q.p) * .25 + .25;
        ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 7); ctx.fillStyle = `rgba(${q.c},${a.toFixed(3)})`;
        ctx.shadowColor = `rgba(${q.c},.9)`; ctx.shadowBlur = 8; ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    new IntersectionObserver(es => { running = es[0].isIntersecting; if (running) requestAnimationFrame(draw); }).observe(hero);
    // spotlight + seal parallax follow the mouse
    const seal = $('.hero-seal object');
    if (fine) hero.addEventListener('mousemove', e => {
      const r = hero.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      hero.style.setProperty('--mx', (px * 100).toFixed(1) + '%'); hero.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      if (seal) seal.style.transform = `translate(${(px - .5) * -26}px,${(py - .5) * -26}px) rotate(${(px - .5) * 6}deg)`;
    });
  }

  if (reduce || !fine) {
    // touch devices still get the timeline and slide effects below
  } else {
    /* ---------- custom cursor ---------- */
    const dot = document.createElement('div'), ring = document.createElement('div');
    dot.className = 'cur-dot'; ring.className = 'cur-ring'; document.body.append(dot, ring);
    let mx = -100, my = -100, rx = -100, ry = -100;
    addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; root.classList.add('has-cursor'); }, { passive: true });
    document.addEventListener('mouseleave', () => root.classList.remove('has-cursor'));
    const follow = () => {
      rx += (mx - rx) * .18; ry += (my - ry) * .18;
      dot.style.transform = `translate3d(${mx}px,${my}px,0)`; ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(follow);
    };
    follow();
    document.addEventListener('mouseover', e => ring.classList.toggle('big', !!e.target.closest('a,button,summary,.service,.stage,.loc,input,select,textarea')));

    /* ---------- magnetic buttons ---------- */
    $$('.btn, .to-top').forEach(b => {
      b.classList.add('magnetic');
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .28}px,${(e.clientY - r.top - r.height / 2) * .38}px)`;
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });

    /* ---------- 3D tilt + light sheen on cards ---------- */
    $$('.service, .stage, .loc').forEach(c => {
      const sheen = document.createElement('span'); sheen.className = 'sheen'; c.appendChild(sheen);
      const lift = c.classList.contains('service') ? -8 : -6;
      c.addEventListener('mouseenter', () => { c.classList.add('tilt-on'); c.style.transition = 'transform .15s ease-out, box-shadow .4s, border-color .4s'; });
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.transform = `perspective(900px) rotateX(${(.5 - py) * 9}deg) rotateY(${(px - .5) * 11}deg) translateY(${lift}px)`;
        c.style.setProperty('--sx', (px * 100) + '%'); c.style.setProperty('--sy', (py * 100) + '%');
      });
      c.addEventListener('mouseleave', () => {
        c.classList.remove('tilt-on'); c.style.transition = 'transform .7s cubic-bezier(.2,.7,.2,1), box-shadow .4s, border-color .4s'; c.style.transform = '';
      });
    });
  }

  /* ---------- statement: words light up as it scrolls through ---------- */
  const st = $('.statement-text');
  if (st) {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).filter(Boolean).forEach(p => {
          if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
          else { const w = document.createElement('span'); w.className = 'sw'; w.textContent = p; frag.appendChild(w); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(st);
    const words = $$('.sw', st);
    const light = () => {
      const r = st.getBoundingClientRect(), h = innerHeight;
      const p = reduce ? 1 : clamp((h * .82 - r.top) / (r.height + h * .3), 0, 1);
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
    };
    addEventListener('scroll', () => requestAnimationFrame(light), { passive: true }); light();
  }

  /* ---------- stats light sweep, process timeline ---------- */
  const once = (el, cls, th = .35) => el && new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { el.classList.add(cls); o.disconnect(); } }), { threshold: th }).observe(el);
  once($('.stats'), 'in-view', .5);
  const proc = $('.process');
  if (proc) {
    const line = document.createElement('div'); line.className = 'process-line'; proc.prepend(line);
    $$('.step', proc).forEach((s, i) => s.style.setProperty('--n', i));
    once(proc, 'run', .4);
  }
})();
