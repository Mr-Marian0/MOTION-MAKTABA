/** Ellipse Dropdown: menu items swing out of the trigger on elliptical orbits, alternately left and right, and come round into their places. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { toggler } from './_nav.js';

export const meta = {
  title: 'Ellipse Dropdown',
  element: 'Dropdown',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Orbiting', 'Staggered', 'Alternating'],
  effect: ['Elliptical-motion', 'Orbiting', 'Curved-path-motion'],
  purpose: ['Hierarchy', 'Delight', 'Continuity'],
  properties: ['Position', 'Scale', 'Opacity'],
  description: 'Open the menu and each item leaves the trigger on half an elliptical orbit, swinging wide to the left or to the right in turn before coming round into its row, so the list assembles like moons settling into place. Closing sends them back round the same orbits into the trigger.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Mercury, Venus, Earth, Mars, Jupiter' },
    { key: 'width', label: 'Orbit width', group: 'Shape', type: 'range', min: 0.2, max: 1.4, step: 0.05, unit: '×', default: 0.8, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.6, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-ell">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">
            <li><a href="#">Home</a></li>
            <li class="sp-ell__has">
              <button type="button" class="sp-nv__plain sp-nv__trigger" aria-expanded="false">Planets <em aria-hidden="true">▾</em></button>
              <ul class="sp-ell__menu">${labelsOf(p.labels, ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter']).map((l) => `<li class="sp-ell__item"><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul>
            </li>
            <li><a href="#">Missions</a></li>
          </ul>
        </nav>
        <p class="sp-note">Press “Planets”</p>
      </div>`);
    const trig = k.$('.sp-nv__trigger');
    const menu = k.$('.sp-ell__menu');
    const items = k.$$('.sp-ell__item');
    gsap.set(items, { autoAlpha: 0 });
    let runs = []; // the running orbit tweens (they drive proxies, so killTweensOf(items) can't reach them)

    // Offset of the trigger's centre from an item's resting centre.
    const offset = (it) => {
      const t = trig.getBoundingClientRect();
      gsap.set(it, { x: 0, y: 0, scale: 1 });
      const r = it.getBoundingClientRect();
      return { dx: t.left + t.width / 2 - (r.left + r.width / 2), dy: t.top + t.height / 2 - (r.top + r.height / 2) };
    };
    // Half an ellipse from the trigger (θ = 0) to the slot (θ = π); its long axis runs trigger → slot.
    const orbit = (it, i, from, to, d, delay) => {
      const { dx, dy } = offset(it);
      const a = Math.hypot(dx, dy) / 2;
      const ux = dx / (2 * a || 1);
      const uy = dy / (2 * a || 1);
      const b = a * Number(p.width) * (i % 2 ? 1 : -1);
      const s = k.track({ th: from });
      return gsap.to(s, {
        th: to, duration: d, delay, ease: 'power2.inOut',
        onUpdate: () => {
          const c = Math.cos(s.th);
          const sn = Math.sin(s.th);
          const k2 = s.th / Math.PI; // 0 at the trigger, 1 at the slot
          gsap.set(it, { x: dx / 2 + a * c * ux - b * sn * uy, y: dy / 2 + a * c * uy + b * sn * ux, scale: 0.4 + 0.6 * k2, autoAlpha: Math.min(1, k2 * 3) });
        },
      });
    };

    toggler(k, stage, trig, menu, (open) => {
      menu.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      gsap.to(trig.querySelector('em'), { rotation: open ? 180 : 0, duration: 0.4 });
      runs.forEach((t) => t.kill());
      if (reducedMotion) return gsap.set(items, { x: 0, y: 0, scale: 1, autoAlpha: open ? 1 : 0 });
      const d = Number(p.speed);
      runs = items.map((it, i) => (open ? orbit(it, i, 0, Math.PI, d, i * 0.06) : orbit(it, i, Math.PI, 0, d * 0.7, (items.length - 1 - i) * 0.04)));
    });
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
