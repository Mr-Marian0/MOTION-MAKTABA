/** Glide FAB: the actions are launched like paper planes: they climb, then glide down a long shallow curve, nose tilting, and settle in a rising line. */
import { kit, esc, labelsOf, fabToggle } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Glide FAB',
  element: 'FAB',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Activation-dependent', 'Staggered', 'Reversible'],
  effect: ['Gliding', 'Decelerating', 'Curved-path-motion'],
  purpose: ['Hierarchy', 'Delight'],
  properties: ['Position', 'Rotation'],
  description: 'Each action leaves the button like a paper plane: it climbs a little, tips its nose and glides along a long, shallow curve, slowing as it goes, until it settles in a line rising away from the button. Closing glides them home.',
  params: [
    { key: 'labels', label: 'Actions', group: 'Content', type: 'text', default: 'Send, Draft, Notes, Folder' },
    { key: 'lift', label: 'Climb', group: 'Motion', type: 'range', min: 0, max: 4, step: 0.25, unit: 'em', default: 2, live: true },
    { key: 'speed', label: 'Glide time', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 0.9, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const acts = labelsOf(p.labels, ['Send', 'Draft', 'Notes', 'Folder']).slice(0, 5);
    const spot = (i) => ({ x: `${(i + 1) * 3.6}em`, y: `-${(i + 1) * 1.5}em` });
    k.html(`
      <div class="sp sp-fabx sp-glide">
        <div class="sp-fabx__hub">${acts.map((a) => `<button type="button" class="sp-glide__act" aria-label="${esc(a)}"><span>${esc(a[0])}</span></button>`).join('')}</div>
        <button type="button" class="sp-fabx__main" aria-expanded="false" aria-label="Actions"><i aria-hidden="true">+</i></button>
        <p class="sp-note">Click the button</p>
      </div>`);
    const items = k.$$('.sp-glide__act');
    gsap.set(items, { autoAlpha: 0, scale: 0.4 });

    fabToggle(k, gsap, k.$('.sp-fabx__main'), items, (open) => {
      const t = Number(p.speed);
      const tl = gsap.timeline();
      if (!open) return tl.to(items, { x: 0, y: 0, scale: 0.4, rotation: 0, autoAlpha: 0, duration: t * 0.6, ease: 'power2.in', stagger: { each: 0.06, from: 'end' } });
      items.forEach((b, i) => {
        const { x, y } = spot(i);
        const climb = `-${(i + 1) * 1.5 + Number(p.lift)}em`;
        tl.set(b, { autoAlpha: 1 }, i * t * 0.18)
          .to(b, { scale: 1, duration: t * 0.3, ease: 'back.out(2)' }, '<')
          .to(b, { x, duration: t, ease: 'power2.out' }, '<')
          .to(b, { keyframes: [{ y: climb, rotation: -18, duration: t * 0.3, ease: 'power2.out' }, { y, rotation: 10, duration: t * 0.55, ease: 'sine.inOut' }, { rotation: 0, duration: t * 0.25, ease: 'back.out(2)' }] }, '<');
      });
      return tl;
    }, reducedMotion);

    return () => k.destroy();
  },
};
