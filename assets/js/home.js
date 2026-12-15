/* Home page: the work carousel, card hover light, cursor-responsive orbs, and copy-email. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---------- Work carousel ----------
  const track = document.querySelector('.carousel');
  if (track) {
    const section = track.closest('.work');
    const items = [...track.children];
    const cards = items.map((li) => li.querySelector('.card'));
    const prev = document.querySelector('[data-car-prev]');
    const next = document.querySelector('[data-car-next]');
    const count = document.querySelector('.car-count b');
    const bar = document.querySelector('.car-progress i');
    let active = 0;

    const step = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth);
    const go = (dir) => track.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
    prev?.addEventListener('click', () => go(-1));
    next?.addEventListener('click', () => go(1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    // Cards ease back as they move off-center; the section glow takes the active project's colors.
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? track.scrollLeft / max : 0;
      if (bar) bar.style.setProperty('--p', Math.max(0.08, p).toFixed(3));
      if (prev) prev.disabled = track.scrollLeft < 8;
      if (next) next.disabled = track.scrollLeft > max - 8;
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      const anchor = track.getBoundingClientRect().left + pad;
      let best = 0, bestD = Infinity;
      items.forEach((li, i) => {
        const r = li.getBoundingClientRect();
        const d = (r.left - anchor) / r.width; // 0 = in the lead position
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
        if (!reduce) {
          const k = Math.min(1, Math.abs(d));
          cards[i].style.setProperty('--s', (1 - k * 0.06).toFixed(3));
          cards[i].style.setProperty('--o', (1 - Math.min(0.35, Math.max(0, d - 1.2) * 0.25)).toFixed(3));
        }
      });
      if (best !== active || !section.style.getPropertyValue('--wa')) {
        active = best;
        const c = cards[best];
        section.style.setProperty('--wa', getComputedStyle(c).getPropertyValue('--c'));
        section.style.setProperty('--wb', getComputedStyle(c).getPropertyValue('--c2'));
        section.style.setProperty('--gx', `${20 + (best / Math.max(1, items.length - 1)) * 40}%`);
        if (count) count.textContent = String(best + 1).padStart(2, '0');
      }
    };
    track.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener('resize', update);
    update();

    // Drag to scroll with a mouse (touch already scrolls natively). A real drag never opens a card.
    let down = false, startX = 0, startL = 0, moved = 0, v = 0, lastX = 0, lastT = 0, raf = 0;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = 0; startX = lastX = e.clientX; startL = track.scrollLeft; lastT = performance.now(); v = 0;
      cancelAnimationFrame(raf);
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 6) track.classList.add('is-dragging');
      track.scrollLeft = startL - dx;
      const now = performance.now();
      v = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved > 6) {
        // a little momentum, then let snapping settle it
        let vel = -v * 16;
        const glide = () => {
          if (Math.abs(vel) < 0.5 || reduce) { snapNearest(); return; }
          track.scrollLeft += vel; vel *= 0.92; raf = requestAnimationFrame(glide);
        };
        glide();
      } else track.classList.remove('is-dragging');
    });
    function snapNearest() {
      const s = step(), i = Math.round(track.scrollLeft / s);
      track.classList.remove('is-dragging');
      track.scrollTo({ left: i * s, behavior: reduce ? 'auto' : 'smooth' });
    }
    track.addEventListener('click', (e) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    track.addEventListener('dragstart', (e) => e.preventDefault());

    // Hover: the card tilts toward the cursor, the picture shifts, and a light reflection follows.
    if (fine && !reduce) {
      cards.forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          if (down) return;
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          card.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
          card.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
          card.style.setProperty('--mx', `${(-x * 14).toFixed(1)}px`);
          card.style.setProperty('--my', `${(-y * 14).toFixed(1)}px`);
          card.style.setProperty('--gx2', `${((x + 0.5) * 100).toFixed(1)}%`);
          card.style.setProperty('--gy2', `${((y + 0.5) * 100).toFixed(1)}%`);
        });
        card.addEventListener('pointerleave', () => ['--rx', '--ry', '--mx', '--my'].forEach((p) => card.style.removeProperty(p)));
      });
    }
  }

  // ---------- Orbs follow the cursor a little ----------
  const orbs = [...document.querySelectorAll('.hero .orb')];
  if (fine && !reduce && orbs.length) {
    let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      orbs.forEach((o, i) => { const k = (i + 1) * 9; o.style.transform = `translate3d(${(cx * k).toFixed(1)}px, ${(cy * k).toFixed(1)}px, 0)`; });
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002) requestAnimationFrame(loop); else run = false;
    };
    document.querySelector('.hero')?.addEventListener('pointermove', (e) => {
      tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
      if (!run) { run = true; requestAnimationFrame(loop); }
    });
  }

  // ---------- Portrait: tap or click for full color ----------
  const pb = document.querySelector('.portrait-btn');
  pb?.addEventListener('click', () => {
    const on = pb.getAttribute('aria-pressed') !== 'true';
    pb.setAttribute('aria-pressed', String(on));
    pb.setAttribute('aria-label', on ? 'Show the photo in the duotone style' : 'Show the photo in full color');
  });

  // ---------- Copy email ----------
  const copy = document.querySelector('[data-copy]');
  const out = document.querySelector('.copy-status');
  copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.dataset.copy); out.textContent = 'Email copied. Talk soon!'; }
    catch { out.textContent = copy.dataset.copy; }
    setTimeout(() => { out.textContent = ''; }, 4000);
  });
})();
