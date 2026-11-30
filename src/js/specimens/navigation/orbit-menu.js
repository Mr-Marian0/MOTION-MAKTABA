/** Orbit Menu: the hamburger opens into a ring of items that keep circling it like moons; hovering the ring slows it to a stop so you can pick. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { burger, toggler } from './_nav.js';

export const meta = {
  title: 'Orbit Menu',
  element: 'Hamburger menu',
  trigger: ['Click', 'Hover', 'Keyboard'],
  behavior: ['Orbiting', 'Continuous', 'Hover-dependent', 'Pausable'],
  effect: ['Circular-motion', 'Orbiting', 'Revolving'],
  purpose: ['Navigation', 'Delight', 'Branding'],
  properties: ['Position', 'Opacity', 'Scale'],
  description: 'Press the round menu button and the items are thrown out into a ring around it, then keep circling it at a steady pace, always upright. Put the pointer on the ring and the orbit eases to a halt so a moving target never has to be chased.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Sun, Mercury, Venus, Earth, Mars, Jupiter' },
    { key: 'radius', label: 'Orbit radius', group: 'Size', type: 'range', min: 4, max: 11, step: 0.5, unit: 'em', default: 7.5, live: true },
    { key: 'period', label: 'One lap', group: 'Motion', type: 'range', min: 4, max: 40, step: 1, unit: 's', default: 16, live: true },
    { key: 'pause', label: 'Stop on hover', group: 'Behavior', type: 'toggle', default: true, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Sun', 'Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter']);
    k.html(`
      <div class="sp sp-nv sp-orb">
        <ul class="sp-orb__ring">${labels.map((l) => `<li class="sp-orb__moon"><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul>
        <i class="sp-orb__path" aria-hidden="true"></i>
        ${burger('Open menu')}
        <p class="sp-note">Press the button · hover the ring to stop it</p>
      </div>`);
    const btn = k.$('.sp-nv__burger');
    const ring = k.$('.sp-orb__ring');
    const path = k.$('.sp-orb__path');
    const moons = k.$$('.sp-orb__moon');
    const [top, mid, low] = btn.children;
    const s = k.track({ a: -Math.PI / 2, r: 0, spin: 1 });
    const place = () => {
      const em = parseFloat(getComputedStyle(ring).fontSize);
      moons.forEach((m, i) => {
        const a = s.a + (i / moons.length) * Math.PI * 2;
        gsap.set(m, { x: Math.cos(a) * s.r * em, y: Math.sin(a) * s.r * em });
      });
    };
    let last = 0;
    const tick = (time) => {
      const dt = Math.min(time - (last || time), 0.1);
      last = time;
      s.a += ((dt * Math.PI * 2) / Number(p.period)) * s.spin;
      place();
    };
    gsap.set(moons, { autoAlpha: 0 });
    place();

    toggler(k, stage, btn, ring, (open) => {
      ring.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      gsap.killTweensOf([s, moons, path, top, mid, low]);
      const d = reducedMotion ? 0 : 1;
      gsap.to(top, { y: open ? '0.45em' : 0, rotation: open ? 45 : 0, duration: 0.35 * d, ease: 'back.out(2)' });
      gsap.to(low, { y: open ? '-0.45em' : 0, rotation: open ? -45 : 0, duration: 0.35 * d, ease: 'back.out(2)' });
      gsap.to(mid, { scaleX: open ? 0 : 1, duration: 0.2 * d });
      gsap.to(path, { scale: open ? 1 : 0, autoAlpha: open ? 1 : 0, duration: 0.6 * d, ease: open ? 'expo.out' : 'power2.in' });
      gsap.to(s, { r: open ? Number(p.radius) : 0, duration: (open ? 0.9 : 0.4) * d, ease: open ? 'back.out(1.4)' : 'power2.in', onUpdate: place });
      gsap.to(moons, { autoAlpha: open ? 1 : 0, scale: open ? 1 : 0.3, duration: (open ? 0.4 : 0.3) * d, stagger: 0.03 * d, delay: open ? 0 : 0.1 * d });
      if (open && !reducedMotion) gsap.ticker.add(tick);
      else (gsap.ticker.remove(tick), (last = 0));
    });
    const brake = (v) => p.pause && gsap.to(s, { spin: v, duration: v ? 0.8 : 0.5, ease: 'power2.out', overwrite: 'auto' });
    k.on(ring, 'pointerenter', () => brake(0));
    k.on(ring, 'pointerleave', () => brake(1));
    k.on(ring, 'focusin', () => brake(0));
    k.on(ring, 'focusout', () => brake(1));
    const size = () => (path.style.width = `${Number(p.radius) * 2}em`);
    size();
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return {
      destroy: () => (gsap.ticker.remove(tick), k.destroy()),
      update: (key) => key === 'radius' && (size(), btn.getAttribute('aria-expanded') === 'true' && ((s.r = Number(p.radius)), place())),
    };
  },
};
