/** Sort Footer: the footer's top band is a strip of glitchy pixel columns. Hover it and the columns sort themselves by brightness, like a pixel-sorting glitch; leave and they shuffle back. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, seeded } from './_pn.js';

export const meta = {
  title: 'Sort Footer',
  element: 'Footer',
  trigger: ['Hover', 'Focus', 'Click'],
  behavior: ['Hover-dependent', 'Staggered', 'Reversible', 'Seeded-random'],
  effect: ['Pixel-sorting', 'Glitching', 'Sliding'],
  purpose: ['Branding', 'Decoration', 'Delight'],
  properties: ['Position', 'Order', 'Size', 'Color'],
  description: 'Along the top of the footer runs a noisy band of pixel columns, each a different height and shade. Hover the footer (or focus a link) and the columns slide into order from darkest and shortest to lightest and tallest, like a pixel-sorting glitch effect running live; leave and they scramble back.',
  params: [
    { key: 'cols', label: 'Columns', group: 'Shape', type: 'range', min: 12, max: 80, step: 2, default: 40 },
    { key: 'speed', label: 'Sort time', group: 'Motion', type: 'range', min: 0.2, max: 2, step: 0.05, unit: 's', default: 0.8, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Pixels'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.cols);
    const rnd = seeded(42);
    const data = Array.from({ length: n }, () => rnd());
    k.html(`
      <div class="sp sp-pn sp-sort">
        ${page('Records', 'New pressings', bars(4))}
        <footer class="sp-sort__foot">
          <div class="sp-sort__band" aria-hidden="true">${data.map((v) => `<i style="width:${100 / n}%;height:${(30 + v * 70).toFixed(0)}%;--v:${(v * 100).toFixed(0)}%"></i>`).join('')}</div>
          <div class="sp-sort__cols">${['Shop', 'Labels', 'Events', 'Contact'].map((h) => `<a href="#">${esc(h)}</a>`).join('')}</div>
        </footer>
      </div>`);
    const foot = k.$('.sp-sort__foot');
    const px = k.$$('.sp-sort__band i');
    const order = data.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i);
    const sortedAt = [];
    order.forEach((i, pos) => (sortedAt[i] = pos));
    gsap.set(px, { xPercent: (i) => i * 100 });
    let sorted = false;
    const sort = (on) => {
      if (on === sorted) return;
      sorted = on;
      const t = reducedMotion ? 0 : Number(p.speed);
      // Sort sweeps left to right, unsorting sweeps back; columns travel in quantized steps like a glitch.
      px.forEach((el, i) => gsap.to(el, { xPercent: (on ? sortedAt[i] : i) * 100, duration: t, ease: 'steps(6)', delay: (on ? sortedAt[i] : i) / n * t * 0.6, overwrite: true }));
    };
    k.on(foot, 'pointerenter', () => sort(true));
    k.on(foot, 'pointerleave', () => sort(false));
    k.on(foot, 'focusin', () => sort(true));
    k.on(foot, 'focusout', (e) => !foot.contains(e.relatedTarget) && sort(false));
    k.on(k.$('.sp-sort__band'), 'click', () => sort(!sorted));

    return () => k.destroy();
  },
};
