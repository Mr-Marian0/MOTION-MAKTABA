/** Scale Accordion: the opened section scales up toward you while its answer grows out of the header; the other sections shrink back and dim. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { accordion } from './_pn.js';

export const meta = {
  title: 'Scale Accordion',
  element: 'Accordion',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Focus-dependent', 'Reversible'],
  effect: ['Scaling', 'Expansion', 'Contracting'],
  purpose: ['Focus', 'Hierarchy', 'Feedback'],
  properties: ['Scale', 'Size', 'Opacity'],
  description: 'Open a section and it scales up slightly toward you while its answer grows down out of the header, starting small and scaling to full size. The other sections shrink a little and fade back, so the open one stands out.',
  params: [
    { key: 'zoom', label: 'Focus scale', group: 'Motion', type: 'range', min: 1, max: 1.12, step: 0.01, unit: '×', default: 1.05, live: true },
    { key: 'shrink', label: 'Others scale', group: 'Motion', type: 'range', min: 0.85, max: 1, step: 0.01, unit: '×', default: 0.95, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.55, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Open section'),
  ],
};

const QA = [['Shipping', 'Free over €50. Everything else ships for €4 within three days.'], ['Returns', 'Thirty days, unworn, with the tag. We send the label.'], ['Sizing', 'Runs true to size. Between sizes? Go up.'], ['Care', 'Cold wash, line dry, no tumble.']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-sacc">
        <div class="sp-sacc__list">${QA.map(([q, a]) => `<section class="sp-sacc__item"><button type="button" class="sp-sacc__q" aria-expanded="false">${q}<i aria-hidden="true">+</i></button><div class="sp-sacc__a"><p>${a}</p></div></section>`).join('')}</div>
      </div>`);
    const items = k.$$('.sp-sacc__item');
    const as = k.$$('.sp-sacc__a');
    const ps = k.$$('.sp-sacc__a p');
    gsap.set(as, { height: 0 });

    accordion(k, k.$$('.sp-sacc__q'), (i, on) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      const anyOpen = () => k.$$('.sp-sacc__q').some((q) => q.getAttribute('aria-expanded') === 'true');
      gsap.to(as[i], { height: on ? as[i].scrollHeight : 0, duration: t, ease: on ? 'power3.out' : 'power2.inOut' });
      if (on) gsap.fromTo(ps[i], { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: t, ease: 'back.out(1.6)', transformOrigin: '50% 0%' });
      // Re-scale every section after the change: the open one zooms, the rest shrink (or all reset).
      gsap.delayedCall(0, () => {
        const open = anyOpen();
        items.forEach((it, j) => {
          const isOpen = it.querySelector('.sp-sacc__q').getAttribute('aria-expanded') === 'true';
          it.classList.toggle('is-open', isOpen);
          gsap.to(it, { scale: !open ? 1 : isOpen ? Number(p.zoom) : Number(p.shrink), autoAlpha: !open || isOpen ? 1 : 0.6, duration: t, ease: 'power3.out', overwrite: 'auto' });
        });
      });
    });

    return () => k.destroy();
  },
};
