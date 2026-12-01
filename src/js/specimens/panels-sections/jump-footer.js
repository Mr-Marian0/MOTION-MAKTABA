/** Jump Footer: a little mascot lives in the footer. Hover or focus a column and it crouches, jumps across in an arc and lands on that column's heading. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Jump Footer',
  element: 'Footer',
  trigger: ['Hover', 'Focus', 'Keyboard'],
  behavior: ['Hover-dependent', 'Position-aware', 'Interruptible'],
  effect: ['Jumping', 'Parabolic-motion', 'Squashing', 'Anticipation-motion'],
  purpose: ['Wayfinding', 'Delight', 'Branding'],
  properties: ['Position', 'Scale'],
  description: 'A small round mascot sits on the first footer column’s heading. Hover or tab into another column and it crouches, leaps over in an arc (higher the farther it goes), stretches in the air, and lands on that heading with a squash.',
  params: [
    { key: 'height', label: 'Jump height', group: 'Motion', type: 'range', min: 1, max: 6, step: 0.25, unit: 'em', default: 3, live: true },
    { key: 'speed', label: 'Air time', group: 'Motion', type: 'range', min: 0.25, max: 1, step: 0.05, unit: 's', default: 0.45, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Mascot'),
  ],
};

const COLS = [['Shop', 'New, Sale, Gift cards'], ['Help', 'Orders, Returns, Contact'], ['Studio', 'Story, Jobs, Press'], ['Social', 'Letters, Journal, Events']];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-jmp">
        ${page('Shop', 'Spring edit', bars(3))}
        <footer class="sp-jmp__foot">
          ${COLS.map(([h, ls]) => `<nav class="sp-jmp__col" aria-label="${esc(h)}"><b class="sp-jmp__h">${esc(h)}</b>${ls.split(', ').map((l) => `<a href="#">${esc(l)}</a>`).join('')}</nav>`).join('')}
          <i class="sp-jmp__pal" aria-hidden="true"><i></i></i>
        </footer>
      </div>`);
    const foot = k.$('.sp-jmp__foot');
    const pal = k.$('.sp-jmp__pal');
    const cols = k.$$('.sp-jmp__col');
    const hs = k.$$('.sp-jmp__h');
    let at = 0;
    let tl;
    const spot = (i) => {
      const f = foot.getBoundingClientRect();
      const h = hs[i].getBoundingClientRect();
      return { x: h.left - f.left + h.width + 6, y: h.top - f.top + h.height - pal.offsetHeight };
    };
    k.resize(foot, () => !tl?.isActive() && gsap.set(pal, spot(at)));

    const go = (i) => {
      if (i === at) return;
      const dist = Math.abs(i - at);
      at = i;
      const to = spot(i);
      tl?.kill();
      if (reducedMotion) return gsap.set(pal, to);
      const t = Number(p.speed) * (0.8 + dist * 0.2);
      const peak = Math.min(to.y, gsap.getProperty(pal, 'y')) - Number(p.height) * (0.7 + dist * 0.15) * parseFloat(getComputedStyle(foot).fontSize);
      gsap.set(pal, { transformOrigin: '50% 100%' });
      tl = gsap.timeline()
        .to(pal, { scaleY: 0.65, scaleX: 1.25, duration: 0.1, ease: 'power2.out' }) // crouch
        .to(pal, { x: to.x, duration: t, ease: 'none' })
        .to(pal, { keyframes: [{ y: peak, duration: t / 2, ease: 'power2.out' }, { y: to.y, duration: t / 2, ease: 'power2.in' }] }, '<')
        .to(pal, { scaleY: 1.25, scaleX: 0.85, duration: t * 0.3 }, '<')
        .to(pal, { scaleY: 1, scaleX: 1, duration: t * 0.3 }, `<${t * 0.4}`)
        .to(pal, { scaleY: 0.7, scaleX: 1.3, duration: 0.07 }, `<${t * 0.6}`)
        .to(pal, { scaleY: 1, scaleX: 1, duration: 0.45, ease: 'elastic.out(1, 0.4)' });
    };
    cols.forEach((c, i) => {
      k.on(c, 'pointerenter', () => go(i));
      k.on(c, 'focusin', () => go(i));
    });

    return () => (tl?.kill(), k.destroy());
  },
};
