/** Levitate Tabs: the chosen tab rises off the shelf and hovers in the air, its shadow shrinking and softening below; the old tab settles back down. */
import { kit, esc, labelsOf, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { chooser } from './_nav.js';

export const meta = {
  title: 'Levitate Tabs',
  element: 'Tabs',
  trigger: ['Click', 'Keyboard', 'Idle'],
  behavior: ['Floating', 'Looping', 'Selection-dependent'],
  effect: ['Levitation', 'Floating', 'Bobbing'],
  purpose: ['Focus', 'Hierarchy', 'Delight'],
  properties: ['Position', 'Shadow', 'Depth (z)'],
  description: 'The tabs rest on a shelf, each with its shadow tucked underneath. The chosen tab lifts gently into the air and stays there, bobbing and tilting a hair, while its shadow on the shelf shrinks, softens and fades with the height. Choose another and the old one sinks back down and lands, its shadow closing up again.',
  params: [
    { key: 'labels', label: 'Tabs', group: 'Content', type: 'text', default: 'Tea, Herbs, Spices, Gifts' },
    { key: 'height', label: 'Hover height', group: 'Motion', type: 'range', min: 0.3, max: 2.5, step: 0.1, unit: 'em', default: 1.1, live: true },
    { key: 'bob', label: 'Bob', group: 'Motion', type: 'range', min: 0, max: 0.6, step: 0.05, unit: 'em', default: 0.18 },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Tea', 'Herbs', 'Spices', 'Gifts']).slice(0, 5);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-lev">
        <div class="sp-nv__tabs sp-lev__shelf" role="tablist" aria-label="Specimen tabs">
          ${labels.map((l, i) => `<div class="sp-lev__slot" role="none"><button type="button" role="tab" class="sp-nv__tab sp-lev__tab" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${esc(l)}</button><i class="sp-lev__shadow" aria-hidden="true"></i></div>`).join('')}
        </div>
        <section class="sp-nv__sheet" role="tabpanel"><b>${esc(labels[0])}</b>${bars(3)}</section>
      </div>`);
    const tbs = k.$$('.sp-lev__tab');
    const shadows = k.$$('.sp-lev__shadow');
    const title = k.$('.sp-nv__sheet b');
    let bob;

    const rise = (i, d) => {
      bob?.kill();
      gsap.to(tbs[i], { y: `-${p.height}em`, duration: d, ease: 'sine.out' });
      gsap.to(shadows[i], { scaleX: 0.55, opacity: 0.25, filter: 'blur(3px)', duration: d, ease: 'sine.out' });
      if (reducedMotion || !Number(p.bob)) return;
      bob = gsap.timeline({ repeat: -1, yoyo: true, delay: d })
        .to(tbs[i], { y: `-${Number(p.height) + Number(p.bob)}em`, rotation: 1.5, duration: 1.3, ease: 'sine.inOut' })
        .to(shadows[i], { scaleX: 0.48, opacity: 0.18, duration: 1.3, ease: 'sine.inOut' }, 0);
    };
    rise(0, reducedMotion ? 0 : 0.8);

    chooser(k, tbs, (i, prev) => {
      title.textContent = labels[i];
      bob?.kill();
      gsap.killTweensOf([tbs[prev], shadows[prev]]);
      const d = reducedMotion ? 0 : 1;
      gsap.timeline()
        .to(tbs[prev], { y: 0, rotation: 0, duration: 0.45 * d, ease: 'power2.in' })
        .to(tbs[prev], { scaleY: 0.88, scaleX: 1.05, duration: 0.07 * d, yoyo: true, repeat: 1, ease: 'power1.out' }); // lands
      gsap.to(shadows[prev], { scaleX: 1, opacity: 0.6, filter: 'blur(0px)', duration: 0.45 * d, ease: 'power2.in' });
      rise(i, 0.8 * d);
    });

    return () => (bob?.kill(), k.destroy());
  },
};
