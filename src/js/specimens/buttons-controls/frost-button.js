/** Frost Button: pressing freezes the button: frost crystals grow out from its rim. Pressing again thaws it and the ice drips away. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { icon } from './_bc.js';

export const meta = {
  title: 'Frost Button',
  element: 'Icon button',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Staggered', 'Reversible'],
  effect: ['Freezing', 'Crystallization', 'Dissolving', 'Shaking'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Path', 'Color', 'Opacity'],
  description: 'An icon button for "freeze". Press it and it shivers, then six ice crystals grow out from its rim, branch by branch, and the button turns icy. Press again and the frost fades away and drips off the bottom.',
  params: [
    { key: 'arms', label: 'Crystals', group: 'Shape', type: 'range', min: 4, max: 10, step: 1, default: 6 },
    { key: 'speed', label: 'Grow time', group: 'Motion', type: 'range', min: 0.4, max: 2.4, step: 0.1, unit: 's', default: 1.2, live: true },
    tone('#2f4a6b'),
  ],
};

const FLAKE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.arms);
    // One crystal per arm: a spine from the rim outward with two pairs of twigs (viewBox units, 1 = 0.1em).
    const arm = (a) => {
      const pt = (r, da = 0) => {
        const t = ((a + da) * Math.PI) / 180;
        return `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
      };
      const twig = (r, len) => {
        const [x, y] = pt(r).split(' ').map(Number);
        const tip = (s) => {
          const t = ((a + s * 40) * Math.PI) / 180;
          return `${(x + Math.cos(t) * len).toFixed(1)} ${(y + Math.sin(t) * len).toFixed(1)}`;
        };
        return `M${tip(-1)}L${x} ${y}L${tip(1)}`;
      };
      return [`M${pt(25)}L${pt(46)}`, twig(32, 7), twig(39, 5)];
    };
    const paths = Array.from({ length: n }, (_, i) => arm((360 / n) * i - 90))
      .map((ps) => ps.map((d, j) => `<path d="${d}" pathLength="1" data-g="${j}"/>`).join(''))
      .join('');
    k.html(`
      <div class="sp sp-bc sp-frost">
        <div class="sp-frost__wrap">
          <svg class="sp-frost__ice" viewBox="-50 -50 100 100" aria-hidden="true">${paths}</svg>
          ${icon('Freeze', FLAKE, 'sp-frost__btn')}
          ${'<i class="sp-frost__drip"></i>'.repeat(3)}
        </div>
        <p class="sp-note">Press to freeze · again to thaw</p>
      </div>`);
    const el = k.$('.sp-frost__btn');
    const ice = k.$$('.sp-frost__ice path');
    const drips = k.$$('.sp-frost__drip');
    el.setAttribute('aria-pressed', 'false');
    gsap.set(ice, { strokeDashoffset: 1 });

    k.on(el, 'click', () => {
      const on = el.getAttribute('aria-pressed') !== 'true';
      el.setAttribute('aria-pressed', String(on));
      gsap.killTweensOf([...ice, el, ...drips]);
      if (reducedMotion) return gsap.set(ice, { strokeDashoffset: on ? 0 : 1, opacity: 1 });
      const t = Number(p.speed);
      if (on) {
        gsap.set(ice, { opacity: 1 });
        gsap.timeline()
          .to(el, { keyframes: { x: [-2, 2, -1.5, 1.5, -1, 0] }, duration: 0.35, ease: 'none' })
          .to(ice.filter((s) => s.dataset.g === '0'), { strokeDashoffset: 0, duration: t * 0.5, ease: 'power2.out', stagger: 0.04 }, 0.2)
          .to(ice.filter((s) => s.dataset.g !== '0'), { strokeDashoffset: 0, duration: t * 0.35, ease: 'power2.out', stagger: 0.03 }, 0.2 + t * 0.35);
      } else {
        gsap.timeline()
          .to(ice, { opacity: 0, duration: t * 0.6, ease: 'power1.in', stagger: { each: 0.02, from: 'random' } })
          .set(ice, { strokeDashoffset: 1 })
          .fromTo(drips, { y: 0, scaleY: 0.4, autoAlpha: 1 }, { y: '3em', scaleY: 1.3, autoAlpha: 0, duration: 0.8, ease: 'power2.in', stagger: 0.15 }, 0.1);
      }
    });

    return () => k.destroy();
  },
};
