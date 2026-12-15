# Kennedy Campbell — Sunrise portfolio

An immersive UX portfolio: a sunrise intro, a grass-covered name you mow to reveal, a draggable work carousel, and nine case studies.

Live (GitHub Pages, from `main` / root): https://ken50000.github.io/Itskennymoss/
Every push to `main` deploys through the "pages build and deployment" workflow; check its run in the Actions tab.

## How it's built

Plain HTML, CSS and JavaScript. No framework, no dependencies. A small Node script writes the pages.

| What | Where |
|------|-------|
| Name, intro, email, LinkedIn, project list, experience, skills | `src/content.mjs` |
| Résumé text | `src/resume.mjs` (keep in sync with `resume.pdf`) |
| Case study bodies (open projects) | `src/cases/<slug>.html` |
| Page templates | `src/build.mjs` |
| Styles | `assets/css/main.css` (shared + home), `case.css`, `resume.css` |
| Sunrise intro | `assets/js/sunrise.js` (+ the state classes in `main.css`) |
| Grass name | `assets/js/grass.js` |
| Carousel, hover light, copy email | `assets/js/home.js` |
| Case pages (passcode, device flip, video, section index, lightbox) | `assets/js/case.js` |
| About page (DJ rig, 3D personality carousel, liner notes) | `src/about.mjs`, `assets/css/about.css`, `assets/js/about.js` |
| Résumé unballing entrance, print | `assets/js/resume.js` (+ the `unball-*` classes in `resume.css`) |
| Images | `assets/img/<slug>/<name>.webp` (sizes in `src/image-sizes.json`) |
| NDA projects (encrypted) | `locked/` |

After editing anything in `src/`, run:

```
node src/build.mjs
```

and commit the generated `index.html`, `about/`, `resume/` and `work/` files with your change.

### Adding an image to a case study

1. Save it as `assets/img/<slug>/<name>.webp` (about 1600px wide).
2. Add its size to `src/image-sizes.json`.
3. Rebuild. Every `<img-slot src="<slug>/<name>">` that was showing "Image to be added" now shows the image.

### Content rules

- Facts come only from Kennedy. Nothing is invented: no metrics, dates, roles or outcomes.
- Unknowns stay visible: `<todo label="…">…</todo>` in a case body, `null` for a fact in `content.mjs`.
- Team results are labeled as team results.
- NDA projects (ReimburseMe, Walmart Intake Form Redesign, Data Platform Concept) stay encrypted in `locked/`.
  They were made with `scripts/lock-case.mjs` in the original portfolio repo; the passcode and originals are not here.

### Motion and accessibility

- The sunrise (about 2.5s) plays on every refresh and on any arrival from outside the site, but not when moving
  between pages of the site. It can be skipped with any key, click, scroll or the Skip button, and never plays with
  reduced motion on. "Replay the sunrise" is in the footer.
- The name is a real `<h1>`. `assets/js/grass.js` covers it in short grass trimmed tightly to each letter, with
  shading and a dark extruded edge so it reads before it is mowed; the canvases are decorative. "Mow it for me" does the same thing from a keyboard.
  With reduced motion the grass is off and the plain name shows.
- About: the records spin with Kennedy's photos as the labels; hover speeds a deck up, dragging a record scratches it, and
  the A/B buttons pause each deck. The carousel turns by drag, click, the arrows, the tabs or arrow keys, and advances on
  its own when idle. With reduced motion nothing spins or auto-advances.
- Résumé: a crumpled sheet unballs into the résumé on arrival (not on back/forward). Any key, click, scroll or "Skip
  animation" jumps straight to it; "Replay the unfold" plays it again. The résumé text is always in the page, so
  screen readers, search and Print get it immediately. Never plays with reduced motion.
