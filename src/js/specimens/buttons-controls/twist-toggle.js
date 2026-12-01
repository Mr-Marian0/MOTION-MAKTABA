/** Twist Toggle: the track is a ribbon of slices that twist over one after another, following the knob, to show their colored back. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { sw, flip } from './_bc.js';

export const meta = {
  title: 'Twist Toggle',
  element: 'Toggle',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Staggered', 'Direction-aware', 'Reversible'],
  effect: ['Twisting', 'Torsional-deformation', 'Sliding'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Rotation', 'Color', 'Position'],
  description: 'The track is a paper ribbon cut into slices. As the knob slides, the ribbon twists over behind it slice by slice, turning from cream to color, and twists back the other way when switched off.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Autosave' },
    { key: 'slices', label: 'Slices', group: 'Shape', type: 'range', min: 6, max: 20, step: 1, default: 12 },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.6, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.slices);
    const ribbon = `<span class="sp-twist__ribbon">${'<i class="sp-twist__slice"></i>'.repeat(n)}</span><i class="sp-bc__knob"></i>`;
    k.html(`<div class="sp sp-bc sp-twist">${sw(p.label, 'sp-twist__sw', ribbon)}<p class="sp-note">Click or press space</p></div>`);
    const knob = k.$('.sp-bc__knob');
    const track = k.$('.sp-bc__track');
    const slices = k.$$('.sp-twist__slice');

    flip(k, k.$('.sp-twist__sw'), (on) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      const travel = track.clientWidth - knob.offsetWidth - knob.offsetLeft * 2;
      gsap.to(knob, { x: on ? travel : 0, duration: t, ease: 'power2.inOut' });
      gsap.killTweensOf(slices);
      slices.forEach((s, j) => {
        const order = on ? j : n - 1 - j;
        gsap.timeline({ delay: (order / n) * t * 0.8 })
          .to(s, { rotationX: on ? 90 : -90, duration: t * 0.25, ease: 'power1.in' })
          .call(() => s.classList.toggle('is-on', on))
          .set(s, { rotationX: on ? -90 : 90 })
          .to(s, { rotationX: 0, duration: t * 0.35, ease: 'back.out(2)' });
      });
    });

    return () => k.destroy();
  },
};
