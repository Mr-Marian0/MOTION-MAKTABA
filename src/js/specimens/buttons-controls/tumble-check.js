/** Tumble Check: ticking makes the box hop and somersault forward, landing with the tick on; unticking somersaults it backward. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { check, flip } from './_bc.js';

export const meta = {
  title: 'Tumble Check',
  element: 'Checkbox',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Direction-aware', 'Reversible'],
  effect: ['Somersaulting', 'Tumbling', 'Jumping', 'Squashing'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Rotation', 'Position', 'Scale'],
  description: 'Tick a box and it crouches, jumps and does a full forward somersault, the tick appearing at the top of the flip, then lands with a squash. Untick it and it flips backward and lands empty.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Stretch, Warm up, Run' },
    { key: 'height', label: 'Jump', group: 'Motion', type: 'range', min: 0.5, max: 3, step: 0.1, unit: 'em', default: 1.6, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.2, step: 0.05, unit: 's', default: 0.6, live: true },
    tone('#b3412e'),
  ],
};

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="sp-tumble__tick" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = labelsOf(p.labels, ['Stretch', 'Warm up', 'Run']);
    k.html(`<div class="sp sp-bc sp-tumble"><div class="sp-tumble__list">${items.map((l) => check(l, 'sp-tumble__item', TICK)).join('')}</div><p class="sp-note">Tick the tasks</p></div>`);

    k.$$('.sp-tumble__item').forEach((el) => {
      const box = el.querySelector('.sp-bc__box');
      const tick = el.querySelector('.sp-tumble__tick');
      gsap.set(tick, { autoAlpha: 0 });
      flip(k, el, (on) => {
        gsap.killTweensOf([box, tick]);
        if (reducedMotion) return gsap.set(tick, { autoAlpha: on ? 1 : 0 });
        const t = Number(p.speed);
        gsap.timeline()
          .to(box, { scaleY: 0.8, scaleX: 1.1, y: 0, rotation: 0, duration: 0.1, transformOrigin: '50% 100%', ease: 'power2.in' })
          .set(box, { transformOrigin: '50% 50%' })
          .to(box, { scaleY: 1, scaleX: 1, duration: t * 0.2 })
          .to(box, { keyframes: { y: [0, `-${p.height}em`, 0], easeEach: 'sine.inOut' }, duration: t, ease: 'none' }, '<')
          .to(box, { rotation: on ? 360 : -360, duration: t, ease: 'power1.inOut' }, '<')
          .set(tick, { autoAlpha: on ? 1 : 0 }, `<${t * 0.5}`)
          .set(box, { rotation: 0, transformOrigin: '50% 100%' }, `>${t * 0.5}`)
          .to(box, { scaleY: 0.85, scaleX: 1.12, duration: 0.07 })
          .to(box, { scaleY: 1, scaleX: 1, duration: 0.45, ease: 'elastic.out(1, 0.4)' });
      });
    });

    return () => k.destroy();
  },
};
