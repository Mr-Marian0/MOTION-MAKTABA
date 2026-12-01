/** Fire Footer: a little campfire burns in the footer. Its flames lick and flicker on their own restless rhythm and embers float up; hover the footer to stoke it higher. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Fire Footer',
  element: 'Footer',
  trigger: ['Load', 'Idle', 'Hover'],
  behavior: ['Continuous', 'Randomized', 'Hover-dependent', 'Procedural'],
  effect: ['Fire-motion', 'Turbulence-motion', 'Rising'],
  purpose: ['Decoration', 'Branding', 'Delight'],
  properties: ['Scale', 'Shape', 'Opacity', 'Position'],
  description: 'A campsite footer with a small paper campfire. Each flame stretches, leans and shrinks on its own uneven rhythm, so the fire never repeats, and sparks drift up, wobbling, and wink out. Hover the footer and the fire is stoked: the flames grow taller and the sparks come faster.',
  params: [
    { key: 'flames', label: 'Flames', group: 'Shape', type: 'range', min: 3, max: 9, step: 1, default: 5 },
    { key: 'stoke', label: 'Stoked height', group: 'Motion', type: 'range', min: 1, max: 2.5, step: 0.1, unit: '×', default: 1.6, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Flames'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.flames);
    k.html(`
      <div class="sp sp-pn sp-fire">
        ${page('Pine Hollow', 'Campsites', bars(4))}
        <footer class="sp-fire__foot">
          <div class="sp-fire__camp" aria-hidden="true">
            ${Array.from({ length: n }, (_, i) => `<i class="sp-fire__flame" style="--i:${i - (n - 1) / 2}"></i>`).join('')}
            <i class="sp-fire__logs"></i>
            ${'<i class="sp-fire__ember"></i>'.repeat(8)}
          </div>
          <div class="sp-fire__cols">${['Book a pitch', 'Fire rules', 'Contact'].map((h) => `<a href="#">${esc(h)}</a>`).join('')}</div>
        </footer>
      </div>`);
    const foot = k.$('.sp-fire__foot');
    const flames = k.$$('.sp-fire__flame');
    const embers = k.$$('.sp-fire__ember');
    if (reducedMotion) return () => k.destroy();
    const heat = k.track({ h: 1 });
    const r = gsap.utils.random;
    // Each flame picks a new random height/lean every fraction of a second: never a fixed loop.
    const lick = (f) =>
      gsap.to(f, {
        scaleY: r(0.7, 1.25) * heat.h, scaleX: r(0.8, 1.1), skewX: r(-12, 12), duration: r(0.12, 0.28), ease: 'sine.inOut',
        onComplete: () => lick(f),
      });
    flames.forEach(lick);
    const rise = (e) =>
      gsap.fromTo(e, { x: r(-1.2, 1.2) + 'em', y: 0, autoAlpha: 1, scale: r(0.6, 1.2) }, {
        y: `-${r(3, 6) * heat.h}em`, x: `+=${r(-1, 1)}em`, autoAlpha: 0, duration: r(1, 2) / heat.h, ease: 'power1.out', delay: r(0, 1.2) / heat.h, onComplete: () => rise(e),
      });
    embers.forEach(rise);
    k.on(foot, 'pointerenter', () => gsap.to(heat, { h: Number(p.stoke), duration: 0.8 }));
    k.on(foot, 'pointerleave', () => gsap.to(heat, { h: 1, duration: 1.2 }));

    return () => (gsap.killTweensOf([...flames, ...embers]), k.destroy());
  },
};
