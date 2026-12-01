/** Origami Check: the box is covered by two paper flaps that unfold outward like doors to reveal the tick, and fold shut again. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { check, flip } from './_bc.js';

export const meta = {
  title: 'Origami Check',
  element: 'Checkbox',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Reversible'],
  effect: ['Unfolding', 'Folding', 'Axial-rotation'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Rotation', 'Depth (z)', 'Path'],
  description: 'Each box is shut by two paper flaps. Ticking it unfolds the flaps outward like little doors, then the tick is drawn on the colored paper inside. Unticking wipes the tick and folds the flaps closed.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Read the brief, Fold the samples, Post them' },
    { key: 'open', label: 'Unfold angle', group: 'Motion', type: 'range', min: 90, max: 175, step: 5, unit: '°', default: 150, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.4, step: 0.05, unit: 's', default: 0.6, live: true },
    tone('#b3412e'),
  ],
};

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="sp-ori__tick" d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = labelsOf(p.labels, ['Read the brief', 'Fold the samples', 'Post them']);
    const inner = `${TICK}<i class="sp-ori__flap sp-ori__flap--l"></i><i class="sp-ori__flap sp-ori__flap--r"></i>`;
    k.html(`<div class="sp sp-bc sp-ori"><div class="sp-ori__list">${items.map((l) => check(l, 'sp-ori__item', inner)).join('')}</div><p class="sp-note">Tick the tasks</p></div>`);

    k.$$('.sp-ori__item').forEach((el) => {
      const [l, r] = el.querySelectorAll('.sp-ori__flap');
      const tick = el.querySelector('.sp-ori__tick');
      gsap.set(tick, { strokeDashoffset: 1 });
      flip(k, el, (on) => {
        const t = reducedMotion ? 0 : Number(p.speed);
        const a = Number(p.open);
        gsap.killTweensOf([l, r, tick]);
        const tl = gsap.timeline();
        if (on)
          tl.to(l, { rotationY: -a, duration: t, ease: 'back.out(1.4)' })
            .to(r, { rotationY: a, duration: t, ease: 'back.out(1.4)' }, t * 0.15)
            .to(tick, { strokeDashoffset: 0, duration: t * 0.6, ease: 'power2.out' }, t * 0.5);
        else
          tl.to(tick, { strokeDashoffset: 1, duration: t * 0.3, ease: 'power1.in' })
            .to(r, { rotationY: 0, duration: t * 0.8, ease: 'power3.inOut' }, 0)
            .to(l, { rotationY: 0, duration: t * 0.8, ease: 'power3.inOut' }, t * 0.15);
      });
    });

    return () => k.destroy();
  },
};
