/** String Button: a taut string runs under the label. Hover plucks it lightly; a click plucks it hard, and it rings as a standing wave with fixed nodes, dying away. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'String Button',
  element: 'Primary button',
  trigger: ['Hover', 'Click', 'Keyboard'],
  behavior: ['Event-driven', 'Interruptible', 'Oscillating'],
  effect: ['Standing-wave', 'Vibrating', 'Damped-oscillation'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Path', 'Shape'],
  description: 'Under the label is a string pinned at both ends. Hover and it is plucked gently in a single arc; click and it rings harder in a standing wave, with still points (nodes) between bulges that swing in turn, fading out.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Play note' },
    { key: 'harmonic', label: 'Click harmonic', group: 'Shape', type: 'range', min: 1, max: 5, step: 1, default: 3, live: true },
    { key: 'pluck', label: 'Pluck strength', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 'em', default: 0.6, live: true },
    { key: 'ring', label: 'Ring time', group: 'Motion', type: 'range', min: 0.4, max: 3, step: 0.1, unit: 's', default: 1.4, live: true },
    tone('#3e2c1f'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const string = '<svg class="sp-string__svg" aria-hidden="true"><polyline/></svg>';
    k.html(`<div class="sp sp-bc sp-string">${btn(labelsOf(p.label, ['Play note'])[0], 'sp-string__btn', string)}<p class="sp-note">Hover · click</p></div>`);
    const b = k.$('.sp-string__btn');
    const svg = k.$('.sp-string__svg');
    const line = k.$('.sp-string__svg polyline');
    const st = k.track({ amp: 0, n: 1, t: 0 });
    let ringing;

    const draw = () => {
      const w = svg.clientWidth;
      const h = svg.clientHeight / 2;
      const a = st.amp * parseFloat(getComputedStyle(svg).fontSize) * Math.cos(st.t * Math.PI * 2 * (3 + st.n));
      line.setAttribute('points', Array.from({ length: 49 }, (_, i) => {
        const x = (i / 48) * w;
        return `${x.toFixed(1)},${(h + a * Math.sin((st.n * Math.PI * x) / w)).toFixed(1)}`;
      }).join(' '));
    };
    const pluck = (n, amp) => {
      if (reducedMotion) return;
      ringing?.kill();
      Object.assign(st, { n, t: 0, amp });
      const d = Number(p.ring);
      ringing = gsap.timeline({ onUpdate: draw })
        .to(st, { t: d, duration: d, ease: 'none' }, 0)
        .to(st, { amp: 0, duration: d, ease: 'power2.out' }, 0);
    };
    k.resize(svg, draw);
    k.on(b, 'pointerenter', () => pluck(1, Number(p.pluck) * 0.4));
    k.on(b, 'click', () => pluck(Number(p.harmonic), Number(p.pluck)));

    return () => (ringing?.kill(), k.destroy());
  },
};
