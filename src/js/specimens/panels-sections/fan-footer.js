/** Fan Footer: a slim footer strip that, on "More", unfolds a folding screen of link columns, panel by panel, each hinged on the one before it. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Fan Footer',
  element: 'Footer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Hierarchical', 'Reversible'],
  effect: ['Unfolding', 'Folding', 'Axial-rotation'],
  purpose: ['Navigation', 'Hierarchy', 'Delight'],
  properties: ['Rotation', 'Depth (z)', 'Size'],
  description: 'The footer starts as a slim strip. Press "More" and a folding screen opens out of it: the first column of links swings out on its hinge, then the next unfolds from its edge, and so on across the page. Pressing again folds them back up from the far end.',
  params: [
    { key: 'speed', label: 'Time per panel', group: 'Motion', type: 'range', min: 0.15, max: 0.8, step: 0.05, unit: 's', default: 0.35, live: true },
    { key: 'shade', label: 'Fold shading', group: 'Appearance', type: 'toggle', default: true, live: true },
    tone('#3e2c1f', 'tone', '--sp-accent', 'Footer'),
  ],
};

const COLS = [['Shop', 'New in, Bags, Shoes, Sale'], ['Help', 'Orders, Returns, Sizes, Contact'], ['About', 'Story, Makers, Press, Jobs'], ['Follow', 'Journal, Letters, Events, Shops']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-fan">
        ${page('Journal', 'Slow summer', bars(4))}
        <footer class="sp-fan__foot">
          <div class="sp-fan__bar"><b>Atelier Nord</b><button type="button" class="sp-pn__btn sp-pn__btn--ghost sp-fan__btn" aria-expanded="false">More</button></div>
          <div class="sp-fan__screen">${COLS.map(([h, ls]) => `<nav class="sp-fan__panel" aria-label="${esc(h)}"><b>${esc(h)}</b>${ls.split(', ').map((l) => `<a href="#">${esc(l)}</a>`).join('')}<i class="sp-fan__shade"></i></nav>`).join('')}</div>
        </footer>
      </div>`);
    const screen = k.$('.sp-fan__screen');
    const panels = k.$$('.sp-fan__panel');
    const shades = k.$$('.sp-fan__shade');
    gsap.set(panels, { rotationY: -100, autoAlpha: 0 });
    gsap.set(screen, { height: 0 });
    let tl;

    toggle(k, k.$('.sp-fan__btn'), (open) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      tl?.kill();
      tl = gsap.timeline();
      if (open) {
        tl.to(screen, { height: 'auto', duration: t, ease: 'power2.out' });
        panels.forEach((pn, i) => tl.to(pn, { rotationY: 0, autoAlpha: 1, duration: t * 1.4, ease: 'back.out(1.3)' }, i ? `<${t * 0.55}` : '<'));
        if (p.shade) tl.fromTo(shades, { autoAlpha: 0.5 }, { autoAlpha: 0, duration: t * 1.4, stagger: t * 0.55 }, 0);
      } else {
        [...panels].reverse().forEach((pn, i) => tl.to(pn, { rotationY: -100, autoAlpha: 0, duration: t, ease: 'power2.in' }, i * t * 0.5));
        tl.to(screen, { height: 0, duration: t, ease: 'power2.inOut' });
      }
    }, screen);

    return () => (tl?.kill(), k.destroy());
  },
};
