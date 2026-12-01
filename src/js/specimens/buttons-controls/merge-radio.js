/** Merge Radio: the chosen mark breaks into four quarters that fly, each on its own curve, to the new option and merge back into one dot. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { radios, radioGroup } from './_bc.js';

export const meta = {
  title: 'Merge Radio',
  element: 'Radio',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Staggered', 'Direction-aware'],
  effect: ['Merging', 'Shape-assembly', 'Disassembly', 'Curved-path-motion'],
  purpose: ['Continuity', 'Feedback', 'Delight'],
  properties: ['Position', 'Shape', 'Radius'],
  description: 'The selected dot is made of four quarter-circles. Pick another option and they split apart, each takes its own curved route to the new dot, and they snap together into a whole circle when they arrive.',
  params: [
    { key: 'labels', label: 'Options', group: 'Content', type: 'text', default: 'Small, Medium, Large, Extra large' },
    { key: 'spread', label: 'Spread', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: 'em', default: 1.4, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.4, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#111111'),
  ],
};

const CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-merge">
        <div class="sp-merge__wrap">
          ${radios(labelsOf(p.labels, ['Small', 'Medium', 'Large', 'Extra large']))}
          ${CORNERS.map((_, q) => `<i class="sp-merge__q sp-merge__q--${q}" aria-hidden="true"></i>`).join('')}
        </div>
        <p class="sp-note">Pick one</p>
      </div>`);
    const wrap = k.$('.sp-merge__wrap');
    const items = k.$$('.sp-bc__radio');
    const dots = k.$$('.sp-bc__dot');
    const qs = k.$$('.sp-merge__q');
    const center = (i) => {
      const a = dots[i].getBoundingClientRect();
      const w = wrap.getBoundingClientRect();
      return { x: a.left - w.left + a.width / 2, y: a.top - w.top + a.height / 2 };
    };
    const place = (i) => gsap.set(qs, { ...center(i), xPercent: -50, yPercent: -50, scale: 1 });
    place(0);

    const sel = radioGroup(k, items, (i) => {
      const to = center(i);
      const t = reducedMotion ? 0 : Number(p.speed);
      const s = Number(p.spread) * parseFloat(getComputedStyle(wrap).fontSize);
      gsap.killTweensOf(qs);
      qs.forEach((q, n) => {
        const [cx, cy] = CORNERS[n];
        const from = { x: gsap.getProperty(q, 'x'), y: gsap.getProperty(q, 'y') };
        gsap.timeline({ delay: n * t * 0.06 })
          .to(q, { x: from.x + cx * s, y: from.y + cy * s * 0.4, rotation: cx * 45, duration: t * 0.3, ease: 'power2.out' })
          .to(q, { x: to.x, duration: t * 0.6, ease: 'power2.inOut' })
          .to(q, { y: to.y, rotation: 0, duration: t * 0.6, ease: n % 2 ? 'back.out(2)' : 'power3.inOut' }, '<');
      });
      gsap.fromTo(qs, { scale: 1.25 }, { scale: 1, duration: t * 0.4, ease: 'back.out(3)', delay: t * 0.95 });
    });
    k.resize(wrap, () => !gsap.isTweening(qs[0]) && place(sel.at));

    return () => k.destroy();
  },
};
