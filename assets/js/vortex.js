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
    const A = wide ? 78 : Math.min(96, W * 0.26);  // helix radius
    const hx = wide ? W - 150 : W / 2;            // helix axis
    const top = wide ? 230 : 110, bottom = H - 70;
    const turns = wide ? 4.25 : 2.25;
    R_MAX = wide ? 46 : Math.max(32, Math.min(46, A * 0.42));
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
    bez([last.x, last.y, last.z], [last.x, last.y + 60, last.z], [hx, bottom + 62, 0], [hx, bottom - 10, 0], 70, 'turn');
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
    const turnIdx = pts.map((p, i) => (p.part === 'turn' ? i : -1)).filter((i) => i >= 0);
    path = { pts, L: pts.length * STEP, h0: helixIdx[0], h1: helixIdx[helixIdx.length - 1], t0: turnIdx[0], t1: turnIdx[turnIdx.length - 1], hx };
    buildGlass();
    return true;
  }

  // Sphere size: small leaving the résumé, growing as it descends, shrinking on the way home.
  const R_MIN = 23; let R_MAX = 46; // R_MAX is trimmed on narrow screens so the tube clears its own bends
  function radiusAt(i) {
    const p = path.pts[i];
    if (p.part === 'lead') return R_MIN * Math.min(1, i / 14); // emerging from the port
    if (p.part === 'helix') return R_MIN + (R_MAX - R_MIN) * ((i - path.h0) / (path.h1 - path.h0));
    if (p.part === 'turn') { const t = (i - path.t0) / Math.max(1, path.t1 - path.t0); return 9 + (R_MAX - 9) * Math.pow(1 - t, 2); } // narrowing into the core
    const toEnd = path.pts.length - 1 - i;
    return 9 * (p.part === 'home' ? Math.min(1, toEnd / 14) : 1);
  }
  const tubeAt = (i) => {
    const part = path.pts[i].part;
    if (part === 'helix' || part === 'lead') return Math.max(R_MIN, radiusAt(Math.max(i, 14))) + 7;
    if (part === 'turn') return Math.max(12, radiusAt(i) + 7);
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
  // ---------- Shading: the same light as the crumpled résumé (upper left, toward the page) ----------
  // Here +z points at the viewer and +y points up, so those signs flip relative to the paper's renderer.
  const Lv = (() => { const v = [-0.45, 0.6, 0.66]; const m = Math.hypot(...v); return v.map((x) => x / m); })();
  const Hv = (() => { const v = [Lv[0], Lv[1], Lv[2] + 1]; const m = Math.hypot(...v); return v.map((x) => x / m); })();
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const light = (nx, ny, nz) => ({ dif: Math.max(0, nx * Lv[0] + ny * Lv[1] + nz * Lv[2]), spec: Math.pow(Math.max(0, nx * Hv[0] + ny * Hv[1] + nz * Hv[2]), 18) });

  // ---------- Spheres: faceted meshes that tumble, flat-shaded like the paper's creases ----------
  const LAT = 9, LON = 14;
  const UNIT = []; // [lat][lon] unit vectors, +y up
  for (let i = 0; i <= LAT; i++) { const th = (i / LAT) * Math.PI; const row = [];
    for (let j = 0; j < LON; j++) { const ph = (j / LON) * Math.PI * 2; row.push([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]); }
    UNIT.push(row); }
  const FACES = [];
  for (let i = 0; i < LAT; i++) for (let j = 0; j < LON; j++) {
    const j1 = (j + 1) % LON;
    if (i > 0) FACES.push([[i, j], [i, j1], [i + 1, j1]]);
    if (i < LAT - 1) FACES.push([[i, j], [i + 1, j1], [i + 1, j]]);
  }
  const ROT = UNIT.map((r) => r.map(() => [0, 0, 0]));
  function drawBall(b, q, r, isHover) {
    const x = q.x, y = q.y;
    // soft shadow on the glass behind
    ctx.fillStyle = 'rgba(42,12,48,0.16)'; ctx.beginPath(); ctx.ellipse(x + r * 0.22, y + r * 0.3, r * 0.98, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    // tumble: rotate the unit sphere by the ball's own two angles
    const ay = b.spin, ax = b.spin * 0.63 + b.k;
    const sy = Math.sin(ay), cy = Math.cos(ay), sx = Math.sin(ax), cx = Math.cos(ax);
    for (let i = 0; i <= LAT; i++) for (let j = 0; j < LON; j++) {
      const [ux, uy, uz] = UNIT[i][j];
      const x1 = ux * cy + uz * sy, z1 = -ux * sy + uz * cy;
      const o = ROT[i][j]; o[0] = x1; o[1] = uy * cx - z1 * sx; o[2] = uy * sx + z1 * cx;
    }
    const base = b.rgb || (b.rgb = rgb(b.c));
    ctx.lineJoin = 'round'; ctx.lineWidth = 0.6;
    for (const f of FACES) {
      const A = ROT[f[0][0]][f[0][1]], B = ROT[f[1][0]][f[1][1]], C = ROT[f[2][0]][f[2][1]];
      let nx = A[0] + B[0] + C[0], ny = A[1] + B[1] + C[1], nz = A[2] + B[2] + C[2];
      const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
      if (nz <= 0) continue; // facing away
      const { dif, spec } = light(nx, ny, nz);
      const k = 0.5 + 0.62 * dif, w = Math.min(1, spec * 0.9);
      const c = base.map((v) => Math.round(Math.min(255, v * k) + (255 - Math.min(255, v * k)) * w));
      const col = `rgb(${c[0]},${c[1]},${c[2]})`;
      ctx.fillStyle = col; ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(x + A[0] * r, y - A[1] * r); ctx.lineTo(x + B[0] * r, y - B[1] * r); ctx.lineTo(x + C[0] * r, y - C[1] * r); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // rim darkening so the silhouette reads as round
    const g = ctx.createRadialGradient(x, y, r * 0.7, x, y, r);
    g.addColorStop(0, 'rgba(42,12,48,0)'); g.addColorStop(1, 'rgba(42,12,48,0.28)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (isHover) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.stroke(); }
    // label: upright and readable, riding the tumble a little
    if (r >= 18) {
      let size = Math.min(14, r * 0.34), ls = lines(b.name, r * 1.6, size);
      while (size > 7.5 && (ls.some((t) => ctx.measureText(t).width > r * 1.7) || ls.length * size * 1.05 > r * 1.5)) { size -= 0.5; ls = lines(b.name, r * 1.6, size); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(b.spin) * 0.08);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const dark = INK_ON.has(b.c);
      ctx.fillStyle = dark ? '#1d0a20' : '#fff';
      ctx.lineWidth = 3; ctx.strokeStyle = dark ? 'rgba(255,246,236,0.6)' : 'rgba(29,10,32,0.5)'; ctx.lineJoin = 'round';
      ls.forEach((t, k) => { const yy = (k - (ls.length - 1) / 2) * size * 1.05; ctx.strokeText(t, 0, yy); ctx.fillText(t, 0, yy); });
      ctx.restore();
    }
  }

  // ---------- The tube: a real mesh of glass facets around the path ----------
  // Rings of vertices every few pixels, carried along the path without twisting; each facet is lit by the
  // same light, edges catch more reflection (like real glass), and the whole list is depth-sorted once.
  // Spheres are merged into that order every frame, so they pass behind and in front of the walls.
  let quads = [];
  function buildGlass() {
    const pts = path.pts, SEG = 12, EVERY = 5;
    const idx = []; for (let k = 0; k < pts.length; k += EVERY) idx.push(k);
    if (idx[idx.length - 1] !== pts.length - 1) idx.push(pts.length - 1);
    const tan = (k) => { const a = pts[Math.max(0, k - 2)], b = pts[Math.min(pts.length - 1, k + 2)];
      const v = [b.x - a.x, b.y - a.y, b.z - a.z]; const m = Math.hypot(...v) || 1; return v.map((c) => c / m); };
    // parallel-transported frame
    let T = tan(idx[0]); let N = Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (v) => { const m = Math.hypot(...v) || 1; return v.map((c) => c / m); };
    let B = norm(cross(T, N)); N = cross(B, T);
    const rings = [];
    for (const k of idx) {
      const t2 = tan(k); B = norm(cross(t2, N)); N = norm(cross(B, t2)); T = t2;
      const p = pts[k], r = tubeAt(k), ring = [];
      for (let s = 0; s < SEG; s++) { const a = (s / SEG) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        const nx = N[0] * ca + B[0] * sa, ny = N[1] * ca + B[1] * sa, nz = N[2] * ca + B[2] * sa;
        const v = { x: p.x + nx * r, y: p.y + ny * r, z: p.z + nz * r };
        const q = proj(v); ring.push({ X: q.x, Y: q.y, x3: v.x, y3: v.y, z: v.z, n: [nx, ny, nz] }); }
      rings.push({ ring, core: p.part === 'core' || p.part === 'home' });
    }
    quads = [];
    for (let i = 0; i < rings.length - 1; i++) {
      const r0 = rings[i].ring, r1 = rings[i + 1].ring, core = rings[i].core;
      for (let s = 0; s < SEG; s++) {
        const s1 = (s + 1) % SEG, a = r0[s], b = r0[s1], c = r1[s1], d = r1[s];
        let nx = a.n[0] + b.n[0] + c.n[0] + d.n[0], ny = a.n[1] + b.n[1] + c.n[1] + d.n[1], nz = a.n[2] + b.n[2] + c.n[2] + d.n[2];
        const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
        const front = nz > 0;
        const { dif, spec } = light(nx, -ny, nz); // screen y points down; the light's y is "up"
        const edge = Math.pow(1 - Math.abs(nz), 2.2); // grazing facets reflect more
        let fill;
        if (front) {
          // near wall: clear in the middle, reflective at grazing angles, with a hard specular streak
          const al = 0.03 + edge * 0.3 + spec * 0.7;
          const t = 0.3 + 0.7 * dif;
          fill = `rgba(255,${Math.round(214 + 41 * t)},${Math.round(232 + 23 * t)},${Math.min(0.9, al).toFixed(3)})`;
        } else {
          // the far wall, seen through the near one: tinted sunrise pink, shaded by the light
          const t = 0.3 + 0.7 * dif;
          const [R0, G0, B0] = core ? [255, 196, 226] : [255, 128, 190];
          fill = `rgba(${Math.round(R0 * t + (1 - t) * 150)},${Math.round(G0 * t)},${Math.round(B0 * t + (1 - t) * 70)},${(0.13 + edge * 0.22).toFixed(3)})`;
        }
        const area3 = (() => { const ux = c.x3 - a.x3, uy = c.y3 - a.y3, uz = c.z - a.z, vx = d.x3 - b.x3, vy = d.y3 - b.y3, vz = d.z - b.z;
          return Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; })();
        const area2 = Math.abs((c.X - a.X) * (d.Y - b.Y) - (d.X - b.X) * (c.Y - a.Y)) / 2;
        const vis = Math.min(1, area2 / (area3 * 0.35 || 1));
        if (vis < 0.04) continue;
        if (vis < 1) fill = fill.replace(/,([\d.]+)\)$/, (m0, al) => `,${(parseFloat(al) * vis).toFixed(3)})`);
        const P = new Path2D(); P.moveTo(a.X, a.Y); P.lineTo(b.X, b.Y); P.lineTo(c.X, c.Y); P.lineTo(d.X, d.Y); P.closePath();
        quads.push({ z: (a.z + b.z + c.z + d.z) / 4 + (front ? 0.01 : 0), P, fill });
      }
    }
    quads.sort((p, q) => p.z - q.z);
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
    ctx.lineWidth = 0.7; ctx.lineJoin = 'round';
    for (const t of quads) {
      while (bi < balls3.length && balls3[bi].z < t.z) { const u = balls3[bi++]; drawBall(u.b, u.q, u.r, u.b === hovered || u.b === pinned); ctx.lineWidth = 0.7; }
      ctx.fillStyle = t.fill; ctx.fill(t.P);
    }
    while (bi < balls3.length) { const u = balls3[bi++]; drawBall(u.b, u.q, u.r, u.b === hovered || u.b === pinned); }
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
