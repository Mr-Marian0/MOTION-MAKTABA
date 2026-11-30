/** Brownian Pagination: the pages you are not on jostle restlessly like pollen in water; the current page, and any page you point at, calms down and holds still. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { pages, chooser } from './_nav.js';

export const meta = {
  title: 'Brownian Pagination',
  element: 'Pagination',
  trigger: ['Idle', 'Hover', 'Click', 'Keyboard'],
  behavior: ['Randomized', 'Continuous', 'Hover-dependent', 'Selection-dependent'],
  effect: ['Brownian-motion', 'Random-walk', 'Procedural-motion'],
  purpose: ['Focus', 'Affordance', 'Decoration'],
  properties: ['Position', 'Scale'],
  description: 'The other page numbers jostle about at random, each knocked by invisible molecules and tethered loosely to its place, while the current page sits calm and still. Point at a page and it calms too, so it is easy to hit; pick it and the old page starts to jostle.',
  params: [
    { key: 'pages', label: 'Pages', group: 'Content', type: 'range', min: 3, max: 9, step: 1, default: 7 },
    { key: 'heat', label: 'Temperature', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, default: 1.2, live: true },
    { key: 'tether', label: 'Tether', group: 'Motion', type: 'range', min: 0.5, max: 6, step: 0.5, default: 2.5, live: true },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-brw">
        <nav class="sp-nv__pill" aria-label="Pagination">${pages(Number(p.pages) || 7)}</nav>
        <p class="sp-note">Point at a page to calm it · click to go there</p>
      </div>`);
    const btns = k.$$('.sp-nv__pg');
    const parts = btns.map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, calm: false }));
    const pick = chooser(k, btns, () => {});
    parts.forEach((q) => {
      k.on(q.el, 'pointerenter', () => (q.calm = true));
      k.on(q.el, 'pointerleave', () => (q.calm = false));
    });
    const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.PI * 2 * Math.random());

    const tick = (_t, ms) => {
      const dt = Math.min(ms / 1000, 0.05);
      const em = parseFloat(getComputedStyle(btns[0]).fontSize);
      const kk = Number(p.tether) * 20; // spring back to its place
      parts.forEach((q, i) => {
        const still = q.calm || i === pick.at;
        const kick = still ? 0 : Number(p.heat) * 6 * em * Math.sqrt(dt); // random molecular knocks
        q.vx += -kk * q.x * dt - (still ? 14 : 3) * q.vx * dt + kick * gauss();
        q.vy += -kk * q.y * dt - (still ? 14 : 3) * q.vy * dt + kick * gauss();
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.el.style.translate = `${q.x}px ${q.y}px`;
      });
    };
    if (!reducedMotion) gsap.ticker.add(tick);

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
