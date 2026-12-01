/** Pendulum Footer: the footer is a sign hanging on two chains. Brush past it with the cursor and it swings in the direction you moved, then settles in shrinking swings; the bell button rings it hard. */
import { kit, bars, clamp } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Pendulum Footer',
  element: 'Footer',
  trigger: ['Cursor move', 'Hover', 'Click', 'Keyboard'],
  behavior: ['Velocity-aware', 'Direction-aware', 'Suspended', 'Interruptible'],
  effect: ['Pendulum-motion', 'Underdamped-motion', 'Damped-oscillation'],
  purpose: ['Delight', 'Branding', 'Storytelling'],
  properties: ['Rotation'],
  description: 'The footer hangs from the page like a shop sign on two chains. Sweep the cursor across it and it swings the way you moved, harder the faster you go, then rocks back and forth in shrinking swings until it hangs still. The bell button gives it a big push.',
  params: [
    { key: 'push', label: 'Push', group: 'Motion', type: 'range', min: 0.2, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'damping', label: 'Damping', group: 'Motion', type: 'range', min: 0.1, max: 0.8, step: 0.05, default: 0.18, live: true },
    tone('#3e2c1f', 'tone', '--sp-accent', 'Sign'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-pfoot">
        ${page('The Old Bell', 'Open daily', bars(3))}
        <div class="sp-pfoot__beam" aria-hidden="true"></div>
        <footer class="sp-pfoot__sign">
          <i class="sp-pfoot__chain sp-pfoot__chain--l" aria-hidden="true"></i><i class="sp-pfoot__chain sp-pfoot__chain--r" aria-hidden="true"></i>
          <b class="sp-pfoot__name">The Old Bell</b>
          <span class="sp-pfoot__info">12 Quay St · Open 8–22</span>
          <button type="button" class="sp-pn__btn sp-pn__btn--ghost sp-pfoot__ring" aria-label="Ring the bell">Ring</button>
        </footer>
      </div>`);
    const sign = k.$('.sp-pfoot__sign');
    let last = null;
    const swing = (deg) => {
      if (reducedMotion) return;
      gsap.killTweensOf(sign);
      gsap.timeline()
        .to(sign, { rotation: clamp(deg, -22, 22), duration: 0.35, ease: 'power2.out' })
        .to(sign, { rotation: 0, duration: 3, ease: `elastic.out(1, ${p.damping})` });
    };
    k.on(sign, 'pointermove', (e) => {
      const now = performance.now();
      if (last && now - last.t < 120) {
        const v = (e.clientX - last.x) / Math.max(1, now - last.t); // px per ms
        if (Math.abs(v) > 0.4 && !gsap.isTweening(sign)) swing(-v * 6 * Number(p.push));
      }
      last = { x: e.clientX, t: now };
    });
    k.on(sign, 'pointerleave', () => (last = null));
    k.on(k.$('.sp-pfoot__ring'), 'click', () => swing(18 * Number(p.push)));

    return () => k.destroy();
  },
};
