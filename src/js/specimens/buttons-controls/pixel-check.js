/** Pixel Check: the tick is made of square pixels. Ticking materializes them in random order; unticking dissolves them pixel by pixel, each one dropping away. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { check, flip } from './_bc.js';

export const meta = {
  title: 'Pixel Check',
  element: 'Checkbox',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Randomized', 'Staggered', 'Reversible'],
  effect: ['Pixel-dissolving', 'Reassembly', 'Dropping'],
  purpose: ['Feedback', 'Branding', 'Delight'],
  properties: ['Opacity', 'Scale', 'Position'],
  description: 'The tick is drawn on a tiny pixel grid. Tick a box and the pixels pop in one by one in random order until the tick is complete. Untick it and they dissolve, each pixel blinking out and dropping a little.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Save game, Auto-load, Hard mode' },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.15, max: 1.2, step: 0.05, unit: 's', default: 0.45, live: true },
    { key: 'drop', label: 'Drop', group: 'Motion', type: 'range', min: 0, max: 1.5, step: 0.1, unit: 'em', default: 0.5, live: true },
    tone('#4f6b4a'),
  ],
};

// A chunky tick on a 7×7 grid: [column, row].
const CELLS = [[0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [3, 5], [3, 4], [4, 4], [4, 3], [5, 3], [5, 2], [6, 2], [6, 1], [6, 0]];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = labelsOf(p.labels, ['Save game', 'Auto-load', 'Hard mode']);
    const grid = `<span class="sp-pix__grid" aria-hidden="true">${CELLS.map(([c, r]) => `<i style="left:${c * 0.26}em;top:${r * 0.26}em"></i>`).join('')}</span>`;
    k.html(`<div class="sp sp-bc sp-pix"><div class="sp-pix__list">${items.map((l) => check(l, 'sp-pix__item', grid)).join('')}</div><p class="sp-note">Tick the tasks</p></div>`);

    k.$$('.sp-pix__item').forEach((el) => {
      const px = [...el.querySelectorAll('.sp-pix__grid i')];
      gsap.set(px, { autoAlpha: 0 });
      flip(k, el, (on) => {
        const t = reducedMotion ? 0 : Number(p.speed);
        gsap.killTweensOf(px);
        if (on)
          gsap.fromTo(px, { autoAlpha: 0, scale: 1.8, y: 0 }, { autoAlpha: 1, scale: 1, duration: t * 0.3, ease: 'steps(3)', stagger: { amount: t * 0.7, from: 'random' } });
        else
          gsap.to(px, { autoAlpha: 0, y: `${p.drop}em`, scale: 0.4, duration: t * 0.4, ease: 'steps(4)', stagger: { amount: t * 0.6, from: 'random' } });
      });
    });

    return () => k.destroy();
  },
};
