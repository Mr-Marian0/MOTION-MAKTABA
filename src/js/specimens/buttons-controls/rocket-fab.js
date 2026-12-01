/** Rocket FAB: the button rumbles, then each action launches straight up out of it on a puff of exhaust and coasts into its slot. */
import { kit, esc, labelsOf, fabToggle } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Rocket FAB',
  element: 'FAB',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Activation-dependent', 'Sequential', 'Staggered', 'Reversible'],
  effect: ['Launching', 'Propelling', 'Accelerating', 'Vibrating'],
  purpose: ['Hierarchy', 'Affordance', 'Delight'],
  properties: ['Position', 'Scale', 'Opacity'],
  description: 'Press the button and it rumbles for a moment, then fires its actions upward one at a time. Each one leaves a puff of exhaust at the launch pad and coasts to a stop in a column above. Closing drops them back in.',
  params: [
    { key: 'labels', label: 'Actions', group: 'Content', type: 'text', default: 'Share, Edit, Upload, Star' },
    { key: 'rumble', label: 'Rumble', group: 'Motion', type: 'range', min: 0, max: 0.8, step: 0.05, unit: 's', default: 0.3, live: true },
    { key: 'speed', label: 'Flight time', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.5, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const acts = labelsOf(p.labels, ['Share', 'Edit', 'Upload', 'Star']).slice(0, 5);
    k.html(`
      <div class="sp sp-fabx sp-rocket">
        <div class="sp-fabx__hub">
          ${acts.map((a, i) => `<button type="button" class="sp-rocket__act" aria-label="${esc(a)}" style="bottom:${(i + 1) * 3.3}em"><span>${esc(a[0])}</span></button>`).join('')}
          ${'<i class="sp-rocket__puff"></i>'.repeat(6)}
        </div>
        <button type="button" class="sp-fabx__main" aria-expanded="false" aria-label="Actions"><i aria-hidden="true">+</i></button>
        <p class="sp-note">Click the button</p>
      </div>`);
    const main = k.$('.sp-fabx__main');
    const items = k.$$('.sp-rocket__act');
    const puffs = k.$$('.sp-rocket__puff');
    const home = (i) => `${(i + 1) * 3.3}em`;
    items.forEach((b, i) => gsap.set(b, { y: home(i), scale: 0.4, autoAlpha: 0 }));

    fabToggle(k, gsap, main, items, (open) => {
      const t = Number(p.speed);
      const tl = gsap.timeline();
      if (!open) return tl.to([...items].reverse(), { y: (i) => home(items.length - 1 - i), scale: 0.4, autoAlpha: 0, duration: t * 0.6, ease: 'power2.in', stagger: 0.05 });
      const r = Number(p.rumble);
      if (r) tl.to(main, { keyframes: { x: [-1.5, 1.5, -1, 1, 0], y: [1, -1, 1, 0] }, duration: r, ease: 'none' });
      items.forEach((b, i) => {
        tl.set(b, { autoAlpha: 1 }, `>-${i ? t * 0.7 : 0}`)
          .to(b, { y: 0, scale: 1, duration: t, ease: 'power2.out' }, '<')
          .fromTo(puffs, { x: 0, y: 0, scale: 0.4, autoAlpha: 0.9 }, {
            x: () => gsap.utils.random(-26, 26), y: () => gsap.utils.random(4, 18), scale: () => gsap.utils.random(1, 1.8), autoAlpha: 0, duration: 0.7, ease: 'power2.out',
          }, '<');
      });
      return tl;
    }, reducedMotion);

    return () => k.destroy();
  },
};
