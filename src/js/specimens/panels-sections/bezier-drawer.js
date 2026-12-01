/** Bezier Drawer: the drawer flies out of its button along a sweeping Bézier curve, drawing a dotted trail, growing as it travels, and lands in the corner. Closing flies it back along the same curve. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Bezier Drawer',
  element: 'Drawer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Snap-to-path', 'Reversible'],
  effect: ['Bezier-path-motion', 'Curved-path-motion', 'Expansion'],
  purpose: ['Continuity', 'Orientation', 'Delight'],
  properties: ['Position', 'Scale', 'Rotation', 'Path'],
  description: 'Press the cart button and the cart drawer leaves it as a tiny card, flies along a sweeping S-shaped Bézier curve down across the page, growing and leaning into the turns, and lands full-size in the bottom corner. A thin trail draws itself behind it. Closing sends it back up the curve into the button.',
  params: [
    { key: 'swing', label: 'Curve swing', group: 'Shape', type: 'range', min: 0, max: 1.5, step: 0.05, unit: '×', default: 0.8, live: true },
    { key: 'speed', label: 'Flight time', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 0.9, live: true },
    { key: 'trail', label: 'Trail', group: 'Appearance', type: 'toggle', default: true, live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Drawer'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-bez">
        ${page('Shop', 'Linen shirts', bars(5))}
        <svg class="sp-bez__trail" aria-hidden="true"><path/></svg>
        <aside class="sp-bez__drawer"><span class="sp-pn__kick">Cart · 2 items</span><b class="sp-bez__title">€84.00</b><span class="sp-bez__line">Linen shirt, sand · M</span><span class="sp-bez__line">Canvas tote</span><span class="sp-pn__btn">Checkout</span></aside>
        <button type="button" class="sp-pn__btn sp-bez__btn" aria-expanded="false">Cart (2)</button>
      </div>`);
    const root = k.$('.sp-bez');
    const drawer = k.$('.sp-bez__drawer');
    const btn = k.$('.sp-bez__btn');
    const path = k.$('.sp-bez__trail path');
    const st = k.track({ t: 0 });
    let tl;

    const build = () => {
      const r = root.getBoundingClientRect();
      const b = btn.getBoundingClientRect();
      const s = { x: b.left - r.left + b.width / 2, y: b.top - r.top + b.height / 2 };
      // Drawer center without its current transform
      const e = { x: drawer.offsetLeft + drawer.offsetWidth / 2, y: drawer.offsetTop + drawer.offsetHeight / 2 };
      const w = Number(p.swing) * r.width;
      path.setAttribute('d', `M${s.x} ${s.y}C${s.x + w * 0.9} ${s.y + r.height * 0.05} ${e.x - w} ${e.y - r.height * 0.15} ${e.x} ${e.y}`);
      return e;
    };
    let end = { x: 0, y: 0 };
    const paint = () => {
      const len = path.getTotalLength();
      const q = path.getPointAtLength(len * st.t);
      const q2 = path.getPointAtLength(Math.min(len, len * st.t + 2));
      const lean = (Math.atan2(q2.y - q.y, q2.x - q.x) * 180) / Math.PI;
      gsap.set(drawer, { x: q.x - end.x, y: q.y - end.y, scale: 0.15 + 0.85 * st.t, rotation: st.t < 1 ? gsap.utils.clamp(-25, 25, lean * 0.3) : 0, autoAlpha: st.t > 0.01 ? 1 : 0 });
      path.style.strokeDashoffset = String(len * (1 - st.t));
      path.style.strokeDasharray = `${len}`;
    };
    k.resize(root, () => ((end = build()), paint()));

    toggle(k, btn, (open) => {
      end = build();
      gsap.set(path, { autoAlpha: p.trail ? 1 : 0 });
      tl?.kill();
      const t = reducedMotion ? 0 : Number(p.speed);
      tl = gsap.timeline({ onUpdate: paint, onComplete: paint })
        .to(st, { t: open ? 1 : 0, duration: t, ease: 'power2.inOut' })
        .to(path, { autoAlpha: 0, duration: 0.4 }, open ? '+=0.2' : '>');
    }, drawer);

    return () => (tl?.kill(), k.destroy());
  },
};
