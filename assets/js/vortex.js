/* The Skill Vortex: skills leave the résumé through a port on its edge, ride a twisting glass helix
   down, then return up the helix's core and back into the résumé through a second port. A closed loop,
   drawn on a 2D canvas with real depth sorting, so spheres pass behind and in front of the glass.
   Spheres grow as they descend. Hover or tap one to slow the flow and read about the skill. */
(() => {
  const wrap = document.querySelector('[data-vortex-wrap]');
  const canvas = wrap?.querySelector('.vortex-canvas');
  const dataEl = document.getElementById('vortex-data');
  if (!canvas || !dataEl) return;
  const ctx = canvas.getContext('2d');
  const tip = wrap.querySelector('.vortex-tip');
  const skills = JSON.parse(dataEl.textContent);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const COLORS = ['#ffe14d', '#ffb800', '#ff7a1a', '#ff6b5b', '#ff3d8b', '#d4148f'];
  const INK_ON = new Set(['#ffe14d', '#ffb800', '#ff7a1a']);

  let W = 0, H = 0, dpr = 1, path = null, wide = false;
  const STEP = 2; // px between path samples

  // ---------- Geometry ----------
  function rel(el) {
    const a = el.getBoundingClientRect(), b = canvas.getBoundingClientRect();
    return { x: a.left - b.left + a.width / 2, y: a.top - b.top + a.height / 2 };
  }
  function build() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return false;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    wide = matchMedia('(min-width: 1180px)').matches;
    const out = rel(wrap.querySelector('.r-port.out')), inn = rel(wrap.querySelector('.r-port.in'));
    const A = wide ? 78 : Math.min(84, W * 0.2);   // helix radius
    const hx = wide ? W - 150 : W / 2;            // helix axis
    const top = wide ? 230 : 110, bottom = H - 70;
    const turns = wide ? 4.25 : 2.25;
    const raw = [];
    const push = (x, y, z, part) => raw.push({ x, y, z, part });
    const bez = (p0, p1, p2, p3, n, part) => { for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t;
      push(u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
           u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
           u * u * u * p0[2] + 3 * u * u * t * p1[2] + 3 * u * t * t * p2[2] + t * t * t * p3[2], part); } };
    // 1. Out of the résumé and into the top of the helix (which starts on the side nearest the paper).
    const th0 = wide ? -Math.PI / 2 : Math.PI; // leftmost (desktop) / farthest back (narrow)
    const hs = [hx + A * Math.sin(th0), top, A * Math.cos(th0)];
    const outDir = wide ? [out.x + 60, out.y, 30] : [out.x, out.y + 60, 30];
    bez([out.x, out.y, 0], outDir, [hs[0] - (wide ? 30 : 0), hs[1] - 70, hs[2] + 30], hs, 80, 'lead');
    // 2. The helix.
    const N = 900;
    for (let i = 1; i <= N; i++) {
      const th = th0 + (i / N) * turns * Math.PI * 2;
      push(hx + A * Math.sin(th), top + (i / N) * (bottom - top), A * Math.cos(th), 'helix');
    }
    // 3. Back up through the core, then home into the résumé.
    const last = raw[raw.length - 1];
    bez([last.x, last.y, last.z], [last.x, last.y + 50, last.z], [hx, bottom + 50, 0], [hx, bottom - 20, 0], 60, 'turn');
    const coreTop = wide ? inn.y + 40 : top - 30;
    for (let y = bottom - 20; y > coreTop; y -= 6) push(hx, y, 0, 'core');
    bez([hx, coreTop, 0], [hx, coreTop - 50, 0], wide ? [inn.x + 60, inn.y, 0] : [inn.x, inn.y + 50, 0], [inn.x, inn.y, 0], 60, 'home');
    // Resample at even spacing.
    const pts = [raw[0]]; let acc = 0;
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i];
      const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      acc += d;
      while (acc >= STEP) { acc -= STEP; const t = 1 - acc / (d || 1);
        pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t, part: b.part }); }
    }
    const helixIdx = pts.map((p, i) => (p.part === 'helix' ? i : -1)).filter((i) => i >= 0);
    path = { pts, L: pts.length * STEP, h0: helixIdx[0], h1: helixIdx[helixIdx.length - 1], hx };
    buildGlass();
    return true;
  }

  // Sphere size: small leaving the résumé, growing as it descends, shrinking on the way home.
  const R_MIN = 23, R_MAX = 46;
  function radiusAt(i) {
    const p = path.pts[i];
    if (p.part === 'lead') return R_MIN * Math.min(1, i / 14); // emerging from the port
    if (p.part === 'helix') return R_MIN + (R_MAX - R_MIN) * ((i - path.h0) / (path.h1 - path.h0));
    if (p.part === 'turn') return R_MAX * 0.8;
    const toEnd = path.pts.length - 1 - i;
    return 9 * (p.part === 'home' ? Math.min(1, toEnd / 14) : 1);
  }
  const tubeAt = (i) => {
    const part = path.pts[i].part;
    if (part === 'helix' || part === 'lead' || part === 'turn') return Math.max(R_MIN, radiusAt(Math.max(i, 14))) + 7;
    return 12;
  };
  const proj = (p) => { const s = 1 + p.z / 420; return { x: path.hx + (p.x - path.hx) * s, y: p.y, s }; };

  // ---------- State ----------
  const n = skills.length;
  const balls = skills.map(([name, desc], i) => ({ name, desc, c: COLORS[i % COLORS.length], spin: Math.random() * 6, spinV: 1.2 + Math.random() * 1.4, k: i }));
  let flow = 0, speed = 0, running = false, started = false, hovered = null, pinned = null;
  const spacing = () => path.L / n;
  const BASE = 110, SLOW = 14;

  function ballPos(b) {
    // Ball k leaves the port once the flow has carried it out; until then it waits inside the résumé.
    const s = flow - b.k * spacing();
    if (s < 0) return null;
    const i = Math.floor(((s % path.L) + path.L) % path.L / STEP);
    return Math.min(i, path.pts.length - 1);
  }

  // ---------- Drawing ----------
  function lines(text, maxW, size) {
    ctx.font = `800 ${size}px "Bricolage Grotesque", system-ui, sans-serif`;
    const words = text.split(' '); const out = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
    out.push(cur); return out;
  }
  function drawBall(b, q, r, isHover) {
    const x = q.x, y = q.y;
    // shadow cast onto the glass behind
    ctx.fillStyle = 'rgba(42,12,48,0.18)'; ctx.beginPath(); ctx.ellipse(x + r * 0.25, y + r * 0.35, r, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
    g.addColorStop(0, '#fffdf2'); g.addColorStop(0.25, b.c); g.addColorStop(0.85, shade(b.c, -0.28)); g.addColorStop(1, shade(b.c, -0.45));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    // tumbling band: a ring around the sphere seen at a changing angle
    const cs = Math.cos(b.spin);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = Math.max(1.5, r * 0.13);
    ctx.beginPath(); ctx.ellipse(x, y, r * 0.98, Math.max(0.5, Math.abs(cs) * r * 0.98), b.spin * 0.35, cs > 0 ? 0 : Math.PI, cs > 0 ? Math.PI : Math.PI * 2); ctx.stroke();
    ctx.restore();
    // glossy highlight
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.45, r * 0.28, r * 0.16, -0.6, 0, Math.PI * 2); ctx.fill();
    if (isHover) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.stroke(); }
    // label: upright and readable, with a slight wobble from the tumble
    if (r >= 18) {
      // Fit the name inside the sphere: wrap, then shrink until every line fits.
      let size = Math.min(14, r * 0.34), ls = lines(b.name, r * 1.6, size);
      while (size > 7.5 && (ls.some((t) => ctx.measureText(t).width > r * 1.7) || ls.length * size * 1.05 > r * 1.5)) { size -= 0.5; ls = lines(b.name, r * 1.6, size); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(b.spin) * 0.08);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const dark = INK_ON.has(b.c);
      ctx.fillStyle = dark ? '#1d0a20' : '#fff';
      ctx.lineWidth = 3; ctx.strokeStyle = dark ? 'rgba(255,246,236,0.55)' : 'rgba(29,10,32,0.45)'; ctx.lineJoin = 'round';
      ls.forEach((t, k) => { const yy = (k - (ls.length - 1) / 2) * size * 1.05; ctx.strokeText(t, 0, yy); ctx.fillText(t, 0, yy); });
      ctx.restore();
    }
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(c + (amt < 0 ? c * amt : (255 - c) * amt))));
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  // The glass never moves, so it's drawn once per resize into depth bands (far to near), each band a
  // back wall and a front wall. Spheres are slotted between them by depth each frame.
  const BANDS = 7;
  let glass = [];
  function buildGlass() {
    const pts = path.pts;
    const zs = pts.map((p) => p.z), zmin = Math.min(...zs), zmax = Math.max(...zs);
    const band = (z) => Math.min(BANDS - 1, Math.floor(((z - zmin) / ((zmax - zmin) || 1)) * BANDS));
    const Q = pts.map(proj);
    const off = (k, o) => { const nb = Q[Math.min(Q.length - 1, k + 2)], pb = Q[Math.max(0, k - 2)];
      const dx = nb.x - pb.x, dy = nb.y - pb.y, m = Math.hypot(dx, dy) || 1; return [Q[k].x - (dy / m) * o, Q[k].y + (dx / m) * o]; };
    glass = [];
    for (let bi = 0; bi < BANDS; bi++) {
      const depth = bi / (BANDS - 1);
      const mk = () => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.lineJoin = 'round'; x.lineCap = 'butt'; return [c, x]; };
      const [bc, bx] = mk(), [fc, fx] = mk();
      // Runs of consecutive samples inside this band, grouped by tube width.
      const runs = []; let cur = null;
      for (let k = 0; k < pts.length; k++) {
        if (band(pts[k].z) === bi) { if (!cur) { cur = []; runs.push(cur); if (k) cur.push(k - 1); } cur.push(k); }
        else if (cur) { cur.push(k); cur = null; }
      }
      const stroke = (ctx2, run, o, w, style) => {
        ctx2.strokeStyle = style; ctx2.lineWidth = w; ctx2.beginPath();
        run.forEach((k, i) => { const [x, y] = o ? off(k, o(k)) : [Q[k].x, Q[k].y]; i ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y); });
        ctx2.stroke();
      };
      for (const run of runs) {
        // split a run where the tube width changes a lot (helix vs core)
        const pieces = []; let pc = [run[0]];
        for (let i = 1; i < run.length; i++) { const a = run[i - 1], b = run[i];
          if (Math.abs(tubeAt(a) - tubeAt(b)) > 3 || pc.length > 60) { pc.push(b); pieces.push(pc); pc = [b]; } else pc.push(b); }
        pieces.push(pc);
        for (const pcs of pieces) {
          const k0 = pcs[Math.floor(pcs.length / 2)], tw = tubeAt(k0) * Q[k0].s;
          const core = pts[k0].part === 'core' || pts[k0].part === 'home';
          stroke(bx, pcs, null, tw * 2, `rgba(${core ? '255,205,232' : '255,160,205'},${(0.16 + depth * 0.14).toFixed(3)})`);
          stroke(fx, pcs, null, tw * 2, 'rgba(255,255,255,0.08)');
          stroke(fx, pcs, () => tw, 1.3, `rgba(160,20,110,${(0.22 + depth * 0.25).toFixed(3)})`);
          stroke(fx, pcs, () => -tw, 1.3, `rgba(160,20,110,${(0.22 + depth * 0.25).toFixed(3)})`);
          stroke(fx, pcs, () => -tw * 0.55, Math.max(1.2, tw * 0.13), `rgba(255,255,255,${(0.4 + depth * 0.45).toFixed(3)})`);
        }
      }
      glass.push({ back: bc, front: fc, z0: zmin + (bi / BANDS) * (zmax - zmin), z1: zmin + ((bi + 1) / BANDS) * (zmax - zmin) });
    }
  }

  let placed = [];
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const pts = path.pts;
    placed = [];
    const balls3 = [];
    for (const b of balls) {
      const i = ballPos(b); if (i == null) continue;
      const p = pts[i], q = proj(p);
      let r = radiusAt(i) * q.s; if (b === hovered || b === pinned) r *= 1.12;
      balls3.push({ z: p.z, b, q, r });
      placed.push({ b, x: q.x, y: q.y, r });
    }
    balls3.sort((a, b) => a.z - b.z);
    let bi = 0;
    glass.forEach((g, gi) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(g.back, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      while (bi < balls3.length && (gi === glass.length - 1 || balls3[bi].z < g.z1)) { const t = balls3[bi++]; drawBall(t.b, t.q, t.r, t.b === hovered || t.b === pinned); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(g.front, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    // A pulse of light at the out-port as each sphere is released.
    const s0 = ((flow % spacing()) + spacing()) % spacing();
    if (started && s0 < 40) {
      const p = proj(pts[0]); const k = 1 - s0 / 40;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 40);
      g.addColorStop(0, `rgba(255,225,77,${0.7 * k})`); g.addColorStop(1, 'rgba(255,61,139,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, 40, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- Loop ----------
  let raf = 0, last = 0, inView = true;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    const target = hovered || pinned ? SLOW : BASE;
    speed += (target - speed) * Math.min(1, dt * 4);
    flow += speed * dt;
    balls.forEach((b) => { b.spin += b.spinV * dt * (speed / BASE); });
    draw();
    positionTip();
    if (running && inView && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf && running) { last = 0; raf = requestAnimationFrame(frame); } }

  function start() {
    if (started) return; started = true;
    root.classList.add('vortex-on');
    if (reduce) { flow = (n - 1) * spacing() + path.L * 0.35; draw(); return; } // a still snapshot of a full loop
    running = true; speed = BASE; kick();
  }

  // ---------- Interaction ----------
  function hit(e) {
    const r = canvas.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = Infinity;
    for (const p of placed) { const d = Math.hypot(p.x - x, p.y - y); if (d < p.r + 4 && d < bd) { bd = d; best = p.b; } }
    return best;
  }
  function positionTip() {
    const b = hovered || pinned;
    if (!b) { tip.hidden = true; return; }
    const p = placed.find((q) => q.b === b);
    if (!p) { tip.hidden = true; return; }
    if (tip.hidden || tip.dataset.k !== String(b.k)) {
      tip.querySelector('strong').textContent = b.name; tip.querySelector('span').textContent = b.desc;
      tip.dataset.k = b.k; tip.hidden = false;
    }
    const cr = canvas.getBoundingClientRect(), wr = tip.parentElement.getBoundingClientRect();
    const tw = tip.offsetWidth / 2;
    const x = Math.max(tw - (cr.left - wr.left) + 4, Math.min(p.x, cr.right - wr.left - tw - 4));
    tip.style.left = `${x + (cr.left - wr.left)}px`; tip.style.top = `${p.y + (cr.top - wr.top) - p.r}px`;
  }
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const b = hit(e); hovered = b; canvas.style.cursor = b ? 'pointer' : '';
    if (reduce) { draw(); positionTip(); } else kick();
  });
  canvas.addEventListener('pointerleave', () => { hovered = null; if (reduce) { draw(); positionTip(); } });
  canvas.addEventListener('click', (e) => {
    const b = hit(e); pinned = b && b !== pinned ? b : null;
    if (reduce) { draw(); positionTip(); } else kick();
  });
  document.addEventListener('pointerdown', (e) => { if (pinned && e.target !== canvas) { pinned = null; kick(); } });

  // ---------- Setup ----------
  const init = () => {
    if (!build()) return;
    if (started && reduce) draw();
  };
  init();
  addEventListener('resize', () => { const f = flow; init(); flow = f; if (!running) draw(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((es) => { inView = es[0].isIntersecting; if (inView) kick(); }).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
  // Fonts change label widths; rebuild once they're ready.
  document.fonts?.ready.then(() => { init(); if (!running && started) draw(); });

  // The first skills come out right as the résumé finishes unfolding.
  if (root.classList.contains('unball-on')) addEventListener('unball:landed', start, { once: true });
  else start();
})();
