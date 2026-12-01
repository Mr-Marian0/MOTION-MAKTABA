/** Crystal Drawer: opening the drawer grows it out of the corner as ice crystals, facet by facet, before the content appears; closing makes the facets drip and melt away. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle, seeded } from './_pn.js';

export const meta = {
  title: 'Crystal Drawer',
  element: 'Drawer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Cascading', 'Position-aware', 'Reversible'],
  effect: ['Crystallization', 'Freezing', 'Melting', 'Expansion'],
  purpose: ['Delight', 'Branding', 'Focus'],
  properties: ['Scale', 'Shape', 'Opacity', 'Position'],
  description: 'A drawer that freezes into being. Open it and triangular ice facets spread out from the bottom corner, each one growing as the frost front reaches it, until they fill the drawer; then its content appears on the ice. Closing melts it: the facets sag, drip down and vanish.',
  params: [
    { key: 'spread', label: 'Freeze time', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.05, unit: 's', default: 0.9, live: true },
    { key: 'grain', label: 'Facets', group: 'Shape', type: 'choice', options: ['Coarse', 'Medium', 'Fine'], default: 'Medium' },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Ice'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const [cols, rows] = { Coarse: [4, 5], Medium: [6, 8], Fine: [9, 12] }[p.grain] || [6, 8];
    const rnd = seeded(11);
    // Jittered grid (viewBox 60×100), each cell split into two triangles.
    const P = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: cols + 1 }, (_, c) => [
      (c / cols) * 60 + (c % cols ? (rnd() - 0.5) * (60 / cols) * 0.6 : 0),
      (r / rows) * 100 + (r % rows ? (rnd() - 0.5) * (100 / rows) * 0.6 : 0),
    ]));
    const tris = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const [a, b, d, e] = [P[r][c], P[r][c + 1], P[r + 1][c], P[r + 1][c + 1]];
        tris.push([a, b, e], [a, e, d]);
      }
    const poly = tris.map((t, i) => `<polygon points="${t.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')}" style="--l:${(52 + ((i * 29) % 30)).toFixed(0)}%"/>`).join('');
    k.html(`
      <div class="sp sp-pn sp-cry">
        ${page('Settings', 'Notifications', bars(6))}
        <aside class="sp-cry__drawer">
          <svg class="sp-cry__ice" viewBox="0 0 60 100" preserveAspectRatio="none" aria-hidden="true">${poly}</svg>
          <div class="sp-cry__body"><span class="sp-pn__kick">Quiet hours</span><b class="sp-cry__title">Freeze alerts</b><span class="sp-cry__text">Nothing pings you between 22:00 and 07:00.</span><span class="sp-pn__btn">Save</span></div>
        </aside>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-cry__btn" aria-expanded="false">Quiet hours</button>
      </div>`);
    const drawer = k.$('.sp-cry__drawer');
    const body = k.$('.sp-cry__body');
    const facets = k.$$('.sp-cry__ice polygon');
    // Distance of each facet from the bottom-right corner (where the frost starts).
    const dist = tris.map((t) => Math.hypot(60 - (t[0][0] + t[1][0] + t[2][0]) / 3, (100 - (t[0][1] + t[1][1] + t[2][1]) / 3) * 0.6));
    const far = Math.max(...dist);
    gsap.set(facets, { scale: 0, transformOrigin: '50% 50%' });
    gsap.set(body, { autoAlpha: 0 });
    let tl;

    toggle(k, k.$('.sp-cry__btn'), (open) => {
      const t = reducedMotion ? 0 : Number(p.spread);
      tl?.kill();
      tl = gsap.timeline();
      if (open) {
        gsap.set(facets, { y: 0, autoAlpha: 1 });
        facets.forEach((f, i) => tl.fromTo(f, { scale: 0, rotation: 40 }, { scale: 1, rotation: 0, duration: t * 0.35, ease: 'back.out(2)' }, (dist[i] / far) * t));
        tl.to(body, { autoAlpha: 1, duration: 0.3 }, '>-0.1');
      } else {
        tl.to(body, { autoAlpha: 0, duration: 0.2 });
        facets.forEach((f, i) => tl.to(f, { y: gsap.utils.random(20, 60), scaleX: 0.6, autoAlpha: 0, duration: t * 0.6, ease: 'power2.in' }, 0.1 + (1 - dist[i] / far) * t * 0.5 + Math.random() * t * 0.2));
      }
    }, drawer);

    return () => (tl?.kill(), k.destroy());
  },
};
