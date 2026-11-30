/** Morph Pagination: every page has its own shape; the marker slides to the page you pick and reshapes itself on the way: circle, square, diamond, hexagon, triangle, star. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { pages, chooser } from './_nav.js';

const N = 40; // points on every outline, so any shape can morph into any other
const poly = (n, turn = 0) => (a) => Math.cos(Math.PI / n) / Math.cos(((((a - turn) % ((2 * Math.PI) / n)) + (2 * Math.PI) / n) % ((2 * Math.PI) / n)) - Math.PI / n);
const SHAPES = {
  circle: () => 0.92,
  square: poly(4, Math.PI / 4),
  diamond: poly(4),
  hexagon: poly(6),
  triangle: (a) => poly(3, -Math.PI / 2)(a) * 1.15,
  star: (a) => 0.45 + 0.55 * Math.abs(((((a + Math.PI / 2) * 5) / Math.PI) % 2) - 1),
};
const NAMES = Object.keys(SHAPES);
const clip = (name) =>
  `polygon(${Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const r = Math.min(SHAPES[name](a), 1.15) * 50;
    return `${(50 + Math.cos(a) * r).toFixed(2)}% ${(50 + Math.sin(a) * r).toFixed(2)}%`;
  }).join(', ')})`;

export const meta = {
  title: 'Morph Pagination',
  element: 'Pagination',
  trigger: ['Click', 'Keyboard'],
  behavior: ['State-dependent', 'Discrete', 'Keyboard-controlled'],
  effect: ['Geometry-morphing', 'Path-morphing', 'Morphing'],
  purpose: ['Orientation', 'Feedback', 'Delight'],
  properties: ['Shape', 'Clip & mask', 'Position'],
  description: 'Each page owns a shape (circle, square, diamond, hexagon, triangle, star) and the marker behind the current number takes the shape of its page. Pick another page and the marker slides over while its outline morphs, point by point, from one geometry to the next.',
  params: [
    { key: 'pages', label: 'Pages', group: 'Content', type: 'range', min: 3, max: 9, step: 1, default: 6 },
    { key: 'spin', label: 'Spin while morphing', group: 'Motion', type: 'range', min: 0, max: 360, step: 15, unit: '°', default: 90, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.2, max: 1.5, step: 0.05, unit: 's', default: 0.6, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-mrp">
        <nav class="sp-nv__pill" aria-label="Pagination"><i class="sp-mrp__mark" aria-hidden="true"></i>${pages(Number(p.pages) || 6)}</nav>
        <p class="sp-note">Pick a page · each page has its own shape</p>
      </div>`);
    const mark = k.$('.sp-mrp__mark');
    const btns = k.$$('.sp-nv__pg');
    const shapeOf = (i) => clip(NAMES[i % NAMES.length]);
    gsap.set(mark, { clipPath: shapeOf(0) });

    const pick = chooser(k, btns, (i, prev) => {
      gsap.killTweensOf(mark);
      const to = { x: btns[i].offsetLeft, clipPath: shapeOf(i) };
      if (reducedMotion) return gsap.set(mark, to);
      const d = Number(p.speed);
      gsap.to(mark, { ...to, duration: d, ease: 'power3.inOut' });
      gsap.fromTo(mark, { rotation: 0 }, { rotation: Math.sign(i - prev) * Number(p.spin), duration: d, ease: 'power3.inOut', onComplete: () => gsap.set(mark, { rotation: 0 }) });
    });
    k.resize(k.$('.sp-nv__pill'), () => !gsap.isTweening(mark) && gsap.set(mark, { x: btns[pick.at].offsetLeft }));

    return () => k.destroy();
  },
};
