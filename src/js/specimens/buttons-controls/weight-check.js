/** Weight Check: a weight hangs over the box. Ticking cuts the rope; it free-falls, slams the box and stamps the tick. Unticking hauls it back up. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { check, flip } from './_bc.js';

export const meta = {
  title: 'Weight Check',
  element: 'Checkbox',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Gravity-driven', 'Reversible'],
  effect: ['Free-fall', 'Impact-motion', 'Squashing', 'Rising'],
  purpose: ['Feedback', 'Delight', 'Storytelling'],
  properties: ['Position', 'Scale', 'Opacity'],
  description: 'A heavy weight hangs on a rope above the checkbox. Tick it and the rope lets go: the weight speeds up as it falls, slams the box flat for a moment, kicks up dust and leaves the tick stamped in. Untick it and the rope hauls the weight back up.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Lock the vault' },
    { key: 'drop', label: 'Drop height', group: 'Motion', type: 'range', min: 2, max: 6, step: 0.25, unit: 'em', default: 4, live: true },
    { key: 'impact', label: 'Impact', group: 'Motion', type: 'range', min: 0, max: 0.5, step: 0.05, default: 0.3, live: true },
    tone('#111111'),
  ],
};

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="sp-wt__tick" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const weight = `<span class="sp-wt__hang" aria-hidden="true"><i class="sp-wt__rope"></i><i class="sp-wt__weight">kg</i></span>${'<i class="sp-wt__dust" aria-hidden="true"></i>'.repeat(4)}`;
    k.html(`<div class="sp sp-bc sp-wt">${check(p.label, 'sp-wt__item', TICK + weight)}<p class="sp-note">Click the box</p></div>`);
    const el = k.$('.sp-wt__item');
    const box = k.$('.sp-bc__box');
    const w = k.$('.sp-wt__hang'); // weight + rope move together
    const rope = k.$('.sp-wt__rope');
    const tick = k.$('.sp-wt__tick');
    const dust = k.$$('.sp-wt__dust');
    const up = () => `-${p.drop}em`;
    gsap.set(w, { y: up() });
    gsap.set(tick, { autoAlpha: 0 });

    flip(k, el, (on) => {
      gsap.killTweensOf([w, rope, box, tick, ...dust]);
      if (reducedMotion) return gsap.set(w, { y: on ? 0 : up() }), gsap.set(tick, { autoAlpha: on ? 1 : 0 }), gsap.set(rope, { scaleY: on ? 0 : 1 });
      const f = Number(p.impact);
      if (on)
        gsap.timeline()
          .to(rope, { scaleY: 0, duration: 0.15, transformOrigin: '50% 0%' })
          .to(w, { y: 0, duration: 0.35 + Number(p.drop) * 0.04, ease: 'power2.in' }, 0.05)
          .to(box, { scaleY: 1 - f, scaleX: 1 + f * 0.5, duration: 0.07, transformOrigin: '50% 100%' })
          .set(tick, { autoAlpha: 1 })
          .to(box, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.35)' })
          .to(w, { y: '-0.4em', duration: 0.12, ease: 'power2.out', yoyo: true, repeat: 1 }, '<')
          .fromTo(dust, { x: 0, y: 0, autoAlpha: 0.8, scale: 0.5 }, { x: (i) => (i % 2 ? 1 : -1) * (1.6 + i * 0.4) + 'em', y: '-0.6em', scale: 1.4, autoAlpha: 0, duration: 0.6, ease: 'power2.out' }, '<');
      else
        gsap.timeline()
          .to(rope, { scaleY: 1, duration: 0.2 })
          .to(w, { y: up(), duration: 0.7, ease: 'power2.inOut' })
          .to(tick, { autoAlpha: 0, duration: 0.25 }, 0.2);
    });

    return () => k.destroy();
  },
};
