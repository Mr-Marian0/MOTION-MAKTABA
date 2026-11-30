/** Chain Dropdown: the menu hangs from the trigger as a chain of linked plates; each plate hangs from the one above, so a swing ripples down the chain. */
import { kit, esc, labelsOf, clamp } from '../_kit.js';
import { tone } from '../_params.js';
import { toggler } from './_nav.js';

export const meta = {
  title: 'Chain Dropdown',
  element: 'Dropdown',
  trigger: ['Click', 'Cursor move', 'Keyboard'],
  behavior: ['Hierarchical', 'Nested', 'Physics-driven', 'Velocity-aware'],
  effect: ['Chain-motion', 'Swinging', 'Physics-based-motion'],
  purpose: ['Hierarchy', 'Delight', 'Navigation'],
  properties: ['Rotation', 'Position'],
  description: 'Open the menu and its items drop out of the trigger as plates linked by rings, each hanging from the one above. The drop sets the chain swinging, and each plate lags the one above it, so the swing travels down the chain. Sweep the pointer across it to set it swinging again: the faster you sweep, the bigger the swing.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Hammers, Saws, Chisels, Clamps, Files' },
    { key: 'swing', label: 'Swing', group: 'Motion', type: 'range', min: 0, max: 30, step: 1, unit: '°', default: 14, live: true },
    { key: 'damp', label: 'Settle time', group: 'Motion', type: 'range', min: 0.6, max: 4, step: 0.1, unit: 's', default: 2.2, live: true },
    tone('#6e4f33'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = labelsOf(p.labels, ['Hammers', 'Saws', 'Chisels', 'Clamps', 'Files']);
    const chain = items.reduceRight((inner, l) => `<div class="sp-chn__plate"><a href="#" tabindex="-1">${esc(l)}</a>${inner}</div>`, '');
    k.html(`
      <div class="sp sp-nv sp-chn">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">
            <li><a href="#">Home</a></li>
            <li class="sp-chn__has"><button type="button" class="sp-nv__plain sp-nv__trigger" aria-expanded="false">Tools <em aria-hidden="true">▾</em></button><div class="sp-chn__chain">${chain}</div></li>
            <li><a href="#">Contact</a></li>
          </ul>
        </nav>
        <p class="sp-note">Open “Tools” · sweep the pointer across the chain</p>
      </div>`);
    const trig = k.$('.sp-nv__trigger');
    const box = k.$('.sp-chn__chain');
    const plates = k.$$('.sp-chn__plate');
    gsap.set(box, { autoAlpha: 0 });

    // Kick each plate by `amt` (alternating, growing down the chain), then let each swing back to rest, lower ones later and longer.
    const swing = (amt) => {
      if (reducedMotion) return;
      plates.forEach((pl, i) => {
        gsap.killTweensOf(pl);
        gsap.timeline()
          .to(pl, { rotation: amt * (i % 2 ? -0.6 : 1) * (1 + i * 0.15), duration: 0.18, ease: 'power2.out', delay: i * 0.06 })
          .to(pl, { rotation: 0, duration: Number(p.damp) * (1 + i * 0.12), ease: 'elastic.out(1, 0.18)' });
      });
    };

    toggler(k, stage, trig, box, (open) => {
      box.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      gsap.to(trig.querySelector('em'), { rotation: open ? 180 : 0, duration: 0.4 });
      gsap.killTweensOf([box, plates[0]]);
      if (open) {
        gsap.fromTo(box, { autoAlpha: 1, y: '-1.5em' }, { y: 0, duration: reducedMotion ? 0 : 0.35, ease: 'power2.in', onComplete: () => swing(Number(p.swing)) });
      } else {
        gsap.timeline().to(plates[0], { rotation: -70, duration: reducedMotion ? 0 : 0.3, ease: 'power2.in' }).to(box, { autoAlpha: 0, y: '-1em', duration: 0.2 }, '-=0.15').set(plates[0], { rotation: 0 });
      }
    });

    let lastX = null;
    let cool = 0;
    k.on(box, 'pointermove', (e) => {
      const vx = lastX == null ? 0 : e.clientX - lastX;
      lastX = e.clientX;
      if (Math.abs(vx) > 3 && performance.now() > cool) {
        cool = performance.now() + 250;
        swing(clamp(vx * 1.2, -Number(p.swing) * 1.6, Number(p.swing) * 1.6));
      }
    });
    k.on(box, 'pointerleave', () => (lastX = null));
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
