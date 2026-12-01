/** Smear Slider: drag fast and the handle smears out behind itself with speed streaks; stop and it snaps back into a round handle. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { rail, range } from './_bc.js';

export const meta = {
  title: 'Smear Slider',
  element: 'Slider',
  trigger: ['Drag', 'Keyboard'],
  behavior: ['Draggable', 'Velocity-aware', 'Direction-aware', 'Elastic'],
  effect: ['Motion-smear', 'Velocity-streak', 'Stretching'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Scale', 'Opacity', 'Position'],
  description: 'The faster you drag, the more the handle stretches out behind itself, cartoon-style, with streaks trailing off it. Slow down or stop and it springs back into a round handle.',
  params: [
    { key: 'amount', label: 'Smear', group: 'Motion', type: 'range', min: 0.5, max: 5, step: 0.25, unit: '×', default: 2.5, live: true },
    { key: 'streaks', label: 'Streaks', group: 'Appearance', type: 'toggle', default: true, live: true },
    { key: 'value', label: 'Start value', group: 'Content', type: 'range', min: 0, max: 100, step: 1, default: 50 },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`<div class="sp sp-bc sp-smear">${rail('sp-smear__rail', '<i class="sp-smear__blob"></i><span class="sp-smear__lines"><i></i><i></i><i></i></span>', 'Speed')}<p class="sp-note">Drag fast</p></div>`);
    const railEl = k.$('.sp-smear__rail');
    const blob = k.$('.sp-smear__blob');
    const lines = k.$('.sp-smear__lines');
    let last = null;
    const relax = gsap.delayedCall(0.08, () => {
      gsap.to(blob, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
      gsap.to(lines, { autoAlpha: 0, duration: 0.2, overwrite: 'auto' });
    }).pause();

    const show = (v, how) => {
      railEl.style.setProperty('--v', `${v}%`);
      if (reducedMotion || how !== 'drag') return;
      const now = performance.now();
      if (last) {
        const vel = ((v - last.v) / 100) * railEl.offsetWidth / Math.max(1, now - last.t); // px per ms
        const s = 1 + Math.min(4, Math.abs(vel) * 0.5 * Number(p.amount));
        const dir = Math.sign(vel) || 1;
        gsap.to(blob, { scaleX: s, scaleY: 1 / Math.sqrt(s), transformOrigin: dir > 0 ? '100% 50%' : '0% 50%', duration: 0.08, overwrite: 'auto' });
        if (p.streaks) gsap.set(lines, { autoAlpha: Math.min(1, (s - 1) / 1.5), scaleX: dir, transformOrigin: '50% 50%' });
      }
      last = { v, t: now };
      relax.restart(true);
    };
    range(k, railEl, k.$('.sp-bc__thumb'), { value: Number(p.value), onChange: (v, _, how) => show(v, how), end: () => (last = null) });
    show(Number(p.value));

    return () => (relax.kill(), k.destroy());
  },
};
