// Builds the static site from src/. Run from the repo root:  node src/build.mjs
// Writes index.html, resume/index.html, work/<slug>/index.html and 404.html at the repo root,
// which GitHub Pages serves as-is. No dependencies.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, projects as allProjects, experience, skills } from './content.mjs';
// `hidden: true` keeps a project off the carousel and out of prev/next until it's ready. Its page still builds, so old links work.
const projects = allProjects.filter((p) => !p.hidden);
import { resume, vortexSkills } from './resume.mjs';
import { aboutPage } from './about.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const sizes = JSON.parse(readFileSync(join(ROOT, 'src/image-sizes.json'), 'utf8'));
const V = Date.now().toString(36); // cache-buster for CSS/JS
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
const missing = '<span class="cine-missing">To be added</span>';
// Kennedy chose (2026-12-16) to hide unfinished spots until she sends the details: missing images, "To be added"
// notes and unconfirmed facts are left out of the pages instead of shown as placeholders. Set false to show them again.
const HIDE_GAPS = true;
const write = (rel, html) => { const p = join(ROOT, rel); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, html); };

const img = (rel, src, alt, { cls = '', lazy = true, sm = false } = {}) => {
  const key = sm && sizes[`${src}-sm`] ? `${src}-sm` : src;
  const [w, h] = sizes[key] || [];
  return `<img src="${rel}assets/img/${key}.webp" alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ''}${cls ? ` class="${cls}"` : ''}${lazy ? ' loading="lazy"' : ''} decoding="async">`;
};

// ---------- Icons ----------
const icon = {
  arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
  pointer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4l7 17 2.5-7.5L21 11z"/></svg>',
};
const marks = {
  receipt: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><path d="M14 6h36v52l-6-4-6 4-6-4-6 4-6-4-6 4z"/><path d="M22 20h20M22 30h20M22 40h12" stroke-linecap="round"/></svg>',
  sun: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M18 34a14 14 0 0 1 28 0"/><path d="M32 8v8M15 14l5 6M49 14l-5 6M6 28h8M50 28h8"/><circle cx="32" cy="44" r="6"/><path d="M22 56v-4h20v4"/></svg>',
  form: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="6" width="40" height="52" rx="3"/><path d="M20 18h24M20 28h24M20 38h12"/><path d="M36 46l5 5 9-10"/></svg>',
  lock: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4"><rect x="12" y="28" width="40" height="30" rx="3"/><path d="M20 28V20a12 12 0 0 1 24 0v8"/><path d="M32 40v8" stroke-linecap="round"/></svg>',
};

// ---------- Shell ----------
const favicon = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="g" cx="50%" cy="70%"><stop offset="0" stop-color="#ffe14d"/><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ff1f6b"/></radialGradient></defs><circle cx="32" cy="32" r="30" fill="url(#g)"/><rect x="0" y="38" width="64" height="26" fill="#1d0a20"/></svg>')}`;

function head({ title, description, rel, css = [], home = false, path = '' }) {
  const full = title ? `${title} · ${site.name}` : `${site.name} · ${site.role}`;
  // Runs before paint: choose the sunrise state so nothing flashes.
  const boot = home
    ? `(function(){var d=document.documentElement;d.classList.add('js');if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('grass-pending');setTimeout(function(){d.classList.remove('grass-pending')},4000);try{var n=performance.getEntriesByType('navigation')[0],t=n&&n.type,r=document.referrer,inside=r&&new URL(r).origin===location.origin;if(t==='reload'||(t!=='back_forward'&&!inside))d.classList.add('intro-0')}catch(e){d.classList.add('intro-0')}})();`
    : `document.documentElement.classList.add('js');`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description || site.description)}">
<meta name="theme-color" content="#ff3d8b">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(description || site.description)}">
<meta property="og:type" content="website">
<meta property="og:image" content="https://ken50000.github.io/Itskennymoss/assets/img/og.jpg">
<link rel="icon" href="${favicon}">
<link rel="preload" href="${rel}assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}assets/css/main.css?v=${V}">
${css.map((c) => `<link rel="stylesheet" href="${rel}assets/css/${c}.css?v=${V}">`).join('\n')}
<script>${boot}</script>
</head>`;
}

function nav(rel, current) {
  const home = current === 'home';
  const h = home ? '' : `${rel}`;
  const link = (label, href, section, cur) =>
    `<li><a href="${href}"${section && home ? ` data-section="${section}"` : ''}${cur ? ' aria-current="page"' : ''}>${label}</a></li>`;
  return `<a class="skip-link" href="#main">Skip to content</a>
