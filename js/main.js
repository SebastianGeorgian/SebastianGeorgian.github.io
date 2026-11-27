/* ─────────────────────────────────────────────
   DGS portfolio — main.js (vanilla, no deps)
   print · year · mobile nav · reveal · scroll-spy
   typed role · count-up · timeline · progress · card spotlight
───────────────────────────────────────────── */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // ── Print / Save as PDF ─────────────────────
  document.querySelectorAll('[data-print]').forEach(btn =>
    btn.addEventListener('click', () => {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
      window.print();
    })
  );

  // ── Footer year ─────────────────────────────
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ── Mobile nav ──────────────────────────────
  const toggle = document.querySelector('.nav-toggle');
  const setNav = open => {
    document.body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  };
  if (toggle) {
    toggle.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
    document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => setNav(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });
    document.addEventListener('click', e => {
      if (document.body.classList.contains('nav-open') && !e.target.closest('.topbar')) setNav(false);
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setNav(false); });
  }

  // ── Reveal on scroll (staggered via --i) ────
  const revealTargets = document.querySelectorAll('.reveal');
  const markDone = el => {
    const i = parseFloat(getComputedStyle(el).getPropertyValue('--i')) || 0;
    setTimeout(() => el.classList.add('done'), 900 + i * 90);
  };
  if (reduced || !hasIO) {
    revealTargets.forEach(el => el.classList.add('in', 'done'));
  } else {
    const revealIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        markDone(e.target);
        revealIO.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealTargets.forEach(el => revealIO.observe(el));
  }

  // ── Scroll-spy: highlight the active nav link ─
  const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
  const spySections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (hasIO && spySections.length) {
    const spyIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    spySections.forEach(s => spyIO.observe(s));
  }

  // ── Topbar: scrolled state, progress bar, timeline fill ─
  const topbar = document.querySelector('.topbar');
  const timeline = document.querySelector('.timeline');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (topbar) {
      topbar.classList.toggle('scrolled', y > 10);
      topbar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    }
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const vh = window.innerHeight;
      const t = Math.min(1, Math.max(0, (vh * 0.7 - r.top) / r.height));
      timeline.style.setProperty('--tl', reduced ? 1 : t.toFixed(4));
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // ── Typed rotating role ─────────────────────
  const typed = document.querySelector('.typed[data-words]');
  if (typed && !reduced) {
    const words = typed.dataset.words.split('|');
    let w = 0, c = words[0].length, deleting = true;
    const tick = () => {
      const word = words[w];
      if (deleting) {
        c--;
        if (c <= 0) { deleting = false; w = (w + 1) % words.length; }
      } else {
        c++;
      }
      typed.textContent = words[w].slice(0, Math.max(c, 0));
      let delay = deleting ? 32 : 62;
      if (!deleting && c >= words[w].length) { deleting = true; delay = 2200; }
      if (deleting && c <= 0) delay = 350;
      setTimeout(tick, delay);
      return word;
    };
    setTimeout(tick, 2600);
  }

  // ── Count-up numbers ────────────────────────
  const counters = document.querySelectorAll('[data-count]');
  const runCount = el => {
    const target = parseInt(el.dataset.count, 10);
    const start = performance.now(), dur = 1400;
    const step = now => {
      const p = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (!reduced && hasIO && counters.length) {
    counters.forEach(el => { el.textContent = '0'; });
    const countIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { runCount(e.target); countIO.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(el => countIO.observe(el));
  }

  // ── Card spotlight that follows the cursor ──
  if (!reduced && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
})();
