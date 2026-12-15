/* Résumé: a crumpled sheet of paper unballs into the résumé.
   The sheet is a mesh of triangles in 3D, drawn on a 2D canvas and shaded by a light from the upper left,
   so every crease catches light or falls into shadow. Skippable; never runs with reduced motion. */
(() => {
  const root = document.documentElement;
  const steps = [...document.querySelectorAll('.r-step')];
  const skipBtn = document.querySelector('.unball-skip');
  const replayBtn = document.querySelector('[data-replay-unball]');
  const printBtn = document.querySelector('[data-print]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  printBtn?.addEventListener('click', () => window.print());
  if (replayBtn && !reduce) replayBtn.hidden = false;

  const canvas = document.querySelector('.unball-canvas');
  const ctx = canvas?.getContext('2d');

  // ---- Paper mesh ----
  const COLS = 22;
  let ROWS = 28;
  let mesh = null;
  function buildMesh() {
    const r = (() => { let s = (Math.random() * 1e9) | 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); })();
    // Creases: straight folds across the sheet. Each vertex rises or sinks with its distance to each fold (a tent),
    // which is what makes crumpled paper look faceted rather than lumpy.
    const folds = Array.from({ length: 16 }, () => {
      const a = r() * Math.PI, px = r(), py = r();
      return { nx: Math.cos(a), ny: Math.sin(a), c: -(Math.cos(a) * px + Math.sin(a) * py), amp: (r() - 0.5) * 0.9 };
    });
    const verts = [];
    for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++) {
      const u = i / COLS, v = j / ROWS;
      let cz = 0, cx = 0, cy = 0;
      for (const f of folds) {
        const d = f.nx * u + f.ny * v + f.c;
        cz += f.amp * (0.35 - Math.abs(d));
        cx += f.nx * f.amp * 0.08 * Math.sign(d);
        cy += f.ny * f.amp * 0.08 * Math.sign(d);
      }
      verts.push({ u, v, cz, cx, cy, n: r(), jx: r() - 0.5, jy: r() - 0.5, jz: r() - 0.5 });
    }
    const tris = [];
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
      const a = j * (COLS + 1) + i, b = a + 1, c = a + COLS + 1, d = c + 1;
      if ((i + j) % 2) { tris.push([a, b, d], [a, d, c]); } else { tris.push([a, b, c], [b, d, c]); }
    }
    mesh = { verts, tris, P: new Float32Array(verts.length * 3) };
  }

  let W = 0, H = 0, dpr = 1;
  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const clamp = (x) => Math.max(0, Math.min(1, x));

  // Light comes from the upper left, toward the page.
  const L = (() => { const v = [-0.45, -0.6, -0.66]; const m = Math.hypot(...v); return v.map((x) => x / m); })();

  function draw(t) {
    // t in ms since start.
    // The sheet opens to exactly where the real résumé sits, so the two become one.
    const sheetW = target.width, sheetH = target.height;
    const R = Math.min(W, H) * 0.13;
    // Phases: drop in (0–600), wobble (600–850), unfold (850–2450), settle (2450–2800).
    const drop = clamp(t / 600), unf = easeSine(clamp((t - 800) / 1600)), iron = easeSine(clamp((t - 1000) / 1450));
    const bounce = drop < 1 ? (1 - ease(drop)) : 0;
    const wob = t > 600 && t < 1000 ? Math.sin((t - 600) / 400 * Math.PI * 3) * (1 - (t - 600) / 400) : 0;
    const bx0 = W / 2, by0 = H / 2 - bounce * H * 0.6 + (drop < 1 ? Math.sin(drop * Math.PI) * -20 : 0);
    const tx = target.left + sheetW / 2, ty = target.top + sheetH / 2;
    const cx = bx0 + (tx - bx0) * unf, cy = by0 + (ty - by0) * unf;
    if (bg) bg.style.opacity = (1 - easeSine(clamp((unf - 0.35) / 0.55))).toFixed(3);
    const rotY = (1 - unf) * 2.2 + t / 1000 * (1 - unf) * 0.8 + wob * 0.15;
    const rotX = (1 - unf) * 0.7 + wob * 0.1;
    const squash = drop > 0.82 && drop < 1 ? 1 - Math.sin((drop - 0.82) / 0.18 * Math.PI) * 0.12 : 1;
    const crumple = (1 - iron);

    const { verts, tris, P } = mesh;
    const sy = Math.sin(rotY), cyR = Math.cos(rotY), sx = Math.sin(rotX), cxR = Math.cos(rotX);
    const f = 1400;
    for (let k = 0; k < verts.length; k++) {
      const p = verts[k];
      // Ball: the sheet wrapped onto a lumpy sphere.
      const lon = (p.u - 0.5) * Math.PI * 2.1, lat = (p.v - 0.5) * Math.PI * 0.96;
      const rr = R * (1 + 0.38 * p.cz + 0.14 * (p.n - 0.5));
      const bx = rr * Math.cos(lat) * Math.sin(lon) + p.jx * R * 0.22, by = rr * Math.sin(lat) * 0.92 + p.jy * R * 0.22, bz = -rr * Math.cos(lat) * Math.cos(lon) + p.jz * R * 0.22;
      // Flat: the sheet, still creased until it's ironed out.
      const fx = (p.u - 0.5 + p.cx * crumple) * sheetW, fy = (p.v - 0.5 + p.cy * crumple) * sheetH, fz = p.cz * crumple * sheetW * 0.12;
      let x = bx + (fx - bx) * unf, y = (by + (fy - by) * unf) * squash, z = bz + (fz - bz) * unf;
      // Rotate (Y then X).
      let x1 = x * cyR + z * sy, z1 = -x * sy + z * cyR;
      let y1 = y * cxR - z1 * sx, z2 = y * sx + z1 * cxR;
      const s = f / (f + z2);
      P[k * 3] = cx + x1 * s; P[k * 3 + 1] = cy + y1 * s; P[k * 3 + 2] = z2;
    }

    ctx.clearRect(0, 0, W, H);
    // Soft contact shadow on the "table".
    const shW = (R * 1.3) * (1 - unf), ground = by0 + R * 1.1;
    const lift = bounce;
    ctx.save();
    ctx.globalAlpha = Math.max(0, (0.32 - lift * 0.25) * (1 - unf * 1.6));
    ctx.fillStyle = '#6e1257';
    ctx.filter = 'blur(18px)';
    ctx.beginPath(); ctx.ellipse(W / 2, ground + 10, shW * (1 - lift * 0.5), 18 + unf * 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Painter's order: far triangles first.
    const order = tris.map((tr, i) => [i, P[tr[0] * 3 + 2] + P[tr[1] * 3 + 2] + P[tr[2] * 3 + 2]]).sort((a, b) => b[1] - a[1]);
    ctx.lineJoin = 'round'; ctx.lineWidth = 0.8;
    for (const [i] of order) {
      const [a, b, c] = tris[i];
      const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
      const bx = P[b * 3], by = P[b * 3 + 1], bz = P[b * 3 + 2];
      const qx = P[c * 3], qy = P[c * 3 + 1], qz = P[c * 3 + 2];
      // Normal in screen-ish space.
      const ux = bx - ax, uy = by - ay, uz = (bz - az) * 0.9, vx = qx - ax, vy = qy - ay, vz = (qz - az) * 0.9;
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
      const back = nz > 0; // facing away: the paper's other side, a touch darker
      const dot = Math.abs(nx * L[0] + ny * L[1] + nz * L[2]);
      let li = 0.6 + 0.45 * Math.pow(dot, 1.3) - (back ? 0.06 : 0);
      li = Math.min(1, li + iron * unf * (1 - li)); // flattening evens the light
      const rC = Math.min(255, Math.round(255 * li)), gC = Math.min(255, Math.round(250 * li)), bC = Math.min(255, Math.round(242 * li - (1 - li) * 30));
      const col = `rgb(${rC},${gC},${bC})`;
      ctx.fillStyle = col; ctx.strokeStyle = col;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(qx, qy); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // Once flat, the sunrise stripe of the real résumé shows up on the sheet's top edge.
    if (unf > 0.92) {
      const k = (unf - 0.92) / 0.08;
      const x0 = P[0], y0 = P[1], x1 = P[COLS * 3], y1 = P[COLS * 3 + 1];
      const g = ctx.createLinearGradient(x0, 0, x1, 0);
      g.addColorStop(0, '#ffe14d'); g.addColorStop(0.45, '#ff7a1a'); g.addColorStop(0.75, '#ff3d8b'); g.addColorStop(1, '#d4148f');
      ctx.globalAlpha = k; ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y1 + 7); ctx.lineTo(x0, y0 + 7); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // ---- One continuous timeline ----
  // drop (0–600) → unfold toward the résumé's spot (800–2500) → as it flattens, the sheet dissolves
  // into the real résumé underneath while the name, title and sections write in (2150–3100).
  const bg = document.querySelector('.unball-bg');
  let target = { left: 0, top: 0, width: 600, height: 800 };
  let revealed = false, raf = 0, t0 = 0, timers = [];
  const FADE0 = 2420, FADE1 = 2900, DUR = 2950;
  function showSteps(delay0) {
    steps.forEach((el, i) => timers.push(setTimeout(() => el.classList.add('is-shown'), delay0 + i * 120)));
  }
  let sentLanded = false;
  const landed = () => { if (!sentLanded) { sentLanded = true; dispatchEvent(new Event('unball:landed')); } };
  function finish() {
    if (revealed) return; revealed = true;
    landed();
    cancelAnimationFrame(raf);
    root.classList.add('unball-done', 'unball-land');
    steps.forEach((el) => el.classList.add('is-shown'));
    setTimeout(() => {
      root.classList.remove('unball-on', 'unball-done', 'unball-land');
      steps.forEach((el) => el.classList.remove('is-shown'));
      if (canvas) canvas.style.opacity = ''; if (bg) bg.style.opacity = '';
    }, 700);
    removeEventListener('keydown', onKey); removeEventListener('wheel', skip); removeEventListener('touchmove', skip);
  }
  let stepped = false;
  function frame(now) {
    if (!t0) t0 = now;
    const t = now - t0;
    draw(Math.min(t, DUR));
    if (t >= FADE0 && !stepped) { stepped = true; root.classList.add('unball-land'); showSteps(0); landed(); }
    canvas.style.opacity = (1 - clamp((t - FADE0) / (FADE1 - FADE0))).toFixed(3);
    if (t < DUR + 500) raf = requestAnimationFrame(frame);
    else finish();
  }
  function skip() { timers.forEach(clearTimeout); finish(); }
  function onKey(e) { if (e.key === 'Tab' || e.key === 'Shift') return; skip(); }

  function play() {
    if (!ctx || reduce) { finish(); return; }
    revealed = false; stepped = false; t0 = 0; timers.forEach(clearTimeout); timers = [];
    root.classList.remove('unball-done', 'unball-land');
    root.classList.add('unball-on');
    steps.forEach((el) => el.classList.remove('is-shown'));
    scrollTo(0, 0);
    size();
    const paper = document.querySelector('[data-paper]');
    const r = paper.getBoundingClientRect();
    // Only the part of the résumé on screen needs a sheet; the rest of it continues below the fold.
    target = { left: r.left, top: r.top, width: r.width, height: Math.max(200, Math.min(r.height, innerHeight - r.top + 40)) };
    ROWS = Math.max(12, Math.min(80, Math.round(COLS * r.height / r.width)));
    buildMesh();
    canvas.style.opacity = '1'; if (bg) bg.style.opacity = '1';
    addEventListener('keydown', onKey); addEventListener('wheel', skip, { passive: true }); addEventListener('touchmove', skip, { passive: true });
    raf = requestAnimationFrame(frame);
  }

  skipBtn?.addEventListener('click', skip);
  canvas?.addEventListener('pointerdown', skip);
  addEventListener('resize', () => { if (root.classList.contains('unball-on')) size(); });
  replayBtn?.addEventListener('click', () => { play(); skipBtn?.focus(); });

  if (root.classList.contains('unball-on')) play();
})();
