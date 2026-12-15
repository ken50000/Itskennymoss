/* Grass-covered name: mow it to reveal the letters.
   - Two canvases sit on the real <h1>: `under` draws the letters, `turf` draws grass in the shape of the letters.
   - Moving the pointer (or a finger) across the name erases the turf with a soft brush, so letters get clearer
     with each pass, and throws small cut-grass particles onto a third canvas that only animates while they fly.
   - The <h1> text stays real for screen readers and search. "Mow it for me" does the same thing from a keyboard.
   - Reduced motion or any failure: the canvases never start and the plain name shows. */
(() => {
  const h1 = document.querySelector('.name');
  if (!h1) return;
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fail = () => { root.classList.remove('js-grass', 'grass-pending'); };
  if (reduce || !('getContext' in document.createElement('canvas'))) { fail(); return; }

  const hero = h1.closest('.hero');
  const lines = [...h1.querySelectorAll('.name-line')];
  const autoBtn = document.querySelector('[data-mow-all]');
  const regrowBtn = document.querySelector('[data-regrow]');
  const hint = document.querySelector('.mow-hint');
  const status = document.querySelector('[data-mow-status]');

  const under = document.createElement('canvas');
  const turf = document.createElement('canvas');
  under.className = 'turf-under'; turf.className = 'turf';
  under.setAttribute('aria-hidden', 'true'); turf.setAttribute('aria-hidden', 'true');
  const hit = document.createElement('div');
  hit.className = 'name-hit'; hit.setAttribute('aria-hidden', 'true');
  h1.append(under, turf, hit);

  const fx = document.createElement('canvas');
  fx.className = 'fx-canvas'; fx.setAttribute('aria-hidden', 'true');
  hero.append(fx);

  const mower = document.createElement('div');
  mower.className = 'mower'; mower.setAttribute('aria-hidden', 'true');
  mower.innerHTML = `<svg viewBox="0 0 64 64"><g class="blade"><circle cx="32" cy="32" r="22" fill="#ff1f6b" stroke="#1d0a20" stroke-width="3"/>
    <path d="M32 12 L37 30 L32 32 Z M52 32 L34 37 L32 32 Z M32 52 L27 34 L32 32 Z M12 32 L30 27 L32 32 Z" fill="#ffe14d" stroke="#1d0a20" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="32" cy="32" r="5" fill="#1d0a20"/></g></svg>`;
  hero.append(mower);
  const bladeEl = mower.querySelector('.blade');

  const uctx = under.getContext('2d');
  const tctx = turf.getContext('2d');
  const fctx = fx.getContext('2d');

  let dpr = 1, W = 0, H = 0, padT = 0, padX = 0, fs = 100, brushR = 30;
  let brush = null;
  let grid = null, gw = 0, gh = 0, cell = 8, total = 0, remain = 0;
  let revealed = false, lastW = 0, built = false;
  const parts = [];
  let fxRunning = false, fxScale = 1;

  const rand = (a, b) => a + Math.random() * (b - a);

  function fontFor() {
    const cs = getComputedStyle(h1);
    return { size: parseFloat(cs.fontSize), family: cs.fontFamily, weight: cs.fontWeight, ls: parseFloat(cs.letterSpacing) || 0 };
  }

  // Where each line's text sits, in canvas (CSS px) coordinates.
  function layout(ctx, f) {
    const box = h1.getBoundingClientRect();
    ctx.font = `${f.weight} ${f.size}px ${f.family}`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${f.ls}px`;
    return lines.map((el) => {
      const r = el.getBoundingClientRect();
      const text = el.textContent.trim();
      const m = ctx.measureText(text);
      const a = m.fontBoundingBoxAscent ?? f.size * 0.9;
      const d = m.fontBoundingBoxDescent ?? f.size * 0.25;
      const pl = parseFloat(getComputedStyle(el).paddingLeft) || 0;
      return { text, x: r.left - box.left + padX + pl, y: r.top - box.top + padT + (r.height - (a + d)) / 2 + a };
    });
  }

  function build() {
    const f = fontFor();
    fs = f.size;
    const box = h1.getBoundingClientRect();
    if (!box.width) return false;
    padT = Math.round(fs * 0.3); padX = Math.round(fs * 0.12);
    W = Math.ceil(box.width + padX * 2); H = Math.ceil(box.height + padT + fs * 0.4);
    dpr = Math.min(devicePixelRatio || 1, 2);
    for (const c of [under, turf]) {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      c.style.width = W + 'px'; c.style.height = H + 'px';
      c.style.left = -padX + 'px'; c.style.top = -padT + 'px';
    }
    brushR = Math.max(16, fs * 0.17);

    // 1. Letters underneath: a polished chrome wire script, drawn as a tube in layers.
    uctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    uctx.clearRect(0, 0, W, H);
    const pos = layout(uctx, f);
    const tube = Math.max(2.5, fs * 0.045);
    uctx.lineJoin = 'round'; uctx.lineCap = 'round';
    const pass = (style, width, dx = 0, dy = 0) => {
      uctx.strokeStyle = style; uctx.fillStyle = style; uctx.lineWidth = width;
      pos.forEach((p) => { uctx.fillText(p.text, p.x + dx, p.y + dy); uctx.strokeText(p.text, p.x + dx, p.y + dy); });
    };
    // soft drop shadow, so the silver reads on the bright sky
    uctx.shadowColor = 'rgba(60, 8, 50, 0.55)'; uctx.shadowBlur = fs * 0.05; uctx.shadowOffsetY = fs * 0.025;
    pass('#3d4250', tube * 1.15);
    uctx.shadowColor = 'transparent'; uctx.shadowBlur = 0; uctx.shadowOffsetY = 0;
    // chrome body: a reflected horizon across each line
    const chrome = (p) => {
      const g = uctx.createLinearGradient(0, p.y - fs * 0.75, 0, p.y + fs * 0.25);
      g.addColorStop(0, '#ffffff'); g.addColorStop(0.36, '#c6ccd6'); g.addColorStop(0.5, '#4f5666');
      g.addColorStop(0.57, '#8e95a3'); g.addColorStop(0.8, '#e3e6ec'); g.addColorStop(1, '#6a7180');
      return g;
    };
    pos.forEach((p) => {
      uctx.strokeStyle = chrome(p); uctx.fillStyle = uctx.strokeStyle; uctx.lineWidth = tube * 0.78;
      uctx.fillText(p.text, p.x, p.y); uctx.strokeText(p.text, p.x, p.y);
    });
    // specular highlights, up and to the left
    pass('rgba(255,255,255,0.55)', tube * 0.34, -tube * 0.14, -tube * 0.16);
    uctx.lineWidth = Math.max(0.8, tube * 0.1); uctx.strokeStyle = '#fff';
    pos.forEach((p) => uctx.strokeText(p.text, p.x - tube * 0.2, p.y - tube * 0.22));
    // a faint sunrise reflection
    uctx.globalCompositeOperation = 'source-atop';
    const sheen = uctx.createLinearGradient(0, 0, W, 0);
    sheen.addColorStop(0, 'rgba(255,225,77,0.08)'); sheen.addColorStop(0.5, 'rgba(255,122,26,0.04)'); sheen.addColorStop(1, 'rgba(255,61,139,0.08)');
    uctx.fillStyle = sheen; uctx.fillRect(0, 0, W, H);
    uctx.globalCompositeOperation = 'source-over';

    // 2. The turf edge: a band along each letter's outline. Grass grows from it as a fringe,
    //    so the letters stay crisp and readable while the grass is still on them.
    const shape = document.createElement('canvas');
    shape.width = W; shape.height = H;
    const sctx = shape.getContext('2d', { willReadFrequently: true });
    layout(sctx, f);
    sctx.strokeStyle = '#fff'; sctx.lineJoin = 'round'; sctx.lineWidth = tube * 2.3;
    pos.forEach((p) => sctx.strokeText(p.text, p.x, p.y));
    // keep the chrome tube itself clear: grass only grows around it
    const clearCore = (ctx) => {
      ctx.globalCompositeOperation = 'destination-out'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.lineWidth = tube * 0.95; ctx.fillStyle = ctx.strokeStyle = '#000';
      pos.forEach((p) => { ctx.fillText(p.text, p.x, p.y); ctx.strokeText(p.text, p.x, p.y); });
      ctx.globalCompositeOperation = 'source-over';
    };
    clearCore(sctx);
    const data = sctx.getImageData(0, 0, W, H).data;
    const inside = (x, y) => { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < W && y < H && data[(y * W + x) * 4 + 3] > 128; };

    // Coverage grid: how much grass is left in each cell. Drives particles and the "all mowed" moment.
    cell = Math.max(5, Math.round(fs * 0.04));
    gw = Math.ceil(W / cell); gh = Math.ceil(H / cell);
    grid = new Float32Array(gw * gh); total = 0;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
      if (inside(i * cell + cell / 2, j * cell + cell / 2)) { grid[j * gw + i] = 1; total++; }
    }
    remain = total;

    // 3. Paint the turf.
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, W, H);
    tctx.globalAlpha = 1;
    // a thin turf edge along the outline
    const base = tctx.createLinearGradient(0, padT, 0, H);
    base.addColorStop(0, '#3fd14a'); base.addColorStop(1, '#128a2c');
    tctx.drawImage(shape, 0, 0, W, H);
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = base; tctx.fillRect(0, 0, W, H);
    tctx.globalCompositeOperation = 'source-over';

    // blades, back to front
    const sp = Math.max(1.6, fs * 0.012);
    const blades = [];
    for (let y = 0; y < H; y += sp) for (let x = 0; x < W; x += sp) {
      const px = x + rand(-sp, sp) * 0.5, py = y + rand(-sp, sp) * 0.5;
      if (inside(px, py)) blades.push([px, py]);
    }
    blades.sort((a, b) => a[1] - b[1]);
    const lean = rand(-0.15, 0.15);
    for (const [x, y] of blades) {
      const L = fs * rand(0.018, 0.04);
      const w = fs * rand(0.006, 0.012);
      const a = lean + rand(-0.38, 0.38);
      const tx = x + Math.sin(a) * L, ty = y - Math.cos(a) * L;
      const cx = x + Math.sin(a) * L * 0.35 + rand(-1, 1), cy = y - L * 0.55;
      const h = rand(98, 132), s = rand(58, 82), l = rand(30, 56);
      tctx.fillStyle = `hsl(${h} ${s}% ${l}%)`;
      tctx.beginPath();
      tctx.moveTo(x - w / 2, y);
      tctx.quadraticCurveTo(cx - w * 0.3, cy, tx, ty);
      tctx.quadraticCurveTo(cx + w * 0.3, cy, x + w / 2, y);
      tctx.fill();
      if (Math.random() < 0.22) { // sunlit edge
        tctx.strokeStyle = `hsl(${rand(70, 92)} 90% ${rand(62, 74)}% / 0.8)`;
        tctx.lineWidth = Math.max(0.6, w * 0.25);
        tctx.beginPath(); tctx.moveTo(x, y - L * 0.2); tctx.quadraticCurveTo(cx, cy, tx, ty); tctx.stroke();
      }
    }
    // a few tiny flowers, in the sunrise colors
    const fl = Math.max(6, Math.round(blades.length * 0.003));
    for (let k = 0; k < fl; k++) {
      const [x, y] = blades[(Math.random() * blades.length) | 0];
      const r = fs * rand(0.009, 0.014);
      tctx.fillStyle = ['#ff3d8b', '#ffe14d', '#fff', '#ff7a1a'][k % 4];
      for (let p = 0; p < 5; p++) {
        const an = (p / 5) * Math.PI * 2;
        tctx.beginPath(); tctx.arc(x + Math.cos(an) * r, y - fs * 0.05 + Math.sin(an) * r, r * 0.8, 0, 7); tctx.fill();
      }
      tctx.fillStyle = '#ffb800'; tctx.beginPath(); tctx.arc(x, y - fs * 0.05, r * 0.6, 0, 7); tctx.fill();
    }
    layout(tctx, f); clearCore(tctx);

    // Soft, slightly ragged brush for cutting.
    const br = Math.ceil(brushR * dpr);
    brush = document.createElement('canvas');
    brush.width = brush.height = br * 2;
    const bctx = brush.getContext('2d');
    const rg = bctx.createRadialGradient(br, br, 0, br, br, br);
    rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(0.55, 'rgba(0,0,0,0.9)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
    bctx.fillStyle = rg; bctx.beginPath(); bctx.arc(br, br, br, 0, 7); bctx.fill();

    turf.style.opacity = '';
    sizeFx();
    built = true;
    return true;
  }

  function sizeFx() {
    const r = hero.getBoundingClientRect();
    fxScale = Math.min(devicePixelRatio || 1, 1.5);
    fx.width = Math.round(r.width * fxScale); fx.height = Math.round(r.height * fxScale);
  }

  // ---- Cutting ----
  let last = null;
  function toLocal(e) {
    const r = turf.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  function stamp(x, y, vx, vy) {
    if (!built || revealed) return;
    tctx.save();
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.globalCompositeOperation = 'destination-out';
    tctx.globalAlpha = 0.62; // two passes clear it fully: letters get clearer as you go
    tctx.drawImage(brush, x * dpr - brush.width / 2, y * dpr - brush.height / 2);
    tctx.restore();

    // update coverage, count what was cut
    let cut = 0;
    const r = brushR, i0 = Math.max(0, ((x - r) / cell) | 0), i1 = Math.min(gw - 1, ((x + r) / cell) | 0);
    const j0 = Math.max(0, ((y - r) / cell) | 0), j1 = Math.min(gh - 1, ((y + r) / cell) | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * gw + i, v = grid[k];
      if (!v) continue;
      const dx = i * cell + cell / 2 - x, dy = j * cell + cell / 2 - y, d = Math.sqrt(dx * dx + dy * dy) / r;
      if (d > 1) continue;
      const nv = Math.max(0, v - 0.62 * (d < 0.55 ? 1 : (1 - d) / 0.45));
      cut += v - nv; remain -= v - nv; grid[k] = nv;
    }
    if (cut > 0.05) spawn(x, y, vx, vy, Math.min(7, 1 + cut * 0.9));
    if (total && remain / total < 0.14) finishReveal();
  }
  function stroke(p, vx = 0, vy = 0) {
    if (!last) { last = p; stamp(p.x, p.y, vx, vy); return; }
    const dx = p.x - last.x, dy = p.y - last.y, dist = Math.hypot(dx, dy);
    const step = brushR * 0.35, n = Math.max(1, Math.ceil(dist / step));
    for (let s = 1; s <= n; s++) stamp(last.x + (dx * s) / n, last.y + (dy * s) / n, vx, vy);
    last = p;
  }

  // ---- Particles (cut grass) ----
  function spawn(x, y, vx, vy, n) {
    const tr = turf.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    const ox = tr.left - hr.left, oy = tr.top - hr.top;
    for (let k = 0; k < n && parts.length < 420; k++) {
      parts.push({
        x: ox + x + rand(-brushR, brushR) * 0.6, y: oy + y + rand(-brushR, brushR) * 0.4,
        vx: vx * 0.18 + rand(-2.6, 2.6), vy: vy * 0.12 - rand(2.5, 6.5),
        a: rand(0, 6.28), va: rand(-0.35, 0.35), len: fs * rand(0.025, 0.06), life: 1, decay: rand(0.012, 0.022),
        c: `hsl(${rand(92, 130)} ${rand(60, 85)}% ${rand(32, 62)}%)`,
      });
    }
    if (!fxRunning) { fxRunning = true; requestAnimationFrame(tick); }
  }
  function tick() {
    fctx.setTransform(fxScale, 0, 0, fxScale, 0, 0);
    fctx.clearRect(0, 0, fx.width, fx.height);
    fctx.lineCap = 'round';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va; p.life -= p.decay;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      fctx.globalAlpha = Math.min(1, p.life * 1.6);
      fctx.strokeStyle = p.c; fctx.lineWidth = Math.max(1.2, fs * 0.012);
      const cx = Math.cos(p.a) * p.len / 2, cy = Math.sin(p.a) * p.len / 2;
      fctx.beginPath(); fctx.moveTo(p.x - cx, p.y - cy); fctx.lineTo(p.x + cx, p.y + cy); fctx.stroke();
    }
    fctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(tick);
    else { fxRunning = false; fctx.clearRect(0, 0, fx.width, fx.height); }
  }

  // ---- Fully mowed ----
  function finishReveal() {
    if (revealed) return;
    revealed = true;
    turf.style.transition = 'opacity 0.7s ease';
    turf.style.opacity = '0';
    // a last burst along the name
    const cx = W / 2;
    for (let k = 0; k < 6; k++) spawn(rand(0, W), rand(padT, H), rand(-12, 12), -6, 6);
    if (autoBtn) autoBtn.hidden = true;
    if (regrowBtn) regrowBtn.hidden = false;
    if (hint) hint.hidden = true;
    if (status) status.textContent = 'The name is revealed.';
    mower.classList.remove('is-on');
    void cx;
  }
  function regrow() {
    revealed = false;
    turf.style.transition = 'none';
    build();
    turf.style.animation = 'none'; void turf.offsetWidth; turf.style.animation = 'grow-grass 1.2s cubic-bezier(0.16,1,0.3,1) both';
    if (autoBtn) autoBtn.hidden = false;
    if (regrowBtn) regrowBtn.hidden = true;
    if (status) status.textContent = 'The grass grew back.';
  }

  // ---- Automatic mowing (button, and a short teaser after the sunrise) ----
  let autoRun = 0;
  function autoMow(path, ms, done) {
    const id = ++autoRun;
    let t0 = 0; last = null;
    const pts = path;
    const total = pts.length - 1;
    const step = (now) => {
      if (id !== autoRun) return;
      if (!t0) t0 = now;
      const t = Math.min(1, (now - t0) / ms);
      const f = t * total, i = Math.min(total - 1, f | 0), u = f - i;
      const p = { x: pts[i].x + (pts[i + 1].x - pts[i].x) * u, y: pts[i].y + (pts[i + 1].y - pts[i].y) * u };
      const vx = (pts[i + 1].x - pts[i].x) * 0.08, vy = (pts[i + 1].y - pts[i].y) * 0.08;
      stroke(p, vx, vy);
      moveMower(p, true);
      if (t < 1 && !revealed) requestAnimationFrame(step);
      else { last = null; mower.classList.remove('is-on'); if (done) done(); }
    };
    requestAnimationFrame(step);
  }
  function zigzag() {
    const rows = lines.length * 3, pts = [];
    for (let r = 0; r < rows; r++) {
      const y = padT + ((H - padT) * (r + 0.5)) / rows;
      const a = { x: padX * 0.5, y }, b = { x: W - padX * 0.5, y };
      pts.push(...(r % 2 ? [b, a] : [a, b]));
    }
    return pts;
  }
  function teaser() {
    if (revealed || !built) return;
    const y = padT + (H - padT) * 0.3, x0 = padX + fs * 0.05;
    const pts = [];
    for (let k = 0; k <= 12; k++) pts.push({ x: x0 + k * fs * 0.075, y: y + Math.sin(k * 0.9) * fs * 0.18 });
    autoMow(pts, 1100);
  }

  // ---- Mower cursor ----
  function moveMower(p, on) {
    const tr = turf.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    mower.style.transform = `translate(${tr.left - hr.left + p.x}px, ${tr.top - hr.top + p.y}px)`;
    mower.classList.toggle('is-on', !!on && !revealed);
    bladeEl.style.transformOrigin = '32px 32px';
    bladeEl.style.transform = `rotate(${(performance.now() * 0.9) % 360}deg)`;
  }

  // ---- Input ----
  let lastT = 0, lastP = null;
  hit.addEventListener('pointermove', (e) => {
    if (revealed || !built) return;
    if (e.pointerType !== 'mouse' && e.buttons === 0 && e.pressure === 0) return;
    autoRun++; // a visitor takes over from any automatic mowing
    const p = toLocal(e);
    const now = performance.now();
    const vx = lastP ? (p.x - lastP.x) / Math.max(8, now - lastT) * 16 : 0;
    const vy = lastP ? (p.y - lastP.y) / Math.max(8, now - lastT) * 16 : 0;
    lastP = p; lastT = now;
    stroke(p, vx, vy);
    moveMower(p, true);
  });
  hit.addEventListener('pointerdown', (e) => { last = null; lastP = null; const p = toLocal(e); stroke(p); moveMower(p, true); });
  hit.addEventListener('pointerleave', () => { last = null; lastP = null; mower.classList.remove('is-on'); });
  hit.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') { last = null; mower.classList.remove('is-on'); } });
  hit.addEventListener('pointercancel', () => { last = null; mower.classList.remove('is-on'); });

  if (autoBtn) autoBtn.addEventListener('click', () => { if (status) status.textContent = 'Mowing the name.'; autoMow(zigzag(), 2400, finishReveal); });
  if (regrowBtn) regrowBtn.addEventListener('click', regrow);

  // Rebuild when the width changes (not on mobile toolbar height changes).
  let rt;
  addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (innerWidth === lastW) { sizeFx(); return; }
      lastW = innerWidth;
      const was = revealed;
      build();
      if (was) { revealed = true; turf.style.opacity = '0'; }
    }, 180);
  });

  // ---- Start once the display font is ready ----
  const fontReady = document.fonts && document.fonts.load
    ? Promise.race([document.fonts.load(`400 100px "Sacramento"`), new Promise((r) => setTimeout(r, 2500))])
    : Promise.resolve();
  fontReady.then(() => {
    try {
      lastW = innerWidth;
      root.classList.add('js-grass');
      if (!build()) throw new Error('no size');
      root.classList.remove('grass-pending');
      const intro = () => setTimeout(teaser, 900);
      if (root.classList.contains('intro-0') || root.classList.contains('intro-1') || root.classList.contains('intro-2')) {
        addEventListener('sunrise:done', intro, { once: true });
      } else intro();
    } catch (err) {
      fail();
    }
  });
})();
