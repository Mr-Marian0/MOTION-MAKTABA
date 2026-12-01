/** Fill Check: ticking pours water into the box; it rises with a rolling wave on top and sloshes, then the tick appears on the water. Unticking drains it. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { check, flip } from './_bc.js';

export const meta = {
  title: 'Fill Check',
  element: 'Checkbox',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Continuous', 'Reversible'],
  effect: ['Water-motion', 'Traveling-wave', 'Swaying'],
  purpose: ['Feedback', 'Progress', 'Delight'],
  properties: ['Size', 'Position', 'Rotation'],
  description: 'Tick a box and it fills with water. The surface has a little wave rolling across it, and the water sloshes from side to side as it rises, then the tick is drawn on top. Untick it and the water drains away.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Water the ferns, Fill the kettle, Top up the vase' },
    { key: 'speed', label: 'Fill time', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.05, unit: 's', default: 0.8, live: true },
    { key: 'slosh', label: 'Slosh', group: 'Motion', type: 'range', min: 0, max: 15, step: 1, unit: '°', default: 8, live: true },
    tone('#2f4a6b'),
  ],
};

const WAVE = '<svg class="sp-fill__wave" viewBox="0 0 80 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5Q10 0 20 5T40 5T60 5T80 5V10H0Z"/></svg>';
const TICK = '<svg class="sp-fill__tick" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = labelsOf(p.labels, ['Water the ferns', 'Fill the kettle', 'Top up the vase']);
    const inner = `<span class="sp-fill__tank"><span class="sp-fill__water">${WAVE}</span></span>${TICK}`;
    k.html(`<div class="sp sp-bc sp-fill"><div class="sp-fill__list">${items.map((l) => check(l, 'sp-fill__item', inner)).join('')}</div><p class="sp-note">Tick the tasks</p></div>`);
    const loops = [];

    k.$$('.sp-fill__item').forEach((el) => {
      const water = el.querySelector('.sp-fill__water');
      const wave = el.querySelector('.sp-fill__wave');
      const tick = el.querySelector('.sp-fill__tick path');
      gsap.set(water, { yPercent: 100 });
      gsap.set(tick, { strokeDashoffset: 1 });
      if (!reducedMotion) loops.push(gsap.to(wave, { xPercent: -50, duration: 1.1, ease: 'none', repeat: -1 }));
      flip(k, el, (on) => {
        const t = reducedMotion ? 0 : Number(p.speed);
        const s = Number(p.slosh);
        gsap.killTweensOf([water, tick]);
        if (on)
          gsap.timeline()
            .to(water, { yPercent: 8, duration: t, ease: 'power2.out' })
            .to(water, { keyframes: { rotation: [0, s, -s * 0.6, s * 0.3, 0] }, duration: t * 1.4, ease: 'none' }, 0)
            .to(tick, { strokeDashoffset: 0, duration: t * 0.5, ease: 'power2.out' }, t * 0.8);
        else
          gsap.timeline()
            .to(tick, { strokeDashoffset: 1, duration: t * 0.3 })
            .to(water, { yPercent: 100, rotation: 0, duration: t * 0.8, ease: 'power2.in' }, 0);
      });
    });

    return () => (loops.forEach((l) => l.kill()), k.destroy());
  },
};
