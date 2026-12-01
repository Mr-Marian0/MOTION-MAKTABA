/** Sine Slider: the track is a sine wave. The handle rides along the curve, tilting with its slope, and the wave fills with color behind it. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { rail, range } from './_bc.js';

export const meta = {
  title: 'Sine Slider',
  element: 'Slider',
  trigger: ['Drag', 'Keyboard'],
  behavior: ['Draggable', 'Clamped', 'Snap-to-path'],
  effect: ['Sinusoidal-motion', 'Wave-path-motion', 'Path-following'],
  purpose: ['Feedback', 'Decoration'],
  properties: ['Position', 'Rotation', 'Path', 'Clip & mask'],
  description: 'Instead of a straight bar, the track is a wave. Drag and the handle follows the wave up and down, leaning with its slope, while the wave behind it fills with color.',
  params: [
    { key: 'waves', label: 'Waves', group: 'Shape', type: 'range', min: 0.5, max: 4, step: 0.5, default: 2 },
    { key: 'amp', label: 'Height', group: 'Shape', type: 'range', min: 0.3, max: 1.6, step: 0.1, unit: 'em', default: 1 },
    { key: 'value', label: 'Start value', group: 'Content', type: 'range', min: 0, max: 100, step: 1, default: 35 },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`<div class="sp sp-bc sp-sine">${rail('sp-sine__rail', '', 'Frequency')}<p class="sp-note">Drag along the wave · or use arrow keys</p></div>`);
    const railEl = k.$('.sp-sine__rail');
    railEl.insertAdjacentHTML('afterbegin', '<svg class="sp-sine__wave" aria-hidden="true"><path class="sp-sine__base"/><path class="sp-sine__fill"/></svg>');
    const thumb = k.$('.sp-bc__thumb');
    const paths = k.$$('.sp-sine__wave path');
    const fill = k.$('.sp-sine__fill');
    let geo = { w: 1, mid: 0, A: 0, f: 1 };

    const y = (x) => geo.mid + geo.A * Math.sin((x / geo.w) * Math.PI * 2 * geo.f);
    const build = () => {
      const w = railEl.offsetWidth;
      geo = { w, mid: railEl.offsetHeight / 2, A: Number(p.amp) * parseFloat(getComputedStyle(railEl).fontSize), f: Number(p.waves) };
      const d = Array.from({ length: 121 }, (_, i) => `${i ? 'L' : 'M'}${((i / 120) * w).toFixed(1)} ${y((i / 120) * w).toFixed(1)}`).join('');
      paths.forEach((el) => el.setAttribute('d', d));
    };
    const show = (v, instant) => {
      const x = (v / 100) * geo.w;
      const slope = ((geo.A * Math.PI * 2 * geo.f) / geo.w) * Math.cos((x / geo.w) * Math.PI * 2 * geo.f);
      railEl.style.setProperty('--v', `${v}%`);
      fill.style.clipPath = `inset(-50% ${100 - v}% -50% 0)`;
      gsap.to(thumb, { top: y(x), rotation: (Math.atan(slope) * 180) / Math.PI, duration: instant || reducedMotion ? 0 : 0.15, ease: 'power2.out', overwrite: 'auto' });
    };
    const r = range(k, railEl, thumb, { value: Number(p.value), onChange: (v) => show(v) });
    k.resize(railEl, () => (build(), show(r.v, true)));

    return () => k.destroy();
  },
};
