/** Map Drawer: the drawer arrives folded like a road map. It unfolds sideways, then downward, to its full size, and folds back up the same way. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Map Drawer',
  element: 'Drawer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Reversible'],
  effect: ['Unfolding', 'Folding', 'Axial-rotation'],
  purpose: ['Storytelling', 'Wayfinding', 'Delight'],
  properties: ['Rotation', 'Depth (z)', 'Size'],
  description: 'A directions drawer that starts as a small folded square in the corner, like a pocket map. Open it and the right half swings open first, then the whole bottom half folds down, revealing the full map. Closing folds it back up: bottom first, then the side.',
  params: [
    { key: 'speed', label: 'Time per fold', group: 'Motion', type: 'range', min: 0.2, max: 1.2, step: 0.05, unit: 's', default: 0.5, live: true },
    { key: 'ease', label: 'Ease', group: 'Motion', type: 'choice', options: ['Paper', 'Snappy', 'Floppy'], default: 'Paper', live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Roads'),
  ],
};

const EASE = { Paper: 'power2.inOut', Snappy: 'back.out(1.6)', Floppy: 'elastic.out(1, 0.5)' };
const face = (q) => `<span class="sp-map__face sp-map__face--${q}"></span>`;

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-map">
        ${page('Visit us', 'Find the studio', bars(5))}
        <aside class="sp-map__drawer" aria-label="Map">
          <div class="sp-map__top">
            ${face('tl')}
            <div class="sp-map__flap sp-map__flap--r">${face('tr')}<span class="sp-map__back"></span></div>
          </div>
          <div class="sp-map__flap sp-map__flap--b">${face('bl')}${face('br')}<span class="sp-map__back"></span></div>
          <i class="sp-map__pin" aria-hidden="true"></i>
        </aside>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-map__btn" aria-expanded="false">Directions</button>
      </div>`);
    const drawer = k.$('.sp-map__drawer');
    const right = k.$('.sp-map__flap--r');
    const bottom = k.$('.sp-map__flap--b');
    const pin = k.$('.sp-map__pin');
    gsap.set(right, { rotationY: -180 });
    gsap.set(bottom, { rotationX: 180 });
    gsap.set(pin, { autoAlpha: 0, y: '-1em' });
    gsap.set(drawer, { autoAlpha: 0, y: '1em' });
    let tl;

    toggle(k, k.$('.sp-map__btn'), (open) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      const ease = EASE[p.ease] || EASE.Paper;
      tl?.kill();
      tl = gsap.timeline();
      if (open)
        tl.to(drawer, { autoAlpha: 1, y: 0, duration: t * 0.6, ease: 'power2.out' })
          .to(right, { rotationY: 0, duration: t, ease })
          .to(bottom, { rotationX: 0, duration: t, ease })
          .to(pin, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'bounce.out' });
      else
        tl.to(pin, { autoAlpha: 0, duration: 0.15 })
          .to(bottom, { rotationX: 180, duration: t, ease: 'power2.inOut' })
          .to(right, { rotationY: -180, duration: t, ease: 'power2.inOut' })
          .to(drawer, { autoAlpha: 0, y: '1em', duration: t * 0.6, ease: 'power2.in' });
    }, drawer);

    return () => (tl?.kill(), k.destroy());
  },
};
