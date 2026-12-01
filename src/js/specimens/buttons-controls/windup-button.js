/** Windup Button: press and hold to pull the button back against a spring (anticipation); let go and it springs forward past its place and settles. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Windup Button',
  element: 'Primary button',
  trigger: ['Long-press', 'Click', 'Keyboard'],
  behavior: ['Long-press-controlled', 'Spring-driven', 'Elastic'],
  effect: ['Anticipation-motion', 'Overshoot-motion', 'Compression', 'Springing'],
  purpose: ['Feedback', 'Affordance', 'Delight'],
  properties: ['Position', 'Scale', 'Rotation'],
  description: 'A spring sits behind the button. Press and hold and the button pulls back and squeezes the spring, more the longer you hold. Let go and it shoots forward past its spot and wobbles back into place, the harder the longer you wound it.',
  params: [
    { key: 'labels', label: 'Labels', group: 'Content', type: 'text', default: 'Launch, Hold…, Go!' },
    { key: 'pull', label: 'Pull back', group: 'Motion', type: 'range', min: 0.4, max: 2.4, step: 0.1, unit: 'em', default: 1.4, live: true },
    { key: 'wind', label: 'Full wind time', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.1, unit: 's', default: 0.9, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const [idle, held, done] = labelsOf(p.labels, ['Launch', 'Hold…', 'Go!']).concat(['Hold…', 'Go!']).slice(0, 3);
    k.html(`<div class="sp sp-bc sp-wind"><div class="sp-wind__rig"><i class="sp-wind__spring" aria-hidden="true"></i>${btn(idle, 'sp-wind__btn')}</div><p class="sp-note">Press, hold, let go</p></div>`);
    const b = k.$('.sp-wind__btn');
    const spring = k.$('.sp-wind__spring');
    const txt = k.$('.sp-bc__txt');
    const st = k.track({ w: 0 }); // 0..1 wound
    let winding;
    let reset;

    const paint = () => {
      gsap.set(b, { x: `-${st.w * Number(p.pull)}em`, scaleX: 1 - st.w * 0.12, rotation: -st.w * 3 });
      gsap.set(spring, { scaleX: 1 - st.w * 0.6 });
    };
    const windUp = (dur) => {
      reset?.kill();
      txt.textContent = held;
      winding = gsap.to(st, { w: 1, duration: dur, ease: 'power1.out', onUpdate: paint, overwrite: true });
    };
    const fire = () => {
      winding?.kill();
      const w = st.w;
      if (reducedMotion || w < 0.02) return (txt.textContent = idle), (st.w = 0), paint();
      txt.textContent = done;
      gsap.timeline({ onUpdate: paint })
        .to(st, { w: -0.6 * w, duration: 0.12, ease: 'power4.out' })
        .to(st, { w: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)' });
      reset = gsap.delayedCall(1.2, () => (txt.textContent = idle));
    };

    k.on(b, 'pointerdown', () => !reducedMotion && windUp(Number(p.wind)));
    k.on(b, 'pointerup', fire);
    k.on(b, 'pointerleave', () => winding?.isActive() && fire());
    k.on(b, 'keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && !reducedMotion) (e.preventDefault(), windUp(0.25), gsap.delayedCall(0.28, fire));
    });

    return () => (reset?.kill(), k.destroy());
  },
};
