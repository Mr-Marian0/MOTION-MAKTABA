/** Vortex Menu: the menu button is a drain; closing the menu sucks the items into a whirlpool, faster and tighter as they near the centre, and opening swirls them back out. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { burger, toggler } from './_nav.js';

export const meta = {
  title: 'Vortex Menu',
  element: 'Hamburger menu',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Attracted', 'Reversible'],
  effect: ['Vortex-motion', 'Spiraling', 'Fluid-flow'],
  purpose: ['Navigation', 'Delight', 'Continuity'],
  properties: ['Position', 'Rotation', 'Scale'],
  description: 'The round menu button doubles as a drain. Close the menu and a whirlpool opens around it: the items are pulled round and in, speeding up and shrinking as they spiral toward the centre, exactly as things circle a plughole, and vanish down it. Open it and they are swirled back out along the same spirals into their list.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Rivers, Lakes, Springs, Wells, Seas' },
    { key: 'turns', label: 'Turns', group: 'Motion', type: 'range', min: 0.5, max: 3, step: 0.25, default: 1.5, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.1, unit: 's', default: 1, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-vtx">
        <ul class="sp-vtx__menu">${labelsOf(p.labels, ['Rivers', 'Lakes', 'Springs', 'Wells', 'Seas']).map((l) => `<li class="sp-vtx__item"><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul>
        <svg class="sp-vtx__swirl" viewBox="-50 -50 100 100" aria-hidden="true">${[0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M4 0 C 10 -14, 30 -18, 46 -6" />`).join('')}</svg>
        ${burger('Open menu')}
        <p class="sp-note">Press the button · press again to drain the menu</p>
      </div>`);
    const btn = k.$('.sp-nv__burger');
    const menu = k.$('.sp-vtx__menu');
    const items = k.$$('.sp-vtx__item');
    const swirl = k.$('.sp-vtx__swirl');
    const [top, mid, low] = btn.children;
    let runs = [];

    // Polar offset of each item's resting centre from the drain.
    const polar = (it) => {
      gsap.set(it, { x: 0, y: 0, scale: 1, rotation: 0 });
      const b = btn.getBoundingClientRect();
      const r = it.getBoundingClientRect();
      const dx = r.left + r.width / 2 - (b.left + b.width / 2);
      const dy = r.top + r.height / 2 - (b.top + b.height / 2);
      return { dx, dy, rho: Math.hypot(dx, dy), phi: Math.atan2(dy, dx) };
    };
    // t = 0: at rest in the list; t = 1: down the drain. Angle grows faster as the radius shrinks (conserved angular momentum).
    const at = (it, o, t) => {
      const rho = o.rho * (1 - t) ** 1.3;
      const phi = o.phi + Number(p.turns) * 2 * Math.PI * t ** 2;
      gsap.set(it, { x: Math.cos(phi) * rho - o.dx, y: Math.sin(phi) * rho - o.dy, scale: 1 - 0.85 * t, rotation: (t ** 2 * Number(p.turns) * 360) % 360, autoAlpha: t > 0.97 ? 0 : 1 });
    };
    const all = (from, to) => {
      runs.forEach((r) => r.kill());
      const d = Number(p.speed);
      runs = items.map((it, i) => {
        const o = polar(it);
        const s = k.track({ t: from });
        at(it, o, from);
        return gsap.to(s, { t: to, duration: d, delay: (to ? items.length - 1 - i : i) * 0.06, ease: to ? 'power1.in' : 'power2.out', onUpdate: () => at(it, o, s.t) });
      });
      runs.push(gsap.fromTo(swirl, { rotation: 0, autoAlpha: 0.9, scale: to ? 1 : 0.4 }, { rotation: to ? 540 : -360, scale: to ? 0.3 : 1.1, autoAlpha: 0, duration: d * 1.3, ease: 'power2.in' }));
    };
    gsap.set(items, { autoAlpha: 0 });
    gsap.set(swirl, { autoAlpha: 0 });

    toggler(k, stage, btn, menu, (open) => {
      menu.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      gsap.to(top, { y: open ? '0.45em' : 0, rotation: open ? 45 : 0, duration: 0.35, ease: 'back.out(2)' });
      gsap.to(low, { y: open ? '-0.45em' : 0, rotation: open ? -45 : 0, duration: 0.35, ease: 'back.out(2)' });
      gsap.to(mid, { scaleX: open ? 0 : 1, duration: 0.2 });
      if (reducedMotion) return gsap.set(items, { x: 0, y: 0, scale: 1, rotation: 0, autoAlpha: open ? 1 : 0 });
      open ? all(1, 0) : all(0, 1);
    });
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => (runs.forEach((r) => r.kill()), k.destroy());
  },
};
