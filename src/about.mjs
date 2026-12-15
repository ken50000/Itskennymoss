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

// A cartoon Kennedy, drawn from her photos: locs up in two puffs with lighter tips, big smile,
// nose ring, gold chain, black tee, baggy denim shorts. Feet at (0,0), up is -y.
const rider = `
<g class="rider-body" stroke="#1d0a20" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
  <g class="rider-board">
    <path d="M-30 -9 Q-33 -15 -27 -13 L27 -13 Q33 -15 30 -9 Q28 -6 24 -6 L-24 -6 Q-28 -6 -30 -9Z" fill="#ff3d8b"/>
    <path d="M-22 -10.5 H22" stroke="#ffe14d" stroke-width="1.6" stroke-dasharray="3 3"/>
    <circle cx="-17" cy="-2.6" r="3.6" fill="#ffe14d"/><circle cx="17" cy="-2.6" r="3.6" fill="#ffe14d"/>
  </g>
  <path d="M-12 -15 L-14 -29" stroke-width="8.5"/><path d="M-12 -15 L-14 -29" stroke="#8a5636" stroke-width="5.5"/>
  <path d="M11 -15 L10 -29" stroke-width="8.5"/><path d="M11 -15 L10 -29" stroke="#8a5636" stroke-width="5.5"/>
  <path d="M-19 -13.5 Q-19 -19 -12 -19 Q-5 -19 -5 -14 Z" fill="#1d1a22"/><path d="M-19 -13.6 H-5" stroke="#fff" stroke-width="1.6"/>
  <path d="M4 -13.5 Q4 -19 11 -19 Q18 -19 18 -14 Z" fill="#1d1a22"/><path d="M4 -13.6 H18" stroke="#fff" stroke-width="1.6"/>
  <path d="M-15 -47 L15 -47 L19 -27 L3 -25 L0 -34 L-3 -25 L-19 -27 Z" fill="#8fb6dc"/>
  <path d="M-10 -40 v8 M10 -40 v8" stroke="#6f97c0" stroke-width="1.4"/>
  <path d="M-15 -45 L15 -45 L14 -68 Q0 -73 -14 -68 Z" fill="#1d1a22"/>
  <path d="M-6 -58 l3 -4 l3 4 l3 -4 l3 4" stroke="#fff" stroke-width="1.4" fill="none"/>
  <path d="M-14 -66 L-27 -58 L-38 -63" stroke-width="8"/><path d="M-14 -66 L-27 -58 L-38 -63" stroke="#8a5636" stroke-width="5"/>
  <path d="M-15 -67 L-20 -60" stroke="#1d1a22" stroke-width="7"/>
  <path d="M14 -66 L27 -74 L33 -86" stroke-width="8"/><path d="M14 -66 L27 -74 L33 -86" stroke="#8a5636" stroke-width="5"/>
  <path d="M15 -67 L20 -71" stroke="#1d1a22" stroke-width="7"/>
  <rect x="-3.5" y="-74" width="7" height="7" fill="#8a5636" stroke="none"/>
  <path d="M-6 -68 Q0 -61 6 -68" stroke="#ffcf3d" stroke-width="1.6" fill="none"/><circle cx="0" cy="-63" r="1.3" fill="#ffcf3d" stroke="none"/>
  <g class="locs" fill="none" stroke-width="4">
    <path d="M-9 -93 Q-20 -92 -22 -80"/><path d="M-9 -93 Q-17 -100 -24 -94"/><path d="M-9 -93 Q-12 -104 -20 -106"/>
    <path d="M9 -93 Q20 -92 22 -80"/><path d="M9 -93 Q17 -100 24 -94"/><path d="M9 -93 Q12 -104 20 -106"/>
    <path d="M-10 -86 Q-14 -78 -13 -70"/><path d="M10 -86 Q14 -78 13 -70"/>
  </g>
  <g class="locs-fill" fill="none" stroke-width="2.4" stroke="#4a2a18">
    <path d="M-9 -93 Q-20 -92 -22 -80"/><path d="M-9 -93 Q-17 -100 -24 -94"/><path d="M-9 -93 Q-12 -104 -20 -106"/>
    <path d="M9 -93 Q20 -92 22 -80"/><path d="M9 -93 Q17 -100 24 -94"/><path d="M9 -93 Q12 -104 20 -106"/>
    <path d="M-10 -86 Q-14 -78 -13 -70"/><path d="M10 -86 Q14 -78 13 -70"/>
  </g>
  <g fill="#c48a52" stroke="none"><circle cx="-22" cy="-80" r="2"/><circle cx="-24" cy="-94" r="2"/><circle cx="-20" cy="-106" r="2"/><circle cx="22" cy="-80" r="2"/><circle cx="24" cy="-94" r="2"/><circle cx="20" cy="-106" r="2"/><circle cx="-13" cy="-70" r="1.8"/><circle cx="13" cy="-70" r="1.8"/></g>
  <circle cx="0" cy="-82" r="12" fill="#8a5636"/>
  <path d="M-11 -86 Q0 -98 11 -86 Q6 -91 0 -91 Q-6 -91 -11 -86Z" fill="#3a2014"/>
  <circle cx="-9" cy="-93" r="5.5" fill="#3a2014"/><circle cx="9" cy="-93" r="5.5" fill="#3a2014"/>
  <path d="M-7 -84 q2.5 -2.5 5 0 M2 -84 q2.5 -2.5 5 0" fill="none" stroke-width="1.8"/>
  <path d="M-6 -78.5 Q0 -77 6 -78.5 Q4 -72 0 -72 Q-4 -72 -6 -78.5Z" fill="#fff" stroke-width="1.6"/>
  <circle cx="1.8" cy="-80.2" r="1" fill="none" stroke="#ffcf3d" stroke-width="0.9"/>
  <ellipse cx="-8" cy="-79" rx="2.6" ry="1.6" fill="#ff6b8b" opacity="0.45" stroke="none"/><ellipse cx="8" cy="-79" rx="2.6" ry="1.6" fill="#ff6b8b" opacity="0.45" stroke="none"/>
</g>`;

