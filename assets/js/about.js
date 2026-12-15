/* About page: spinning decks you can scratch, a beat-driven skyline visualizer, then a scroll story:
   Kenny on the competition halfpipe, and the studio, where Kennedy's Spotify track plays on the decks. */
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

  // ---------- Scenes: scroll progress drives the parallax ----------
  const scenes = [...document.querySelectorAll('[data-scene]')];
  scenes.forEach((sc, i) => watch(sc, `scene${i}`));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-in'); }), { threshold: 0.12 });
    scenes.forEach((sc) => io.observe(sc));
  } else scenes.forEach((sc) => sc.classList.add('is-in'));
  if (reduce) scenes.forEach((sc) => sc.classList.add('is-in'));
  const progress = () => {
    scenes.forEach((sc) => {
      const r = sc.getBoundingClientRect();
      const span = Math.max(1, r.height - innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / span));
      sc.style.setProperty('--p', reduce ? '0.5' : p.toFixed(4));
    });
  };
  addEventListener('scroll', () => requestAnimationFrame(progress), { passive: true });
  progress();

  // ---------- Kenny on the halfpipe ----------
  const rider = document.querySelector('.kenny-skate');
  const board = rider?.querySelector('.k-board');
  const drawRider = (t) => {
    if (!rider) return;
    const swing = Math.sin(t * 1.7);
    const phi = 1.08 * swing; // radians from the bottom of the ramp
    const R = 350;
    let x = 500 + R * Math.sin(phi), y = 150 + R * Math.cos(phi);
    let rot = -phi * 180 / Math.PI;
    // Out of the lip: air, a kickflip, and back in.
    const air = Math.max(0, Math.abs(swing) - 0.86) / 0.14;
    if (air > 0) { y -= air * 70; x -= Math.sign(swing) * air * 18; rot += Math.sign(swing) * air * 40; }
    rider.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(2.4)`);
    if (board) board.setAttribute('transform', air > 0 ? `translate(0 -8) scale(1 ${Math.cos(air * Math.PI * 2).toFixed(3)}) translate(0 8)` : '');
  };
  if (reduce) rider?.setAttribute('transform', 'translate(500 500) scale(2.4)');

  // ---------- The studio: Kennedy's Spotify track on the decks ----------
  const studio = document.querySelector('[data-studio]');
  const studioVinyl = document.querySelector('[data-studio-vinyl]');
  let studioPlaying = false, studioA = 0, studioV = 0;
  (() => {
    if (!studio) return;
    const player = studio.querySelector('[data-player]');
    const btn = studio.querySelector('[data-player-toggle]');
    const label = studio.querySelector('[data-player-label]');
    const status = studio.querySelector('[data-player-status]');
    const mount = studio.querySelector('[data-spotify-mount]');
    let ctrl = null, started = false, tried = false, paused = true;
    const setState = (st) => {
      player.dataset.state = st;
      const on = st === 'playing';
      studioPlaying = on; studio.dataset.playing = on;
      btn.setAttribute('aria-pressed', on);
      label.textContent = on ? 'Pause' : (started ? 'Resume' : 'Play my track');
      status.textContent = on ? 'On air' : st === 'blocked' ? 'Tap play to drop the needle' : st === 'loading' ? 'Cueing up…' : started ? 'Paused' : 'Ready to drop';
      kick();
    };
    btn.addEventListener('click', () => {
      if (!ctrl) { // The embed's own play button still works if the API hasn't loaded.
        mount.querySelector('iframe')?.focus();
        status.textContent = 'Use the play button in the Spotify player';
        return;
      }
      if (!started) { started = true; ctrl.play(); setState('loading'); }
      else ctrl.togglePlay();
    });
    // Load Spotify's official iFrame API and take over the embed.
    window.onSpotifyIframeApiReady = (IFrameAPI) => {
      const el = document.createElement('div');
      mount.replaceChildren(el);
      IFrameAPI.createController(el, { uri: mount.dataset.uri, width: '100%', height: innerWidth < 760 ? 80 : 152 }, (c) => {
        ctrl = c;
        c.addListener('playback_update', (e) => {
          paused = e.data.isPaused;
          if (!paused && !e.data.isBuffering) { started = true; setState('playing'); }
          else if (paused && started && player.dataset.state !== 'blocked') setState('paused');
        });
        c.addListener('ready', () => { if (studio.classList.contains('is-in')) tryAuto(); });
      });
    };
    // When the studio comes into view the first time, try to start the track. Browsers usually block
    // audio until the visitor has clicked something; then the Play button invites them instead.
    const tryAuto = () => {
      if (tried || !ctrl) return;
      tried = true; started = true;
      setState('loading');
      try { ctrl.play(); } catch (e) { /* blocked */ }
      setTimeout(() => { if (paused) { started = false; setState('blocked'); } }, 2200);
    };
    if ('IntersectionObserver' in window) {
      let loaded = false;
      new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        if (!loaded) {
          loaded = true;
          const s = document.createElement('script');
          s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true;
          document.head.appendChild(s);
        }
        tryAuto();
      }), { rootMargin: '0px 0px -30% 0px' }).observe(studio);
    }
  })();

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
    if (!reduce && visible.has('scene0')) { drawRider(t); busy = true; }
    if (studioVinyl && visible.has('scene1')) {
      studioV += ((studioPlaying ? RPM : 0) - studioV) * Math.min(1, dt * 3);
      studioA += studioV * dt;
      studioVinyl.style.setProperty('--a', `${studioA.toFixed(2)}deg`);
      if (studioPlaying || Math.abs(studioV) > 0.5) busy = true;
    }
    if (busy && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  sizeViz();
  addEventListener('resize', () => { sizeViz(); kick(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  if ('IntersectionObserver' in window) {
    // Restart the loop whenever something comes into view.
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) kick(); });
    document.querySelectorAll('.dj-scene, [data-scene]').forEach((el) => io.observe(el));
  }
  kick();
})();
