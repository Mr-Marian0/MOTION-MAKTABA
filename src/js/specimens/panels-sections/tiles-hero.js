/** Tiles Hero: the hero's emblem is a sliding-tile puzzle. On load it solves itself, tile by tile; click a tile next to the gap to slide it, or shuffle and watch it solve again. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Tiles Hero',
  element: 'Hero section',
  trigger: ['Load', 'Click', 'Keyboard'],
  behavior: ['Snap-to-grid', 'Sequential', 'Autonomous', 'Interactive'],
  effect: ['Sliding', 'Shape-assembly'],
  purpose: ['Delight', 'Branding', 'Storytelling'],
  properties: ['Position', 'Order', 'Layout'],
  description: 'Next to the headline sits a 3×3 sliding-tile puzzle spelling the brand. It arrives scrambled and solves itself, one tile sliding into the gap at a time. You can slide any tile beside the gap yourself, or press Shuffle to mix it up and let it solve again.',
  params: [
    { key: 'word', label: 'Eight letters', group: 'Content', type: 'text', default: 'SLIDEIN!' },
    { key: 'moves', label: 'Shuffle moves', group: 'Behavior', type: 'range', min: 4, max: 40, step: 1, default: 18, live: true },
    { key: 'speed', label: 'Slide time', group: 'Motion', type: 'range', min: 0.08, max: 0.5, step: 0.01, unit: 's', default: 0.18, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Tiles'),
  ],
};

const near = (c) => [c - 3, c + 3, c % 3 ? c - 1 : -1, c % 3 < 2 ? c + 1 : -1].filter((x) => x >= 0 && x < 9);

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const letters = (String(p.word || '').replace(/\s/g, '') + 'SLIDEIN!').slice(0, 8).split('');
    k.html(`
      <div class="sp sp-pn sp-tile">
        <div class="sp-tile__copy"><span class="sp-pn__kick">Puzzle week</span><b class="sp-tile__title">Everything clicks into place</b><button type="button" class="sp-pn__btn sp-tile__shuffle">Shuffle</button></div>
        <div class="sp-tile__board" role="group" aria-label="Sliding puzzle">${letters.map((l, i) => `<button type="button" class="sp-tile__t" style="--i:${i}" aria-label="Tile ${l}">${l}</button>`).join('')}</div>
      </div>`);
    const tiles = k.$$('.sp-tile__t');
    const at = tiles.map((_, i) => i); // cell of each tile
    let gap = 8;
    let tl;
    const place = (t, cell, d) => gsap.to(t, { xPercent: (cell % 3) * 100, yPercent: Math.floor(cell / 3) * 100, duration: d, ease: 'power3.out' });
    tiles.forEach((t, i) => place(t, i, 0));

    const slide = (ti, d) => {
      const from = at[ti];
      at[ti] = gap;
      gap = from;
      return place(tiles[ti], at[ti], d);
    };
    const shuffle = () => {
      const path = [];
      let last = -1;
      for (let n = 0; n < Number(p.moves); n++) {
        const opts = near(gap).filter((c) => c !== last);
        const c = opts[Math.floor(Math.random() * opts.length)];
        const ti = at.indexOf(c);
        last = gap;
        slide(ti, 0);
        path.push(ti);
      }
      return path;
    };
    const solve = (path) => {
      tl?.kill();
      const d = reducedMotion ? 0 : Number(p.speed);
      tl = gsap.timeline({ delay: 0.5 });
      [...path].reverse().forEach((ti) => tl.add(() => slide(ti, d), `+=${d * 1.3}`));
    };

    solve(shuffle());
    k.on(k.$('.sp-tile__shuffle'), 'click', () => solve(shuffle()));
    tiles.forEach((t, ti) => k.on(t, 'click', () => {
      if (!near(gap).includes(at[ti])) return gsap.fromTo(t, { x: -3 }, { x: 0, duration: 0.3, ease: 'elastic.out(1, 0.3)' });
      tl?.kill();
      slide(ti, reducedMotion ? 0 : Number(p.speed));
    }));

    return () => (tl?.kill(), k.destroy());
  },
};
