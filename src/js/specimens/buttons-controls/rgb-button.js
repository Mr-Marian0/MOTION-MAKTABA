/** RGB Button: hovering splits the label into red and blue ghosts that jitter apart; a click sends a short glitch through the whole button, slicing and shifting it. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'RGB Button',
  element: 'Primary button',
  trigger: ['Hover', 'Focus', 'Click', 'Keyboard'],
  behavior: ['Hover-dependent', 'Randomized', 'Temporary'],
  effect: ['RGB-splitting', 'Chromatic-aberration-motion', 'Glitching'],
  purpose: ['Branding', 'Delight', 'Feedback'],
  properties: ['Position', 'Color', 'Clip & mask'],
  description: 'Hover and the label splits into a red and a blue copy that twitch apart at random, like a badly tuned screen. Click and the whole button glitches for a moment: bands of it jump sideways and the colors tear apart, then it snaps back.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Enter the grid' },
    { key: 'split', label: 'Split', group: 'Motion', type: 'range', min: 1, max: 8, step: 0.5, unit: 'px', default: 3, live: true },
    { key: 'glitch', label: 'Glitch time', group: 'Motion', type: 'range', min: 0.15, max: 1, step: 0.05, unit: 's', default: 0.4, live: true },
    tone('#111111'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const text = esc(labelsOf(p.label, ['Enter the grid'])[0]);
    k.html(`
      <div class="sp sp-bc sp-rgb">
        <button type="button" class="sp-bc__btn sp-rgb__btn">
          <span class="sp-rgb__ch sp-rgb__ch--r" aria-hidden="true">${text}</span>
          <span class="sp-rgb__ch sp-rgb__ch--b" aria-hidden="true">${text}</span>
          <span class="sp-bc__txt">${text}</span>
        </button>
        <p class="sp-note">Hover · click</p>
      </div>`);
    const b = k.$('.sp-rgb__btn');
    const [r, bl] = k.$$('.sp-rgb__ch');
    const rnd = gsap.utils.random;
    let jitter;
    const on = () => {
      if (reducedMotion) return gsap.set(r, { x: -2 }), gsap.set(bl, { x: 2 });
      jitter?.kill();
      const s = Number(p.split);
      gsap.to([r, bl], { autoAlpha: 1, duration: 0.1 });
      jitter = gsap.timeline({ repeat: -1, repeatRefresh: true })
        .to(r, { x: () => rnd(-s, -s * 0.3), y: () => rnd(-s, s) * 0.3, duration: 0.07, ease: 'none' })
        .to(bl, { x: () => rnd(s * 0.3, s), y: () => rnd(-s, s) * 0.3, duration: 0.07, ease: 'none' }, '<')
        .to({}, { duration: 0.12 });
    };
    const off = () => {
      jitter?.kill();
      gsap.to([r, bl], { x: 0, y: 0, autoAlpha: 0, duration: 0.2 });
    };
    k.on(b, 'pointerenter', on);
    k.on(b, 'focus', on);
    k.on(b, 'pointerleave', off);
    k.on(b, 'blur', off);
    k.on(b, 'click', () => {
      if (reducedMotion) return;
      const s = Number(p.split) * 3;
      const steps = Math.max(3, Math.round(Number(p.glitch) / 0.05));
      const tl = gsap.timeline({ onComplete: () => gsap.set(b, { clipPath: 'none', x: 0, skewX: 0 }) });
      for (let i = 0; i < steps; i++) {
        const top = rnd(0, 70);
        tl.set(b, { clipPath: `inset(${top}% 0 ${rnd(0, 95 - top)}% 0)`, x: rnd(-s, s), skewX: rnd(-8, 8) })
          .set([r, bl], { autoAlpha: 1, x: (n) => (n ? 1 : -1) * rnd(s * 0.5, s) })
          .to({}, { duration: 0.05 });
      }
    });

    return () => (jitter?.kill(), k.destroy());
  },
};
