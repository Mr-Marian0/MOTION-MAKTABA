/** Blur Accordion: answers shoot down into place so fast they smear with a vertical motion blur, sharpening as they slow; the blur always follows the real speed. */
import { kit, uid } from '../_kit.js';
import { tone } from '../_params.js';
import { accordion } from './_pn.js';

export const meta = {
  title: 'Blur Accordion',
  element: 'Accordion',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Velocity-aware', 'Reversible'],
  effect: ['Motion-blur', 'Motion-smear', 'Sliding'],
  purpose: ['Feedback', 'Continuity'],
  properties: ['Blur', 'Position', 'Size'],
  description: 'Open a section and its answer drops into the gap with real motion blur: while it moves fast it is smeared vertically, like a photo of something speeding past, and it snaps sharp as it slows to a stop. The blur is worked out from the actual speed on every frame.',
  params: [
    { key: 'blur', label: 'Blur amount', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, unit: '×', default: 1.2, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.45, live: true },
    tone('#111111', 'tone', '--sp-accent', 'Headers'),
  ],
};

const QA = [['Shutter speed?', '1/1000 freezes a runner; 1/30 lets them smear.'], ['Panning?', 'Follow the subject as you shoot: sharp car, streaky street.'], ['Night shots?', 'Tripod, low ISO, long exposure.']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const ids = QA.map(() => uid('blur'));
    k.html(`
      <div class="sp sp-pn sp-blur">
        <svg class="sp-blur__defs" aria-hidden="true">${ids.map((id) => `<filter id="${id}" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="0 0"/></filter>`).join('')}</svg>
        <div class="sp-blur__list">${QA.map(([q, a], i) => `<section class="sp-blur__item"><button type="button" class="sp-blur__q" aria-expanded="false">${q}</button><div class="sp-blur__a"><p style="filter:url(#${ids[i]})">${a}</p></div></section>`).join('')}</div>
      </div>`);
    const as = k.$$('.sp-blur__a');
    const ps = k.$$('.sp-blur__a p');
    const blurs = k.$$('.sp-blur__defs feGaussianBlur');
    gsap.set(as, { height: 0 });
    gsap.set(ps, { y: '-3em', autoAlpha: 0 });

    accordion(k, k.$$('.sp-blur__q'), (i, on) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      let lastY = gsap.getProperty(ps[i], 'y');
      let lastT = performance.now();
      const smear = () => {
        const y = gsap.getProperty(ps[i], 'y');
        const now = performance.now();
        const v = Math.abs(y - lastY) / Math.max(1, now - lastT); // px per ms
        lastY = y;
        lastT = now;
        blurs[i].setAttribute('stdDeviation', `0 ${(v * 6 * Number(p.blur)).toFixed(2)}`);
      };
      const clear = () => blurs[i].setAttribute('stdDeviation', '0 0');
      gsap.to(as[i], { height: on ? as[i].scrollHeight : 0, duration: t * 0.6, ease: 'power2.out', delay: on ? 0 : t * 0.4 });
      gsap.to(ps[i], on
        ? { y: 0, autoAlpha: 1, duration: t, ease: 'expo.out', onUpdate: smear, onComplete: clear, overwrite: true }
        : { y: '-3em', autoAlpha: 0, duration: t * 0.6, ease: 'expo.in', onUpdate: smear, onComplete: clear, overwrite: true });
    });

    return () => k.destroy();
  },
};
