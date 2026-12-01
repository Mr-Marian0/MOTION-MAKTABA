/** Telescope Slider: the filled part is a row of nested sleeves that slide out of each other, like a telescope, as the value grows. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { rail, range } from './_bc.js';

export const meta = {
  title: 'Telescope Slider',
  element: 'Slider',
  trigger: ['Drag', 'Keyboard'],
  behavior: ['Draggable', 'Clamped', 'Staggered', 'Nested'],
  effect: ['Extending', 'Retracting', 'Scaling'],
  purpose: ['Feedback', 'Progress'],
  properties: ['Size', 'Position'],
  description: 'The fill is four sleeves, each one thinner than the last. Drag up and they slide out of one another one after the other like a telescope; drag down and they slide back in.',
  params: [
    { key: 'sleeves', label: 'Sleeves', group: 'Shape', type: 'range', min: 2, max: 6, step: 1, default: 4 },
    { key: 'lag', label: 'Lag between sleeves', group: 'Motion', type: 'range', min: 0, max: 0.2, step: 0.01, unit: 's', default: 0.06, live: true },
    { key: 'value', label: 'Start value', group: 'Content', type: 'range', min: 0, max: 100, step: 1, default: 55 },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.sleeves);
    const tubes = Array.from({ length: n }, (_, i) => `<i class="sp-tele__tube" style="--h:${2.2 - (i * 1.4) / n}em;z-index:${n - i}"></i>`).join('');
    k.html(`<div class="sp sp-bc sp-tele">${rail('sp-tele__rail', '', 'Zoom')}<p class="sp-note">Drag · or use arrow keys</p></div>`);
    const railEl = k.$('.sp-tele__rail');
    railEl.insertAdjacentHTML('afterbegin', tubes);
    const thumb = k.$('.sp-bc__thumb');
    const sleeves = k.$$('.sp-tele__tube');

    const draw = (v, instant) => {
      const seg = v / n;
      thumb.style.setProperty('--v', `${v}%`);
      sleeves.forEach((s, i) => {
        // Inner sleeves sit further out; each overlaps the one before it a little.
        const left = i * seg;
        gsap.to(s, {
          left: `${left}%`,
          width: `calc(${seg}% + 0.5em)`,
          duration: instant || reducedMotion ? 0 : 0.35,
          delay: instant ? 0 : i * Number(p.lag),
          ease: 'back.out(1.6)',
          overwrite: 'auto',
        });
      });
    };
    range(k, railEl, thumb, { value: Number(p.value), onChange: (v) => draw(v) });
    draw(Number(p.value), true);

    return () => k.destroy();
  },
};
