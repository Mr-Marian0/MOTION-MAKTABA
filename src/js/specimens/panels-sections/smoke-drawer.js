/** Smoke Drawer: the drawer appears out of a billowing puff of smoke that curls upward and thins away; closing it vanishes back into smoke. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Smoke Drawer',
  element: 'Drawer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Randomized', 'Transient', 'Reversible'],
  effect: ['Smoke-motion', 'Turbulence-motion', 'Dispersion', 'Rising'],
  purpose: ['Delight', 'Storytelling', 'Focus'],
  properties: ['Opacity', 'Blur', 'Scale', 'Position'],
  description: 'Like a magic trick: press the button and a puff of smoke billows out in the corner, soft clouds swelling, curling and drifting upward, and as it thins the drawer is standing there. Closing it bursts it back into smoke that rises and disperses.',
  params: [
    { key: 'puffs', label: 'Puffs', group: 'Shape', type: 'range', min: 6, max: 30, step: 1, default: 16 },
    { key: 'billow', label: 'Billow', group: 'Motion', type: 'range', min: 0.5, max: 3, step: 0.1, unit: '×', default: 1.4, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.6, max: 3, step: 0.1, unit: 's', default: 1.4, live: true },
    tone('#3e2c1f', 'tone', '--sp-accent', 'Drawer'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.puffs);
    k.html(`
      <div class="sp sp-pn sp-smoke">
        ${page('Magic shop', 'Card tricks', bars(6))}
        <div class="sp-smoke__spot">
          <aside class="sp-smoke__drawer"><span class="sp-pn__kick">Ta-da</span><b class="sp-smoke__title">Pick a card</b><span class="sp-smoke__text">Any card. We’ll find it.</span></aside>
          <span class="sp-smoke__cloud" aria-hidden="true">${'<i></i>'.repeat(n)}</span>
        </div>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-smoke__btn" aria-expanded="false">Reveal</button>
      </div>`);
    const drawer = k.$('.sp-smoke__drawer');
    const puffs = k.$$('.sp-smoke__cloud i');
    gsap.set(drawer, { autoAlpha: 0, scale: 0.9 });
    gsap.set(puffs, { autoAlpha: 0 });
    let tl;
    const r = gsap.utils.random;

    const poof = (t, b) => {
      // Each puff swells out of the center, curls up on a wobbly path and thins out.
      puffs.forEach((pf) => {
        const ang = r(0, Math.PI * 2);
        const dist = r(2, 6) * b;
        gsap.fromTo(pf, { x: 0, y: 0, scale: 0.2, autoAlpha: 0.85, filter: 'blur(2px)' }, { x: `${Math.cos(ang) * dist}em`, y: `${Math.sin(ang) * dist * 0.6 - r(1, 4) * b}em`, scale: r(1.6, 3) * b, autoAlpha: 0, filter: 'blur(8px)', duration: t * r(0.8, 1.2), ease: 'power2.out' });
        gsap.fromTo(pf, { rotation: 0 }, { rotation: r(-90, 90), duration: t, ease: 'sine.inOut' });
      });
    };

    toggle(k, k.$('.sp-smoke__btn'), (open) => {
      tl?.kill();
      if (reducedMotion) return gsap.set(drawer, { autoAlpha: open ? 1 : 0, scale: 1 });
      const t = Number(p.speed);
      const b = Number(p.billow);
      gsap.killTweensOf(puffs);
      poof(t, b);
      tl = open
        ? gsap.timeline().fromTo(drawer, { autoAlpha: 0, scale: 0.9, filter: 'blur(6px)' }, { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: t * 0.5, ease: 'power2.out', delay: t * 0.25 })
        : gsap.timeline().to(drawer, { autoAlpha: 0, scale: 1.05, filter: 'blur(6px)', y: '-0.6em', duration: t * 0.3, ease: 'power1.in' }).set(drawer, { y: 0 });
    }, drawer);

    return () => (tl?.kill(), k.destroy());
  },
};
