/** Zoom Radio: the chosen dot scales up until it fills its whole option like a pill; the old one shrinks back into its dot. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { radios, radioGroup } from './_bc.js';

export const meta = {
  title: 'Zoom Radio',
  element: 'Radio',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Reversible'],
  effect: ['Scaling', 'Contracting'],
  purpose: ['Feedback', 'Focus', 'Hierarchy'],
  properties: ['Scale', 'Color', 'Clip & mask'],
  description: 'Pick an option and the little dot in it scales up until it fills the whole option, which turns into a solid pill. The option you left shrinks back down into its dot.',
  params: [
    { key: 'labels', label: 'Options', group: 'Content', type: 'text', default: 'Standard, Express, Overnight' },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.55, live: true },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`<div class="sp sp-bc sp-zoom">${radios(labelsOf(p.labels, ['Standard', 'Express', 'Overnight']), '', '<i class="sp-zoom__ink"></i>')}<p class="sp-note">Pick one</p></div>`);
    const items = k.$$('.sp-bc__radio');
    const inks = k.$$('.sp-zoom__ink');
    const big = (i) => {
      // Scale that makes the ink circle cover the option from the dot's center.
      const o = items[i];
      return (Math.hypot(o.offsetWidth, o.offsetHeight) * 2) / inks[i].offsetWidth;
    };
    const fill = (i, on, t) => {
      items[i].classList.toggle('is-on', on);
      gsap.to(inks[i], { scale: on ? big(i) : 0, duration: t, ease: on ? 'power3.out' : 'power3.inOut', overwrite: true });
    };
    gsap.set(inks, { scale: 0 });
    fill(0, true, 0);
    radioGroup(k, items, (i, prev) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      fill(prev, false, t * 0.8);
      fill(i, true, t);
    });
    k.resize(items[0], () => items.forEach((o, i) => o.classList.contains('is-on') && gsap.set(inks[i], { scale: big(i) })));

    return () => k.destroy();
  },
};
