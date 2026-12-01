/** Vine Footer: when the footer comes into view, vines grow along its top edge by a random walk, sprouting side shoots and leaves. Every regrow is a new, unique plant. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, seeded } from './_pn.js';

export const meta = {
  title: 'Vine Footer',
  element: 'Footer',
  trigger: ['In view', 'Click', 'Keyboard'],
  behavior: ['Generative', 'Randomized', 'Seeded-random', 'Scroll-triggered'],
  effect: ['Generative-motion', 'Random-walk', 'Extending'],
  purpose: ['Decoration', 'Branding', 'Delight'],
  properties: ['Path', 'Scale'],
  description: 'A garden centre footer. When it comes into view, two vines start at the corners and grow along its top edge, each step wandering a little up or down at random, now and then sprouting a side shoot and leaves. Press "Regrow" for a brand-new plant.',
  params: [
    { key: 'wander', label: 'Wander', group: 'Shape', type: 'range', min: 0.5, max: 4, step: 0.25, unit: '×', default: 1.5, live: true },
    { key: 'shoots', label: 'Side shoots', group: 'Shape', type: 'range', min: 0, max: 0.5, step: 0.05, default: 0.2, live: true },
    { key: 'speed', label: 'Grow time', group: 'Motion', type: 'range', min: 0.8, max: 5, step: 0.1, unit: 's', default: 2.4, live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Vines'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-vine">
        ${page('Garden centre', 'Spring planting', bars(4))}
        <footer class="sp-vine__foot">
          <svg class="sp-vine__svg" aria-hidden="true"></svg>
          <div class="sp-vine__cols">${['Plants', 'Tools', 'Visit'].map((h) => `<nav aria-label="${esc(h)}"><b>${esc(h)}</b><a href="#">Seasonal</a><a href="#">Guides</a></nav>`).join('')}<button type="button" class="sp-pn__btn sp-pn__btn--ghost sp-vine__btn">Regrow</button></div>
        </footer>
      </div>`);
    const svg = k.$('.sp-vine__svg');
    const foot = k.$('.sp-vine__foot');
    let tl;
    let seed = 3;

    const grow = () => {
      tl?.kill();
      const rnd = seeded(seed++ * 7919);
      const paths = [];
      const leaves = [];
      // Plant space is 200×30; drawn at the strip's real pixel size so nothing is stretched.
      const sx = svg.clientWidth / 200;
      const sy = svg.clientHeight / 30;
      const P = (x, y) => `${(x * sx).toFixed(1)} ${(y * sy).toFixed(1)}`;
      const walk = (x, y, dir, len, depth) => {
        let d = `M${P(x, y)}`;
        let vy = 0;
        for (let s = 0; s < len; s++) {
          vy = Math.max(-2.2, Math.min(2.2, vy + (rnd() - 0.5) * Number(p.wander))); // random walk of the heading
          x += dir * 2.2;
          y = Math.max(3, Math.min(27, y + vy));
          d += `L${P(x, y)}`;
          if (rnd() < 0.18) leaves.push({ x: x * sx, y: y * sy, r: (rnd() - 0.5) * 120 + (vy < 0 ? -30 : 30), at: (s / len) * (depth ? 0.5 : 1) + depth * 0.5 });
          if (depth < 1 && rnd() < Number(p.shoots) * 0.3) walk(x, y, dir * (rnd() < 0.5 ? 1 : -1), Math.floor(len * 0.25), depth + 1);
        }
        paths.push({ d, depth });
      };
      walk(0, 12, 1, 40, 0);
      walk(200, 18, -1, 40, 0);
      svg.innerHTML = paths.map((q) => `<path d="${q.d}" pathLength="1" data-depth="${q.depth}"/>`).join('')
        + leaves.map((l) => `<ellipse class="sp-vine__leaf" cx="${l.x.toFixed(1)}" cy="${l.y.toFixed(1)}" rx="${(2.4 * sy).toFixed(1)}" ry="${(1.1 * sy).toFixed(1)}" transform="rotate(${l.r.toFixed(0)} ${l.x.toFixed(1)} ${l.y.toFixed(1)})"/>`).join('');
      const ps = [...svg.querySelectorAll('path')];
      const ls = [...svg.querySelectorAll('ellipse')];
      if (reducedMotion) return;
      const t = Number(p.speed);
      gsap.set(ps, { strokeDashoffset: 1 });
      gsap.set(ls, { scale: 0, transformOrigin: '50% 50%' });
      tl = gsap.timeline();
      ps.forEach((q) => tl.to(q, { strokeDashoffset: 0, duration: q.dataset.depth === '1' ? t * 0.4 : t, ease: 'none' }, q.dataset.depth === '1' ? t * 0.45 : 0));
      ls.forEach((l, i) => tl.to(l, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, leaves[i].at * t));
    };
    let grown = false;
    k.inView(foot, () => !grown && ((grown = true), grow()), 0.5);
    k.on(k.$('.sp-vine__btn'), 'click', grow);

    return () => (tl?.kill(), k.destroy());
  },
};
