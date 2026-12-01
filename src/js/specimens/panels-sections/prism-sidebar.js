/** Prism Sidebar: a beam of white light shoots into a prism at the top of the sidebar and splits into a fan of colored rays, which bend down into place as the colored stripes of the menu items. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Prism Sidebar',
  element: 'Sidebar panel',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Staggered', 'Reversible'],
  effect: ['Refraction-motion', 'Light-effect', 'Divergence'],
  purpose: ['Branding', 'Delight', 'Hierarchy'],
  properties: ['Rotation', 'Scale', 'Color', 'Position'],
  description: 'Open the menu and a thin white beam shoots across to a glass prism at the top of the sidebar. Out of the prism fans a spectrum of colored rays, each bent at its own angle; then every ray swings down and settles as the colored stripe of one menu item, and the labels appear on them.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Studio, Colour, Print, Light, Shop' },
    { key: 'fan', label: 'Fan angle', group: 'Motion', type: 'range', min: 10, max: 60, step: 1, unit: '°', default: 35, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.05, unit: 's', default: 1, live: true },
    tone('#111111', 'tone', '--sp-accent', 'Sidebar'),
  ],
};

const SPECTRUM = ['#b3412e', '#c9772f', '#d9c09a', '#4f6b4a', '#2f4a6b', '#5b4a7a', '#a07a52'];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = String(p.labels || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 7);
    k.html(`
      <div class="sp sp-pn sp-prism">
        ${page('Colour lab', 'Light & pigment', bars(6))}
        <aside class="sp-prism__side">
          <i class="sp-prism__glass" aria-hidden="true"></i>
          <nav class="sp-prism__nav" aria-label="Main">${items.map((l, i) => `<a href="#" class="sp-prism__item" style="--c:${SPECTRUM[i % SPECTRUM.length]}"><i class="sp-prism__ray"></i><span>${esc(l)}</span></a>`).join('')}</nav>
        </aside>
        <i class="sp-prism__beam" aria-hidden="true"></i>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-prism__btn" aria-expanded="false">Menu</button>
      </div>`);
    const side = k.$('.sp-prism__side');
    const beam = k.$('.sp-prism__beam');
    const glass = k.$('.sp-prism__glass');
    const rays = k.$$('.sp-prism__ray');
    const labels = k.$$('.sp-prism__item span');
    const n = rays.length;
    gsap.set(side, { xPercent: -101 });
    gsap.set(beam, { scaleX: 0 });
    gsap.set(rays, { scaleX: 0 });
    gsap.set(labels, { autoAlpha: 0 });
    let tl;

    toggle(k, k.$('.sp-prism__btn'), (open) => {
      tl?.kill();
      if (reducedMotion) return gsap.set(side, { xPercent: open ? 0 : -101 }), gsap.set(rays, { scaleX: open ? 1 : 0, rotation: 0 }), gsap.set(labels, { autoAlpha: open ? 1 : 0 });
      const t = Number(p.speed);
      const fan = Number(p.fan);
      tl = gsap.timeline();
      if (open) {
        tl.to(side, { xPercent: 0, duration: t * 0.3, ease: 'power3.out' })
          .to(beam, { scaleX: 1, duration: t * 0.2, ease: 'power2.in' })
          .fromTo(glass, { filter: 'brightness(1)' }, { filter: 'brightness(1.8)', duration: 0.1, yoyo: true, repeat: 1 })
          .set(beam, { scaleX: 0 })
          // Rays leave the prism fanned out (each refracted differently), then bend down onto their rows.
          .fromTo(rays, { scaleX: 0, rotation: (i) => -fan / 2 + (fan * i) / Math.max(1, n - 1) }, { scaleX: 1, duration: t * 0.3, ease: 'power2.out', stagger: 0.03 }, '<')
          .to(rays, { rotation: 0, duration: t * 0.45, ease: 'back.out(1.6)', stagger: 0.04 })
          .to(labels, { autoAlpha: 1, x: 0, duration: t * 0.25, stagger: 0.04 }, '-=0.2');
      } else {
        tl.to(labels, { autoAlpha: 0, duration: 0.15 })
          .to(rays, { scaleX: 0, duration: t * 0.25, ease: 'power2.in', stagger: { each: 0.03, from: 'end' } })
          .to(side, { xPercent: -101, duration: t * 0.3, ease: 'power3.in' });
      }
    }, side);

    return () => (tl?.kill(), k.destroy());
  },
};
