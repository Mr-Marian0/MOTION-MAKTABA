/** Melt Toggle: the knob melts into a puddle, flows to the other end as liquid, then sets solid again. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { sw, flip } from './_bc.js';

export const meta = {
  title: 'Melt Toggle',
  element: 'Toggle',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Reversible'],
  effect: ['Melting', 'Liquefaction', 'Solidification', 'Fluid-deformation'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Shape', 'Radius', 'Scale', 'Position'],
  description: 'Flip it and the round knob slumps into a flat puddle, flows along the bottom of the track to the other end, then pulls itself back up into a solid ball with a small wobble.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Heat' },
    { key: 'slump', label: 'Puddle flatness', group: 'Shape', type: 'range', min: 0.2, max: 0.8, step: 0.05, default: 0.35, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 1, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`<div class="sp sp-bc sp-melt">${sw(p.label, 'sp-melt__sw', '<i class="sp-bc__knob sp-melt__knob"></i>')}<p class="sp-note">Click or press space</p></div>`);
    const el = k.$('.sp-melt__sw');
    const knob = k.$('.sp-melt__knob');
    const track = k.$('.sp-bc__track');

    flip(k, el, (on) => {
      const travel = track.clientWidth - knob.offsetWidth - knob.offsetLeft * 2;
      const x = on ? travel : 0;
      gsap.killTweensOf(knob);
      if (reducedMotion) return gsap.set(knob, { x });
      const t = Number(p.speed);
      const s = Number(p.slump);
      const drop = knob.offsetHeight * (1 - s) * 0.5; // keep the puddle on the track floor
      gsap.timeline()
        .to(knob, { scaleY: s, scaleX: 1.5, y: drop, borderRadius: '45% 45% 20% 20% / 90% 90% 25% 25%', duration: t * 0.3, ease: 'power2.in' })
        .to(knob, { x, scaleX: 2.1, duration: t * 0.35, ease: 'power1.inOut' })
        .to(knob, { scaleX: 1.5, duration: t * 0.1 }, '>-0.05')
        .to(knob, { scaleY: 1, scaleX: 1, y: 0, borderRadius: '50%', duration: t * 0.6, ease: 'elastic.out(1, 0.45)' });
    });

    return () => k.destroy();
  },
};
