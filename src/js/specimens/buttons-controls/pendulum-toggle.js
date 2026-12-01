/** Pendulum Toggle: the knob hangs on a string from a pivot above the track. Flipping swings it across like a pendulum; it overshoots and settles in a few damped swings. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { sw, flip, em } from './_bc.js';

export const meta = {
  title: 'Pendulum Toggle',
  element: 'Toggle',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Gravity-driven', 'Reversible'],
  effect: ['Pendulum-motion', 'Underdamped-motion', 'Swinging'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Rotation', 'Position'],
  description: 'The knob hangs from a pin above the switch. Flip it and it swings down through the middle and up to the other end, overshoots a little, and rocks back and forth a few times before coming to rest.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Metronome' },
    { key: 'length', label: 'String length', group: 'Shape', type: 'range', min: 1.5, max: 5, step: 0.25, unit: 'em', default: 2.6 },
    { key: 'damping', label: 'Damping', group: 'Motion', type: 'range', min: 0.15, max: 0.9, step: 0.05, default: 0.3, live: true },
    { key: 'speed', label: 'Swing time', group: 'Motion', type: 'range', min: 0.6, max: 3, step: 0.1, unit: 's', default: 1.6, live: true },
    tone('#111111'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const inner = '<i class="sp-pend__pin"></i><span class="sp-pend__arm"><i class="sp-pend__bob"></i></span>';
    k.html(`<div class="sp sp-bc sp-pend">${sw(p.label, 'sp-pend__sw', inner)}<p class="sp-note">Click or press space</p></div>`);
    const track = k.$('.sp-bc__track');
    const arm = k.$('.sp-pend__arm');
    let angle = 0;
    let on = false;

    const geo = () => {
      const e = em(track);
      const H = Number(p.length) * e;
      const half = (track.clientWidth - 2.4 * e) / 2; // knob center travel either side of middle
      track.style.setProperty('--h', `${H}px`);
      arm.style.height = `${Math.hypot(H, half)}px`;
      angle = (Math.atan2(half, H) * 180) / Math.PI;
    };
    const rest = () => gsap.set(arm, { rotation: on ? -angle : angle });
    k.resize(track, () => (geo(), !gsap.isTweening(arm) && rest()));

    flip(k, k.$('.sp-pend__sw'), (v) => {
      on = v;
      gsap.killTweensOf(arm);
      if (reducedMotion) return rest();
      gsap.to(arm, { rotation: on ? -angle : angle, duration: Number(p.speed), ease: `elastic.out(1, ${p.damping})` });
    });

    return () => k.destroy();
  },
};
