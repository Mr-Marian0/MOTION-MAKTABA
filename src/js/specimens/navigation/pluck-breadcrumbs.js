/** Pluck Breadcrumbs: a string is stretched under the trail; touching a crumb plucks it there and it rings in a standing wave, fixed at both pegs. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { crumbs, chooser } from './_nav.js';

const MODES = { Pluck: 0, '1st harmonic': 1, '2nd harmonic': 2, '3rd harmonic': 3 };

export const meta = {
  title: 'Pluck Breadcrumbs',
  element: 'Breadcrumbs',
  trigger: ['Hover', 'Click', 'Keyboard'],
  behavior: ['Position-aware', 'Physics-driven', 'Anchored'],
  effect: ['Standing-wave', 'Wave-propagation', 'Damped-oscillation'],
  purpose: ['Feedback', 'Delight', 'Wayfinding'],
  properties: ['Shape', 'Path'],
  description: 'A string is stretched between two pegs under the trail. Hover a crumb and the string is plucked lightly just below it; click and it is plucked hard. It rings as a standing wave, the sum of its harmonics, so the shape depends on where you plucked it, and it fades out the way a real string does. Pick a single harmonic to see its still nodes.',
  params: [
    { key: 'path', label: 'Path', group: 'Content', type: 'text', default: 'Music, Strings, Guitars, Acoustic' },
    { key: 'mode', label: 'Vibration', group: 'Motion', type: 'choice', options: Object.keys(MODES), default: 'Pluck', live: true },
    { key: 'pitch', label: 'Pitch', group: 'Motion', type: 'range', min: 0.5, max: 6, step: 0.25, unit: 'Hz', default: 2.5, live: true },
    { key: 'ring', label: 'Ring time', group: 'Motion', type: 'range', min: 0.5, max: 6, step: 0.25, unit: 's', default: 2.5, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const path = labelsOf(p.path, ['Music', 'Strings', 'Guitars', 'Acoustic']);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-plk">
        <nav class="sp-plk__wrap" aria-label="Breadcrumb">
          <ol class="sp-nv__crumbs">${crumbs(path)}</ol>
          <svg class="sp-plk__svg" aria-hidden="true"><path class="sp-plk__string" /><circle class="sp-plk__peg" r="4" /><circle class="sp-plk__peg" r="4" /></svg>
        </nav>
        <p class="sp-note">Hover to pluck lightly · click to pluck hard</p>
      </div>`);
    const wrap = k.$('.sp-plk__wrap');
    const str = k.$('.sp-plk__string');
    const pegs = k.$$('.sp-plk__peg');
    const as = k.$$('.sp-nv__crumbs a');
    let x0 = 0, L = 1, Y = 0, time = 0;
    let plucks = []; // { at: 0–1 along the string, h: px, t0 }

    // Plucked-string Fourier series: harmonic n has amplitude ∝ sin(nπ·at)/n², vibrates at n× the pitch, fixed at both ends.
    const shape = (u) => {
      let y = 0;
      const mode = MODES[p.mode] ?? 0;
      for (const q of plucks) {
        const t = time - q.t0;
        const fade = Math.exp(-t / (Number(p.ring) / 3));
        for (let n = mode || 1; n <= (mode || 8); n++) {
          const a = mode ? 1 : (2 / (n * n * Math.PI * Math.PI * q.at * (1 - q.at))) * Math.sin(n * Math.PI * q.at);
          y += q.h * a * Math.sin(n * Math.PI * u) * Math.cos(2 * Math.PI * Number(p.pitch) * n * t) * fade;
        }
      }
      return y;
    };
    const draw = () => {
      let d = '';
      for (let i = 0; i <= 64; i++) d += `${i ? 'L' : 'M'}${(x0 + (L * i) / 64).toFixed(1)} ${(Y + shape(i / 64)).toFixed(2)}`;
      str.setAttribute('d', d);
    };
    const tick = (t) => {
      time = t;
      plucks = plucks.filter((q) => time - q.t0 < Number(p.ring) * 2);
      draw();
      if (!plucks.length) gsap.ticker.remove(tick);
    };
    const pluck = (a, strength) => {
      if (reducedMotion) return;
      const em = parseFloat(getComputedStyle(wrap).fontSize);
      const r = a.getBoundingClientRect();
      const at = Math.min(0.95, Math.max(0.05, (r.left + r.width / 2 - wrap.getBoundingClientRect().left - x0) / L));
      plucks.push({ at, h: strength * em, t0: gsap.ticker.time });
      if (plucks.length > 6) plucks.shift();
      gsap.ticker.add(tick);
    };

    chooser(k, as, (i) => pluck(as[i], 0.85), path.length - 1);
    as.forEach((a) => k.on(a, 'pointerenter', () => pluck(a, 0.35)));
    k.resize(wrap, () => {
      const em = parseFloat(getComputedStyle(wrap).fontSize);
      x0 = em * 0.9;
      L = wrap.offsetWidth - em * 1.8;
      Y = wrap.offsetHeight - em * 1.1;
      pegs[0].setAttribute('cx', x0);
      pegs[1].setAttribute('cx', x0 + L);
      pegs.forEach((c) => c.setAttribute('cy', Y));
      draw();
    });

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
