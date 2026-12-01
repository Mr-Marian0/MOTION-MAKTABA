/** Dive FAB: the actions dive in head-first from above the stage, flip upright as they land in a row, and each landing sends out a splash ring. */
import { kit, esc, labelsOf, fabToggle } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Dive FAB',
  element: 'FAB',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Activation-dependent', 'Staggered', 'Gravity-driven', 'Reversible'],
  effect: ['Diving', 'Descending', 'Rotating', 'Ripple-deformation'],
  purpose: ['Hierarchy', 'Delight'],
  properties: ['Position', 'Rotation', 'Scale'],
  description: 'Press the button and its actions drop in from above, head-first like divers, turning upright just before they land in a row beside it. Each landing sends a ring rippling out. Closing makes them spring back up and out.',
  params: [
    { key: 'labels', label: 'Actions', group: 'Content', type: 'text', default: 'Call, Mail, Chat, Map' },
    { key: 'height', label: 'Dive height', group: 'Motion', type: 'range', min: 3, max: 12, step: 0.5, unit: 'em', default: 8, live: true },
    { key: 'speed', label: 'Dive time', group: 'Motion', type: 'range', min: 0.3, max: 1.2, step: 0.05, unit: 's', default: 0.55, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const acts = labelsOf(p.labels, ['Call', 'Mail', 'Chat', 'Map']).slice(0, 5);
    k.html(`
      <div class="sp sp-fabx sp-dive">
        <div class="sp-fabx__hub">
          ${acts.map((a, i) => `<span class="sp-dive__slot" style="left:${(i + 1) * 3.4}em"><i class="sp-dive__ring"></i><button type="button" class="sp-dive__act" aria-label="${esc(a)}"><span>${esc(a[0])}</span></button></span>`).join('')}
        </div>
        <button type="button" class="sp-fabx__main" aria-expanded="false" aria-label="Contact"><i aria-hidden="true">+</i></button>
        <p class="sp-note">Click the button</p>
      </div>`);
    const items = k.$$('.sp-dive__act');
    const rings = k.$$('.sp-dive__ring');
    gsap.set(items, { autoAlpha: 0 });

    fabToggle(k, gsap, k.$('.sp-fabx__main'), items, (open) => {
      const t = Number(p.speed);
      const tl = gsap.timeline();
      if (!open) return tl.to(items, { y: `-${p.height}em`, rotation: -180, autoAlpha: 0, duration: t, ease: 'back.in(1.5)', stagger: 0.06 });
      items.forEach((b, i) =>
        tl.fromTo(b, { y: `-${p.height}em`, rotation: 180, autoAlpha: 1 }, { y: 0, duration: t, ease: 'power2.in' }, i * t * 0.3)
          .to(b, { rotation: 0, duration: t * 0.5, ease: 'back.out(2)' }, `<${t * 0.55}`)
          .fromTo(rings[i], { scale: 0.6, autoAlpha: 0.8 }, { scale: 2.2, autoAlpha: 0, duration: 0.6, ease: 'power2.out' }, `<${t * 0.4}`)
      );
      return tl;
    }, reducedMotion);

    return () => k.destroy();
  },
};
