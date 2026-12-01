/** Breathe Panel: a closed session card breathes slowly, swelling and settling with "breathe in / out". Open it and the breathing moves into a pulsing guide circle inside. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { toggle } from './_pn.js';

export const meta = {
  title: 'Breathe Panel',
  element: 'Expandable panel',
  trigger: ['Idle', 'Click', 'Keyboard'],
  behavior: ['Looping', 'Periodic', 'Toggle-dependent', 'Time-driven'],
  effect: ['Breathing', 'Pulsating', 'Oscillating'],
  purpose: ['Affordance', 'Delight', 'Focus'],
  properties: ['Scale', 'Shadow', 'Size'],
  description: 'A meditation card that breathes: while closed it slowly swells and settles on a steady rhythm, its label switching between "breathe in" and "breathe out", inviting a tap. Open it and the card holds still while a guide circle inside pulses on the same rhythm for you to follow.',
  params: [
    { key: 'cycle', label: 'Breath length', group: 'Motion', type: 'range', min: 2, max: 10, step: 0.5, unit: 's', default: 5, live: true },
    { key: 'depth', label: 'Depth', group: 'Motion', type: 'range', min: 0.01, max: 0.08, step: 0.005, unit: '×', default: 0.035, live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Calm'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-brth">
        <article class="sp-brth__card sp-pn__sheet">
          <span class="sp-pn__kick sp-brth__cue" aria-live="off">Breathe in</span>
          <b class="sp-brth__h">Five-minute reset</b>
          <div class="sp-brth__more"><div class="sp-brth__guide"><i class="sp-brth__ring"></i><span>Follow the circle</span></div></div>
          <button type="button" class="sp-pn__btn sp-brth__btn" aria-expanded="false">Begin</button>
        </article>
      </div>`);
    const card = k.$('.sp-brth__card');
    const cue = k.$('.sp-brth__cue');
    const more = k.$('.sp-brth__more');
    const ring = k.$('.sp-brth__ring');
    const btn = k.$('.sp-brth__btn');
    gsap.set(more, { height: 0 });
    let breath;
    const loop = (el, amount) => {
      breath?.kill();
      if (reducedMotion) return;
      const half = Number(p.cycle) / 2;
      breath = gsap.timeline({ repeat: -1 })
        .call(() => (cue.textContent = 'Breathe in'))
        .to(el, { scale: 1 + amount, boxShadow: '0.45em 0.6em 0 #111111', duration: half, ease: 'sine.inOut' })
        .call(() => (cue.textContent = 'Breathe out'))
        .to(el, { scale: 1, boxShadow: '0.3em 0.3em 0 #111111', duration: half, ease: 'sine.inOut' });
    };
    loop(card, Number(p.depth));

    toggle(k, btn, (open) => {
      btn.textContent = open ? 'End' : 'Begin';
      gsap.to(card, { scale: 1, boxShadow: '0.3em 0.3em 0 #111111', duration: 0.4, overwrite: 'auto' });
      gsap.to(more, { height: open ? more.scrollHeight : 0, duration: reducedMotion ? 0 : 0.6, ease: 'power2.inOut' });
      if (open) loop(ring, 0.6);
      else (gsap.set(ring, { scale: 1 }), loop(card, Number(p.depth)));
    }, more);

    return () => (breath?.kill(), k.destroy());
  },
};