<header class="site-nav" role="banner">
  <a class="brand" href="${rel || './'}" aria-label="${site.name}, home"><span class="brand-mark" aria-hidden="true"></span><span class="brand-name">${site.name}</span></a>
  <nav aria-label="Main">
    <ul class="nav-links">
      ${link('Work', `${h}#work`, 'work', current === 'work')}
      ${link('About', `${rel}about/`, null, current === 'about')}
      ${link('Résumé', `${rel}resume/`, null, current === 'resume')}
      ${link('Contact', home ? '#contact' : '#contact', 'contact')}
    </ul>
  </nav>
</header>`;
}

function footer(rel, { home = false } = {}) {
  return `<footer class="site-footer on-dark">
  <div class="container">
    <p style="margin:0">© ${new Date().getFullYear()} ${site.name}. Designed around a sunrise.</p>
    <ul>
      <li><a href="mailto:${site.email}">Email</a></li>
      <li><a href="${site.linkedin}" rel="noopener">LinkedIn</a></li>
      <li><a href="${rel}resume/">Résumé</a></li>
      ${home ? '<li><button type="button" class="replay-btn" data-replay-sunrise>Replay the sunrise</button></li>' : ''}
    </ul>
  </div>
</footer>
<div class="grain" aria-hidden="true"></div>`;
}

const scripts = (rel, list) => list.map((s) => `<script src="${rel}assets/js/${s}.js?v=${V}" defer></script>`).join('\n');

// ---------- Shared bits ----------
const orbs = (n = 4) => Array.from({ length: n }, (_, i) => `<span class="orb o${i + 1}"></span>`).join('');

function contactStrip(rel) {
  return `<section class="case-contact" id="contact" aria-label="Contact">
  <p>Want to talk about this project? <span class="serif">Say hello.</span></p>
  <a class="btn" href="mailto:${site.email}"><span>${site.email}</span><span class="arrow">${icon.arrow}</span></a>
</section>`;
}

// ---------- Home ----------
function card(p, i, rel) {
  const vars = `--c:${p.colors.c};--c2:${p.colors.c2}`;
  const media = p.cover
    ? img(rel, p.cover.src, p.cover.alt, { sm: true })
    : `<div class="poster" aria-hidden="true"><div class="poster-word">${esc(p.title.split(' ')[0])}<span class="serif">${esc(p.title.split(' ').slice(1).join(' ') || 'case study')}</span></div></div>${HIDE_GAPS ? '' : '<span class="poster-note">Screens to be added</span>'}`;
  const badge = p.mode === 'locked'
    ? `<span class="card-badge">${icon.lock}NDA · Passcode</span>`
    : p.mode === 'open' ? `<span class="card-badge">${icon.play}Prototype video</span>` : '';
  return `<li>
  <a class="card" href="${rel}work/${p.slug}/" style="${vars}" draggable="false">
    <div class="card-media">
      ${media}
      <span class="card-num" aria-hidden="true">${pad(i + 1)} / ${pad(projects.length)}</span>
      ${badge}
      <span class="card-glare" aria-hidden="true"></span>
      <ul class="card-hover" aria-hidden="true">${p.hover.map((t, k) => `<li style="--i:${k}">${esc(t)}</li>`).join('')}</ul>
    </div>
    <div class="card-body">
      <p class="mono card-cat">${esc(p.category)}</p>
      <h3 class="card-title">${esc(p.title)}</h3>
      <p class="card-sum">${esc(p.summary)}</p>
      <span class="card-cta">Open case study <span class="arrow">${icon.arrow}</span></span>
    </div>
  </a>
</li>`;
}

function homePage() {
  const rel = '';
  const bandWords = ['UX design', 'User research', 'Prototyping', 'Design systems', 'Visual QA', 'Usability testing', 'Information architecture', 'Skateboarding'];
  const band = bandWords.map((w) => `${w} <i>✺</i>`).join(' ');
  return `${head({ rel, css: [], home: true })}