const skateScene = `
<svg class="pc-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="pc-skate-t">
  <title id="pc-skate-t">Cartoon Kennedy skating back and forth on a halfpipe at sunrise</title>
  <defs>
    <linearGradient id="sk-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff3d8b"/><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ffe14d"/></linearGradient>
    <linearGradient id="sk-ramp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9d6"/><stop offset="1" stop-color="#f3a77a"/></linearGradient>
    <linearGradient id="sk-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a2357" stop-opacity=".35"/><stop offset=".5" stop-color="#7a2357" stop-opacity="0"/><stop offset="1" stop-color="#7a2357" stop-opacity=".35"/></linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#sk-sky)"/>
  <circle cx="300" cy="96" r="44" fill="#fff3a8" opacity=".9"/>
  <g fill="#b0105f" opacity=".55"><path d="M0 150 Q30 120 60 140 Q90 110 120 138 Q150 118 170 150 V300 H0Z"/><path d="M250 150 Q280 122 310 142 Q340 116 372 140 Q390 130 400 140 V300 H250Z"/></g>
  <g stroke="#6e1257" stroke-width="2" opacity=".6"><path d="M0 170 H400"/>${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 20} 170 V196"/>`).join('')}<path d="M0 196 H400"/></g>
  <path d="M10 60 H40 V90 A160 160 0 0 0 360 90 V60 H390 V300 H10Z" fill="url(#sk-ramp)" stroke="#1d0a20" stroke-width="3"/>
  <path d="M40 90 A160 160 0 0 0 360 90" fill="none" stroke="url(#sk-shade)" stroke-width="40" opacity=".6"/>
  <path d="M72 200 l14 6 M300 214 l16 -4 M170 246 l20 2" stroke="#d9805a" stroke-width="2" stroke-linecap="round"/>
  <path d="M10 58 H44 M356 58 H390" stroke="#1d0a20" stroke-width="5" stroke-linecap="round"/>
  <circle cx="40" cy="90" r="4.5" fill="#d8dbe2" stroke="#1d0a20" stroke-width="2"/><circle cx="360" cy="90" r="4.5" fill="#d8dbe2" stroke="#1d0a20" stroke-width="2"/>
  <text x="200" y="285" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="20" fill="#d9805a" opacity=".7" letter-spacing="2">SINCE 2021</text>
  <g class="rider" transform="translate(200 250)">${rider}</g>
