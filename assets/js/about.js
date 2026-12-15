/* About page: spinning decks you can scratch, a beat-driven skyline visualizer,
   a skating cartoon, and a 3D carousel you can drag, click, or drive from the keyboard. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BPM = 118, beat = 60 / BPM;
  const TAU = Math.PI * 2;

  // ---------- Visibility gate: animate only what's on screen ----------
  const visible = new Set();
  const watch = (el, key) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { visible.add(key); return; }
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(key) : visible.delete(key))), { rootMargin: '100px' }).observe(el);
  };

  // ---------- Decks ----------
  const stage = document.querySelector('[data-rig-stage]');
  const rig = document.querySelector('[data-rig]');
  const decks = [...document.querySelectorAll('[data-deck]')].map((el, i) => ({
    el, vinyl: el.querySelector('[data-vinyl]'), btn: el.querySelector('.deck-play'),
    a: i * 140, v: 0, playing: !reduce, hover: false, scratch: null,
  }));
  watch(stage?.closest('.dj-scene'), 'rig');
  const RPM = 45 * 6; // degrees per second at 45 rpm

  decks.forEach((d) => {
    const name = d.btn.getAttribute('aria-label').split(':')[0];
    const sync = () => {
      d.el.dataset.playing = d.playing;
      d.btn.setAttribute('aria-pressed', d.playing);
      d.btn.setAttribute('aria-label', `${name}: ${d.playing ? 'pause' : 'play'} the record`);
    };
    sync();
    d.btn.addEventListener('click', () => { d.playing = !d.playing; sync(); kick(); });
    d.el.addEventListener('pointerenter', () => { d.hover = true; });
    d.el.addEventListener('pointerleave', () => { d.hover = false; });

    // Scratch: grab the record and turn it by hand.
    const angleAt = (e) => {
      const r = d.vinyl.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
    };
    d.vinyl.addEventListener('pointerdown', (e) => {
      d.vinyl.setPointerCapture(e.pointerId);
      d.scratch = { last: angleAt(e), t: performance.now(), vel: 0 };
      d.el.classList.add('is-scratching');
      kick();
    });
    d.vinyl.addEventListener('pointermove', (e) => {
      if (!d.scratch) return;
      let now = angleAt(e), da = now - d.scratch.last;
      if (da > 180) da -= 360; if (da < -180) da += 360;
      const t = performance.now(), dt = Math.max(1, t - d.scratch.t) / 1000;
      d.a += da; d.scratch.vel = da / dt; d.scratch.last = now; d.scratch.t = t;
      d.vinyl.style.setProperty('--a', `${d.a}deg`);
    });
    const end = () => {
      if (!d.scratch) return;
      d.v = Math.max(-1500, Math.min(1500, d.scratch.vel));
      d.scratch = null; d.el.classList.remove('is-scratching'); kick();
    };
    d.vinyl.addEventListener('pointerup', end);
    d.vinyl.addEventListener('pointercancel', end);
  });

  // Tilt the rig toward the pointer, gently.
  let tx = 0, ty = 0, cx = 0, cy = 0;
  if (!reduce && stage && matchMedia('(hover: hover)').matches) {
    stage.closest('.dj-scene').addEventListener('pointermove', (e) => {
      if (e.target.closest('.deck-play')) return; // hold still while a button is under the pointer
      tx = (e.clientY / innerHeight - 0.5) * -8;
      ty = (e.clientX / innerWidth - 0.5) * 6;
      kick();
    });
  }

  // ---------- Skyline visualizer ----------
  const viz = document.querySelector('.dj-viz');
  const vctx = viz?.getContext('2d');
  let vw = 0, vh = 0;
  const sizeViz = () => {
    if (!viz) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    vw = viz.clientWidth; vh = viz.clientHeight;
    viz.width = Math.round(vw * dpr); viz.height = Math.round(vh * dpr);
    vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const drawViz = (t) => {
    if (!vctx || !vw) return;
    vctx.clearRect(0, 0, vw, vh);
    const n = Math.max(24, Math.round(vw / 22)), bw = vw / n;
    const ph = (t % beat) / beat, kickAmt = Math.pow(1 - ph, 3);
    const live = decks.filter((d) => d.playing || d.scratch).length / Math.max(1, decks.length);
    const g = vctx.createLinearGradient(0, vh, 0, 0);
    g.addColorStop(0, 'rgba(255,225,77,0.9)'); g.addColorStop(0.6, 'rgba(255,61,139,0.6)'); g.addColorStop(1, 'rgba(255,61,139,0)');
    vctx.fillStyle = g;
    for (let i = 0; i < n; i++) {
      const x = i / n;
      const f = 0.35 + 0.35 * Math.sin(x * 13 + t * 2.1) * Math.sin(x * 5.3 - t * 1.3) + 0.3 * Math.sin(x * 29 + t * 4.7);
      const bass = Math.exp(-Math.pow((x - 0.5) * 3, 2));
      const h = vh * (0.08 + (Math.abs(f) * 0.5 + bass * kickAmt * 0.6) * (0.25 + 0.75 * live));
      vctx.fillRect(i * bw + 2, vh - h, bw - 4, h);
    }
  };

  // ---------- Skater ----------
  const rider = document.querySelector('.rider');
  const board = rider?.querySelector('.rider-board');
  watch(rider?.closest('.pc-card'), 'skate');
  const drawRider = (t) => {
    if (!rider) return;
    const swing = Math.sin(t * 1.9);
    const phi = 1.12 * swing; // radians from the bottom of the ramp
    const R = 160;
    let x = 200 + R * Math.sin(phi), y = 90 + R * Math.cos(phi);
    let rot = -phi * 180 / Math.PI;
    // Near the lip: a little air and a grab.
    const air = Math.max(0, Math.abs(swing) - 0.9) / 0.1;
    if (air > 0) { y -= air * 26; x -= Math.sign(swing) * air * 6; rot += Math.sign(swing) * air * 30; }
    rider.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(1.3)`);
    board?.setAttribute('transform', air > 0 ? `rotate(${(air * 360 * Math.sign(swing)).toFixed(0)} 0 -8)` : '');
  };
  if (reduce) rider?.setAttribute("transform", "translate(200 250) scale(1.3)");

  // ---------- Main loop ----------
  let raf = 0, last = performance.now();
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = now / 1000;
    let busy = false;
    if (visible.has('rig')) {
      decks.forEach((d) => {
        if (d.scratch) { busy = true; return; }
        const target = d.playing ? RPM * (d.hover ? 2.2 : 1) : 0;
        d.v += (target - d.v) * Math.min(1, dt * (d.playing ? 3 : 2));
        d.a += d.v * dt;
        d.vinyl.style.setProperty('--a', `${d.a.toFixed(2)}deg`);
        if (Math.abs(d.v) > 0.5 || d.playing) busy = true;
      });
      cx += (tx - cx) * Math.min(1, dt * 4); cy += (ty - cy) * Math.min(1, dt * 4);
      rig?.style.setProperty('--rx', `${cx.toFixed(2)}deg`);
      rig?.style.setProperty('--ry', `${cy.toFixed(2)}deg`);
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.02) busy = true;
      if (!reduce) { drawViz(t); busy = true; }
    }
    if (!reduce && visible.has('skate')) { drawRider(t); busy = true; }
    if (carousel.step(dt)) busy = true;
    if (busy && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  // ---------- 3D carousel ----------
  const carousel = (() => {
    const root = document.querySelector('[data-pc]');
    const none = { step: () => false };
    if (!root) return none;
    const stageEl = root.querySelector('[data-pc-stage]');
    const ring = root.querySelector('[data-pc-ring]');
    const cards = [...root.querySelectorAll('[data-pc-card]')];
    const tabs = [...root.querySelectorAll('[data-pc-tab]')];
    const texts = [...root.querySelectorAll('[data-pc-text]')];
    const N = cards.length, STEP = 360 / N;
    let ang = 0, target = 0, vel = 0, drag = null, idle = 0, hovering = false, current = -1;

    const front = () => ((Math.round(-ang / STEP) % N) + N) % N;
    const render = () => {
      ring.style.setProperty('--ang', `${ang.toFixed(2)}deg`);
      cards.forEach((c, i) => {
        const rel = ((i * STEP + ang) % 360 + 540) % 360 - 180; // -180..180, 0 = facing us
        const f = Math.max(0, Math.cos(rel * Math.PI / 180));
        c.style.setProperty('--f', f.toFixed(3));
        c.style.setProperty('--s', (rel / 90).toFixed(3));
        c.setAttribute('aria-hidden', f < 0.9 ? 'true' : 'false');
      });
      const fi = front();
      if (fi !== current) {
        current = fi;
        tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === fi); t.tabIndex = i === fi ? 0 : -1; });
        texts.forEach((p, i) => { p.hidden = i !== fi; });
      }
    };
    const goTo = (i, { instant = false } = {}) => {
      // Shortest way round to card i.
      const want = -i * STEP;
      let d = ((want - target) % 360 + 540) % 360 - 180;
      target += d; idle = 0;
      if (instant || reduce) { ang = target; render(); }
      kick();
    };
    const nudge = (dir) => goTo(front() + dir);

    root.querySelector('[data-pc-prev]').addEventListener('click', () => nudge(-1));
    root.querySelector('[data-pc-next]').addEventListener('click', () => nudge(1));
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => goTo(i));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault(); nudge(e.key === 'ArrowRight' ? 1 : -1);
          requestAnimationFrame(() => tabs[front()].focus());
        }
      });
    });
    stageEl.addEventListener('pointerenter', () => { hovering = true; });
    stageEl.addEventListener('pointerleave', () => { hovering = false; });
    root.addEventListener('focusin', () => { hovering = true; });
    root.addEventListener('focusout', () => { hovering = false; });

    stageEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY, a: ang, moved: 0, lastX: e.clientX, t: performance.now(), card: e.target.closest('[data-pc-card]'), id: e.pointerId, decided: false };
    });
    stageEl.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.decided) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        drag.decided = true;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // a vertical swipe scrolls the page
        stageEl.setPointerCapture(drag.id); stageEl.classList.add('is-dragging');
      }
      const per = 360 / Math.max(600, stageEl.clientWidth * 1.4);
      ang = drag.a + dx * per; target = ang; drag.moved = Math.abs(dx);
      const t = performance.now();
      vel = (e.clientX - drag.lastX) * per / Math.max(0.008, (t - drag.t) / 1000);
      drag.lastX = e.clientX; drag.t = t; idle = 0;
      render();
    });
    const release = () => {
      if (!drag) return;
      const wasClick = !drag.decided && drag.card;
      stageEl.classList.remove('is-dragging');
      if (wasClick) goTo(+drag.card.dataset.pcCard);
      else {
        // Momentum, then settle on the nearest card.
        const coast = Math.max(-180, Math.min(180, vel * 0.25));
        target = Math.round((ang + coast) / STEP) * STEP;
        kick();
      }
      drag = null; vel = 0;
    };
    stageEl.addEventListener('pointerup', release);
    stageEl.addEventListener('pointercancel', () => { drag = null; stageEl.classList.remove('is-dragging'); target = Math.round(ang / STEP) * STEP; kick(); });

    watch(root, 'pc');
    render();
    return {
      step(dt) {
        if (!visible.has('pc') || drag) return !!drag;
        if (!reduce && !hovering) {
          idle += dt;
          if (idle > 4.5) { target -= STEP; idle = 0; } // advance one side every few seconds
        }
        const d = target - ang;
        if (Math.abs(d) < 0.05) { ang = target; render(); return !reduce; }
        ang += d * Math.min(1, dt * 5);
        render();
        return true;
      },
    };
  })();

  sizeViz();
  addEventListener('resize', () => { sizeViz(); kick(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  if ('IntersectionObserver' in window) {
    // Restart the loop whenever something comes into view.
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) kick(); });
    document.querySelectorAll('.dj-scene, [data-pc]').forEach((el) => io.observe(el));
  }
  kick();
})();
