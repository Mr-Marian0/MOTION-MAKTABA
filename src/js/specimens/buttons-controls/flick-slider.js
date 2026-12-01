/** Flick Slider: throw the handle and it keeps going with the speed you gave it, slowing down by friction and bumping off the ends. */
import { kit, clamp } from '../_kit.js';
import { tone } from '../_params.js';
import { rail, range } from './_bc.js';

export const meta = {
  title: 'Flick Slider',
  element: 'Slider',
  trigger: ['Drag', 'Swipe', 'Keyboard'],
  behavior: ['Draggable', 'Momentum-driven', 'Friction-responsive', 'Boundary-aware'],
  effect: ['Momentum-motion', 'Decelerating', 'Rebounding'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Position'],
  description: 'Drag the handle and let go while it is still moving: it carries on with the same speed, slows down as if by friction, and if it reaches an end it bumps off it and settles.',
  params: [
    { key: 'friction', label: 'Friction', group: 'Motion', type: 'range', min: 0.1, max: 1, step: 0.05, default: 0.35, live: true },
    { key: 'bounce', label: 'Bounce off ends', group: 'Motion', type: 'toggle', default: true, live: true },
    { key: 'value', label: 'Start value', group: 'Content', type: 'range', min: 0, max: 100, step: 1, default: 20 },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`<div class="sp sp-bc sp-flick">${rail('sp-flick__rail', '<b class="sp-flick__val"></b>', 'Volume')}<p class="sp-note">Drag and let go mid-move</p></div>`);
    const railEl = k.$('.sp-flick__rail');
    const thumb = k.$('.sp-bc__thumb');
    const val = k.$('.sp-flick__val');
    const st = k.track({ v: 0 });
    let samples = [];
    let coast;

    const show = (v) => {
      railEl.style.setProperty('--v', `${v}%`);
      val.textContent = Math.round(v);
    };
    const r = range(k, railEl, thumb, {
      value: Number(p.value),
      start: () => (coast?.kill(), (samples = [])),
      onChange: (v, _, how) => {
        if (how === 'drag') samples.push([v, performance.now()]), (samples = samples.slice(-5));
        show(v);
      },
      end: () => {
        if (reducedMotion || samples.length < 2) return;
        const [[v0, t0], [v1, t1]] = [samples[0], samples[samples.length - 1]];
        const vel = (v1 - v0) / Math.max(1, t1 - t0); // % per ms
        if (Math.abs(vel) < 0.02) return;
        const glide = 1 / Number(p.friction); // lower friction glides further
        const raw = v1 + vel * 300 * glide;
        const to = clamp(raw, 0, 100);
        st.v = v1;
        const move = (x) => r.set(x, 'coast');
        coast = gsap.timeline({ onUpdate: () => move(st.v) })
          .to(st, { v: to, duration: Math.min(2, 0.4 + Math.abs(raw - v1) / 120), ease: 'power3.out' });
        if (p.bounce && raw !== to) coast.to(st, { v: to === 100 ? 94 : 6, duration: 0.15, ease: 'power2.out' }).to(st, { v: to, duration: 0.4, ease: 'bounce.out' });
      },
    });
    show(Number(p.value));

    return () => (coast?.kill(), k.destroy());
  },
};