<body>
${nav(rel, 'home')}
<div class="intro-ui" aria-live="polite"><span class="mono">Sunrise</span><button type="button" class="intro-skip">Skip intro</button></div>
<p class="intro-caption" aria-hidden="true">Good morning.</p>
<main id="main">
  <section class="hero" id="top" aria-labelledby="hero-name">
    <div class="sky" aria-hidden="true">
      <div class="sky-day"></div>
      <div class="sky-night"></div>
      <div class="sky-dawn"></div>
      <div class="sky-rise"></div>
      <div class="stars"></div>
      <div class="horizon-glow"></div>
      <div class="sun-layer" data-speed="-0.25" style="position:absolute;inset:0"><div class="rays"></div><div class="sun"></div></div>
      <div class="clouds" data-speed="-0.12" style="position:absolute;inset:0"><span class="cloud c1"></span><span class="cloud c2"></span><span class="cloud c3"></span></div>
      <div class="bloom"></div>
      <div class="orbs" data-speed="0.18" style="position:absolute;inset:0">${orbs(4)}</div>
      <div class="hills" data-speed="0.06">
        <svg viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true">
          <path class="hill-back" d="M0 170 C 180 90 320 120 480 150 S 820 60 1000 120 S 1300 110 1440 80 V300 H0Z"/>
          <path class="hill-mid" d="M0 220 C 160 170 330 200 520 190 S 860 150 1060 200 S 1320 170 1440 190 V300 H0Z"/>
          <path class="hill-front" d="M0 262 C 240 240 420 270 720 258 S 1200 238 1440 256 V300 H0Z"/>
        </svg>
      </div>
    </div>
    <div class="hero-inner container">
      <p class="hero-kicker mono"><span class="dot" aria-hidden="true"></span>Portfolio · ${esc(site.location)}</p>
      <h1 class="name" id="hero-name" tabindex="-1"><span class="name-text"><span class="name-line">Kennedy</span> <span class="name-line">Campbell</span></span></h1>
      <div class="hero-row">
        <p class="hero-role">UX <span class="serif">Designer</span></p>
        <div class="hero-intro glass">
          <p class="lead">${esc(site.intro)}</p>
          <p class="sub">${esc(site.introSub)}</p>
          <div class="hero-tools">
            <span class="mow-hint">${icon.pointer}<span class="hint-mouse">Move across the grass to mow my name</span><span class="hint-touch">Swipe across the grass to mow my name</span></span>
            <button type="button" class="chip-btn" data-mow-all>Mow it for me</button>
            <button type="button" class="chip-btn" data-regrow hidden>Grow the grass back</button>
            <span class="visually-hidden" role="status" data-mow-status></span>
          </div>
        </div>
      </div>
    </div>
    <a class="scroll-cue" href="#work"><span class="mono">Explore the work</span><span class="pill" aria-hidden="true"></span></a>
  </section>

  <div class="band" aria-hidden="true"><div class="band-track"><span>${band}</span><span>${band}</span></div></div>

  <section class="work on-dark" id="work" aria-labelledby="work-title">
    <div class="container section-head">
      <div>
        <p class="eyebrow mono">Selected work · ${projects.length} projects</p>
        <h2 class="section-title" id="work-title"><span class="split-line"><span>Featured</span></span><span class="split-line"><span class="serif" style="--d:120ms">work</span></span></h2>
        <p class="work-lede reveal">Enterprise tools, consumer apps, class projects, and experiments. Drag, swipe, or use the arrows. NDA projects open with a passcode.</p>
      </div>
      <div class="carousel-controls">
        <span class="car-count" aria-hidden="true"><b>01</b> / ${pad(projects.length)}</span>
        <button type="button" class="car-btn" data-car-prev aria-label="Previous projects">${icon.left}</button>
        <button type="button" class="car-btn" data-car-next aria-label="Next projects">${icon.right}</button>
      </div>
    </div>
    <ul class="carousel" tabindex="0" aria-label="Projects. Use the left and right arrow keys to scroll.">
      ${projects.map((p, i) => card(p, i, rel)).join('\n')}
    </ul>
    <div class="container">
      <div class="car-progress" aria-hidden="true"><i></i></div>
    </div>
  </section>

  <section class="about" id="about" aria-labelledby="about-title">
    <div class="container about-grid">
      <div class="portrait-wrap reveal">
        <div style="position:relative">
          <button type="button" class="portrait-btn" aria-pressed="false" aria-label="Show the photo in full color"><div class="portrait">${img(rel, 'about/portrait', 'Kennedy Campbell smiling against a red wall, wearing glasses and a black fur trapper hat')}</div></button>
          <svg class="scribble s-sun" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><circle cx="60" cy="60" r="20"/><path d="M60 10v18M60 92v18M10 60h18M92 60h18M25 25l13 13M82 82l13 13M95 25L82 38M38 82L25 95"/></svg>
          <svg class="scribble s-star" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d="M50 0l9 38 41 12-41 12-9 38-9-38L0 50l41-12z"/></svg>
          <svg class="scribble s-loop" viewBox="0 0 200 80" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M5 60 C 40 10, 70 10, 60 45 S 110 80, 120 40 S 170 10, 195 30"/></svg>
        </div>
        <p class="portrait-cap mono">${icon.pointer} <span class="hint-mouse">Hover or click for color</span><span class="hint-touch">Tap for color</span></p>
      </div>
      <div>
        <p class="eyebrow mono">About</p>
        <h2 class="section-title" id="about-title"><span class="split-line"><span>Hi, I'm</span></span><span class="split-line"><span class="serif" style="--d:120ms">Kennedy.</span></span></h2>
        <p class="about-lead reveal">Thanks for stopping by! I'm a UX designer originally from West Bloomfield, Michigan. I'm passionate about creating <span class="hl">intuitive experiences that solve real problems.</span></p>
        <p class="reveal">At Walmart Global Tech, I design the UI for ReimburseMe, Walmart's expense reimbursement app. I studied Experience Architecture (human-computer interaction) at Michigan State University, and I designed Ani, an animanga social app.</p>

        <h3 class="reveal">How I work</h3>
        <p class="reveal">I believe great design goes beyond aesthetics. It's about understanding people. I focus on identifying user needs, simplifying complex interactions, and designing solutions that feel natural and intuitive.</p>
        <p class="reveal">And I love visual QA. Comparing what shipped against the design and chasing down every mismatch is like solving a puzzle.</p>

        <h3 class="reveal">Off the clock <span class="tag">Since 2021</span></h3>
        <div class="skate-card reveal">
          <figure class="skate-photo">${img(rel, 'about/skate', 'Kennedy at a skate park event, smiling and holding skateboard decks')}</figure>
          <div class="skate-text">
            <p>Outside of design, I'm a sponsored skateboarder and creator who loves exploring new ways to stay creative.</p>
            <svg class="board" viewBox="0 0 240 80" aria-hidden="true"><rect x="10" y="18" width="220" height="30" rx="15" fill="#ff3d8b" stroke="#ffe14d" stroke-width="4"/><path d="M40 26h160" stroke="#ffe14d" stroke-width="3" stroke-dasharray="6 8"/><circle cx="58" cy="62" r="11" fill="#ffe14d" stroke="#1d0a20" stroke-width="4"/><circle cx="182" cy="62" r="11" fill="#ffe14d" stroke="#1d0a20" stroke-width="4"/></svg>
          </div>
        </div>

        <dl class="facts" data-stagger>
          <div><dt class="mono">Experience</dt><dd>${esc(site.experience)}</dd></div>
          <div><dt class="mono">Based in</dt><dd>${esc(site.location)}</dd></div>
          <div><dt class="mono">Education</dt><dd>B.A. Experience Architecture, Michigan State University, May 2025</dd></div>
          <div><dt class="mono">Elsewhere</dt><dd><a href="${site.linkedin}" rel="noopener">LinkedIn</a> · <a href="resume/">Résumé</a></dd></div>
        </dl>
        <p class="reveal about-more"><a class="btn" href="${rel}about/">Step into my world: turntables, skating and more <span class="arrow">${icon.arrow}</span></a></p>

        <h3 class="reveal">Experience</h3>
        <ol class="timeline" data-stagger>
          ${experience.map((e) => `<li><p class="mono when">${esc(e.when)}</p><h4>${esc(e.title)} · ${esc(e.org)}</h4><p class="where">${esc(e.where)}</p><p>${esc(e.text)}</p></li>`).join('\n          ')}
        </ol>

        <h3 class="reveal">Skills and tools</h3>
        <p class="mono chip-label">Practice</p>
        <ul class="chips" data-stagger>${skills.practice.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="mono chip-label">Tools</p>
        <ul class="chips" data-stagger>${skills.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div>
    </div>
  </section>

  <section class="contact on-dark" id="contact" aria-labelledby="contact-title">
    <div class="set-sun" aria-hidden="true"></div>
    <div class="sea" aria-hidden="true"></div>
    <div class="container">
      <p class="eyebrow mono">Contact</p>
      <h2 id="contact-title"><span class="split-line"><span>Let's make</span></span><span class="split-line"><span style="--d:100ms">something</span></span><span class="split-line"><span class="serif" style="--d:200ms">bright.</span></span></h2>
      <p class="contact-sub reveal">Have a project, a question, or just want to talk design? Say hello. Need the passcode for an NDA project? Ask me by email.</p>
      <a class="mail-link reveal" href="mailto:${site.email}">${site.email}</a>
      <div class="contact-actions reveal">
        <button type="button" class="btn" data-copy="${site.email}">Copy email</button>
        <a class="btn btn-ghost" href="${site.linkedin}" rel="noopener">LinkedIn <span class="arrow">${icon.arrow}</span></a>
        <a class="btn btn-ghost" href="resume/">Résumé <span class="arrow">${icon.arrow}</span></a>
      </div>
      <p class="copy-status" role="status"></p>
    </div>
  </section>
</main>
${footer(rel, { home: true })}
${scripts(rel, ['site', 'sunrise', 'grass', 'home'])}
</body>
</html>
`;
}

// ---------- Case studies ----------
function processBody(html, rel) {
  html = html.replace(/<img-slot\s+([^>]*)><\/img-slot>/g, (_, attrs) => {
    const a = {};
    attrs.replace(/(\w+)(?:="([^"]*)")?/g, (m, k, v) => { a[k] = v ?? true; });
    const cls = `slot${a.wide ? ' wide' : ''}`;
    if (sizes[a.src]) return `<div class="${cls}">${img(rel, a.src, a.alt)}</div>`;
    if (HIDE_GAPS) return '';
    return `<div class="${cls}"><div class="slot-missing" style="--ratio:${a.ratio || '16 / 9'}"><span class="mono">Image to be added</span><p>${esc(a.alt)}</p></div></div>`;
  });
  if (HIDE_GAPS) {
    html = html.replace(/<todo[^>]*>[\s\S]*?<\/todo>\s*/g, '');
    html = html.replace(/\s*<div><span class="cine-label">[^<]*<\/span><p class="cine-missing">[^<]*<\/p><\/div>/g, '');
    html = html.replace(/<div class="cine-fig">\s*<\/div>\s*/g, '');
    // a section left with nothing but its heading goes too
    html = html.replace(/<section class="cine-sec"[^>]*>\s*<header>(?:(?!<\/header>)[\s\S])*<\/header>\s*(?:<div>\s*<\/div>\s*)?<\/section>\s*/g, '');
  }
  html = html.replace(/<todo(?: id="([^"]*)")? label="([^"]*)">([\s\S]*?)<\/todo>/g, (_, id, label, body) =>
    `<aside class="todo"${id ? ` id="${id}"` : ''} aria-label="${esc(label)}"><span class="todo-label">${esc(label)}</span><div class="todo-body">${body.trim()}</div></aside>`);
  return html;
}

function device(p) {
  const phone = p.device === 'phone';
  const ratio = p.ratio || (phone ? '9 / 19.5' : '16 / 9');
  return `<div class="laptop${phone ? ' is-phone' : ''}${phone && p.frame === false ? ' no-frame' : ''}"${p.mode === 'locked' ? ' hidden' : ''}>
      <div class="laptop-3d">
        <div class="lid">
          <div class="lid-face"><div class="screen" style="--ratio:${ratio}"><div class="screen-glow" aria-hidden="true"></div></div></div>
          <div class="lid-back" aria-hidden="true">${marks[p.mark] || marks.lock}<span class="mono">${esc(p.title)}</span></div>
        </div>
        ${phone ? '' : '<div class="deck" aria-hidden="true"></div>'}
      </div>
    </div>`;
}

let bodyIds = new Set(); // ids present in the current case study, so jump links never point at a hidden section
function stage(p, rel) {
  if (p.mode === 'locked') {
    return `<section class="cine-stage" aria-label="Protected presentation">
    ${p.cover ? img(rel, p.cover.src, '', { cls: 'stage-bg', lazy: false }).replace('alt=""', 'alt="" aria-hidden="true"') : ''}
    <div class="cine-glow" aria-hidden="true"></div>
    <form class="lock-form" autocomplete="off">
      <div class="lock-icon" aria-hidden="true">${icon.lock}</div>
      <p class="mono lock-kicker">Protected project</p>
      <p class="lock-copy">This project is under NDA. Enter the passcode to open the presentation.</p>
      ${p.hover?.length ? `<p class="mono lock-kicker">What's inside</p><ul class="lock-inside">${p.hover.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      <label class="mono" for="lock-code">Passcode</label>
      <div class="lock-row">
        <input id="lock-code" name="code" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" required>
        <button class="btn cine-btn" type="submit">Unlock</button>
      </div>
      <p class="lock-msg mono" role="status" aria-live="polite"></p>
      <p class="lock-ask">Need the passcode? <a href="mailto:${site.email}?subject=Portfolio%20passcode">Email me</a>.</p>
    </form>
    ${device(p)}
    <div class="cine-after" hidden>
      <button class="btn cine-unmute" type="button" hidden>Turn sound on</button>
      <a class="cine-skip mono" href="#story">Skip to the case study ↓</a>
    </div>
  </section>`;
  }
  if (p.mode === 'open') {
    return `<section class="cine-stage" aria-label="Prototype video">
    <div class="cine-glow" aria-hidden="true"></div>
    ${device(p)}
    <div class="cine-after" hidden>
      <button class="btn cine-replay" type="button" hidden>Replay</button>
      <a class="cine-skip mono" href="#story">Skip to the case study ↓</a>
    </div>
  </section>`;
  }
  let inner = '';
  if (p.hero === 'phones') {
    inner = `<div class="stage-visual v-ani">
      <div data-speed="0.06">${img(rel, 'ani/cover', p.cover.alt, { cls: 'float-img', lazy: false })}</div>
      <div data-speed="-0.05">${img(rel, 'ani/screens', 'Five Ani app screens on phones: search, discover, profile, chatroom preview, and watch list', { cls: 'float-img', lazy: false })}</div>
    </div>
    <p class="stage-cap mono">${esc(p.coverCredit)}</p>`;
  } else if (p.hero === 'schedule') {
    const rows = [[0, 1, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0], [1, 1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0], [0, 0, 1, 1, 1, 1, 2, 2, 1, 1, 1, 0], [1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1], [0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1]];
    inner = `<div class="stage-visual v-schedule" aria-hidden="true">
      <div class="sched">${rows.map((r, j) => `<div class="sched-row"><span></span>${r.map((v, k) => (v === 1 ? `<i style="--k:${j + k}"></i>` : v === 2 ? `<i class="gap" style="--k:${j + k}"></i>` : '<span></span>')).join('')}</div>`).join('')}</div>
      <div class="sched-hint"><span class="spark">✦</span> Coverage gap: suggested fix</div>
    </div>
    <p class="stage-cap mono">Illustration only. Product screens to be added, blurred for confidentiality.</p>`;
  } else if (p.hero === 'ideas') {
    inner = `<div class="stage-visual v-ideas" aria-hidden="true">
      ${[1, 2, 3, 4].map(() => '<div class="idea"><i></i><i></i><i></i><span class="up">↑</span></div>').join('')}
      <span class="challenge-tag">Idea → Challenge</span>
    </div>
    <p class="stage-cap mono">Illustration only${HIDE_GAPS ? '' : '. Product screens to be added'}.</p>`;
  } else if (p.hero === 'bingo') {
    const cells = [['overview', 'Overview'], ['need', 'The need'], ['problem', 'Problem'], ['lofi', 'Lo-fi'], [null, 'Free'], ['midfi', 'Mid-fi'], ['final', 'Final'], ['context', 'Context'], ['contact', 'Say hi']];
    inner = `<div class="stage-visual v-bingo">
      <div data-speed="0.05">${img(rel, 'fitness-bingo/cover', p.cover.alt, { cls: 'float-img', lazy: false })}</div>
      <nav class="bingo" aria-label="Case study sections">
        <p class="bingo-title"><b>Bingo</b><span class="mono">Jump to a section</span></p>
        ${cells.map(([id, label]) => (!id ? `<a class="free" href="#story">${label}</a>` : bodyIds.has(id) ? `<a href="#${id}">${label}</a>` : '<span class="star" aria-hidden="true">★</span>')).join('')}
      </nav>
    </div>`;
  }
  return `<section class="cine-stage is-open" aria-label="Project visual">
    <div class="cine-glow" aria-hidden="true"></div>
    ${inner}
  </section>`;
}

function casePage(p, i) {
  const rel = '../../';
  const prev = i < 0 ? null : projects[i - 1], next = i < 0 ? null : projects[i + 1];
  const { c, c2, deep, ink } = p.colors;
  const body = p.mode === 'locked' ? '' : processBody(readFileSync(join(ROOT, `src/cases/${p.slug}.html`), 'utf8'), rel);
  bodyIds = new Set([...body.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]).concat(['story', 'contact']));
  const fact = (label, v) => (HIDE_GAPS && !v ? '' : `<div><dt class="mono">${label}</dt><dd${v ? '' : ' class="is-missing"'}>${v ? esc(v) : missing}</dd></div>`);
  const nl = (q, dir) => q
    ? `<a href="${rel}work/${q.slug}/" style="--nc:${q.colors.c};--nc2:${q.colors.c2}"><span class="mono">${dir === 'prev' ? '← Previous project' : 'Next project →'}</span><strong>${esc(q.title)}</strong></a>`
    : `<a href="${rel}#work"><span class="mono">${dir === 'prev' ? '← Back to' : 'Back to →'}</span><strong>All work</strong></a>`;
  const kicker = p.kicker || p.category;
  const dataAttrs = p.mode === 'locked'
    ? ` data-mode="locked" data-payload="${rel}${p.payload}"`
    : p.mode === 'open' ? ` data-mode="open" data-video="${rel}${p.video}" data-poster="${rel}${p.poster}"` : ' data-mode="story"';
  return `${head({ title: p.title, description: p.summary, rel, css: ['case'] })}
<body>
${nav(rel, 'work')}
<main id="main" class="case" style="--c:${c};--c2:${c2};--deep:${deep};--on:${ink}"${dataAttrs} data-title="${esc(p.title)}">
  <div class="cine-progress" aria-hidden="true"></div>
  <header class="case-hero">
    <div class="case-sky" aria-hidden="true"><div class="sunlet" data-speed="-0.2"></div>${orbs(2)}</div>
    <div class="container">
      <a class="case-back" href="${rel}#work">${icon.left.replace('<svg', '<svg width="18" height="18"')} All work</a>
      <p class="case-kicker mono"><span class="dot" aria-hidden="true"></span>${i < 0 ? 'Case study' : `Case study ${pad(i + 1)}`} · ${esc(kicker)}</p>
      <h1 class="case-title"><span class="split-line"><span>${esc(p.title)}</span></span></h1>
      <p class="case-summary reveal">${esc(p.summary)}</p>
      <dl class="case-facts" data-stagger>
        ${fact('Role', p.role)}
        ${fact('Timeline', p.timeline)}
        ${p.team ? fact('Team', p.team) : ''}
        ${p.tools ? fact('Tools', p.tools) : ''}
        ${fact('Type', p.category)}
      </dl>
    </div>
  </header>
  ${stage(p, rel)}
  <div id="story" class="cine-story container"${p.mode === 'locked' ? ' hidden' : ''}>
${body}
  </div>
  <nav class="case-next" aria-label="More projects">${nl(prev, 'prev')}${nl(next, 'next')}</nav>
  ${contactStrip(rel)}
</main>
${footer(rel)}
${scripts(rel, ['site', 'case'])}
</body>
</html>
`;
}

