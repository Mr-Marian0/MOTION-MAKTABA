/** Ripple Sidebar: tapping an item sends a wave travelling up and down the sidebar: its edge ripples and each item rides the wave as it passes. */
import { kit, bars, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Ripple Sidebar',
  element: 'Sidebar',
  trigger: ['Click', 'Hover', 'Keyboard'],
  behavior: ['Position-aware', 'Cascading', 'Physics-driven'],
  effect: ['Surface-wave', 'Traveling-wave', 'Wave-propagation'],
  purpose: ['Feedback', 'Continuity', 'Delight'],
  properties: ['Position', 'Shape', 'Path'],
  description: 'Pick an item and the sidebar behaves like a water surface struck at that point: a wave packet sets off up and down from it. You can watch it travel along the sidebar\'s edge, and each item rides out and back as the wave reaches it, nearer ones first and stronger, farther ones later and weaker. Hovering sends a gentler ripple.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Harbour, Pier, Lighthouse, Beach, Reef, Lagoon' },
    { key: 'amp', label: 'Wave height', group: 'Motion', type: 'range', min: 0.2, max: 2.5, step: 0.1, unit: 'em', default: 1, live: true },
    { key: 'speed', label: 'Wave speed', group: 'Motion', type: 'range', min: 5, max: 50, step: 1, unit: 'em/s', default: 16, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-rpl">
        <nav class="sp-nv__side" aria-label="Specimen sidebar">
          <b>Coast</b>
          <ul>${links(labelsOf(p.labels, ['Harbour', 'Pier', 'Lighthouse', 'Beach', 'Reef', 'Lagoon']))}</ul>
        </nav>
        <svg class="sp-rpl__edge" aria-hidden="true"><path /></svg>
        <div class="sp-nv__page"><p class="sp-note sp-note--inline">Click an item · hover for a small ripple</p>${bars(6)}</div>
      </div>`);
    const side = k.$('.sp-nv__side');
    const edge = k.$('.sp-rpl__edge path');
    const as = k.$$('.sp-nv__side a');
    let waves = []; // { y0, a (px), t0 }
    let running = false;

    // A wave packet: a few crests inside a Gaussian envelope moving away from y0 in both directions, fading with distance.
    const disp = (y, t, em) => {
      let d = 0;
      const v = Number(p.speed) * em;
      const lam = 2.4 * em;
      for (const w of waves) {
        const s = Math.abs(y - w.y0) - v * (t - w.t0);
        d += w.a * Math.exp(-((s / (1.4 * em)) ** 2)) * Math.cos((2 * Math.PI * s) / lam) / (1 + Math.abs(y - w.y0) / (8 * em));
      }
      return d;
    };
    const draw = (t) => {
      const em = parseFloat(getComputedStyle(side).fontSize);
      const W = side.offsetWidth;
      const H = side.offsetHeight;
      let d = '';
      for (let i = 0; i <= 60; i++) {
        const y = (H * i) / 60;
        d += `${i ? 'L' : 'M'}${(W + disp(y, t, em)).toFixed(1)} ${y.toFixed(1)}`;
      }
      edge.setAttribute('d', `${d} L0 ${H} L0 0Z`);
      as.forEach((a) => (a.style.translate = `${disp(a.offsetTop + a.offsetHeight / 2, t, em).toFixed(2)}px 0`));
    };
    const tick = (t) => {
      const em = parseFloat(getComputedStyle(side).fontSize);
      const life = side.offsetHeight / (Number(p.speed) * em) + 0.6;
      waves = waves.filter((w) => t - w.t0 < life);
      draw(t);
      if (!waves.length) (running = false), gsap.ticker.remove(tick), draw(t);
    };
    const strike = (a, strength) => {
      if (reducedMotion) return;
      const em = parseFloat(getComputedStyle(side).fontSize);
      waves.push({ y0: a.offsetTop + a.offsetHeight / 2, a: strength * Number(p.amp) * em, t0: gsap.ticker.time });
      if (!running) (running = true), gsap.ticker.add(tick);
    };
    chooser(k, as, (i) => strike(as[i], 1));
    as.forEach((a) => k.on(a, 'pointerenter', () => strike(a, 0.3)));
    k.resize(side, () => draw(gsap.ticker.time));

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
