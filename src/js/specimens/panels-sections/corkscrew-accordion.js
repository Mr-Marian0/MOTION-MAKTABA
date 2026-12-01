/** Corkscrew Accordion: an answer arrives by corkscrewing down into place, spinning on its vertical axis while circling in a tightening spiral; closing screws it back out. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { accordion } from './_pn.js';

export const meta = {
  title: 'Corkscrew Accordion',
  element: 'Accordion',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Reversible'],
  effect: ['Corkscrew-motion', 'Screw-motion', 'Spiraling'],
  purpose: ['Delight', 'Feedback', 'Continuity'],
  properties: ['Rotation', 'Position', 'Opacity'],
  description: 'Open a section and its answer screws itself down into the gap like a corkscrew: it spins around its vertical axis one and a half turns while swinging round a spiral that tightens as it settles. Closing unscrews it upward and away.',
  params: [
    { key: 'turns', label: 'Turns', group: 'Motion', type: 'range', min: 0.5, max: 3, step: 0.25, default: 1.5, live: true },
    { key: 'radius', label: 'Spiral width', group: 'Motion', type: 'range', min: 0, max: 4, step: 0.25, unit: 'em', default: 1.5, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 0.9, live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Answers'),
  ],
};

const QA = [['Cork or screw cap?', 'Both keep wine well. Screw caps just never go corky.'], ['How long open?', 'Three to five days in the fridge, stopper in.'], ['Decant?', 'Big young reds love it. Old ones, gently.']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-cork">
        <div class="sp-cork__list">${QA.map(([q, a]) => `<section class="sp-cork__item"><button type="button" class="sp-cork__q" aria-expanded="false">${q}</button><div class="sp-cork__a"><p class="sp-cork__p">${a}</p></div></section>`).join('')}</div>
      </div>`);
    const as = k.$$('.sp-cork__a');
    const ps = k.$$('.sp-cork__p');
    const st = ps.map(() => k.track({ t: 0 }));
    gsap.set(as, { height: 0 });
    const paint = (i) => {
      const { t } = st[i];
      const turn = Number(p.turns) * Math.PI * 2;
      const e = parseFloat(getComputedStyle(ps[i]).fontSize);
      gsap.set(ps[i], {
        rotationY: (1 - t) * Number(p.turns) * -360,
        x: Math.sin((1 - t) * turn) * Number(p.radius) * e * (1 - t),
        y: -(1 - t) * 1.8 * e,
        autoAlpha: Math.min(1, t * 1.6),
      });
    };
    ps.forEach((_, i) => paint(i));

    accordion(k, k.$$('.sp-cork__q'), (i, on) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      gsap.to(as[i], { height: on ? as[i].scrollHeight : 0, duration: t * (on ? 0.4 : 0.5), ease: 'power2.inOut', delay: on ? 0 : t * 0.4 });
      gsap.to(st[i], { t: on ? 1 : 0, duration: t * (on ? 1 : 0.6), ease: on ? 'power2.out' : 'power2.in', onUpdate: () => paint(i), overwrite: true });
    });

    return () => k.destroy();
  },
};
