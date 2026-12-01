/** Fractal Toggle: switching on grows a branching tree out of the switch, one generation of twigs after another; switching off draws it back in. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { sw, flip } from './_bc.js';

export const meta = {
  title: 'Fractal Toggle',
  element: 'Toggle',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Recursive', 'Generative', 'Reversible'],
  effect: ['Fractal-motion', 'Generative-motion', 'Extending'],
  purpose: ['Delight', 'Decoration', 'Feedback'],
  properties: ['Path', 'Scale'],
  description: 'Switch it on and a tree grows up out of the track: a trunk, then two branches from its tip, then two from each of those, generation by generation, ending in little leaves. Switch it off and it draws itself back in, twigs first.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Grow' },
    { key: 'depth', label: 'Generations', group: 'Shape', type: 'range', min: 3, max: 8, step: 1, default: 6 },
    { key: 'angle', label: 'Branch angle', group: 'Shape', type: 'range', min: 10, max: 50, step: 1, unit: '°', default: 26 },
    { key: 'speed', label: 'Time per generation', group: 'Motion', type: 'range', min: 0.05, max: 0.4, step: 0.01, unit: 's', default: 0.14, live: true },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const depth = Number(p.depth);
    const spread = (Number(p.angle) * Math.PI) / 180;
    const gens = Array.from({ length: depth }, () => []);
    const leaves = [];
    // Deterministic jitter so the tree has a natural look but the same shape every mount.
    const jit = (i) => Math.sin(i * 12.9898) * 0.18;
    let id = 0;
    const grow = (x, y, a, len, g) => {
      const x2 = x + Math.cos(a) * len;
      const y2 = y + Math.sin(a) * len;
      gens[g].push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" pathLength="1" stroke-width="${(depth - g) * 0.7 + 0.4}" data-g="${g}"/>`);
      if (g === depth - 1) return leaves.push(`<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="1.6"/>`);
      const j = jit(++id);
      grow(x2, y2, a - spread + j, len * 0.74, g + 1);
      grow(x2, y2, a + spread - j, len * 0.74, g + 1);
    };
    grow(50, 100, -Math.PI / 2, 26, 0);
    const tree = `<svg class="sp-frac__tree" viewBox="0 0 100 100" aria-hidden="true">${gens.flat().join('')}<g class="sp-frac__leaves">${leaves.join('')}</g></svg>`;
    k.html(`<div class="sp sp-bc sp-frac">${tree}${sw(p.label, 'sp-frac__sw')}<p class="sp-note">Click or press space</p></div>`);
    const knob = k.$('.sp-bc__knob');
    const track = k.$('.sp-bc__track');
    const levels = gens.map((_, g) => k.$$(`.sp-frac__tree path[data-g="${g}"]`));
    const dots = k.$$('.sp-frac__leaves circle');
    gsap.set(levels.flat(), { strokeDashoffset: 1 });
    gsap.set(dots, { scale: 0, transformOrigin: '50% 50%' });

    flip(k, k.$('.sp-frac__sw'), (on) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      const travel = track.clientWidth - knob.offsetWidth - knob.offsetLeft * 2;
      gsap.killTweensOf([knob, ...levels.flat(), ...dots]);
      gsap.to(knob, { x: on ? travel : 0, duration: t ? 0.35 : 0, ease: 'power3.inOut' });
      const tl = gsap.timeline({ delay: on ? t * 2 : 0 });
      const order = on ? levels : [...levels].reverse();
      if (!on) tl.to(dots, { scale: 0, duration: t * 1.5, ease: 'power2.in' });
      order.forEach((lv) => tl.to(lv, { strokeDashoffset: on ? 0 : 1, duration: t, ease: 'none' }));
      if (on) tl.to(dots, { scale: 1, duration: t * 3, ease: 'back.out(3)', stagger: { each: t * 0.05, from: 'random' } });
    });

    return () => k.destroy();
  },
};
