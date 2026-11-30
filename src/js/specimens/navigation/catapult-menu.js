/** Catapult Menu: the hamburger's top bar is a catapult arm: it cocks back, whips forward and flings the menu items up into place. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { burger, toggler } from './_nav.js';

export const meta = {
  title: 'Catapult Menu',
  element: 'Hamburger menu',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Staggered', 'Physics-driven'],
  effect: ['Catapulting', 'Rising', 'Anticipation-motion'],
  purpose: ['Navigation', 'Delight'],
  properties: ['Position', 'Rotation', 'Opacity'],
  description: 'Press the hamburger: its top bar cocks back like a catapult arm and whips forward, and the menu items are flung up out of the button, spinning through a high arc before landing in a neat column. Close it and they drop back in.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Home, Catalog, Workshop, Journal, Contact' },
    { key: 'height', label: 'Arc height', group: 'Motion', type: 'range', min: 0, max: 8, step: 0.5, unit: 'em', default: 4, live: true },
    { key: 'spin', label: 'Spin', group: 'Motion', type: 'range', min: 0, max: 720, step: 45, unit: '°', default: 360, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-cat">
        ${burger('Open menu')}
        <ul class="sp-cat__menu">${labelsOf(p.labels, ['Home', 'Catalog', 'Workshop', 'Journal', 'Contact']).map((l) => `<li><a href="#" class="sp-cat__item">${esc(l)}</a></li>`).join('')}</ul>
        <p class="sp-note">Press the button</p>
      </div>`);
    const btn = k.$('.sp-nv__burger');
    const [arm, mid, low] = btn.children;
    const items = k.$$('.sp-cat__item');
    gsap.set(items, { autoAlpha: 0 });
    items.forEach((a) => (a.tabIndex = -1));
    let tl;

    toggler(k, stage, btn, k.$('.sp-cat__menu'), (open) => {
      tl?.kill();
      items.forEach((a) => (a.tabIndex = open ? 0 : -1));
      const em = parseFloat(getComputedStyle(btn).fontSize);
      const b = btn.getBoundingClientRect();
      tl = gsap.timeline();
      if (open) {
        tl.to(arm, { rotation: -40, transformOrigin: '0% 50%', duration: 0.22, ease: 'power2.out' }) // cock back
          .to(arm, { rotation: 35, duration: 0.1, ease: 'power4.in' }) // whip
          .to(arm, { rotation: 45, y: '0.42em', x: '0.16em', duration: 0.3, ease: 'back.out(2)' })
          .to(mid, { scaleX: 0, duration: 0.2 }, '<')
          .to(low, { rotation: -45, y: '-0.42em', x: '0.16em', transformOrigin: '0% 50%', duration: 0.3, ease: 'back.out(2)' }, '<');
        items.forEach((a, i) => {
          gsap.set(a, { x: 0, y: 0, scale: 1, rotation: 0 });
          const r = a.getBoundingClientRect();
          const from = { x: b.left + b.width / 2 - (r.left + r.width / 2), y: b.top - r.top };
          const peak = Math.min(from.y, 0) - Number(p.height) * em;
          const at = 0.3 + i * 0.07;
          tl.fromTo(a, { ...from, autoAlpha: 1, scale: 0.4, rotation: -Number(p.spin) }, { x: 0, scale: 1, rotation: 0, duration: 0.8, ease: 'power1.out' }, at)
            .fromTo(a, { y: from.y }, { y: peak, duration: 0.42, ease: 'power2.out' }, at)
            .to(a, { y: 0, duration: 0.38, ease: 'power2.in' }, at + 0.42)
            .to(a, { scaleY: 0.85, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' }, at + 0.8);
        });
      } else {
        tl.to([arm, low], { rotation: 0, x: 0, y: 0, duration: 0.35, ease: 'back.out(2)' }).to(mid, { scaleX: 1, duration: 0.3 }, '<');
        items.forEach((a, i) => {
          const r = a.getBoundingClientRect();
          tl.to(a, { x: b.left + b.width / 2 - (r.left + r.width / 2), y: b.top - r.top, scale: 0.4, rotation: 90, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, (items.length - i) * 0.05);
        });
      }
      if (reducedMotion) tl.progress(1);
    });
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
