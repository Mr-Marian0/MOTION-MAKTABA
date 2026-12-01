/** Bulge Hero: the hero sits on a dot grid that swells under the cursor like a lens pushing up through the paper, and springs flat when the cursor leaves. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { em } from './_pn.js';

export const meta = {
  title: 'Bulge Hero',
  element: 'Hero section',
  trigger: ['Cursor move', 'Hover'],
  behavior: ['Pointer-tracking', 'Proximity-aware', 'Elastic'],
  effect: ['Bulging', 'Displacement', 'Surface-deformation'],
  purpose: ['Delight', 'Branding', 'Focus'],
  properties: ['Position', 'Scale'],
  description: 'A hero printed on a dot grid. Wherever the cursor goes, the grid swells up around it: nearby dots are pushed outward and grow, as if a lens were pressing up from under the paper. Move away and the grid springs flat.',
  params: [
    { key: 'radius', label: 'Bulge size', group: 'Size', type: 'range', min: 3, max: 12, step: 0.5, unit: 'em', default: 7, live: true },
    { key: 'push', label: 'Push', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: 'em', default: 1.4, live: true },
    { key: 'grow', label: 'Dot growth', group: 'Motion', type: 'range', min: 0, max: 2, step: 0.1, unit: '×', default: 1.2, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Dots'),
  ],
};

const COLS = 18;
const ROWS = 11;

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const dots = Array.from({ length: COLS * ROWS }, (_, i) => `<i style="left:${((i % COLS) + 0.5) * (100 / COLS)}%;top:${(Math.floor(i / COLS) + 0.5) * (100 / ROWS)}%"></i>`).join('');
    k.html(`
      <div class="sp sp-pn sp-bulge">
        <div class="sp-bulge__grid" aria-hidden="true">${dots}</div>
        <div class="sp-pn__center sp-bulge__copy"><span class="sp-pn__kick">Optics studio</span><b class="sp-bulge__title">See it closer</b><span class="sp-pn__btn">Book a fitting</span></div>
      </div>`);
    const root = k.$('.sp-bulge');
    const ds = k.$$('.sp-bulge__grid i');
    if (reducedMotion) return () => k.destroy();
    const qx = ds.map((d) => gsap.quickTo(d, 'x', { duration: 0.35, ease: 'power3.out' }));
    const qy = ds.map((d) => gsap.quickTo(d, 'y', { duration: 0.35, ease: 'power3.out' }));
    const qs = ds.map((d) => gsap.quickTo(d, 'scale', { duration: 0.35, ease: 'power3.out' }));
    let pos = [];
    const measure = () => {
      const r = root.getBoundingClientRect();
      pos = ds.map((d) => ({ x: d.offsetLeft, y: d.offsetTop }));
      return r;
    };
    k.resize(root, measure);

    k.on(root, 'pointermove', (e) => {
      const r = root.getBoundingClientRect();
      const e1 = em(root);
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      const R = Number(p.radius) * e1;
      ds.forEach((_, i) => {
        const dx = pos[i].x - mx;
        const dy = pos[i].y - my;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.max(0, 1 - d / R);
        const s = Math.sin((f * Math.PI) / 2); // smooth dome
        qx[i]((dx / d) * s * Number(p.push) * e1);
        qy[i]((dy / d) * s * Number(p.push) * e1);
        qs[i](1 + s * Number(p.grow));
      });
    });
    k.on(root, 'pointerleave', () => gsap.to(ds, { x: 0, y: 0, scale: 1, duration: 1, ease: 'elastic.out(1, 0.35)', stagger: { amount: 0.15, from: 'center' } }));

    return () => k.destroy();
  },
};
