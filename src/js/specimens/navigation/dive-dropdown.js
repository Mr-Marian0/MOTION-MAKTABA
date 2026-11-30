/** Dive Dropdown: the menu items dive in from above the trigger nose-first, plunge past their place and pull up level. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { toggler } from './_nav.js';

export const meta = {
  title: 'Dive Dropdown',
  element: 'Dropdown',
  trigger: ['Click', 'Hover', 'Keyboard'],
  behavior: ['Staggered', 'Gravity-driven', 'Reversible'],
  effect: ['Diving', 'Falling', 'Overshoot-motion'],
  purpose: ['Hierarchy', 'Navigation', 'Delight'],
  properties: ['Position', 'Rotation', 'Opacity'],
  description: 'Open the dropdown and each item dives in from above the trigger, tilted nose-down like a swimmer off a board. It plunges just past its place, levels out and comes back up to sit in line. Closing sends them diving on down out of the panel.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Swimwear, Goggles, Fins, Towels, Sale' },
    { key: 'opensOn', label: 'Opens on', group: 'Behavior', type: 'choice', options: ['Click', 'Hover'], default: 'Click' },
    { key: 'tilt', label: 'Dive angle', group: 'Motion', type: 'range', min: 0, max: 60, step: 5, unit: '°', default: 35, live: true },
    { key: 'stagger', label: 'Stagger', group: 'Motion', type: 'range', min: 0, max: 0.2, step: 0.01, unit: 's', default: 0.07, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-dive">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">
            <li><a href="#">Home</a></li>
            <li class="sp-dive__has">
              <button type="button" class="sp-nv__plain sp-nv__trigger" aria-expanded="false">Shop <em aria-hidden="true">▾</em></button>
              <ul class="sp-nv__menu sp-dive__menu">${labelsOf(p.labels, ['Swimwear', 'Goggles', 'Fins', 'Towels', 'Sale']).map((l) => `<li><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul>
            </li>
            <li><a href="#">About</a></li>
          </ul>
        </nav>
        <p class="sp-note">${p.opensOn === 'Hover' ? 'Hover' : 'Press'} “Shop”</p>
      </div>`);
    const has = k.$('.sp-dive__has');
    const trig = k.$('.sp-nv__trigger');
    const menu = k.$('.sp-dive__menu');
    const rows = k.$$('.sp-dive__menu li');
    gsap.set(menu, { autoAlpha: 0, scaleY: 0 });
    let tl;

    const t = toggler(k, stage, trig, menu, (open) => {
      tl?.kill();
      k.$$('.sp-dive__menu a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      const each = Number(p.stagger);
      const tilt = Number(p.tilt);
      tl = gsap.timeline();
      tl.to(trig.querySelector('em'), { rotation: open ? 180 : 0, duration: 0.4, ease: 'back.out(2)' }, 0);
      if (open) {
        tl.to(menu, { autoAlpha: 1, scaleY: 1, duration: 0.25, ease: 'power2.out' }, 0);
        rows.forEach((r, i) => {
          tl.fromTo(r, { y: '-3em', x: '-1em', rotation: tilt, autoAlpha: 0 }, { y: '0.7em', x: 0, rotation: -tilt * 0.15, autoAlpha: 1, duration: 0.32, ease: 'power2.in' }, 0.12 + i * each)
            .to(r, { y: 0, rotation: 0, duration: 0.55, ease: 'back.out(2.5)' });
        });
      } else {
        tl.to(rows, { y: '2.5em', rotation: tilt, autoAlpha: 0, duration: 0.3, ease: 'power2.in', stagger: { each: each * 0.6, from: 'end' } }, 0)
          .to(menu, { autoAlpha: 0, scaleY: 0, duration: 0.2, ease: 'power2.in' }, '-=0.1');
      }
      if (reducedMotion) tl.progress(1);
    });
    if (p.opensOn === 'Hover') {
      k.on(has, 'pointerenter', () => t.set(true));
      k.on(has, 'pointerleave', () => t.set(false));
    }
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
