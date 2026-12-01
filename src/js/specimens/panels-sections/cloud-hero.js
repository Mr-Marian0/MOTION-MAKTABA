/** Cloud Hero: paper clouds drift slowly across the sky in three layers, each at its own speed; the cursor pushes the layers apart for depth. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Cloud Hero',
  element: 'Hero section',
  trigger: ['Load', 'Cursor move'],
  behavior: ['Multi-layer parallax', 'Infinite-scrolling', 'Pointer-tracking', 'Continuous'],
  effect: ['Drifting', 'Floating', 'Bobbing'],
  purpose: ['Decoration', 'Branding', 'Storytelling'],
  properties: ['Position', 'Depth (z)', 'Scale'],
  description: 'A sky hero made of paper clouds in three layers. Each layer drifts sideways forever at its own pace (far ones slowest) and each cloud bobs gently. Move the cursor and the layers slide apart by different amounts, so the sky gains depth.',
  params: [
    { key: 'wind', label: 'Wind', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'depth', label: 'Cursor depth', group: 'Motion', type: 'range', min: 0, max: 4, step: 0.25, unit: 'em', default: 1.5, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Sky'),
  ],
};

const LAYERS = [
  { n: 4, s: 0.6, sp: 0.35, top: [8, 40] },
  { n: 3, s: 0.9, sp: 0.6, top: [20, 62] },
  { n: 3, s: 1.3, sp: 1, top: [50, 78] },
];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const cloud = (l, i) => `<i class="sp-cloud__c" style="left:${((i + 0.3) / l.n) * 100}%;top:${l.top[0] + ((i * 37) % (l.top[1] - l.top[0]))}%;--s:${l.s}"></i>`;
    k.html(`
      <div class="sp sp-pn sp-cloud">
        ${LAYERS.map((l, j) => `<div class="sp-cloud__layer" style="z-index:${j}"><div class="sp-cloud__strip">${Array.from({ length: l.n }, (_, i) => cloud(l, i)).join('')}</div><div class="sp-cloud__strip">${Array.from({ length: l.n }, (_, i) => cloud(l, i)).join('')}</div></div>`).join('')}
        <div class="sp-pn__center sp-cloud__copy"><span class="sp-pn__kick">Air & light</span><b class="sp-cloud__title">Head in the clouds</b><span class="sp-pn__btn">Plan a flight</span></div>
      </div>`);
    const root = k.$('.sp-cloud');
    const layers = k.$$('.sp-cloud__layer');
    if (reducedMotion) return () => k.destroy();
    const drift = layers.map((l, j) => gsap.to(l.children, { xPercent: -100, duration: 60 / LAYERS[j].sp, ease: 'none', repeat: -1 }));
    const bob = gsap.to(k.$$('.sp-cloud__c'), { y: '-0.4em', duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.3, from: 'random' } });
    const set = () => drift.forEach((d) => d.timeScale(Math.max(0.0001, Number(p.wind))));
    set();
    const qx = layers.map((l) => gsap.quickTo(l, 'x', { duration: 0.8, ease: 'power3.out' }));
    const qy = layers.map((l) => gsap.quickTo(l, 'y', { duration: 0.8, ease: 'power3.out' }));
    k.on(root, 'pointermove', (e) => {
      const r = root.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      const e1 = parseFloat(getComputedStyle(root).fontSize) * Number(p.depth);
      layers.forEach((_, j) => (qx[j](-dx * e1 * LAYERS[j].s), qy[j](-dy * e1 * LAYERS[j].s * 0.5)));
    });

    return {
      destroy: () => (drift.forEach((d) => d.kill()), bob.kill(), k.destroy()),
      update: (key) => key === 'wind' && set(),
    };
  },
};
