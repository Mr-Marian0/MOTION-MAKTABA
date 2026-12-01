/** Flag Hero: the hero's banner is a cloth flag on a pole, rippling in the wind. The free end flaps most; moving the cursor nearer the flag blows harder. */
import { kit, esc } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Flag Hero',
  element: 'Hero section',
  trigger: ['Load', 'Cursor move'],
  behavior: ['Continuous', 'Proximity-aware', 'Physics-driven', 'Anchored'],
  effect: ['Cloth-motion', 'Traveling-wave', 'Soft-body-motion'],
  purpose: ['Branding', 'Decoration', 'Storytelling'],
  properties: ['Position', 'Shape', 'Color'],
  description: 'The headline is printed on a cloth flag tied to a pole. Ripples run along it from the pole to the free end, which flaps the most, with folds catching the light and shadow. Bring the cursor near the flag and the wind picks up; move away and it calms.',
  params: [
    { key: 'label', label: 'Flag text', group: 'Content', type: 'text', default: 'Summer Fair' },
    { key: 'wind', label: 'Calm wind', group: 'Motion', type: 'range', min: 0, max: 1.5, step: 0.05, unit: 'em', default: 0.4, live: true },
    { key: 'gust', label: 'Cursor gust', group: 'Motion', type: 'range', min: 0, max: 2.5, step: 0.05, unit: 'em', default: 1.4, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Flag'),
  ],
};

const N = 24;

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const label = esc(p.label || 'Summer Fair');
    k.html(`
      <div class="sp sp-pn sp-flag">
        <div class="sp-flag__rig">
          <i class="sp-flag__pole" aria-hidden="true"></i>
          <div class="sp-flag__cloth" role="img" aria-label="${label}">${Array.from({ length: N }, (_, i) => `<span class="sp-flag__strip" style="--i:${i}"><span class="sp-flag__face"><b>${label}</b><em>12–14 July · Harbour Park</em></span></span>`).join('')}</div>
        </div>
        <span class="sp-pn__btn sp-flag__cta">Get tickets</span>
      </div>`);
    const root = k.$('.sp-flag');
    const cloth = k.$('.sp-flag__cloth');
    const strips = k.$$('.sp-flag__strip');
    const st = k.track({ amp: Number(p.wind) });
    let time = 0;
    const draw = () => {
      strips.forEach((s, i) => {
        const f = i / (N - 1); // 0 at the pole, 1 at the free end
        const ph = time * 4 - i * 0.45;
        const y = Math.sin(ph) * st.amp * f;
        const slope = Math.cos(ph) * st.amp * f;
        s.style.transform = `translateY(${y}em) scaleY(${1 - f * st.amp * 0.04})`;
        s.style.filter = `brightness(${1 + slope * 0.18})`;
      });
    };
    if (reducedMotion) return () => k.destroy();
    const tick = (_, dt) => {
      time += dt / 1000;
      draw();
    };
    gsap.ticker.add(tick);
    k.on(root, 'pointermove', (e) => {
      const r = cloth.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / r.width;
      gsap.to(st, { amp: Number(p.wind) + Number(p.gust) * Math.max(0, 1 - d), duration: 0.8, ease: 'power2.out', overwrite: true });
    });
    k.on(root, 'pointerleave', () => gsap.to(st, { amp: Number(p.wind), duration: 1.5, ease: 'power2.out', overwrite: true }));

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
