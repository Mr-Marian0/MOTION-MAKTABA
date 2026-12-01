/** Cam Accordion: each section has an egg-shaped cam on its header. Opening turns the cam half a revolution; its lobe pushes a follower rod, and the answer opens exactly as far as the rod is lifted. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { accordion } from './_pn.js';

export const meta = {
  title: 'Cam Accordion',
  element: 'Accordion',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Synchronized', 'Reversible'],
  effect: ['Cam-motion', 'Mechanical-rotation', 'Reciprocating'],
  purpose: ['Feedback', 'Storytelling', 'Affordance'],
  properties: ['Rotation', 'Size', 'Position'],
  description: 'Every section header carries a little egg-shaped cam with a rod resting on it. Open a section and the cam turns half a revolution; its bulge lifts the rod, and the answer panel opens in step with the rod, fast in the middle of the turn and gently at the ends. Closing turns the cam on round and the rod drops back.',
  params: [
    { key: 'speed', label: 'Turn time', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.05, unit: 's', default: 0.8, live: true },
    tone('#a07a52', 'tone', '--sp-accent', 'Cams'),
  ],
};

const QA = [['Oil type?', 'Light machine oil, two drops a month.'], ['Noisy chain?', 'Clean it, then oil it. Wipe the extra off.'], ['Brakes squeal?', 'Check the pads for glaze; sand them lightly.']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-cam">
        <div class="sp-cam__list">${QA.map(([q, a]) => `<section class="sp-cam__item"><button type="button" class="sp-cam__q" aria-expanded="false"><span class="sp-cam__mech" aria-hidden="true"><i class="sp-cam__rod"></i><i class="sp-cam__cam"></i></span>${q}</button><div class="sp-cam__a"><p>${a}</p></div></section>`).join('')}</div>
      </div>`);
    const as = k.$$('.sp-cam__a');
    const cams = k.$$('.sp-cam__cam');
    const rods = k.$$('.sp-cam__rod');
    const st = as.map(() => k.track({ turn: 0 })); // half-turns completed (open = odd)
    gsap.set(as, { height: 0 });
    const paint = (i) => {
      const th = st[i].turn * Math.PI;
      const lift = (1 - Math.cos(th)) / 2; // egg cam profile: 0 → 1 over half a turn
      gsap.set(cams[i], { rotation: st[i].turn * 180 + 180 }); // lobe down when closed, up when open
      gsap.set(rods[i], { y: `${-lift * 0.6}em` });
      as[i].style.height = `${lift * as[i].scrollHeight}px`;
    };

    accordion(k, k.$$('.sp-cam__q'), (i, on) => {
      // The cam only ever turns forward: open stops on an odd half-turn (lobe up), closed on an even one.
      let target = Math.floor(st[i].turn) + 1;
      if ((target % 2 === 1) !== on) target += 1;
      gsap.to(st[i], { turn: target, duration: reducedMotion ? 0 : Number(p.speed), ease: 'none', onUpdate: () => paint(i), overwrite: true });
    });

    return () => k.destroy();
  },
};
