/** Domino Accordion: answers drop into their sections and land with a thud; "Close all" topples the headers like a row of dominoes, each knocking the next, before they stand back up shut. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { accordion } from './_pn.js';

export const meta = {
  title: 'Domino Accordion',
  element: 'Accordion',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Cascading', 'Gravity-driven', 'Sequential'],
  effect: ['Falling', 'Collision-motion', 'Impact-motion', 'Dropping'],
  purpose: ['Feedback', 'Delight', 'Continuity'],
  properties: ['Rotation', 'Position', 'Size'],
  description: 'Open a section and its answer falls in from above and lands with a little bounce. Press "Close all" and the section headers topple forward one after another like dominoes, each hitting the next, then all stand back up with every section shut.',
  params: [
    { key: 'tip', label: 'Topple angle', group: 'Motion', type: 'range', min: 30, max: 85, step: 1, unit: '°', default: 70, live: true },
    { key: 'gap', label: 'Knock delay', group: 'Motion', type: 'range', min: 0.03, max: 0.25, step: 0.01, unit: 's', default: 0.09, live: true },
    tone('#111111', 'tone', '--sp-accent', 'Headers'),
  ],
};

const QA = [['Delivery', 'Two to four days, tracked.'], ['Gift wrap', 'Paper and string, free at checkout.'], ['Warranty', 'Two years on every frame.'], ['Repairs', 'Send it back, we fix it for the cost of parts.']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-dom">
        <div class="sp-dom__wrap">
          <div class="sp-dom__list">${QA.map(([q, a]) => `<section class="sp-dom__item"><button type="button" class="sp-dom__q" aria-expanded="false">${q}</button><div class="sp-dom__a"><p>${a}</p></div></section>`).join('')}</div>
          <button type="button" class="sp-pn__btn sp-pn__btn--ghost sp-dom__all">Close all</button>
        </div>
      </div>`);
    const qs = k.$$('.sp-dom__q');
    const as = k.$$('.sp-dom__a');
    const ps = k.$$('.sp-dom__a p');
    gsap.set(as, { height: 0 });
    const d = (t) => (reducedMotion ? 0 : t);
    const shut = (i) => gsap.to(as[i], { height: 0, duration: d(0.3), ease: 'power2.in' });

    accordion(k, qs, (i, on) => {
      if (!on) return shut(i);
      gsap.to(as[i], { height: as[i].scrollHeight, duration: d(0.25), ease: 'power2.out' });
      gsap.timeline()
        .fromTo(ps[i], { y: '-2.2em', autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: d(0.35), ease: 'power2.in' })
        .to(ps[i], { y: '-0.35em', duration: d(0.1), ease: 'power1.out' })
        .to(ps[i], { y: 0, duration: d(0.12), ease: 'power1.in' });
    });

    k.on(k.$('.sp-dom__all'), 'click', () => {
      const close = () => qs.forEach((q, i) => q.getAttribute('aria-expanded') === 'true' && (q.setAttribute('aria-expanded', 'false'), shut(i)));
      if (reducedMotion) return close();
      const tl = gsap.timeline();
      qs.forEach((q, i) => tl.to(q, { rotationX: -Number(p.tip), duration: 0.28, ease: 'power2.in' }, i * Number(p.gap)));
      tl.call(close)
        .to(qs, { rotationX: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)', stagger: { each: 0.05, from: 'end' } }, '+=0.15');
    });

    return () => k.destroy();
  },
};
