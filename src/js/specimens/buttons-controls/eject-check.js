/** Eject Check: ticking drops a tile into the box like a slot; unticking ejects it, spinning, straight up and out. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { check, flip } from './_bc.js';

export const meta = {
  title: 'Eject Check',
  element: 'Checkbox',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Reversible'],
  effect: ['Ejecting', 'Dropping', 'Squashing'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Position', 'Rotation', 'Scale'],
  description: 'The box is a slot. Tick it and a tile with a tick on it drops in from above and the box gives under it. Untick it and the box springs, firing the tile straight up and out, spinning as it goes.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Disk A, Disk B, Disk C' },
    { key: 'height', label: 'Eject height', group: 'Motion', type: 'range', min: 1, max: 6, step: 0.25, unit: 'em', default: 3.5, live: true },
    { key: 'spin', label: 'Spin', group: 'Motion', type: 'range', min: 0, max: 720, step: 30, unit: '°', default: 270, live: true },
    tone('#4f6b4a'),
  ],
};

const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = labelsOf(p.labels, ['Disk A', 'Disk B', 'Disk C']);
    k.html(`<div class="sp sp-bc sp-eject"><div class="sp-eject__list">${items.map((l) => check(l, 'sp-eject__item', `<i class="sp-eject__tile">${TICK}</i>`)).join('')}</div><p class="sp-note">Tick · untick</p></div>`);

    k.$$('.sp-eject__item').forEach((el) => {
      const tile = el.querySelector('.sp-eject__tile');
      const box = el.querySelector('.sp-bc__box');
      gsap.set(tile, { autoAlpha: 0 });
      flip(k, el, (on) => {
        gsap.killTweensOf([tile, box]);
        if (reducedMotion) return gsap.set(tile, { autoAlpha: on ? 1 : 0, y: 0, rotation: 0 });
        const h = `-${p.height}em`;
        if (on)
          gsap.timeline()
            .fromTo(tile, { y: '-2.5em', rotation: 0, scale: 1, autoAlpha: 1 }, { y: 0, duration: 0.35, ease: 'power2.in' })
            .to(box, { scaleY: 0.85, scaleX: 1.08, duration: 0.08, transformOrigin: '50% 100%' })
            .to(box, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
        else
          gsap.timeline()
            .to(box, { scaleY: 0.8, duration: 0.1, transformOrigin: '50% 100%', ease: 'power2.in' })
            .to(box, { scaleY: 1, duration: 0.5, ease: 'elastic.out(1, 0.35)' })
            .to(tile, { y: h, rotation: Number(p.spin), duration: 0.55, ease: 'power3.out' }, '<')
            .to(tile, { scale: 0.4, autoAlpha: 0, duration: 0.3, ease: 'power1.in' }, '-=0.25');
      });
    });

    return () => k.destroy();
  },
};
