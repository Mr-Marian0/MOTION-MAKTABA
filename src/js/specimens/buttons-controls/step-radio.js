/** Step Radio: the choice is marked by a pair of feet. Pick another option and they walk there, left, right, left, and stand on it. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { radios, radioGroup, em } from './_bc.js';

export const meta = {
  title: 'Step Radio',
  element: 'Radio',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Sequential', 'Alternating', 'Direction-aware'],
  effect: ['Walking', 'Locomotion'],
  purpose: ['Wayfinding', 'Continuity', 'Delight'],
  properties: ['Position', 'Rotation', 'Scale'],
  description: 'Two little feet stand on the selected option. Choose another and they walk to it one step at a time, turning to face the way they go, each foot lifting as it moves, and leave fading footprints behind.',
  params: [
    { key: 'labels', label: 'Options', group: 'Content', type: 'text', default: 'Stroll, Walk, Hike, Trek, Summit' },
    { key: 'stride', label: 'Stride', group: 'Motion', type: 'range', min: 0.6, max: 2.4, step: 0.1, unit: 'em', default: 1.2, live: true },
    { key: 'pace', label: 'Step time', group: 'Motion', type: 'range', min: 0.08, max: 0.4, step: 0.01, unit: 's', default: 0.16, live: true },
    { key: 'prints', label: 'Footprints', group: 'Appearance', type: 'toggle', default: true, live: true },
    tone('#3e2c1f'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-step">
        <div class="sp-step__wrap">
          ${radios(labelsOf(p.labels, ['Stroll', 'Walk', 'Hike', 'Trek', 'Summit']))}
          <span class="sp-step__feet" aria-hidden="true"><i class="sp-step__foot sp-step__foot--l"></i><i class="sp-step__foot sp-step__foot--r"></i></span>
        </div>
        <p class="sp-note">Pick one</p>
      </div>`);
    const wrap = k.$('.sp-step__wrap');
    const feetBox = k.$('.sp-step__feet');
    const feet = k.$$('.sp-step__foot');
    const dots = k.$$('.sp-bc__dot');
    const yOf = (i) => dots[i].getBoundingClientRect().top - wrap.getBoundingClientRect().top + dots[i].offsetHeight / 2;
    const print = (foot) => {
      if (!p.prints) return;
      const mark = foot.cloneNode();
      mark.classList.add('sp-step__print');
      gsap.set(mark, { y: gsap.getProperty(foot, 'y'), rotation: gsap.getProperty(foot, 'rotation') });
      feetBox.append(mark);
      gsap.to(mark, { autoAlpha: 0, duration: 1.4, ease: 'power1.in', onComplete: () => mark.remove() });
    };
    let tl;

    const sel = radioGroup(k, k.$$('.sp-bc__radio'), (i) => {
      const Y = yOf(i);
      tl?.kill();
      if (reducedMotion) return gsap.set(feet, { y: Y, rotation: 0 });
      const ys = feet.map((f) => gsap.getProperty(f, 'y'));
      const dir = Math.sign(Y - ys[0]) || 1;
      const stride = Number(p.stride) * em(wrap);
      const t = Number(p.pace);
      tl = gsap.timeline();
      tl.to(feet, { rotation: dir > 0 ? 180 : 0, duration: t, ease: 'power2.out' });
      // The foot that is further behind steps past the other one, until both stand on the target.
      for (let n = 0; n < 40; n++) {
        const back = dir * (ys[0] - ys[1]) < 0 ? 0 : 1;
        const front = ys[1 - back];
        const to = dir > 0 ? Math.min(Y, front + stride) : Math.max(Y, front - stride);
        if (Math.abs(to - ys[back]) < 0.5) break;
        ys[back] = to;
        const f = feet[back];
        tl.call(print, [f])
          .to(f, { y: to, duration: t, ease: 'power2.inOut' })
          .to(f, { keyframes: { scale: [1, 1.3, 1] }, duration: t }, '<');
      }
      tl.to(feet, { rotation: 0, duration: t, ease: 'power2.out' });
    });
    gsap.set(feet, { y: yOf(0) });
    k.resize(wrap, () => !tl?.isActive() && gsap.set(feet, { y: yOf(sel.at) }));

    return () => (tl?.kill(), k.destroy());
  },
};
