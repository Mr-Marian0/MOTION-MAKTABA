/** Magnet Check: iron filings lie scattered around the box. Ticking magnetizes it: the filings rush in and stand on end around it. Unticking pushes them away. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { check, flip } from './_bc.js';

export const meta = {
  title: 'Magnet Check',
  element: 'Checkbox',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Attracted', 'Repelled', 'Randomized'],
  effect: ['Attraction-motion', 'Repulsion-motion', 'Convergence', 'Dispersion'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Position', 'Rotation'],
  description: 'Little iron filings lie scattered around the checkbox. Tick it and it becomes a magnet: the filings speed up as they rush in, nearest first, and line up pointing out from the box like a halo. Untick it and they are pushed away to new random spots.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Keep me signed in' },
    { key: 'count', label: 'Filings', group: 'Shape', type: 'range', min: 8, max: 40, step: 2, default: 22 },
    { key: 'speed', label: 'Pull time', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.5, live: true },
    tone('#111111'),
  ],
};

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="sp-mag__tick" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.count);
    const field = `<span class="sp-mag__field" aria-hidden="true">${'<i class="sp-mag__bit"></i>'.repeat(n)}</span>`;
    k.html(`<div class="sp sp-bc sp-mag">${check(p.label, 'sp-mag__item', TICK + field)}<p class="sp-note">Click the box</p></div>`);
    const bits = k.$$('.sp-mag__bit');
    const tick = k.$('.sp-mag__tick');
    const loose = () =>
      bits.forEach((b) => {
        const a = Math.random() * Math.PI * 2;
        const r = 3 + Math.random() * 3.5;
        b._r = r;
        b._pos = { x: `${Math.cos(a) * r}em`, y: `${Math.sin(a) * r}em`, rotation: gsap.utils.random(0, 180) };
      });
    loose();
    bits.forEach((b) => gsap.set(b, b._pos));
    gsap.set(tick, { autoAlpha: 0 });

    flip(k, k.$('.sp-mag__item'), (on) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      gsap.killTweensOf([...bits, tick]);
      if (on) {
        bits.forEach((b, i) => {
          const a = (i / n) * Math.PI * 2;
          gsap.to(b, { x: `${Math.cos(a) * 2}em`, y: `${Math.sin(a) * 2}em`, rotation: (a * 180) / Math.PI, duration: t, ease: 'power3.in', delay: (b._r - 3) * t * 0.15 });
        });
        gsap.to(tick, { autoAlpha: 1, duration: 0.2, delay: t * 1.2 });
        if (t) gsap.fromTo(bits, { scaleX: 1.6 }, { scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)', delay: t * 1.4 });
      } else {
        loose();
        gsap.to(tick, { autoAlpha: 0, duration: 0.15 });
        bits.forEach((b) => gsap.to(b, { ...b._pos, duration: t * 1.6, ease: 'power3.out', delay: Math.random() * t * 0.2 }));
      }
    });

    return () => k.destroy();
  },
};
