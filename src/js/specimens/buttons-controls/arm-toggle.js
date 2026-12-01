/** Arm Toggle: a little two-jointed robot arm under the switch reaches up, pushes the knob across and folds back down. Its joints are solved with inverse kinematics. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { sw, flip, em } from './_bc.js';

export const meta = {
  title: 'Arm Toggle',
  element: 'Toggle',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Physics-driven', 'Reversible'],
  effect: ['Inverse-kinematic-motion', 'Kinematic-motion', 'Sliding'],
  purpose: ['Delight', 'Storytelling', 'Feedback'],
  properties: ['Rotation', 'Position'],
  description: 'A small robot arm sits under the switch. When you flip it, the arm unfolds and reaches for the knob, pushes it to the other end, then folds back to rest. The elbow bends by itself to keep the hand on the knob.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Assist' },
    { key: 'reach', label: 'Reach time', group: 'Motion', type: 'range', min: 0.15, max: 0.8, step: 0.05, unit: 's', default: 0.35, live: true },
    { key: 'push', label: 'Push time', group: 'Motion', type: 'range', min: 0.15, max: 1, step: 0.05, unit: 's', default: 0.4, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const arm = '<i class="sp-arm__base"></i><i class="sp-arm__seg sp-arm__seg--a"></i><i class="sp-arm__seg sp-arm__seg--b"></i>';
    k.html(`<div class="sp sp-bc sp-arm">${sw(p.label, 'sp-arm__sw', `<i class="sp-bc__knob"></i>${arm}`)}<p class="sp-note">Click or press space</p></div>`);
    const track = k.$('.sp-bc__track');
    const knob = k.$('.sp-bc__knob');
    const [a, b] = k.$$('.sp-arm__seg');
    const hand = k.track({ x: 0, y: 0 });
    let g;

    const geo = () => {
      const e = em(track);
      const L = 2.1 * e;
      const base = { x: track.clientWidth / 2, y: track.clientHeight + 2.6 * e };
      g = { e, L, base, rest: { x: base.x - 0.6 * e, y: base.y - 1.4 * e }, travel: track.clientWidth - knob.offsetWidth - knob.offsetLeft * 2 };
    };
    const solve = () => {
      const { L, base } = g;
      const dx = hand.x - base.x;
      const dy = hand.y - base.y;
      const d = Math.min(Math.hypot(dx, dy), L * 2 - 0.01);
      const reach = Math.atan2(dy, dx);
      const bend = Math.acos(d / (2 * L)); // both segments are length L
      const s = reach + bend; // elbow out to the side
      const elbow = { x: base.x + Math.cos(s) * L, y: base.y + Math.sin(s) * L };
      gsap.set(a, { x: base.x, y: base.y, rotation: (s * 180) / Math.PI, width: L });
      gsap.set(b, { x: elbow.x, y: elbow.y, rotation: (Math.atan2(hand.y - elbow.y, hand.x - elbow.x) * 180) / Math.PI, width: L });
    };
    const knobAt = (x) => ({ x: knob.offsetLeft + x, y: knob.offsetTop + knob.offsetHeight / 2 });
    k.resize(track, () => {
      geo();
      if (!gsap.isTweening(hand)) Object.assign(hand, g.rest);
      solve();
      k.$('.sp-arm__base').style.cssText = `left:${g.base.x}px;top:${g.base.y}px`;
    });

    flip(k, k.$('.sp-arm__sw'), (on) => {
      const from = on ? 0 : g.travel;
      const to = on ? g.travel : 0;
      gsap.killTweensOf([hand, knob]);
      if (reducedMotion) return gsap.set(knob, { x: to });
      // Push from the trailing side of the knob.
      const side = on ? 0 : knob.offsetWidth;
      const r = Number(p.reach);
      const t = Number(p.push);
      gsap.timeline({ onUpdate: solve })
        .to(hand, { ...knobAt(from + side), duration: r, ease: 'power2.inOut' })
        .to(hand, { x: knobAt(to + side).x, duration: t, ease: 'power2.inOut' })
        .to(knob, { x: to, duration: t, ease: 'power2.inOut' }, '<')
        .to(hand, { ...g.rest, duration: r, ease: 'power2.inOut' });
    });

    return () => k.destroy();
  },
};
