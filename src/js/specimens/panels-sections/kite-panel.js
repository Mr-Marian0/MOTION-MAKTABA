/** Kite Panel: expanding the forecast panel lets a kite out on its string. It floats up, then drifts and dips in the wind, the string curving after it. Collapsing reels it in. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { toggle } from './_pn.js';

export const meta = {
  title: 'Kite Panel',
  element: 'Expandable panel',
  trigger: ['Click', 'Keyboard', 'Idle'],
  behavior: ['Toggle-dependent', 'Attached', 'Randomized', 'Continuous'],
  effect: ['Floating', 'Drifting', 'Rope-motion', 'Swaying'],
  purpose: ['Delight', 'Storytelling', 'Decoration'],
  properties: ['Position', 'Rotation', 'Path', 'Size'],
  description: 'A wind forecast card. Press "Full forecast" and as the panel grows, a paper kite is let out on its string from the corner: it floats up and then keeps drifting and dipping on gusts, while the string sags and curves after it. Collapsing the panel reels the kite back in.',
  params: [
    { key: 'gust', label: 'Gusts', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: 'em', default: 1.4, live: true },
    { key: 'speed', label: 'Let-out time', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 1, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Kite'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-kite">
        <svg class="sp-kite__string" aria-hidden="true"><path/></svg>
        <i class="sp-kite__kite" aria-hidden="true"><i class="sp-kite__tail"></i></i>
        <article class="sp-kite__card sp-pn__sheet">
          <span class="sp-pn__kick">Wind · Coast</span>
          <b class="sp-kite__h">Breezy, 24 km/h</b>
          <div class="sp-kite__more">${bars(4)}<p>Gusts up to 40 km/h after lunch. Great kite weather.</p></div>
          <button type="button" class="sp-pn__btn sp-kite__btn" aria-expanded="false">Full forecast</button>
        </article>
      </div>`);
    const root = k.$('.sp-kite');
    const card = k.$('.sp-kite__card');
    const kiteEl = k.$('.sp-kite__kite');
    const tail = k.$('.sp-kite__tail');
    const path = k.$('.sp-kite__string path');
    const more = k.$('.sp-kite__more');
    const btn = k.$('.sp-kite__btn');
    const st = k.track({ out: 0, gx: 0, gy: 0 });
    gsap.set(more, { height: 0 });
    let gusts;

    const paint = () => {
      const r = root.getBoundingClientRect();
      const c = card.getBoundingClientRect();
      const e = parseFloat(getComputedStyle(root).fontSize);
      const ax = c.right - r.left - e;
      const ay = c.top - r.top + e;
      const kx = ax + st.out * (6 * e) + st.gx * e;
      const ky = ay - st.out * (Math.min(ay - 2 * e, 9 * e)) + st.gy * e;
      gsap.set(kiteEl, { x: kx, y: ky, rotation: st.gx * 6, scale: 0.4 + st.out * 0.6, autoAlpha: st.out > 0.02 ? 1 : 0 });
      gsap.set(tail, { rotation: -st.gx * 14 });
      const sag = (1 - st.out * 0.4) * 2.5 * e;
      path.setAttribute('d', `M${ax} ${ay}Q${(ax + kx) / 2 + sag} ${(ay + ky) / 2 + sag} ${kx} ${ky}`);
    };
    k.resize(root, paint);
    const startGusts = () => {
      gusts?.kill();
      if (reducedMotion) return;
      const g = Number(p.gust);
      const step = () => gsap.to(st, { gx: gsap.utils.random(-g, g), gy: gsap.utils.random(-g, g) * 0.6, duration: gsap.utils.random(1.2, 2.4), ease: 'sine.inOut', onUpdate: paint, onComplete: () => (gusts = step()) });
      gusts = step();
    };

    toggle(k, btn, (open) => {
      btn.textContent = open ? 'Less' : 'Full forecast';
      const t = reducedMotion ? 0 : Number(p.speed);
      gsap.to(more, { height: open ? more.scrollHeight : 0, duration: t * 0.5, ease: 'power2.out', onUpdate: paint });
      if (!open) gusts?.kill();
      gsap.to(st, { out: open ? 1 : 0, gx: 0, gy: 0, duration: t, ease: open ? 'power2.out' : 'power2.inOut', onUpdate: paint, onComplete: () => open && startGusts(), overwrite: true });
    }, more);

    return () => (gusts?.kill(), k.destroy());
  },
};