</svg>`;

const micScene = `
<svg class="pc-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="pc-mic-t">
  <title id="pc-mic-t">A glossy microphone in a spotlight with sound waves and records floating around it</title>
  <defs>
    <radialGradient id="mc-bg" cx="50%" cy="35%" r="80%"><stop offset="0" stop-color="#ff6fae"/><stop offset=".55" stop-color="#d4148f"/><stop offset="1" stop-color="#3a0f3f"/></radialGradient>
    <linearGradient id="mc-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity=".7"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient>
    <radialGradient id="mc-head" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#d9dde5"/><stop offset=".75" stop-color="#7d8494"/><stop offset="1" stop-color="#3d4250"/></radialGradient>
    <linearGradient id="mc-body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b1b22"/><stop offset=".35" stop-color="#5a5f6e"/><stop offset=".5" stop-color="#c8ccd6"/><stop offset=".65" stop-color="#4a4f5c"/><stop offset="1" stop-color="#15151b"/></linearGradient>
    <linearGradient id="mc-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a4b00"/><stop offset=".45" stop-color="#ffe14d"/><stop offset="1" stop-color="#b86a00"/></linearGradient>
    <pattern id="mc-mesh" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H6M0 0V6" stroke="#2a2d36" stroke-width=".9" opacity=".55"/></pattern>
    <clipPath id="mc-clip"><circle cx="0" cy="0" r="44"/></clipPath>
  </defs>
  <rect width="400" height="300" fill="url(#mc-bg)"/>
  <path d="M170 0 H230 L330 300 H70Z" fill="url(#mc-beam)" class="mc-beam"/>
  <g class="mc-waves" fill="none" stroke="#ffe14d" stroke-width="3" stroke-linecap="round">
    <path d="M118 92 Q100 120 118 148"/><path d="M96 78 Q70 120 96 162"/><path d="M74 64 Q40 120 74 176"/>
    <path d="M282 92 Q300 120 282 148"/><path d="M304 78 Q330 120 304 162"/><path d="M326 64 Q360 120 326 176"/>
  </g>
  <g class="mc-orbit"><g class="mc-rec" transform="translate(70 230)"><circle r="22" fill="#141418"/><circle r="15" fill="none" stroke="#2c2c34" stroke-width="1"/><circle r="8" fill="#ffb800"/><circle r="1.6" fill="#141418"/></g>
  <g class="mc-rec" transform="translate(335 215)"><circle r="16" fill="#141418"/><circle r="10" fill="none" stroke="#2c2c34" stroke-width="1"/><circle r="6" fill="#ff3d8b"/><circle r="1.4" fill="#141418"/></g></g>
  <g class="mc-notes" fill="#fff" font-family="serif" font-size="28">
    <text x="60" y="70">♪</text><text x="320" y="60">♫</text><text x="300" y="150" font-size="20">♪</text><text x="96" y="186" font-size="18">♫</text>
  </g>
  <g class="mc-mic" transform="translate(200 112) rotate(-14)">
    <path d="M-16 50 L-10 150 Q0 158 10 150 L16 50Z" fill="url(#mc-body)" stroke="#0d0d12" stroke-width="2"/>
    <rect x="-24" y="34" width="48" height="18" rx="5" fill="url(#mc-gold)" stroke="#5a3000" stroke-width="1.5"/>
    <circle r="44" fill="url(#mc-head)" stroke="#2a2d36" stroke-width="2"/>
    <g clip-path="url(#mc-clip)"><rect x="-44" y="-44" width="88" height="88" fill="url(#mc-mesh)"/></g>
    <path d="M-44 0 H44" stroke="#2a2d36" stroke-width="2" opacity=".6"/>
    <ellipse cx="-16" cy="-20" rx="12" ry="8" fill="#fff" opacity=".7" transform="rotate(-30 -16 -20)"/>
  </g>
  <g class="mc-eq" fill="#ffe14d">${Array.from({ length: 16 }, (_, i) => `<rect x="${92 + i * 14}" y="262" width="9" height="30" rx="2" style="--i:${i}"/>`).join('')}</g>
