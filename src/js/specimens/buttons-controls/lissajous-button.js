/** Lissajous Button: a satellite dot traces a Lissajous figure around the icon, drawing a fading trail; hover speeds it up, click changes the figure. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { icon } from './_bc.js';

export const meta = {
  title: 'Lissajous Button',
  element: 'Icon button',
  trigger: ['Load', 'Hover', 'Click', 'Keyboard'],
  behavior: ['Looping', 'Continuous', 'Hover-dependent', 'Cyclic'],
  effect: ['Lissajous-motion', 'Path-following', 'Motion-trail'],
  purpose: ['Decoration', 'Affordance', 'Delight'],
  properties: ['Position', 'Path', 'Opacity'],
  description: 'A small dot loops around the button along a Lissajous curve, leaving a thin fading trail of where it has been. Hover and it speeds up; click and it switches to the next curve (3:2, 1:2, 5:4, 3:4).',
  params: [
    { key: 'speed', label: 'Speed', group: 'Motion', type: 'range', min: 0.2, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'boost', label: 'Hover boost', group: 'Motion', type: 'range', min: 1, max: 5, step: 0.25, unit: '×', default: 2.5, live: true },
    { key: 'trail', label: 'Trail length', group: 'Appearance', type: 'range', min: 10, max: 140, step: 5, default: 70, live: true },
    tone('#b3412e'),
  ],
};

const RATIOS = [[3, 2], [1, 2], [5, 4], [3, 4]];
const SYNC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-liss">
        <div class="sp-liss__wrap">
          <svg class="sp-liss__orbit" viewBox="-50 -50 100 100" aria-hidden="true"><polyline/><circle r="3"/></svg>
          ${icon('Sync', SYNC, 'sp-liss__btn')}
        </div>
        <p class="sp-note">Hover · click to change the curve</p>
      </div>`);
    const b = k.$('.sp-liss__btn');
    const line = k.$('.sp-liss__orbit polyline');
    const dot = k.$('.sp-liss__orbit circle');
    const pts = [];
    const st = k.track({ rate: 1 });
    let r = 0;
    let time = 0;
    const at = (t) => {
      const [a, c] = RATIOS[r];
      return [Math.sin(a * t + Math.PI / 2) * 44, Math.sin(c * t) * 44];
    };

    const tick = (_, dt) => {
      time += (dt / 1000) * Number(p.speed) * st.rate;
      const [x, y] = at(time);
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      while (pts.length > Number(p.trail)) pts.shift();
      line.setAttribute('points', pts.join(' '));
      dot.setAttribute('cx', x);
      dot.setAttribute('cy', y);
    };
    const still = () => {
      // Reduced motion: show the whole figure, no moving dot.
      line.setAttribute('points', Array.from({ length: 241 }, (_, i) => at((i / 240) * Math.PI * 2).map((v) => v.toFixed(1)).join(',')).join(' '));
      dot.setAttribute('r', 0);
    };
    if (reducedMotion) still();
    else gsap.ticker.add(tick);

    const rate = (v) => gsap.to(st, { rate: v, duration: 0.6, ease: 'power2.out', overwrite: true });
    k.on(b, 'pointerenter', () => rate(Number(p.boost)));
    k.on(b, 'pointerleave', () => rate(1));
    k.on(b, 'click', () => {
      r = (r + 1) % RATIOS.length;
      pts.length = 0;
      if (reducedMotion) still();
      else gsap.fromTo(b, { rotation: -25 }, { rotation: 0, duration: 0.6, ease: 'back.out(3)' });
    });

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
