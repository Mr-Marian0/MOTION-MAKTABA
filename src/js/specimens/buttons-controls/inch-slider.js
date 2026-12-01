/** Inchworm Slider: the handle is an inchworm. To reach a new value it crawls there: the back end arches up to the front, then the front stretches ahead. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { rail, range, em } from './_bc.js';

export const meta = {
  title: 'Inchworm Slider',
  element: 'Slider',
  trigger: ['Drag', 'Keyboard', 'Click'],
  behavior: ['Draggable', 'Clamped', 'Sequential', 'Direction-aware'],
  effect: ['Crawling', 'Bending', 'Stretching'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Position', 'Shape', 'Path'],
  description: 'An inchworm lies along the track. Drag, click or use the arrow keys and it crawls to the new value: its back end arches up to meet the front, then the front stretches forward, again and again until it arrives.',
  params: [
    { key: 'length', label: 'Worm length', group: 'Size', type: 'range', min: 1.5, max: 5, step: 0.25, unit: 'em', default: 3, live: true },
    { key: 'pace', label: 'Step time', group: 'Motion', type: 'range', min: 0.05, max: 0.4, step: 0.01, unit: 's', default: 0.13, live: true },
    { key: 'value', label: 'Start value', group: 'Content', type: 'range', min: 0, max: 100, step: 1, default: 30 },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-inch">
        ${rail('sp-inch__rail', '', 'Distance')}
        <p class="sp-note">Drag, click the track · or use arrow keys</p>
      </div>`);
    const railEl = k.$('.sp-inch__rail');
    railEl.insertAdjacentHTML('beforeend', '<svg class="sp-inch__worm" aria-hidden="true"><path/><circle r="0.25em"/></svg>');
    const thumb = k.$('.sp-bc__thumb');
    const path = k.$('.sp-inch__worm path');
    const eye = k.$('.sp-inch__worm circle');
    const s = k.track({ h: 0, t: 0 }); // head + tail, px along the rail
    let tl;
    let face = 1;

    const L = () => Number(p.length) * em(railEl);
    const draw = () => {
      const y = railEl.offsetHeight / 2;
      const arch = Math.max(0, L() - Math.abs(s.h - s.t)) * 0.9;
      path.setAttribute('d', `M${s.t} ${y}Q${(s.t + s.h) / 2} ${y - arch * 1.6} ${s.h} ${y}`);
      const front = face > 0 ? Math.max(s.h, s.t) : Math.min(s.h, s.t);
      eye.setAttribute('cx', front);
      eye.setAttribute('cy', y - 2);
    };
    const place = (v) => {
      const x = (v / 100) * railEl.offsetWidth;
      Object.assign(s, { h: x, t: x - L() * face });
      draw();
    };

    const crawl = (v) => {
      railEl.style.setProperty('--v', `${v}%`);
      const T = (v / 100) * railEl.offsetWidth;
      tl?.kill();
      if (reducedMotion) return place(v);
      const dir = Math.sign(T - s.h) || face;
      if (dir !== face) {
        // Turn around: the worm keeps its body and its new head is the old tail.
        face = dir;
        [s.h, s.t] = [s.t, s.h];
      }
      const len = L();
      const stepT = Number(p.pace);
      tl = gsap.timeline({ onUpdate: draw });
      let [h, t] = [s.h, s.t];
      for (let n = 0; n < 60 && Math.abs(T - h) > 0.5; n++) {
        t = h - dir * len * 0.35; // back end arches up to the front
        tl.to(s, { t, duration: stepT, ease: 'power2.inOut' });
        h = dir > 0 ? Math.min(T, h + len * 0.65) : Math.max(T, h - len * 0.65); // front stretches ahead
        tl.to(s, { h, duration: stepT, ease: 'power2.out' });
      }
      tl.to(s, { t: T - dir * len, duration: stepT, ease: 'power2.out' });
    };

    range(k, railEl, thumb, { value: Number(p.value), onChange: crawl });
    railEl.style.setProperty('--v', `${p.value}%`);
    k.resize(railEl, () => place(Number(thumb.getAttribute('aria-valuenow'))));

    return () => (tl?.kill(), k.destroy());
  },
};
