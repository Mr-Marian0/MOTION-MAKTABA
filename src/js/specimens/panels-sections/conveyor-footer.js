/** Conveyor Footer: the partner logos ride a conveyor belt along the footer. Rollers turn, the belt's treads slide, hovering brakes it to a stop, and the button reverses it. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Conveyor Footer',
  element: 'Footer',
  trigger: ['Load', 'Hover', 'Click', 'Keyboard'],
  behavior: ['Infinite-scrolling', 'Looping', 'Hover-dependent', 'Synchronized'],
  effect: ['Sliding', 'Mechanical-rotation', 'Decelerating'],
  purpose: ['Branding', 'Decoration', 'Delight'],
  properties: ['Position', 'Rotation'],
  description: 'Partner logos ride along the footer on a conveyor belt. The rollers at each end turn and the treads on the belt slide by at the same speed. Hover the belt and it brakes smoothly to a stop so you can read the logos; the button flips its direction.',
  params: [
    { key: 'labels', label: 'Logos', group: 'Content', type: 'text', default: 'Kiln, Northwind, Papier, Atlas, Moss & Co, Fable' },
    { key: 'speed', label: 'Belt speed', group: 'Motion', type: 'range', min: 2, max: 20, step: 0.5, unit: 'em/s', default: 6, live: true },
    tone('#3e2c1f', 'tone', '--sp-accent', 'Footer'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const logos = String(p.labels || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 8);
    const row = logos.map((l) => `<span class="sp-conv__logo">${esc(l)}</span>`).join('');
    k.html(`
      <div class="sp sp-pn sp-conv">
        ${page('Partners', 'Made together', bars(4))}
        <footer class="sp-conv__foot">
          <div class="sp-conv__top"><span class="sp-pn__kick">Trusted by</span><button type="button" class="sp-pn__btn sp-pn__btn--ghost sp-conv__rev">Reverse</button></div>
          <div class="sp-conv__belt">
            <i class="sp-conv__roller sp-conv__roller--l"></i>
            <div class="sp-conv__track"><div class="sp-conv__row">${row}${row}</div></div>
            <i class="sp-conv__roller sp-conv__roller--r"></i>
          </div>
        </footer>
      </div>`);
    const belt = k.$('.sp-conv__belt');
    const rowEl = k.$('.sp-conv__row');
    const rollers = k.$$('.sp-conv__roller');
    if (reducedMotion) return () => k.destroy();
    const st = k.track({ v: 1, x: 0 }); // v: speed factor (−1…1), x: belt travel in em
    const tick = (_, dt) => {
      const e = parseFloat(getComputedStyle(belt).fontSize);
      st.x -= (dt / 1000) * Number(p.speed) * st.v;
      const half = rowEl.scrollWidth / 2 / e;
      const x = ((st.x % half) - half) % half; // wrap into [−half, 0)
      rowEl.style.transform = `translateX(${x}em)`;
      belt.style.setProperty('--tread', `${st.x}em`);
      rollers.forEach((r) => (r.style.rotate = `${(-st.x / 0.6) * (180 / Math.PI)}deg`)); // roller radius 0.6em
    };
    gsap.ticker.add(tick);
    let dir = 1;
    const brake = (v, d) => gsap.to(st, { v, duration: d, ease: 'power2.out', overwrite: true });
    k.on(belt, 'pointerenter', () => brake(0, 0.8));
    k.on(belt, 'pointerleave', () => brake(dir, 0.8));
    k.on(k.$('.sp-conv__rev'), 'click', () => {
      dir *= -1;
      brake(belt.matches(':hover') ? 0 : dir, 1.2);
    });

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
