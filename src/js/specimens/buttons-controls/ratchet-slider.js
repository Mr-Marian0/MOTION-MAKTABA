/** Ratchet Slider: moving up, the handle clicks from tooth to tooth while a pawl ticks over each one. Moving down, the pawl lifts and it slides back freely. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { rail, range } from './_bc.js';

export const meta = {
  title: 'Ratchet Slider',
  element: 'Slider',
  trigger: ['Drag', 'Keyboard'],
  behavior: ['Draggable', 'Snapping', 'Discrete', 'Direction-aware'],
  effect: ['Ratcheting', 'Mechanical-motion', 'Snapping'],
  purpose: ['Feedback', 'Affordance'],
  properties: ['Position', 'Rotation'],
  description: 'A toothed bar with a pawl on the handle. Drag up and the handle jumps one tooth at a time, the pawl ticking over each one. Drag down and the pawl lifts, letting the handle slide back smoothly, then drops into place.',
  params: [
    { key: 'teeth', label: 'Teeth', group: 'Shape', type: 'range', min: 4, max: 20, step: 1, default: 10 },
    { key: 'snap', label: 'Click strength', group: 'Motion', type: 'range', min: 1, max: 5, step: 0.25, default: 3, live: true },
    { key: 'value', label: 'Start tooth', group: 'Content', type: 'range', min: 0, max: 20, step: 1, default: 3 },
    tone('#3e2c1f'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.teeth);
    const pct = (i) => (i / n) * 100;
    k.html(`<div class="sp sp-bc sp-ratchet" style="--n:${n}">${rail('sp-ratchet__rail', '<i class="sp-ratchet__pawl"></i>', 'Tension')}<p class="sp-note">Drag up · drag down · or arrow keys</p></div>`);
    const railEl = k.$('.sp-ratchet__rail');
    const thumb = k.$('.sp-bc__thumb');
    const fillEl = k.$('.sp-bc__fill');
    const pawl = k.$('.sp-ratchet__pawl');
    let at = Math.min(n, Number(p.value));
    gsap.set(thumb, { left: `${pct(at)}%` });
    gsap.set(fillEl, { width: `${pct(at)}%` });

    const go = (v) => {
      const i = Math.round((v / 100) * n);
      if (i === at) return;
      const up = i > at;
      at = i;
      thumb.setAttribute('aria-valuenow', Math.round(pct(i)));
      thumb.setAttribute('aria-valuetext', `Tooth ${i} of ${n}`);
      const d = reducedMotion ? 0 : 1;
      if (up) {
        gsap.to(thumb, { left: `${pct(i)}%`, duration: 0.16 * d, ease: `back.out(${p.snap})`, overwrite: 'auto' });
        gsap.to(fillEl, { width: `${pct(i)}%`, duration: 0.16 * d, ease: `back.out(${p.snap})`, overwrite: 'auto' });
        gsap.fromTo(pawl, { rotation: -28 }, { rotation: 0, duration: 0.18 * d, ease: 'bounce.out', overwrite: 'auto' });
      } else {
        gsap.timeline()
          .to(pawl, { rotation: -35, duration: 0.08 * d, overwrite: 'auto' })
          .to(pawl, { rotation: 0, duration: 0.2 * d, ease: 'bounce.out' }, 0.4 * d);
        gsap.to(thumb, { left: `${pct(i)}%`, duration: 0.35 * d, ease: 'power2.out', overwrite: 'auto' });
        gsap.to(fillEl, { width: `${pct(i)}%`, duration: 0.35 * d, ease: 'power2.out', overwrite: 'auto' });
      }
    };
    range(k, railEl, thumb, { value: pct(at), step: 100 / n, onChange: go });

    return () => k.destroy();
  },
};
