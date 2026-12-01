/** Stadium Accordion: opening a section starts a "stadium wave": the headers jump up one after another outward from it, bounce off the ends of the list and come back smaller. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { accordion } from './_pn.js';

export const meta = {
  title: 'Stadium Accordion',
  element: 'Accordion',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Cascading', 'Position-aware'],
  effect: ['Wave-propagation', 'Traveling-wave', 'Rising'],
  purpose: ['Feedback', 'Delight', 'Hierarchy'],
  properties: ['Position', 'Scale', 'Rotation'],
  description: 'Like fans doing a wave in a stadium: open a section and its neighbours leap up one after another, the wave travelling outward in both directions. When it reaches the top or bottom of the list it bounces back as a smaller wave. The opened section’s answer slides open at the same time.',
  params: [
    { key: 'height', label: 'Wave height', group: 'Motion', type: 'range', min: 0.1, max: 1.2, step: 0.05, unit: 'em', default: 0.5, live: true },
    { key: 'gap', label: 'Wave speed', group: 'Motion', type: 'range', min: 0.03, max: 0.2, step: 0.01, unit: 's/row', default: 0.07, live: true },
    { key: 'echo', label: 'Echo', group: 'Motion', type: 'range', min: 0, max: 1, step: 0.05, unit: '×', default: 0.45, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Open section'),
  ],
};

const QA = [['Tickets', 'From €18, kids under 12 free.'], ['Gates', 'Open 90 minutes before kick-off.'], ['Parking', 'Park & ride from the station.'], ['Food', 'Stalls on every level.'], ['Bags', 'Small bags only, no bottles.']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-stad">
        <div class="sp-stad__list">${QA.map(([q, a]) => `<section class="sp-stad__item"><button type="button" class="sp-stad__q" aria-expanded="false">${q}</button><div class="sp-stad__a"><p>${a}</p></div></section>`).join('')}</div>
      </div>`);
    const qs = k.$$('.sp-stad__q');
    const as = k.$$('.sp-stad__a');
    const n = qs.length;
    gsap.set(as, { height: 0 });
    const jump = (el, at, amp) =>
      gsap.timeline({ delay: at })
        .to(el, { y: `-${amp}em`, scaleY: 1 + amp * 0.15, rotation: -amp * 2, duration: 0.14, ease: 'power2.out' })
        .to(el, { y: 0, scaleY: 1, rotation: 0, duration: 0.35, ease: 'bounce.out' });

    accordion(k, qs, (i, on) => {
      gsap.to(as[i], { height: on ? as[i].scrollHeight : 0, duration: reducedMotion ? 0 : 0.4, ease: 'power2.out' });
      if (!on || reducedMotion) return;
      const g = Number(p.gap);
      const h = Number(p.height);
      const e = Number(p.echo);
      qs.forEach((q, j) => {
        if (j === i) return;
        const d = Math.abs(j - i);
        jump(q, d * g, h);
        // Echo: the wave reflects off the nearer end (top or bottom) and passes each row again.
        const wall = j < i ? 0 : n - 1;
        const back = Math.abs(wall - i) + Math.abs(wall - j);
        if (e) jump(q, back * g + 0.5, h * e); // +0.5s: never overlaps the first jump (0.49s long)
      });
    });

    return () => k.destroy();
  },
};