</svg>`;

const creativeScene = `
<svg class="pc-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-labelledby="pc-cr-t">
  <title id="pc-cr-t">Floating design objects: a pen-tool curve with handles, type specimens, color swatches and abstract shapes</title>
  <defs>
    <linearGradient id="cr-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe14d"/><stop offset=".5" stop-color="#ff9a3d"/><stop offset="1" stop-color="#ff3d8b"/></linearGradient>
    <pattern id="cr-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#1d0a20" stroke-opacity=".12" stroke-width="1"/></pattern>
  </defs>
  <rect width="400" height="300" fill="url(#cr-bg)"/><rect width="400" height="300" fill="url(#cr-grid)"/>
  <g class="cr-f f1"><rect x="34" y="34" width="150" height="104" rx="8" fill="#fff6ec" stroke="#1d0a20" stroke-width="2.5"/>
    <text x="44" y="30" font-family="JetBrains Mono, monospace" font-size="10" fill="#1d0a20">Frame · kennedy.fig</text>
    <text x="52" y="110" font-family="Instrument Serif, serif" font-style="italic" font-size="64" fill="#d4148f">Aa</text>
    <text x="126" y="72" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="30" fill="#1d0a20">Kc</text>
    <path d="M126 92 h44 M126 102 h32 M126 112 h40" stroke="#1d0a20" stroke-width="3" stroke-linecap="round" opacity=".35"/></g>
  <g class="cr-f f2" fill="none" stroke="#1d0a20" stroke-width="3">
    <path d="M214 214 C 240 120, 330 250, 364 140" stroke="#130a26"/>
    <path d="M214 214 L240 120 M364 140 L330 250" stroke-width="1.5" stroke-dasharray="4 3"/>
    <rect x="208" y="208" width="12" height="12" fill="#fff"/><rect x="358" y="134" width="12" height="12" fill="#fff"/>
    <circle cx="240" cy="120" r="5" fill="#ff3d8b"/><circle cx="330" cy="250" r="5" fill="#ff3d8b"/></g>
  <g class="cr-f f3">${['#ffe14d', '#ffb800', '#ff7a1a', '#ff6b5b', '#ff3d8b', '#d4148f'].map((c, i) => `<rect x="${226 + i * 26}" y="34" width="22" height="44" rx="5" fill="${c}" stroke="#1d0a20" stroke-width="2"/>`).join('')}</g>
  <g class="cr-f f4"><circle cx="86" cy="220" r="40" fill="#d4148f" stroke="#1d0a20" stroke-width="2.5"/><circle cx="86" cy="220" r="40" fill="none" stroke="#ffe14d" stroke-width="2" stroke-dasharray="2 6" transform="translate(10 -8)"/></g>
  <g class="cr-f f5"><path d="M150 268 l26 -46 l26 46z" fill="#ffe14d" stroke="#1d0a20" stroke-width="2.5"/></g>
  <g class="cr-f f6"><path d="M330 100 l6 18 l18 6 l-18 6 l-6 18 l-6 -18 l-18 -6 l18 -6z" fill="#fff" stroke="#1d0a20" stroke-width="2"/></g>
  <g class="cr-f f7"><path d="M174 170 l0 30 l8 -8 l6 14 l6 -3 l-6 -13 l11 0z" fill="#130a26" stroke="#fff" stroke-width="1.5"/></g>
  <path class="cr-f f8" d="M20 160 q15 -15 30 0 t30 0 t30 0" fill="none" stroke="#130a26" stroke-width="4" stroke-linecap="round"/>
