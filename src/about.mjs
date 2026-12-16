// The About page: "Side A" of Kennedy. A DJ rig in a sunrise city, a 3D carousel of three
// sides of her personality, and liner notes written from facts already on the site.
// Rules (same as everywhere): no invented facts. Everything here comes from content.mjs, resume.mjs,
// the old portfolio, or her own words in the request for this page (music, DJing, performing).

// Deterministic pseudo-random, so the skyline is the same on every build.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function skyline(seed, { h = 260, min = 60, max = 230, w = 1600, fill, win }) {
  const r = rng(seed);
  let x = 0;
  let rects = '';
  let wins = '';
  while (x < w) {
    const bw = 40 + r() * 90;
    const bh = min + r() * (max - min);
    const y = h - bh;
    rects += `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}"/>`;
    if (r() > 0.6) rects += `<rect x="${(x + bw / 2 - 2).toFixed(0)}" y="${(y - 24 - r() * 30).toFixed(0)}" width="4" height="60"/>`;
    if (win) {
      for (let wy = y + 12; wy < h - 14; wy += 16) for (let wx = x + 8; wx < x + bw - 10; wx += 14) {
        if (r() > 0.78) wins += `<rect x="${wx.toFixed(0)}" y="${wy.toFixed(0)}" width="6" height="8"/>`;
      }
    }
    x += bw + r() * 6;
  }
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="${fill}">${rects}</g>${win ? `<g class="wins" fill="${win}">${wins}</g>` : ''}</svg>`;
}

// A cartoon Kennedy ("Kenny"), drawn from her photos: honey-blonde locs up in two puffs, big smile,
// nose ring, gold chain, black tee. Feet at (0,0), up is -y. Same head and hair in every scene.
const HAIR = { root: '#8a5a24', mid: '#c9923f', tip: '#f2cd7e' };
const SKIN = '#8a5636';
function kennyHead() {
  const locs = ['M-9 -93 Q-20 -92 -23 -79', 'M-9 -93 Q-18 -101 -25 -95', 'M-9 -93 Q-12 -105 -21 -107', 'M-8 -94 Q-4 -106 -9 -111',
    'M9 -93 Q20 -92 23 -79', 'M9 -93 Q18 -101 25 -95', 'M9 -93 Q12 -105 21 -107', 'M8 -94 Q4 -106 9 -111',
    'M-10 -86 Q-15 -78 -14 -69', 'M10 -86 Q15 -78 14 -69'];
  const tips = [[-23, -79], [-25, -95], [-21, -107], [-9, -111], [23, -79], [25, -95], [21, -107], [9, -111], [-14, -69], [14, -69]];
  return `
  <g fill="none" stroke-width="4.6">${locs.map((d) => `<path d="${d}"/>`).join('')}</g>
  <g fill="none" stroke-width="2.8" stroke="${HAIR.mid}">${locs.map((d) => `<path d="${d}"/>`).join('')}</g>
  <g fill="${HAIR.tip}" stroke="none">${tips.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.3"/>`).join('')}</g>
  <circle cx="0" cy="-82" r="12" fill="${SKIN}"/>
  <path d="M-11.5 -85 Q0 -99 11.5 -85 Q6 -91 0 -91 Q-6 -91 -11.5 -85Z" fill="${HAIR.root}"/>
  <circle cx="-9" cy="-93" r="6" fill="${HAIR.mid}"/><circle cx="9" cy="-93" r="6" fill="${HAIR.mid}"/>
  <path d="M-12 -94 q3 -3 6 -1 M6 -95 q3 -2 6 1" stroke="${HAIR.tip}" stroke-width="1.4" fill="none"/>
  <path d="M-7 -84 q2.5 -2.5 5 0 M2 -84 q2.5 -2.5 5 0" fill="none" stroke-width="1.8"/>
  <path d="M-6 -78.5 Q0 -77 6 -78.5 Q4 -72 0 -72 Q-4 -72 -6 -78.5Z" fill="#fff" stroke-width="1.6"/>
  <circle cx="1.8" cy="-80.2" r="1" fill="none" stroke="#ffcf3d" stroke-width="0.9"/>
  <ellipse cx="-8" cy="-79" rx="2.6" ry="1.6" fill="#ff6b8b" opacity="0.45" stroke="none"/><ellipse cx="8" cy="-79" rx="2.6" ry="1.6" fill="#ff6b8b" opacity="0.45" stroke="none"/>`;
}
const chain = `<path d="M-6 -68 Q0 -61 6 -68" stroke="#ffcf3d" stroke-width="1.6" fill="none"/><circle cx="0" cy="-63" r="1.3" fill="#ffcf3d" stroke="none"/>`;
const tee = `<path d="M-15 -45 L15 -45 L14 -68 Q0 -73 -14 -68 Z" fill="#1d1a22"/><path d="M-7 -57 h14" stroke="#ff3d8b" stroke-width="2.2"/><path d="M-5 -52 h10" stroke="#ffe14d" stroke-width="1.6"/>`;
const limb = (d, w = 8) => `<path d="${d}" stroke-width="${w}"/><path d="${d}" stroke="${SKIN}" stroke-width="${w - 3}"/>`;

// Skating: board, legs, balance arms.
const kennySkate = `
<g stroke="#1d0a20" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <g class="k-board">
    <path d="M-31 -9 Q-34 -15 -28 -13 L28 -13 Q34 -15 31 -9 Q29 -6 25 -6 L-25 -6 Q-29 -6 -31 -9Z" fill="#ff3d8b"/>
    <path d="M-22 -10.5 H22" stroke="#ffe14d" stroke-width="1.6" stroke-dasharray="3 3"/>
    <circle cx="-17" cy="-2.6" r="3.6" fill="#ffe14d"/><circle cx="17" cy="-2.6" r="3.6" fill="#ffe14d"/>
  </g>
  <g class="k-body">
    ${limb('M-12 -15 L-14 -29', 8.5)}${limb('M11 -15 L10 -29', 8.5)}
    <path d="M-19 -13.5 Q-19 -19 -12 -19 Q-5 -19 -5 -14 Z" fill="#1d1a22"/><path d="M-19 -13.6 H-5" stroke="#fff" stroke-width="1.6"/>
    <path d="M4 -13.5 Q4 -19 11 -19 Q18 -19 18 -14 Z" fill="#1d1a22"/><path d="M4 -13.6 H18" stroke="#fff" stroke-width="1.6"/>
    <path d="M-15 -47 L15 -47 L19 -27 L3 -25 L0 -34 L-3 -25 L-19 -27 Z" fill="#8fb6dc"/>
    ${tee}
    ${limb('M-14 -66 L-27 -58 L-38 -63')}<path d="M-15 -67 L-20 -60" stroke="#1d1a22" stroke-width="7"/>
    ${limb('M14 -66 L27 -74 L33 -86')}<path d="M15 -67 L20 -71" stroke="#1d1a22" stroke-width="7"/>
    <rect x="-3.5" y="-74" width="7" height="7" fill="${SKIN}" stroke="none"/>${chain}
    ${kennyHead()}
  </g>
</g>`;

// DJing: upper body behind the decks, headphones on, one hand on the record, one on the mixer.
const kennyDJ = `
<g stroke="#1d0a20" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  ${tee}
  ${limb('M-14 -66 L-26 -50 L-36 -44')}<path d="M-15 -67 L-20 -58" stroke="#1d1a22" stroke-width="7"/>
  <g class="k-arm">${limb('M14 -66 L26 -52 L36 -47')}<path d="M15 -67 L20 -59" stroke="#1d1a22" stroke-width="7"/></g>
  <rect x="-3.5" y="-74" width="7" height="7" fill="${SKIN}" stroke="none"/>${chain}
  <g class="k-head">${kennyHead()}
    <path d="M-13 -84 Q-14 -101 0 -102 Q14 -101 13 -84" fill="none" stroke="#1d0a20" stroke-width="3.2"/>
    <rect x="-17" y="-89" width="7" height="12" rx="3" fill="#ff3d8b"/><rect x="10" y="-89" width="7" height="12" rx="3" fill="#ff3d8b"/>
  </g>
</g>`;

const crowd = (() => {
  // Rows of fans in the stands, some with sunrise-colored signs.
  let s = 11; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const cols = ['#ff3d8b', '#ffe14d', '#ff7a1a', '#d4148f', '#fff6ec'];
  let out = '';
  for (let row = 0; row < 4; row++) {
    const y = 120 + row * 46;
    for (let x = 10 + (row % 2) * 16; x < 1600; x += 30 + r() * 8) {
      out += `<circle cx="${x.toFixed(0)}" cy="${(y - 14 + r() * 4).toFixed(0)}" r="9"/><rect x="${(x - 11).toFixed(0)}" y="${(y - 4).toFixed(0)}" width="22" height="24" rx="8"/>`;
      if (r() > 0.9) out += `<rect class="sign" x="${(x - 16).toFixed(0)}" y="${(y - 46).toFixed(0)}" width="32" height="20" rx="3" fill="${cols[(r() * cols.length) | 0]}"/>`;
    }
  }
  return `<svg viewBox="0 0 1600 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect y="60" width="1600" height="260" fill="#5a1050"/>
    ${[0, 1, 2, 3].map((i) => `<rect y="${98 + i * 46}" width="1600" height="6" fill="#3a0f3f"/>`).join('')}
    <g fill="#2a0c30">${out}</g></svg>`;
})();

const halfpipe = `
<svg class="hp" viewBox="0 0 1000 520" role="img" aria-labelledby="hp-t">
  <title id="hp-t">Cartoon Kennedy, with honey-blonde locs, skating a competition halfpipe covered in sponsor banners</title>
  <defs>
    <linearGradient id="hp-ramp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1e2"/><stop offset="1" stop-color="#f5b088"/></linearGradient>
    <linearGradient id="hp-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a2357" stop-opacity=".35"/><stop offset=".5" stop-color="#7a2357" stop-opacity="0"/><stop offset="1" stop-color="#7a2357" stop-opacity=".35"/></linearGradient>
    <path id="hp-arc" d="M150 150 A350 350 0 0 0 850 150"/>
  </defs>
  <path d="M40 120 H150 V150 A350 350 0 0 0 850 150 V120 H960 V520 H40Z" fill="url(#hp-ramp)" stroke="#1d0a20" stroke-width="5"/>
  <path d="M150 150 A350 350 0 0 0 850 150" fill="none" stroke="url(#hp-shade)" stroke-width="90" opacity=".55"/>
  <text font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="26" letter-spacing="3" fill="#d4148f" opacity=".85" dy="44">
    <textPath href="#hp-arc" startOffset="50%" text-anchor="middle">PLUS SKATEBOARDING — SPONSORED</textPath>
  </text>
  <g class="hp-banner"><rect x="80" y="300" width="280" height="70" rx="6" fill="#1d0a20"/><text text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" fill="#ffe14d"><tspan x="220" y="327" font-size="17" letter-spacing="8" fill="#ff7a1a">PLUS</tspan><tspan x="220" y="358" font-size="26" letter-spacing="1" textLength="240" lengthAdjust="spacingAndGlyphs">SKATEBOARDING</tspan></text></g>
  <g class="hp-banner"><rect x="640" y="300" width="280" height="70" rx="6" fill="#ff3d8b"/><text x="780" y="345" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="26" fill="#fff" letter-spacing="2">SPONSORED</text></g>
  <path d="M40 118 H156 M844 118 H960" stroke="#1d0a20" stroke-width="10" stroke-linecap="round"/>
  <circle cx="150" cy="150" r="9" fill="#d8dbe2" stroke="#1d0a20" stroke-width="4"/><circle cx="850" cy="150" r="9" fill="#d8dbe2" stroke="#1d0a20" stroke-width="4"/>
  <g class="kenny-skate" transform="translate(500 500) scale(2.4)">${kennySkate}</g>
</svg>`;

const trophy = `
<svg viewBox="0 0 200 300" role="img" aria-labelledby="tr-t"><title id="tr-t">A gold trophy on a podium</title>
  <defs><linearGradient id="tr-g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a86a00"/><stop offset=".35" stop-color="#ffe14d"/><stop offset=".55" stop-color="#fff6c8"/><stop offset=".8" stop-color="#ffb800"/><stop offset="1" stop-color="#8a4b00"/></linearGradient></defs>
  <g stroke="#1d0a20" stroke-width="4" stroke-linejoin="round">
    <path d="M60 30 H140 V70 Q140 120 100 128 Q60 120 60 70Z" fill="url(#tr-g)"/>
    <path d="M60 44 H36 Q30 80 64 92 M140 44 H164 Q170 80 136 92" fill="none"/>
    <rect x="90" y="128" width="20" height="30" fill="url(#tr-g)"/>
    <rect x="66" y="158" width="68" height="20" rx="4" fill="url(#tr-g)"/>
    <rect x="20" y="186" width="160" height="110" rx="6" fill="#d4148f"/>
  </g>
  <text x="100" y="262" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="64" fill="#ffe14d">1</text>
  <path class="tr-shine" d="M78 40 L86 40 L76 100 L70 96Z" fill="#fff" opacity=".7"/>
</svg>`;

const speaker = (cls) => `
<svg class="spk ${cls}" viewBox="0 0 200 340" aria-hidden="true">
  <rect x="6" y="6" width="188" height="328" rx="18" fill="#17141d" stroke="#3a3443" stroke-width="4"/>
  <g class="cone c1"><circle cx="100" cy="90" r="46" fill="#26222d" stroke="#ff3d8b" stroke-width="3"/><circle cx="100" cy="90" r="22" fill="#0c0b10"/><circle cx="92" cy="82" r="6" fill="#fff" opacity=".25"/></g>
  <g class="cone c2"><circle cx="100" cy="230" r="72" fill="#26222d" stroke="#ff7a1a" stroke-width="3"/><circle cx="100" cy="230" r="34" fill="#0c0b10"/><circle cx="88" cy="218" r="9" fill="#fff" opacity=".2"/></g>
</svg>`;

const desk = (img, rel) => `
<div class="desk">
  <svg class="desk-dj" viewBox="-60 -125 120 80" aria-hidden="true"><g class="kenny-dj">${kennyDJ}</g></svg>
  <div class="desk-top">
    <div class="st-deck"><div class="st-platter"><div class="st-vinyl" data-studio-vinyl><div class="grooves"></div><div class="label">${img(rel, 'about/label-dj', '', { lazy: true })}</div><span class="spindle"></span></div><div class="sheen"></div></div></div>
    <div class="st-mixer" aria-hidden="true"><span class="meter">${'<i></i>'.repeat(8)}</span><span class="meter m2">${'<i></i>'.repeat(8)}</span></div>
  </div>
  <div class="desk-front" aria-hidden="true"></div>
</div>`;

const micStand = `
<svg class="mic-stand" viewBox="0 0 120 420" aria-hidden="true">
  <defs><radialGradient id="ms-head" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#d9dde5"/><stop offset=".8" stop-color="#7d8494"/><stop offset="1" stop-color="#3d4250"/></radialGradient>
  <pattern id="ms-mesh" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H5M0 0V5" stroke="#2a2d36" stroke-width=".8" opacity=".5"/></pattern></defs>
  <path d="M60 120 V400 M20 410 H100" stroke="#2a2530" stroke-width="8" stroke-linecap="round"/>
  <g transform="rotate(-18 60 70)"><rect x="50" y="86" width="20" height="56" rx="6" fill="#1b1b22"/><rect x="45" y="80" width="30" height="12" rx="4" fill="#ffb800"/>
  <circle cx="60" cy="54" r="30" fill="url(#ms-head)"/><circle cx="60" cy="54" r="30" fill="url(#ms-mesh)"/><ellipse cx="50" cy="42" rx="9" ry="6" fill="#fff" opacity=".6"/></g>
</svg>`;

const SPOTIFY_ID = '1htfFwps8ngpqboL1zI9ih'; // Kennedy's pick (her link)

export function aboutPage({ head, nav, footer, scripts, img, esc, site, resume }) {
  const rel = '../';
  const decks = [
    { id: 'a', name: 'Deck A', src: 'about/label-portrait', alt: 'Kennedy smiling in glasses and a black fur trapper hat' },
    { id: 'b', name: 'Deck B', src: 'about/label-dj', alt: 'Kennedy in sunglasses and a fur hat, holding a DJ controller' },
  ];
  const deck = (d) => `
        <div class="deck" data-deck="${d.id}">
          <div class="platter">
            <div class="strobe" aria-hidden="true"></div>
            <div class="vinyl" data-vinyl>
              <div class="grooves" aria-hidden="true"></div>
              <div class="label">${img(rel, d.src, d.alt, { lazy: false })}</div>
              <span class="spindle" aria-hidden="true"></span>
            </div>
            <div class="sheen" aria-hidden="true"></div>
            <span class="pulse" aria-hidden="true"></span>
          </div>
          <div class="tonearm" aria-hidden="true"><span class="ta-base"></span><span class="ta-arm"></span><span class="ta-head"></span></div>
          <button type="button" class="deck-play" aria-pressed="true" aria-label="${d.name}: pause the record"><span class="led" aria-hidden="true"></span><span class="mono">${d.id.toUpperCase()}</span></button>
          <div class="pitch" aria-hidden="true"><span></span></div>
        </div>`;

  const tracks = [
    { n: '01', t: 'Michigan, then Michigan State', d: 'Where it started',
      b: `I'm originally from West Bloomfield, Michigan. I studied <strong>Experience Architecture</strong> at Michigan State University, MSU's human-computer interaction program, and graduated in May 2025 with a B.A. It's where I learned to design around people first and screens second.` },
    { n: '02', t: 'Finding my way into UX', d: 'The journey',
      b: `I didn't wait for graduation to start. In 2022 I became the UX design lead on <a href="${rel}work/ani/">Ani</a>, an animanga social app, and designed it from its first screens through an MVP. In summer 2024 I designed for MSU's ADA accessibility office, then interned in product management at Walmart Global Tech, where I turned research into a prototype for an internal expense platform and presented it to the CTO.` },
    { n: '03', t: 'Walmart Global Tech', d: '2024 to now',
      b: `Today I'm a UX designer at Walmart Global Tech. I design the UI for ReimburseMe, the expense app 9K+ associates use to get paid back, on a team led by a senior UX designer. I've designed flows like receipt capture and per diem, and I now own the UI for itemizations.` },
    { n: '04', t: 'Skateboarding', d: 'Kenny Moss · since 2021',
      b: `Outside of design, I skate as Kenny Moss. I'm sponsored by Plus Skateboarding and I compete. The skatepark is where I go to reset, and where I learned that progress is mostly repetition with a good attitude.`, photo: true },
    { n: '05', t: 'Music and DJing', d: 'Side B',
      b: `I make music, I DJ, and I love to perform. The decks at the top of this page are my favorite metaphor for how I work: two sources, one mix, and a lot of listening before you touch anything.` },
    { n: '06', t: 'How I design', d: 'Philosophy',
      b: `Great design goes beyond aesthetics. It's about understanding people. I look for the real need, simplify the complicated parts, and make the result feel natural. Then I sweat the details: visual QA is my favorite puzzle.` },
  ];

  const floaters = [
    ['rec', 'f-rec1', '-0.25'], ['note', 'f-note1', '-0.4'], ['star', 'f-star1', '-0.15'], ['board', 'f-board', '-0.35'],
    ['rec', 'f-rec2', '-0.1'], ['note', 'f-note2', '-0.3'], ['star', 'f-star2', '-0.45'], ['pen', 'f-pen', '-0.2'],
  ];
  const fsvg = {
    rec: '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#141418"/><circle cx="50" cy="50" r="36" fill="none" stroke="#2e2e38" stroke-width="2"/><circle cx="50" cy="50" r="26" fill="none" stroke="#2e2e38" stroke-width="2"/><circle cx="50" cy="50" r="16" fill="#ff3d8b"/><circle cx="50" cy="50" r="3" fill="#141418"/><path d="M20 22 A40 40 0 0 1 60 8" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
    note: '<svg viewBox="0 0 60 80"><path d="M20 62 V12 L54 4 V52" stroke="#fff" stroke-width="6" fill="none" stroke-linejoin="round"/><ellipse cx="13" cy="64" rx="12" ry="9" fill="#ffe14d" stroke="#fff" stroke-width="3"/><ellipse cx="47" cy="56" rx="12" ry="9" fill="#ffe14d" stroke="#fff" stroke-width="3"/></svg>',
    star: '<svg viewBox="0 0 100 100"><path d="M50 0l9 38 41 12-41 12-9 38-9-38L0 50l41-12z" fill="#ffe14d"/></svg>',
    board: '<svg viewBox="0 0 200 70"><rect x="6" y="10" width="188" height="28" rx="14" fill="#ff7a1a" stroke="#fff" stroke-width="4"/><circle cx="50" cy="54" r="10" fill="#ffe14d" stroke="#1d0a20" stroke-width="4"/><circle cx="150" cy="54" r="10" fill="#ffe14d" stroke="#1d0a20" stroke-width="4"/></svg>',
    pen: '<svg viewBox="0 0 80 80"><path d="M40 6 L66 50 L40 74 L14 50Z" fill="#fff6ec" stroke="#1d0a20" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="44" r="6" fill="#d4148f"/><path d="M40 6 V38" stroke="#1d0a20" stroke-width="3"/></svg>',
  };

  return `${head({ title: 'About', description: `Get to know ${site.name}: UX designer, skateboarder, DJ.`, rel, css: ['about'] })}
<body class="about-page">
${nav(rel, 'about')}
<main id="main">
  <section class="dj-scene" aria-labelledby="dj-title">
    <div class="dj-sky" aria-hidden="true">
      <div class="dj-sun"></div>
      <div class="dj-city far">${skyline(7, { fill: '#c21a7e', h: 260, min: 70, max: 230 })}</div>
      <canvas class="dj-viz"></canvas>
      <div class="dj-city near">${skyline(21, { fill: '#2a0c30', h: 220, min: 40, max: 180, win: '#ffcf5a' })}</div>
      <div class="dj-floaters">${floaters.map(([k, c, s]) => `<span class="floater ${c}">${fsvg[k]}</span>`).join('')}</div>
    </div>
    <div class="container dj-head">
      <p class="eyebrow mono on-dark-text">About · Side A</p>
      <h1 class="dj-title" id="dj-title"><span class="split-line"><span>Step into</span></span><span class="split-line"><span class="serif" style="--d:120ms">my world.</span></span></h1>
      <p class="dj-lede reveal">UX designer at Walmart Global Tech. Sponsored skateboarder. DJ. Here's the person behind the pixels.</p>
    </div>
    <div class="rig-stage" data-rig-stage>
      <div class="rig" data-rig>
        <div class="rig-shadow" aria-hidden="true"></div>
        <div class="rig-body">
          <div class="rig-top">
            ${deck(decks[0])}
            <div class="mixer" aria-hidden="true">
              <div class="knobs">${Array.from({ length: 6 }, (_, i) => `<span class="knob" style="--r:${[-60, 20, 90, -20, 45, -100][i]}deg"></span>`).join('')}</div>
              <div class="meters"><span class="meter">${'<i></i>'.repeat(10)}</span><span class="meter m2">${'<i></i>'.repeat(10)}</span></div>
              <div class="faders"><span class="fader"><b></b></span><span class="fader f2"><b></b></span></div>
              <div class="xfader"><b></b></div>
              <p class="mixer-name mono">KC · SUNRISE</p>
            </div>
            ${deck(decks[1])}
          </div>
          <div class="rig-front" aria-hidden="true"><span></span><span></span><span></span></div>
        </div>
      </div>
      <p class="rig-hint mono"><span class="hint-mouse">Hover the decks to speed them up · drag a record to scratch</span><span class="hint-touch">Drag a record to scratch it</span></p>
    </div>
  </section>

  <div class="story">
  <section class="scene scene-skate" data-scene aria-labelledby="skate-title">
    <div class="scene-stage">
      <div class="sk-sky" aria-hidden="true"><div class="sk-sun"></div><span class="sk-beam b1"></span><span class="sk-beam b2"></span></div>
      <div class="sk-crowd layer" aria-hidden="true">${crowd}</div>
      <div class="sk-board layer" aria-hidden="true">
        <div class="jumbo">
          <p class="jumbo-top mono">Now on the ramp</p>
          <p class="jumbo-name">KENNY MOSS</p>
          <p class="jumbo-tag">CHAMPION</p>
        </div>
        <span class="pennant p1"></span><span class="pennant p2"></span><span class="pennant p3"></span><span class="pennant p4"></span>
      </div>
      <div class="sk-ramp layer">${halfpipe}</div>
      <div class="sk-trophy layer">${trophy}</div>
      <div class="sk-confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) => `<i style="--x:${(i * 37) % 100};--d:${(i * 0.23) % 3}s;--c:${['#ffe14d', '#ff3d8b', '#ff7a1a', '#fff6ec', '#d4148f'][i % 5]}"></i>`).join('')}</div>
      <div class="scene-copy sk-copy">
        <p class="eyebrow mono">Scene 01 · The skatepark</p>
        <h2 class="scene-title" id="skate-title">Kenny Moss <span class="serif">on the board.</span></h2>
        <p>Skateboarding is a big part of who I am. I skate as Kenny Moss, I'm sponsored by Plus Skateboarding, and I compete. Skating taught me to fall, get up, and try the trick again, which is most of design, honestly.</p>
      </div>
    </div>
  </section>

  <section class="scene scene-studio" data-scene data-studio aria-labelledby="studio-title">
    <div class="scene-stage">
      <div class="st-room" aria-hidden="true"><span class="neon n1"></span><span class="neon n2"></span><span class="neon n3"></span><span class="st-beam b1"></span><span class="st-beam b2"></span></div>
      <div class="st-floaters" aria-hidden="true">${['♪', '♫', '♪', '♬', '♫'].map((n, i) => `<span class="st-note n${i + 1}">${n}</span>`).join('')}<span class="st-rec r1"></span><span class="st-rec r2"></span></div>
      <div class="st-gear layer">
        ${speaker('left')}
        <div class="st-center">${desk(img, rel)}</div>
        ${micStand}
        ${speaker('right')}
      </div>
      <div class="st-waves" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="scene-copy st-copy">
        <p class="eyebrow mono">Scene 02 · The studio</p>
        <h2 class="scene-title" id="studio-title">Where I <span class="serif">make noise.</span></h2>
        <p>Music is the other half of my creative life. I make music, I DJ, and I love to perform. This is the track I picked for you.</p>
        <div class="player" data-player data-state="idle">
          <div class="player-head">
            <span class="onair mono" aria-hidden="true"><i></i><span data-player-status>Ready to drop</span></span>
            <button type="button" class="player-btn" data-player-toggle aria-pressed="false"><span class="pb-icon" aria-hidden="true"></span><span data-player-label>Play my track</span></button>
          </div>
          <div class="player-screen">
            <div class="player-embed" data-spotify-mount data-uri="spotify:track:${SPOTIFY_ID}">
              <iframe title="Spotify player: Kennedy's track" tabindex="-1" src="https://open.spotify.com/embed/track/${SPOTIFY_ID}?utm_source=generator&amp;theme=0" width="100%" height="152" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>
            </div>
            <!-- Kennedy keeps her artist name private: the embed stays frosted and can't be clicked through to Spotify. -->
            <div class="player-veil" aria-hidden="true">
              <span class="veil-disc"></span>
              <span class="veil-text"><b>My track</b><span class="mono">Artist kept under wraps</span></span>
              <span class="veil-eq"><i></i><i></i><i></i><i></i><i></i></span>
            </div>
          </div>
          <p class="player-note mono">Plays through Spotify. Volume is set on your device.</p>
        </div>
      </div>
    </div>
  </section>
  </div>

  <section class="liner" aria-labelledby="liner-title">
    <div class="container liner-grid">
      <aside class="sleeve-wrap">
        <figure class="sleeve reveal">
          <div class="sleeve-photo">${img(rel, 'about/dj', 'Kennedy mid-step in a white shirt, fur hat and fur boots, holding a DJ controller')}</div>
          <div class="sleeve-disc" aria-hidden="true"></div>
          <figcaption class="mono">Kennedy Campbell · Liner notes</figcaption>
        </figure>
      </aside>
      <div>
        <p class="eyebrow mono">Liner notes</p>
        <h2 class="section-title" id="liner-title"><span class="split-line"><span>The</span></span><span class="split-line"><span class="serif" style="--d:120ms">tracklist.</span></span></h2>
        <ol class="tracks">
          ${tracks.map((t) => `<li class="track reveal">
            <div class="track-head"><span class="track-n mono">${t.n}</span><h3>${esc(t.t)}</h3><span class="track-d mono">${esc(t.d)}</span></div>
            <div class="track-body"><p>${t.b}</p>${t.photo ? `<figure class="track-photo">${img(rel, 'about/skate', 'Kennedy at a skate park event, smiling and holding skateboard decks')}</figure>` : ''}</div>
          </li>`).join('\n          ')}
        </ol>
        <dl class="facts" data-stagger>
          <div><dt class="mono">Now</dt><dd>UX Designer, Walmart Global Tech</dd></div>
          <div><dt class="mono">Based in</dt><dd>${esc(site.location)}</dd></div>
          <div><dt class="mono">Education</dt><dd>B.A. Experience Architecture, Michigan State University, May 2025</dd></div>
          <div><dt class="mono">Toolkit</dt><dd>${esc(resume.tools.slice(0, 5).join(', '))}</dd></div>
        </dl>
        <div class="liner-cta">
          <a class="btn" href="${rel}#work">See my work <span class="arrow">→</span></a>
          <a class="btn btn-ghost" href="${rel}resume/">Read my résumé <span class="arrow">→</span></a>
        </div>
      </div>
    </div>
  </section>

  <section class="case-contact" id="contact" aria-label="Contact">
    <p>Want to collaborate, or trade playlists? <span class="serif">Say hello.</span></p>
    <a class="btn" href="mailto:${site.email}"><span>${site.email}</span><span class="arrow">→</span></a>
  </section>
</main>
${footer(rel)}
${scripts(rel, ['site', 'about'])}
</body>
</html>
`;
}
