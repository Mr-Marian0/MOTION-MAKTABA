/** Cradle Radio: options hang like a Newton's cradle. The old choice swings back and strikes; the knock passes through the others and the new choice swings out. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { radios, radioGroup } from './_bc.js';

export const meta = {
  title: 'Cradle Radio',
  element: 'Radio',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Sequential', 'Direction-aware', 'Collision-responsive'],
  effect: ['Collision-motion', 'Impact-motion', 'Aftershock-motion', 'Swinging'],
  purpose: ['Feedback', 'Continuity', 'Delight'],
  properties: ['Rotation', 'Position', 'Color'],
  description: 'Each option is a ball on a string, side by side like a Newton\'s cradle. Pick a new one and the old one swings back and strikes; the knock ripples through the balls in between, and the new one swings out, comes back and settles.',
  params: [
    { key: 'labels', label: 'Options', group: 'Content', type: 'text', default: 'XS, S, M, L, XL' },
    { key: 'swing', label: 'Swing', group: 'Motion', type: 'range', min: 10, max: 45, step: 1, unit: '°', default: 28, live: true },
    { key: 'speed', label: 'Swing time', group: 'Motion', type: 'range', min: 0.15, max: 0.6, step: 0.01, unit: 's', default: 0.28, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`<div class="sp sp-bc sp-cradle"><div class="sp-cradle__frame">${radios(labelsOf(p.labels, ['XS', 'S', 'M', 'L', 'XL']))}</div><p class="sp-note">Pick a size</p></div>`);
    const items = k.$$('.sp-bc__radio');
    let tl;

    radioGroup(k, items, (i, prev) => {
      if (reducedMotion) return;
      const dir = Math.sign(i - prev);
      const a = Number(p.swing);
      const t = Number(p.speed);
      tl?.progress(1).kill();
      // Positive rotation swings the bottom to the left (strings pivot at their top).
      tl = gsap.timeline()
        .to(items[prev], { rotation: dir * a, duration: t, ease: 'power2.out' })
        .to(items[prev], { rotation: 0, duration: t, ease: 'power2.in' });
      const between = dir > 0 ? items.slice(prev + 1, i) : items.slice(i + 1, prev).reverse();
      between.forEach((b, n) => tl.to(b, { x: dir * 3, duration: 0.04, yoyo: true, repeat: 1, ease: 'power1.out' }, n ? '<0.04' : '>'));
      tl.to(items[i], { rotation: -dir * a, duration: t, ease: 'power2.out' }, between.length ? '<0.04' : '>')
        .to(items[i], { rotation: 0, duration: t * 4, ease: 'elastic.out(1, 0.3)' });
    });

    return () => (tl?.kill(), k.destroy());
  },
};
