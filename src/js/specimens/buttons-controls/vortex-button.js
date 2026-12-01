/** Vortex Button: a "clear all" bin. Click and the scraps of paper around it are sucked into a whirlpool, spiraling faster and smaller into the bin. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { icon } from './_bc.js';

export const meta = {
  title: 'Vortex Button',
  element: 'Icon button',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Event-driven', 'Attracted', 'Staggered', 'Randomized'],
  effect: ['Vortex-motion', 'Swirl-motion', 'Spiraling', 'Contracting'],
  purpose: ['Feedback', 'Delight', 'Storytelling'],
  properties: ['Position', 'Rotation', 'Scale'],
  description: 'Scraps of paper lie around a bin button. Click it and its lid pops open and the scraps are drawn into a whirlpool, circling faster and shrinking as they spiral down into the bin. The lid shuts; a moment later fresh scraps drift back in.',
  params: [
    { key: 'scraps', label: 'Scraps', group: 'Shape', type: 'range', min: 4, max: 18, step: 1, default: 10 },
    { key: 'turns', label: 'Turns', group: 'Motion', type: 'range', min: 0.5, max: 4, step: 0.25, default: 2, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.5, max: 2.5, step: 0.05, unit: 's', default: 1.2, live: true },
    tone('#3e2c1f'),
  ],
};

const BIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7zM10 11.5v5M14 11.5v5"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.scraps);
    k.html(`
      <div class="sp sp-bc sp-vortex">
        <div class="sp-vortex__wrap">
          <span class="sp-vortex__field" aria-hidden="true">${'<i class="sp-vortex__scrap"></i>'.repeat(n)}</span>
          ${icon('Clear all', `<i class="sp-vortex__lid" aria-hidden="true"></i>${BIN}`, 'sp-vortex__btn')}
        </div>
        <p class="sp-note">Click the bin</p>
      </div>`);
    const b = k.$('.sp-vortex__btn');
    const lid = k.$('.sp-vortex__lid');
    const scraps = k.$$('.sp-vortex__scrap');
    const st = scraps.map(() => k.track({ t: 0, a: 0, r: 0, spin: 0 }));
    const paint = (i) => {
      const s = st[i];
      const a = s.a + s.t * Number(p.turns) * Math.PI * 2;
      const r = s.r * (1 - s.t);
      gsap.set(scraps[i], { x: `${Math.cos(a) * r}em`, y: `${Math.sin(a) * r}em`, rotation: s.spin + s.t * 540, scale: 1 - s.t * 0.85 });
    };
    const scatter = () =>
      st.forEach((s, i) => {
        Object.assign(s, { t: 0, a: Math.random() * Math.PI * 2, r: 3.6 + Math.random() * 1.8, spin: Math.random() * 180 });
        paint(i);
      });
    scatter();
    let busy = null;

    k.on(b, 'click', () => {
      if (busy) return;
      if (reducedMotion) return gsap.fromTo(scraps, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, delay: 0.6 });
      const d = Number(p.speed);
      busy = gsap.timeline({ onComplete: () => (busy = null) })
        .to(lid, { rotation: -40, y: '-0.3em', duration: 0.2, ease: 'back.out(3)' });
      st.forEach((s, i) => busy.to(s, { t: 1, duration: d, ease: 'power2.in', onUpdate: () => paint(i) }, 0.1 + Math.random() * d * 0.25));
      busy.to(scraps, { autoAlpha: 0, duration: 0.1 })
        .to(lid, { rotation: 0, y: 0, duration: 0.3, ease: 'bounce.out' })
        .fromTo(b, { scaleY: 0.85 }, { scaleY: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' }, '<')
        .call(scatter, null, '+=0.6')
        .fromTo(scraps, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, stagger: 0.04 });
    });

    return () => k.destroy();
  },
};