// ---------- Résumé ----------
// Entrance: a crumpled sheet unballs into the résumé (assets/js/resume.js). The real résumé is always
// in the page as text; the animation only plays over it, can be skipped, and never runs with reduced motion.
function resumePage() {
  const rel = '../';
  const boot = `(function(){var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;try{var n=performance.getEntriesByType('navigation')[0];if(n&&n.type==='back_forward')return}catch(e){}d.classList.add('unball-on');setTimeout(function(){d.classList.remove('unball-on')},7000)})();`;
  const highlights = [
    'Designed the MVP for Ani from its first screens; it reached 10K+ downloads in its first month.',
    "Design the UI for ReimburseMe, Walmart's expense app used by 9K+ associates, and own the UI for itemizations.",
    "Built Ani's design system: color tokens, type scale, variants, and reusable components.",
    "Presented a prototype for an internal expense platform to Walmart Global Tech's CTO as a product management intern.",
  ];
  const secs = [['r-high', 'Highlights'], ['r-exp', 'Experience'], ['r-proj', 'Projects'], ['r-edu', 'Education'], ['r-skills', 'Skills']];
  return `${head({ title: 'Résumé', description: `Résumé of ${site.name}, ${site.role}.`, rel, css: ['case', 'resume'] }).replace('</head>', `<script>${boot}</script>\n</head>`)}
<body class="resume-page">
${nav(rel, 'resume')}
<div class="unball" aria-hidden="true"><div class="unball-bg"></div><canvas class="unball-canvas"></canvas></div>
<button type="button" class="unball-skip mono">Skip animation</button>
<main id="main" class="case resume" style="--c:#ffb800;--c2:#ff3d8b;--deep:#9c0f4f;--on:#1d0a20" data-mode="story">
  <header class="case-hero r-hero">
    <div class="case-sky" aria-hidden="true"><div class="sunlet" data-speed="-0.2"></div>${orbs(2)}</div>
    <div class="container r-top">
      <div>
        <p class="case-kicker mono"><span class="dot" aria-hidden="true"></span>${esc(site.role)} · ${esc(resume.location)}</p>
        <h1 class="case-title"><span class="split-line"><span>Résumé</span></span></h1>
      </div>
      <div class="r-actions">
        <a class="btn" href="${rel}resume.pdf" download="Kennedy-Campbell-Resume.pdf">Download PDF <span class="arrow">↓</span></a>
        <button type="button" class="btn btn-ghost" data-print>Print <span class="arrow" aria-hidden="true">⎙</span></button>
        <button type="button" class="btn btn-ghost" data-replay-unball hidden>Replay the unfold <span class="arrow" aria-hidden="true">↻</span></button>
      </div>
    </div>
    <nav class="container r-jump" aria-label="Résumé sections"><ul>${secs.map(([id, l]) => `<li><a href="#${id}">${l}</a></li>`).join('')}</ul></nav>
  </header>
  <div class="container r-layout" data-vortex-wrap>
    <article class="paper" data-paper>
      <span class="r-port out" aria-hidden="true"></span><span class="r-port in" aria-hidden="true"></span>
      <header class="paper-head r-step">
        <div><p class="paper-name">${site.name}</p><p class="paper-title">${esc(site.role)}</p></div>
        <p class="paper-contact"><a href="mailto:${site.email}">${site.email}</a> · <a href="${site.linkedin}" rel="noopener">LinkedIn</a> · ${esc(resume.location)}</p>
      </header>
      <section class="r-sec r-step" aria-labelledby="r-summary"><h2 id="r-summary" class="mono">Summary</h2><div><p class="r-lede">${esc(resume.summary)}</p></div></section>
      <section class="r-sec r-step" aria-labelledby="r-high"><h2 id="r-high" class="mono">Highlights</h2><div><ul class="r-high">${highlights.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></section>
      <section class="r-sec r-step" aria-labelledby="r-exp"><h2 id="r-exp" class="mono">Experience</h2><div>
        ${resume.jobs.map((j) => `<article class="r-job"><div class="r-row"><h3>${esc(j.title)}</h3><p class="mono r-when">${esc(j.when)}</p></div><p class="r-org">${esc(j.org)}${j.where ? ` · ${esc(j.where)}` : ''}</p><ul>${j.points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></article>`).join('\n')}
      </div></section>
      <section class="r-sec r-step" aria-labelledby="r-proj"><h2 id="r-proj" class="mono">Projects</h2><div>
        ${resume.projects.map((x) => `<article class="r-job"><div class="r-row"><h3><a href="${rel}work/${x.slug}/">${esc(x.title)}</a></h3>${x.when ? `<p class="mono r-when">${esc(x.when)}</p>` : ''}</div><p>${esc(x.text)}</p></article>`).join('\n')}
      </div></section>
      <section class="r-sec r-step" aria-labelledby="r-edu"><h2 id="r-edu" class="mono">Education</h2><div>
        <div class="r-row"><h3>Michigan State University</h3><p class="mono r-when">May 2025</p></div>
        <p class="r-org">Bachelor of Arts, Experience Architecture (Human-Computer Interaction)</p>
      </div></section>
      <section class="r-sec r-step" aria-labelledby="r-skills"><h2 id="r-skills" class="mono">Skills</h2><div>
        <p class="mono r-label">Practice</p><ul class="chips">${resume.practice.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="mono r-label">Tools</p><ul class="chips">${resume.tools.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
      </div></section>
    </article>
    <aside class="vortex" aria-labelledby="vortex-title">
      <h2 class="sr-only" id="vortex-title">The Skill Vortex</h2>
      <canvas class="vortex-canvas" aria-hidden="true"></canvas>
      <p class="vortex-cap mono" aria-hidden="true"><span class="hint-mouse">The Skill Vortex · hover a skill</span><span class="hint-touch">The Skill Vortex · tap a skill</span></p>
      <div class="vortex-tip" role="status" aria-live="polite" hidden><strong></strong><span></span></div>
      <ul class="sr-only">${vortexSkills.map(([n, d]) => `<li>${esc(n)}: ${esc(d)}</li>`).join('')}</ul>
      <script type="application/json" id="vortex-data">${JSON.stringify(vortexSkills).replace(/</g, '\\u003c')}</script>
    </aside>
  </div>
  ${contactStrip(rel)}
</main>
${footer(rel)}
${scripts(rel, ['site', 'resume', 'vortex'])}
</body>
</html>
`;
}

function notFound() {
  // 404 lives at the root but can be served from any depth, so it links with absolute paths to the Pages site.
  const base = '/Itskennymoss/';
  return `${head({ title: 'Lost in the field', rel: base, css: ['case'] })}
<body>
${nav(base, '404')}
<main id="main" class="case" style="--c:#ffe14d;--c2:#ff3d8b;--deep:#9c0f4f;--on:#1d0a20" data-mode="story">
  <header class="case-hero" style="min-height:80vh">
    <div class="case-sky" aria-hidden="true"><div class="sunlet"></div>${orbs(2)}</div>
    <div class="container">
      <p class="case-kicker mono"><span class="dot" aria-hidden="true"></span>Error 404</p>
      <h1 class="case-title">Lost in the <span class="serif" style="font-weight:400">field.</span></h1>
      <p class="case-summary">This page doesn't exist. The sun's still up on the home page.</p>
      <p style="margin-top:2rem"><a class="btn" href="${base}">Back to the start <span class="arrow">${icon.arrow}</span></a></p>
    </div>
  </header>
</main>
${footer(base)}
</body>
</html>
`;
}

// ---------- Write ----------
write('index.html', homePage());
allProjects.forEach((p) => write(`work/${p.slug}/index.html`, casePage(p, projects.indexOf(p))));
write('resume/index.html', resumePage());
write('about/index.html', aboutPage({ head, nav, footer, scripts, img, esc, site, resume }));
write('404.html', notFound());
if (!existsSync(join(ROOT, '.nojekyll'))) writeFileSync(join(ROOT, '.nojekyll'), '');
console.log(`Built home, résumé, 404, and ${allProjects.length} case studies (${projects.length} shown).`);
