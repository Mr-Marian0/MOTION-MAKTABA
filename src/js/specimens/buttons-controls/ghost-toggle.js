/** Ghost Toggle: the knob leaves a string of fading afterimages that trail behind it and catch up one by one when it stops. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { sw, flip } from './_bc.js';

export const meta = {
  title: 'Ghost Toggle',
  element: 'Toggle',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Trailing', 'Staggered', 'Reversible'],
  effect: ['Ghosting', 'Afterimage-motion', 'Echo-motion'],
  purpose: ['Feedback', 'Continuity', 'Delight'],
  properties: ['Position', 'Opacity', 'Scale'],
  description: 'Flip it and the knob darts across, leaving a row of see-through copies of itself behind. Each copy follows a moment later than the one before, fainter and smaller, and they melt into the knob as they catch up.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Ghost mode' },
    { key: 'echoes', label: 'Afterimages', group: 'Appearance', type: 'range', min: 1, max: 8, step: 1, default: 4 },
    { key: 'lag', label: 'Lag', group: 'Motion', type: 'range', min: 0.02, max: 0.15, step: 0.01, unit: 's', default: 0.06, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.15, max: 1, step: 0.05, unit: 's', default: 0.35, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.echoes);
    const inner = `${'<i class="sp-bc__knob sp-ghost__echo"></i>'.repeat(n)}<i class="sp-bc__knob sp-ghost__knob"></i>`;
    k.html(`<div class="sp sp-bc sp-ghost">${sw(p.label, 'sp-ghost__sw', inner)}<p class="sp-note">Click or press space</p></div>`);
    const knob = k.$('.sp-ghost__knob');
    const echoes = k.$$('.sp-ghost__echo');
    const track = k.$('.sp-bc__track');

    flip(k, k.$('.sp-ghost__sw'), (on) => {
      const x = on ? track.clientWidth - knob.offsetWidth - knob.offsetLeft * 2 : 0;
      const t = reducedMotion ? 0 : Number(p.speed);
      gsap.killTweensOf([knob, ...echoes]);
      gsap.to(knob, { x, duration: t, ease: 'power3.inOut' });
      echoes.forEach((e, i) => {
        const d = (n - i) * Number(p.lag); // the last echo in the DOM trails the least
        gsap.timeline()
          .set(e, { autoAlpha: t ? 0.55 * ((i + 1) / n) : 0, scale: 0.7 + 0.3 * ((i + 1) / n) })
          .to(e, { x, duration: t, ease: 'power3.inOut' }, d)
          .to(e, { autoAlpha: 0, scale: 1, duration: 0.15 });
      });
    });

    return () => k.destroy();
  },
};
