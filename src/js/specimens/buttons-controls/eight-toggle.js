/** Eight Toggle: instead of sliding straight across, the knob loops along a figure-eight above and below the track before landing on the other side. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { sw, flip, em } from './_bc.js';

export const meta = {
  title: 'Eight Toggle',
  element: 'Toggle',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Reversible'],
  effect: ['Figure-eight-motion', 'Looping-motion', 'Orbiting'],
  purpose: ['Delight', 'Feedback'],
  properties: ['Position', 'Path'],
  description: 'Flip it and the knob leaves the track, swoops through a figure-eight loop, above and below, and drops into place at the other end. A faint guide of the loop shows while it flies.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Loop mode' },
    { key: 'height', label: 'Loop height', group: 'Shape', type: 'range', min: 0.5, max: 3, step: 0.1, unit: 'em', default: 1.6, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.5, max: 2.5, step: 0.05, unit: 's', default: 1.2, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const inner = '<svg class="sp-eight__guide" aria-hidden="true"><path/></svg><i class="sp-bc__knob"></i>';
    k.html(`<div class="sp sp-bc sp-eight">${sw(p.label, 'sp-eight__sw', inner)}<p class="sp-note">Click or press space</p></div>`);
    const knob = k.$('.sp-bc__knob');
    const track = k.$('.sp-bc__track');
    const guide = k.$('.sp-eight__guide');
    const st = k.track({ a: -Math.PI / 2 });
    const geo = () => {
      const travel = track.clientWidth - knob.offsetWidth - knob.offsetLeft * 2;
      return { half: travel / 2, A: Number(p.height) * em(track) };
    };
    const pos = (a, g) => ({ x: g.half + g.half * Math.sin(a), y: -g.A * Math.sin(2 * a) });
    const paint = () => gsap.set(knob, pos(st.a, geo()));
    const drawGuide = () => {
      const g = geo();
      const cx = knob.offsetLeft + knob.offsetWidth / 2;
      const cy = knob.offsetTop + knob.offsetHeight / 2;
      guide.querySelector('path').setAttribute('d', Array.from({ length: 81 }, (_, i) => {
        const q = pos((i / 80) * Math.PI * 2, g);
        return `${i ? 'L' : 'M'}${(cx + q.x).toFixed(1)} ${(cy + q.y).toFixed(1)}`;
      }).join('') + 'Z');
    };

    flip(k, k.$('.sp-eight__sw'), (on) => {
      const to = on ? Math.PI * 2.5 : -Math.PI / 2;
      gsap.killTweensOf([st, guide]);
      if (reducedMotion) return (st.a = to), paint();
      drawGuide();
      gsap.timeline()
        .to(guide, { autoAlpha: 1, duration: 0.2 })
        .to(st, { a: to, duration: Number(p.speed), ease: 'power1.inOut', onUpdate: paint }, 0)
        .to(guide, { autoAlpha: 0, duration: 0.4 }, '>-0.2');
    });
    k.resize(track, paint);

    return () => k.destroy();
  },
};
