/** Puck Radio: the marker is a puck on ice. It glides to the new option spinning, skids past it, and an ice spray kicks up where it stops. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { radios, radioGroup, em } from './_bc.js';

export const meta = {
  title: 'Puck Radio',
  element: 'Radio',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Friction-responsive', 'Direction-aware'],
  effect: ['Skidding', 'Spinning', 'Decelerating', 'Scattering'],
  purpose: ['Continuity', 'Feedback', 'Delight'],
  properties: ['Position', 'Rotation'],
  description: 'Options sit in a row on an ice strip. The chosen one holds a puck. Pick another and the puck glides over, spinning the farther it goes, skids slightly past, slides back and throws up a little spray of ice.',
  params: [
    { key: 'labels', label: 'Options', group: 'Content', type: 'text', default: 'Low, Mid, High, Max' },
    { key: 'skid', label: 'Skid past', group: 'Motion', type: 'range', min: 0, max: 2, step: 0.1, unit: 'em', default: 0.8, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.6, step: 0.05, unit: 's', default: 0.8, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-puck">
        <div class="sp-puck__ice">
          ${radios(labelsOf(p.labels, ['Low', 'Mid', 'High', 'Max']))}
          <i class="sp-puck__puck" aria-hidden="true"></i>
          ${'<i class="sp-puck__spray" aria-hidden="true"></i>'.repeat(6)}
        </div>
        <p class="sp-note">Pick a level</p>
      </div>`);
    const ice = k.$('.sp-puck__ice');
    const puck = k.$('.sp-puck__puck');
    const spray = k.$$('.sp-puck__spray');
    const items = k.$$('.sp-bc__radio');
    const dots = k.$$('.sp-bc__dot');
    const xOf = (i) => dots[i].getBoundingClientRect().left - ice.getBoundingClientRect().left + dots[i].offsetWidth / 2;

    const sel = radioGroup(k, items, (i, prev) => {
      const x = xOf(i);
      const dir = Math.sign(i - prev);
      const t = reducedMotion ? 0 : Number(p.speed);
      gsap.killTweensOf(puck);
      if (!t) return gsap.set(puck, { x });
      const past = x + dir * Number(p.skid) * em(ice);
      gsap.timeline()
        .to(puck, { x: past, rotation: `+=${dir * 220 * Math.abs(i - prev)}`, skewX: -dir * 14, duration: t * 0.7, ease: 'power3.out' })
        .to(puck, { x, skewX: 0, duration: t * 0.45, ease: 'power2.inOut' })
        .add(() => {
          gsap.set(spray, { x: past, y: 0, autoAlpha: 1, scale: 1 });
          spray.forEach((s) => gsap.to(s, { x: past + dir * gsap.utils.random(4, 26), y: gsap.utils.random(-22, -6), scale: 0.3, autoAlpha: 0, duration: 0.6, ease: 'power2.out' }));
        }, t * 0.55);
    });
    gsap.set(puck, { xPercent: -50, x: xOf(0) });
    k.resize(ice, () => !gsap.isTweening(puck) && gsap.set(puck, { x: xOf(sel.at) }));

    return () => k.destroy();
  },
};
