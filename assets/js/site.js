/* Shared behavior: navigation state, scroll reveals, gentle parallax. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.querySelector('.site-nav');

  // Nav: frosted once you scroll; hides while scrolling down, returns when scrolling up.
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 40);
      const goingDown = y > lastY + 4 && y > innerHeight * 0.6;
      const goingUp = y < lastY - 4;
      if (goingDown && !nav.contains(document.activeElement)) nav.classList.add('is-hidden');
      else if (goingUp || y < 80) nav.classList.remove('is-hidden');
    }
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  nav?.addEventListener('focusin', () => nav.classList.remove('is-hidden'));

  // Highlight the section in view (home page anchors).
  const links = [...document.querySelectorAll('.nav-links a[data-section]')];
  if (links.length && 'IntersectionObserver' in window) {
    const map = new Map(links.map((a) => [a.dataset.section, a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const a = map.get(en.target.id);
        if (a && en.isIntersecting) { links.forEach((l) => l.classList.remove('is-active')); a.classList.add('is-active'); }
        else if (a && !en.isIntersecting) a.classList.remove('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  // Scroll reveals, staggered within groups.
  document.querySelectorAll('[data-stagger]').forEach((g) => {
    [...g.children].forEach((c, i) => { c.classList.add('reveal'); c.style.setProperty('--d', `${i * 90}ms`); });
  });
  const reveals = document.querySelectorAll('.reveal, .split-line');
  if (reduce || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    reveals.forEach((el) => io.observe(el));
  }

  // Parallax: [data-speed] elements drift relative to scroll. Transform only, one rAF per frame.
  const layers = [...document.querySelectorAll('[data-speed]')];
  if (!reduce && layers.length) {
    const small = matchMedia('(max-width: 700px)').matches;
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = innerHeight;
      for (const el of layers) {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const sp = parseFloat(el.dataset.speed) * (small ? 0.5 : 1);
        const mid = r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0, ${(-mid * sp).toFixed(1)}px, 0)`;
      }
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();
  }
})();