</svg>`;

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

  const cards = [
    { key: 'skate', title: 'Skateboarding', tag: 'Off the clock · since 2021', art: skateScene,
      text: "I'm a sponsored skateboarder. Skating taught me to fall, get up, and try the trick again, which is most of design, honestly." },
    { key: 'music', title: 'Music + DJing', tag: 'Making, mixing, performing', art: micScene,
      text: 'Music is the other half of my creative life. I make music, I DJ, and I love performing: reading a room and building a set is a lot like designing a flow.' },
    { key: 'creative', title: 'Creative identity', tag: 'Designer · Experience architect', art: creativeScene,
      text: 'Type, color, pixels and process. I love making things that feel polished, and I love visual QA even more: chasing every mismatch until what ships matches what I designed.' },
  ];

  const tracks = [
    { n: '01', t: 'Michigan, then Michigan State', d: 'Where it started',
      b: `I'm originally from West Bloomfield, Michigan. I studied <strong>Experience Architecture</strong> at Michigan State University, MSU's human-computer interaction program, and graduated in May 2025 with a B.A. It's where I learned to design around people first and screens second.` },
    { n: '02', t: 'Finding my way into UX', d: 'The journey',
      b: `I didn't wait for graduation to start. In 2022 I became the UX design lead on <a href="${rel}work/ani/">Ani</a>, an animanga social app, and designed it from its first screens through an MVP. In summer 2024 I designed for MSU's ADA accessibility office, then interned in product management at Walmart Global Tech, where I turned research into a prototype for an internal expense platform and presented it to the CTO.` },
    { n: '03', t: 'Walmart Global Tech', d: '2024 to now',
      b: `Today I'm a UX designer at Walmart Global Tech. I design the UI for ReimburseMe, the expense app 9K+ associates use to get paid back, on a team led by a senior UX designer. I've designed flows like receipt capture and per diem, and I now own the UI for itemizations.` },
    { n: '04', t: 'Skateboarding', d: 'Since 2021',
      b: `Outside of design, I'm a sponsored skateboarder and creator. The skatepark is where I go to reset, and where I learned that progress is mostly repetition with a good attitude.`, photo: true },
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
      <div class="dj-sun" data-speed="0.15"></div>
      <div class="dj-city far" data-speed="0.08">${skyline(7, { fill: '#c21a7e', h: 260, min: 70, max: 230 })}</div>
      <canvas class="dj-viz"></canvas>
      <div class="dj-city near" data-speed="0.03">${skyline(21, { fill: '#2a0c30', h: 220, min: 40, max: 180, win: '#ffcf5a' })}</div>
      <div class="dj-floaters">${floaters.map(([k, c, s]) => `<span class="floater ${c}" data-speed="${s}">${fsvg[k]}</span>`).join('')}</div>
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

  <section class="sides" aria-labelledby="sides-title">
    <div class="container">
      <p class="eyebrow mono">Three sides of me</p>
      <h2 class="section-title" id="sides-title"><span class="split-line"><span>Skate. Spin.</span></span><span class="split-line"><span class="serif" style="--d:120ms">Design.</span></span></h2>
    </div>
    <div class="pc" data-pc aria-roledescription="carousel" aria-label="Three sides of Kennedy">
      <div class="pc-stage" data-pc-stage>
        <div class="pc-ring" data-pc-ring>
          ${cards.map((c, i) => `<div class="pc-card pc-${c.key}" data-pc-card="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${cards.length}: ${esc(c.title)}">
            <div class="pc-frame">
              <div class="pc-glow" aria-hidden="true"></div>
              ${c.art}
              <div class="pc-cap"><p class="mono">${esc(c.tag)}</p><h3>${esc(c.title)}</h3></div>
              <div class="pc-shade" aria-hidden="true"></div>
            </div>
            <div class="pc-reflect" aria-hidden="true"></div>
          </div>`).join('\n          ')}
        </div>
      </div>
      <div class="pc-ui container">
        <button type="button" class="pc-btn" data-pc-prev aria-label="Previous side"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="pc-tabs" role="tablist" aria-label="Choose a side">
          ${cards.map((c, i) => `<button type="button" role="tab" class="pc-tab" data-pc-tab="${i}" aria-selected="${i === 0}" aria-controls="pc-text">${esc(c.title)}</button>`).join('')}
        </div>
        <button type="button" class="pc-btn" data-pc-next aria-label="Next side"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
      <div class="pc-text container" id="pc-text" aria-live="polite">
        ${cards.map((c, i) => `<p data-pc-text="${i}"${i ? ' hidden' : ''}>${esc(c.text)}</p>`).join('')}
      </div>
      <p class="pc-hint mono container"><span class="hint-mouse">Drag to spin · click a side to bring it forward · arrow keys work too</span><span class="hint-touch">Swipe to spin · tap a side to bring it forward</span></p>
    </div>
  </section>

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
