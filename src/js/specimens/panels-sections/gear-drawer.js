/** Gear Drawer: the drawer has a toothed rack along its top edge that meshes with a gear in the corner. As the drawer slides, the gear turns exactly with it and drives a second, smaller gear the other way. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Gear Drawer',
  element: 'Drawer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Synchronized', 'Reversible'],
  effect: ['Gear-motion', 'Mechanical-rotation', 'Sliding'],
  purpose: ['Storytelling', 'Feedback', 'Delight'],
  properties: ['Position', 'Rotation'],
  description: 'A tools drawer with a rack of teeth along its top edge, meshed with a gear fixed in the corner. Open it and as the drawer slides in, the gear turns in step with the rack (rack and pinion), and turns a smaller gear beside it twice as fast the other way. Closing runs them all backward.',
  params: [
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2.5, step: 0.05, unit: 's', default: 1.2, live: true },
    { key: 'ease', label: 'Ease', group: 'Motion', type: 'choice', options: ['Crank', 'Smooth', 'Clunk'], default: 'Smooth', live: true },
    tone('#3e2c1f', 'tone', '--sp-accent', 'Drawer'),
  ],
};

const EASE = { Crank: 'none', Smooth: 'power2.inOut', Clunk: 'steps(12)' };
const gear = (teeth, cls) => `<i class="sp-gear__g ${cls}" style="--t:${teeth}" aria-hidden="true">${Array.from({ length: teeth }, (_, i) => `<b style="rotate:${(360 / teeth) * i}deg"></b>`).join('')}</i>`;

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-gear">
        ${page('Workshop', 'Bench notes', bars(6))}
        <aside class="sp-gear__drawer">
          <i class="sp-gear__rack" aria-hidden="true"></i>
          <span class="sp-pn__kick">Tools</span><b class="sp-gear__title">Spanners & co.</b>
          <ul class="sp-gear__list"><li>Torque wrench</li><li>Hex keys, 9 pcs</li><li>Calipers</li></ul>
        </aside>
        ${gear(14, 'sp-gear__big')}${gear(7, 'sp-gear__small')}
        <button type="button" class="sp-pn__btn sp-gear__btn" aria-expanded="false">Tools</button>
      </div>`);
    const drawer = k.$('.sp-gear__drawer');
    const big = k.$('.sp-gear__big');
    const small = k.$('.sp-gear__small');
    const st = k.track({ x: 1 }); // 1 = closed (off-screen by its width), 0 = open
    const paint = () => {
      const w = drawer.offsetWidth;
      const travel = st.x * w;
      gsap.set(drawer, { x: travel });
      const r = big.offsetWidth / 2; // pitch radius ≈ gear radius
      const deg = (travel / r) * (180 / Math.PI);
      gsap.set(big, { rotation: deg });
      gsap.set(small, { rotation: -deg * 2 + 360 / 14 }); // half the teeth → twice as fast, other way
    };
    k.resize(drawer, paint);

    toggle(k, k.$('.sp-gear__btn'), (open) => {
      gsap.to(st, { x: open ? 0 : 1, duration: reducedMotion ? 0 : Number(p.speed), ease: EASE[p.ease] || EASE.Smooth, onUpdate: paint, overwrite: true });
    }, drawer);

    return () => k.destroy();
  },
};
