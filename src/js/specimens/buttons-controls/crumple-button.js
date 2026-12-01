/** Crumple Button: clicking scrunches the paper button into a ball, it rolls a little, then smooths back out with the new label. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Crumple Button',
  element: 'Primary button',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Event-driven', 'Reversible', 'Randomized'],
  effect: ['Crumpling', 'Uncrumpling', 'Rolling'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Shape', 'Clip & mask', 'Rotation'],
  description: 'Press it and the paper button is scrunched into a jagged ball that rolls a few degrees, then it is smoothed flat again showing the next label. Every crumple is a little different.',
  params: [
    { key: 'labels', label: 'Labels', group: 'Content', type: 'text', default: 'Discard draft, Draft discarded' },
    { key: 'jag', label: 'Crumple', group: 'Shape', type: 'range', min: 0, max: 1, step: 0.05, default: 0.6, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 1, live: true },
    tone('#3e2c1f'),
  ],
};

const N = 20; // outline points: 5 per side

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Discard draft', 'Draft discarded']);
    k.html(`<div class="sp sp-bc sp-crumple">${btn(labels[0], 'sp-crumple__btn')}<p class="sp-note">Click it</p></div>`);
    const b = k.$('.sp-crumple__btn');
    const txt = k.$('.sp-bc__txt');
    let i = 0;

    const poly = (fn) => `polygon(${Array.from({ length: N }, (_, j) => fn(j).map((v) => `${v.toFixed(1)}px`).join(' ')).join(',')})`;
    const flat = () => {
      const [w, h] = [b.offsetWidth, b.offsetHeight];
      return poly((j) => {
        const f = (j % 5) / 5;
        return [[f * w, 0], [w, f * h], [w - f * w, h], [0, h - f * h]][Math.floor(j / 5)];
      });
    };
    const ball = () => {
      const [w, h] = [b.offsetWidth, b.offsetHeight];
      const R = h * 0.62;
      return poly((j) => {
        const a = (j / N) * Math.PI * 2 - Math.PI * 0.75;
        const r = R * (1 - Number(p.jag) * (j % 2 ? 0.35 : Math.random() * 0.25));
        return [w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r];
      });
    };
    gsap.set(b, { clipPath: flat() });
    k.resize(b, () => !gsap.isTweening(b) && gsap.set(b, { clipPath: flat() }));

    k.on(b, 'click', () => {
      i = (i + 1) % labels.length;
      if (reducedMotion) return (txt.textContent = labels[i]);
      const t = Number(p.speed);
      gsap.killTweensOf(b);
      gsap.timeline()
        .to(b, { clipPath: ball(), rotation: -18, scale: 0.9, duration: t * 0.3, ease: 'power3.in' })
        .to(b, { clipPath: ball(), rotation: 24, duration: t * 0.25, ease: 'power1.inOut' })
        .call(() => (txt.textContent = labels[i]))
        .to(b, { clipPath: flat(), rotation: 0, scale: 1, duration: t * 0.6, ease: 'elastic.out(1, 0.55)' });
    });

    return () => k.destroy();
  },
};
