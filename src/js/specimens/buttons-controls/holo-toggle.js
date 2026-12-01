/** Holo Toggle: when on, the track is a holographic foil whose colors shift as the cursor moves over it; flipping it washes a sheen across the knob. */
import { kit, clamp } from '../_kit.js';
import { tone } from '../_params.js';
import { sw, flip } from './_bc.js';

export const meta = {
  title: 'Holo Toggle',
  element: 'Toggle',
  trigger: ['Click', 'Keyboard', 'Cursor move'],
  behavior: ['Toggle-dependent', 'Pointer-tracking', 'Reversible'],
  effect: ['Holographic-motion', 'Iridescent-motion', 'Shimmering'],
  purpose: ['Delight', 'Branding', 'Feedback'],
  properties: ['Color', 'Opacity', 'Position'],
  description: 'Switch it on and the track turns into holographic foil. Move the cursor across it and the colors slide and shift like a foil sticker tilting in the light; each flip also sweeps a band of shine across the knob.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Premium' },
    { key: 'shift', label: 'Color shift', group: 'Motion', type: 'range', min: 20, max: 200, step: 10, unit: '%', default: 120, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.5, live: true },
    tone('#111111'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const inner = '<i class="sp-holo__foil"></i><i class="sp-bc__knob sp-holo__knob"><i class="sp-holo__shine"></i></i>';
    k.html(`<div class="sp sp-bc sp-holo">${sw(p.label, 'sp-holo__sw', inner)}<p class="sp-note">Switch on · move the cursor over it</p></div>`);
    const el = k.$('.sp-holo__sw');
    const track = k.$('.sp-bc__track');
    const foil = k.$('.sp-holo__foil');
    const knob = k.$('.sp-holo__knob');
    const shine = k.$('.sp-holo__shine');
    const hue = (x) => gsap.to(track, { '--hx': `${x}%`, duration: reducedMotion ? 0 : 0.5, ease: 'power2.out', overwrite: 'auto' });
    gsap.set(track, { '--hx': '0%' });

    k.on(el, 'pointermove', (e) => {
      const r = track.getBoundingClientRect();
      hue(clamp((e.clientX - r.left) / r.width, 0, 1) * Number(p.shift));
    });
    flip(k, el, (on) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      gsap.to(knob, { x: on ? track.clientWidth - knob.offsetWidth - knob.offsetLeft * 2 : 0, duration: t, ease: 'power3.inOut' });
      gsap.to(foil, { autoAlpha: on ? 1 : 0, duration: t, ease: 'power1.inOut' });
      hue(on ? Number(p.shift) * 0.5 : 0);
      if (t) gsap.fromTo(shine, { xPercent: -150 }, { xPercent: 150, duration: t * 1.2, ease: 'power2.inOut' });
    });

    return () => k.destroy();
  },
};
