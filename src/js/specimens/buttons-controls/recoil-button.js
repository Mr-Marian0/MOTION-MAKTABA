/** Recoil Button: clicking fires a pellet out of the button's nose; the button kicks back hard and creeps forward to where it was. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Recoil Button',
  element: 'Primary button',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Event-driven', 'Self-repositioning', 'Interruptible'],
  effect: ['Recoiling', 'Recoil-motion', 'Ejecting'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Position', 'Rotation', 'Scale', 'Opacity'],
  description: 'A "send" button with a nose. Click and it fires a pellet off to the right with a puff ring at the nose, while the button jolts back and tips up from the kick, then slowly eases forward to its place.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Send' },
    { key: 'kick', label: 'Kick back', group: 'Motion', type: 'range', min: 0.2, max: 2.5, step: 0.1, unit: 'em', default: 1.2, live: true },
    { key: 'settle', label: 'Return time', group: 'Motion', type: 'range', min: 0.2, max: 1.6, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#111111'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const fx = '<i class="sp-recoil__ring" aria-hidden="true"></i><i class="sp-recoil__shot" aria-hidden="true"></i>';
    k.html(`<div class="sp sp-bc sp-recoil"><div class="sp-recoil__wrap">${btn(labelsOf(p.label, ['Send'])[0], 'sp-recoil__btn')}${fx}</div><p class="sp-note">Click to fire</p></div>`);
    const b = k.$('.sp-recoil__btn');
    const ring = k.$('.sp-recoil__ring');
    const shot = k.$('.sp-recoil__shot');

    k.on(b, 'click', () => {
      if (reducedMotion) return gsap.fromTo(b, { opacity: 0.6 }, { opacity: 1, duration: 0.3 });
      const kick = Number(p.kick);
      gsap.killTweensOf([b, ring, shot]);
      gsap.timeline()
        .to(b, { x: `-${kick}em`, rotation: -4, duration: 0.06, ease: 'power4.out' })
        .to(b, { x: 0, rotation: 0, duration: Number(p.settle), ease: 'power2.inOut' })
        .fromTo(ring, { scale: 0.3, autoAlpha: 1 }, { scale: 1.8, autoAlpha: 0, duration: 0.45, ease: 'power2.out' }, 0)
        .fromTo(shot, { x: 0, autoAlpha: 1, scaleX: 2.5 }, { x: '9em', scaleX: 1, autoAlpha: 0, duration: 0.45, ease: 'power2.out' }, 0);
    });

    return () => k.destroy();
  },
};
