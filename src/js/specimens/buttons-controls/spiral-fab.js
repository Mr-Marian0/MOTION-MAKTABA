/** Spiral FAB: the actions corkscrew out of the button along a widening spiral, a turn and a half each, and stop on a quarter-circle arc. */
import { kit, esc, labelsOf, fabToggle } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Spiral FAB',
  element: 'FAB',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Activation-dependent', 'Staggered', 'Reversible'],
  effect: ['Spiraling', 'Revolving', 'Expansion'],
  purpose: ['Hierarchy', 'Delight'],
  properties: ['Position', 'Scale', 'Rotation'],
  description: 'Press the button and each action spins out of it along a spiral that widens as it turns, about one and a half turns, before settling on an arc around the button. Closing winds them back in the other way.',
  params: [
    { key: 'labels', label: 'Actions', group: 'Content', type: 'text', default: 'Photo, Video, Voice, File' },
    { key: 'turns', label: 'Turns', group: 'Motion', type: 'range', min: 0.25, max: 3, step: 0.25, default: 1.5, live: true },
    { key: 'radius', label: 'Radius', group: 'Size', type: 'range', min: 4, max: 9, step: 0.5, unit: 'em', default: 6, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 0.9, live: true },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const acts = labelsOf(p.labels, ['Photo', 'Video', 'Voice', 'File']).slice(0, 6);
    k.html(`
      <div class="sp sp-fabx sp-spiral">
        <div class="sp-fabx__hub">${acts.map((a) => `<button type="button" class="sp-spiral__act" aria-label="${esc(a)}"><span>${esc(a[0])}</span></button>`).join('')}</div>
        <button type="button" class="sp-fabx__main" aria-expanded="false" aria-label="Attach"><i aria-hidden="true">+</i></button>
        <p class="sp-note">Click the button</p>
      </div>`);
    const items = k.$$('.sp-spiral__act');
    const prog = items.map(() => k.track({ t: 0 }));
    const end = (i) => (items.length > 1 ? (i / (items.length - 1)) * 90 : 45); // final angle, degrees clockwise from up
    const paint = (i) => {
      const { t } = prog[i];
      const a = ((end(i) - (1 - t) * Number(p.turns) * 360) * Math.PI) / 180;
      const r = t * Number(p.radius);
      gsap.set(items[i], { x: `${Math.sin(a) * r}em`, y: `${-Math.cos(a) * r}em`, scale: 0.3 + t * 0.7, autoAlpha: t ? 1 : 0 });
    };
    items.forEach((_, i) => paint(i));

    fabToggle(k, gsap, k.$('.sp-fabx__main'), items, (open) => {
      const t = Number(p.speed);
      const tl = gsap.timeline();
      prog.forEach((pr, i) =>
        tl.to(pr, { t: open ? 1 : 0, duration: t, ease: open ? 'power2.out' : 'power2.in', onUpdate: () => paint(i) }, (open ? i : items.length - 1 - i) * 0.08)
      );
      return tl;
    }, reducedMotion);

    return () => k.destroy();
  },
};
