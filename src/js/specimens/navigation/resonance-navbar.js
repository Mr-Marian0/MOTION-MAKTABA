/** Resonance Navbar: every link is tuned like a tuning fork; strike one and it sways, and only the links tuned to the same pitch pick up the vibration and start swaying in sympathy. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

const PITCH = [2.2, 3.4, 4.6]; // Hz, one per colour group
const GROUP = [0, 1, 2, 0, 1, 2, 0];

export const meta = {
  title: 'Resonance Navbar',
  element: 'Navbar',
  trigger: ['Hover', 'Click', 'Keyboard'],
  behavior: ['Physics-driven', 'Coordinated', 'Event-driven'],
  effect: ['Resonance-motion', 'Swaying', 'Damped-oscillation'],
  purpose: ['Feedback', 'Delight', 'Hierarchy'],
  properties: ['Rotation'],
  description: 'Each link stands on a little tuning fork with its own pitch, shown by the colour of its dot. Hover a link to strike it and it sways at its pitch. The links that share that pitch are driven by it and soon sway in sympathy, building up as the others hardly move, then everything rings down. Click strikes harder.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Index, Work, Lab, Archive, Contact' },
    { key: 'coupling', label: 'Coupling', group: 'Motion', type: 'range', min: 0, max: 0.12, step: 0.01, default: 0.08, live: true },
    { key: 'ring', label: 'Ring time', group: 'Motion', type: 'range', min: 0.5, max: 6, step: 0.5, unit: 's', default: 3, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Index', 'Work', 'Lab', 'Archive', 'Contact']);
    k.html(`
      <div class="sp sp-nv sp-res">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">${links(labels)}</ul>
        </nav>
        <p class="sp-note">Hover a link to strike it · watch which ones answer</p>
      </div>`);
    const as = k.$$('.sp-nv__links a');
    const osc = as.map((el, i) => {
      el.dataset.pitch = GROUP[i % GROUP.length];
      return { el, w: 2 * Math.PI * PITCH[GROUP[i % GROUP.length]], x: 0, v: 0 };
    });
    let running = false;

    const step = (_t, ms) => {
      const total = Math.min(ms / 1000, 0.05);
      const subs = Math.ceil(total / 0.004);
      const dt = total / subs;
      const c = Number(p.coupling);
      for (let n = 0; n < subs; n++) {
        const sum = osc.reduce((acc, o) => acc + o.x, 0);
        for (const o of osc) {
          const zeta = 1 / (o.w * Number(p.ring) * 0.5); // decay time ≈ ring
          // a damped oscillator driven by all the others: only a matching pitch builds up (resonance)
          o.v += (-o.w * o.w * o.x - 2 * zeta * o.w * o.v + c * o.w * o.w * (sum - o.x)) * dt;
          o.x += o.v * dt;
        }
      }
      let energy = 0;
      for (const o of osc) {
        o.el.style.rotate = `${o.x.toFixed(2)}deg`;
        energy += o.x * o.x + (o.v / o.w) ** 2;
      }
      if (energy < 0.01) (running = false), gsap.ticker.remove(step), osc.forEach((o) => ((o.x = o.v = 0), (o.el.style.rotate = '')));
    };
    const strike = (i, deg) => {
      if (reducedMotion) return;
      osc[i].v += deg * osc[i].w;
      if (!running) (running = true), gsap.ticker.add(step);
    };
    chooser(k, as, (i) => strike(i, 10));
    as.forEach((a, i) => k.on(a, 'pointerenter', () => strike(i, 5)));

    return () => (gsap.ticker.remove(step), k.destroy());
  },
};
