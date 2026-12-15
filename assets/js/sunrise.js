/* The opening sunrise. The <head> script has already chosen a starting state:
   - arriving from outside the site, or refreshing: html.intro-0 (night) and this file plays the sequence
   - coming back from a case study (link or Back button), or reduced motion: the homepage shows straight away
   States are CSS classes; this file only changes classes on a timeline, so the animation itself is
   opacity and transform on the GPU. Any key, click, wheel, or touch skips to the end. */
(() => {
  const root = document.documentElement;
  const done = () => dispatchEvent(new Event('sunrise:done'));

  const replay = document.querySelectorAll('[data-replay-sunrise]');
  replay.forEach((b) => b.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: 'auto' });
    location.reload();
  }));

  if (!root.classList.contains('intro-0')) {
    root.classList.add('intro-in');
    requestAnimationFrame(done);
    return;
  }

  const timers = [];
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  let finished = false;

  function finish(skipped) {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => removeEventListener(e, onSkip, true));
    if (skipped) root.classList.add('no-anim');
    root.classList.remove('intro-0', 'intro-1', 'intro-2', 'glow', 'rise2');
    root.classList.add('intro-in');
    if (skipped) {
      void root.offsetWidth;
      requestAnimationFrame(() => root.classList.remove('no-anim'));
    }
    document.querySelector('.skip-target')?.focus?.({ preventScroll: true });
    done();
  }
  function onSkip(e) {
    // Tab moves focus to the skip button first; let it through.
    if (e.type === 'keydown' && (e.key === 'Tab' || e.key === 'Shift')) return;
    if (e.type === 'pointerdown' && e.target.closest('.intro-skip')) return;
    finish(true);
  }
  ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach((e) => addEventListener(e, onSkip, { capture: true, passive: true }));
  document.querySelector('.intro-skip')?.addEventListener('click', () => finish(true));

  // About 2.5 seconds in all: short enough that nobody waits, long enough to feel like a sunrise.
  // Greeting follows the visitor's clock.
  const h = new Date().getHours();
  const cap = document.querySelector('.intro-caption');
  if (cap) cap.textContent = h < 5 || h >= 18 ? 'Good evening.' : h < 12 ? 'Good morning.' : 'Good afternoon.';
  // Scene 1: darkness, then a glow on the horizon.
  at(80, () => root.classList.add('glow'));
  // The sun begins to rise; dawn colors spread.
  at(500, () => { root.classList.remove('intro-0'); root.classList.add('intro-1'); });
  // Scene 2: brighter, yellow, orange and pink blend in.
  at(1250, () => root.classList.add('rise2'));
  // Full brightness: the world saturates with light.
  at(1900, () => { root.classList.remove('intro-1', 'rise2'); root.classList.add('intro-2'); });
  // Scene 3: the light settles into the homepage; name and navigation arrive.
  at(2450, () => finish(false));
})();
