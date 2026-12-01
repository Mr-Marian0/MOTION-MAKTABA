/** Brownian Button: specks inside the button jiggle about at random like particles in warm water. Hover heats them up; a click boils them for a moment. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Brownian Button',
  element: 'Primary button',
  trigger: ['Load', 'Hover', 'Click', 'Keyboard'],
  behavior: ['Randomized', 'Continuous', 'Hover-dependent', 'Boundary-aware'],
  effect: ['Brownian-motion', 'Random-walk', 'Procedural-motion'],
  purpose: ['Decoration', 'Affordance', 'Delight'],
  properties: ['Position'],
  description: 'Tiny specks drift around inside the button, each taking random little steps and bouncing off the edges. Hover and they warm up and dash about faster; click and they boil for a moment before cooling back down.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Stir it up' },
    { key: 'count', label: 'Specks', group: 'Shape', type: 'range', min: 6, max: 60, step: 2, default: 26 },
    { key: 'heat', label: 'Hover heat', group: 'Motion', type: 'range', min: 1, max: 6, step: 0.25, unit: '×', default: 3, live: true },
    tone('#111111'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.count);
    k.html(`<div class="sp sp-bc sp-brown">${btn(labelsOf(p.label, ['Stir it up'])[0], 'sp-brown__btn', `<span class="sp-brown__pool" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`)}<p class="sp-note">Hover · click</p></div>`);
    const b = k.$('.sp-brown__btn');
    const specks = k.$$('.sp-brown__pool i');
    const st = k.track({ temp: 1 });
    const ps = specks.map(() => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0 }));
    const draw = () => {
      const w = b.offsetWidth;
      const h = b.offsetHeight;
      specks.forEach((s, i) => (s.style.transform = `translate(${ps[i].x * w}px, ${ps[i].y * h}px)`));
    };
    const tick = () => {
      const kick = 0.0016 * st.temp;
      ps.forEach((q) => {
        q.vx = q.vx * 0.82 + (Math.random() - 0.5) * kick;
        q.vy = q.vy * 0.82 + (Math.random() - 0.5) * kick * 2.4;
        q.x += q.vx;
        q.y += q.vy;
        if (q.x < 0 || q.x > 1) (q.vx *= -1), (q.x = Math.min(1, Math.max(0, q.x)));
        if (q.y < 0 || q.y > 1) (q.vy *= -1), (q.y = Math.min(1, Math.max(0, q.y)));
      });
      draw();
    };
    if (reducedMotion) k.resize(b, draw);
    else gsap.ticker.add(tick);

    const heat = (v, d) => gsap.to(st, { temp: v, duration: d, ease: 'power2.out', overwrite: true });
    k.on(b, 'pointerenter', () => heat(Number(p.heat), 0.4));
    k.on(b, 'pointerleave', () => heat(1, 1.2));
    k.on(b, 'click', () => {
      st.temp = Number(p.heat) * 3;
      heat(b.matches(':hover') ? Number(p.heat) : 1, 1.6);
    });

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
