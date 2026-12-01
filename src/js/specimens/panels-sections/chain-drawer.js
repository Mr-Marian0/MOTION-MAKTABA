/** Chain Drawer: a pull-chain hangs by the page edge. Tug it and the links stretch apart, then spring back up link by link, and the drawer slides out; tug again to close. */
import { kit, bars, clamp } from '../_kit.js';
import { tone } from '../_params.js';
import { page, em } from './_pn.js';

export const meta = {
  title: 'Chain Drawer',
  element: 'Drawer',
  trigger: ['Drag', 'Click', 'Keyboard'],
  behavior: ['Draggable', 'Spring-driven', 'Toggle-dependent', 'Cascading'],
  effect: ['Chain-motion', 'Spring-motion', 'Stretching', 'Sliding'],
  purpose: ['Affordance', 'Delight', 'Storytelling'],
  properties: ['Position', 'Spacing'],
  description: 'Like a lamp’s pull-chain, a beaded chain hangs from the top of the page. Pull its handle down (or click it) and the beads stretch apart, the lower ones most; let go and they spring back up one after another with a little bounce, and the drawer slides out from the side. Pull again to close it.',
  params: [
    { key: 'beads', label: 'Beads', group: 'Shape', type: 'range', min: 6, max: 20, step: 1, default: 12 },
    { key: 'spring', label: 'Springiness', group: 'Motion', type: 'range', min: 0.15, max: 0.8, step: 0.05, default: 0.3, live: true },
    tone('#a07a52', 'tone', '--sp-accent', 'Drawer'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.beads);
    k.html(`
      <div class="sp sp-pn sp-chain">
        ${page('Reading room', 'Lamp notes', bars(6))}
        <aside class="sp-chain__drawer"><span class="sp-pn__kick">Light</span><b class="sp-chain__title">Warm, 2700 K</b><span class="sp-chain__text">Dimmed to 60% after sunset.</span></aside>
        <div class="sp-chain__rig">${'<i class="sp-chain__bead"></i>'.repeat(n)}<button type="button" class="sp-chain__pull" aria-expanded="false" aria-label="Light settings"></button></div>
      </div>`);
    const drawer = k.$('.sp-chain__drawer');
    const beads = k.$$('.sp-chain__bead');
    const pull = k.$('.sp-chain__pull');
    let open = false;
    drawer.inert = true;
    gsap.set(drawer, { xPercent: 105 });

    const stretch = (d) => beads.forEach((b, i) => gsap.set(b, { y: d * ((i + 1) / n) }));
    stretch(0);
    gsap.set(pull, { y: 0 });
    const release = () => {
      open = !open;
      pull.setAttribute('aria-expanded', String(open));
      drawer.inert = !open;
      const t = reducedMotion ? 0 : 1;
      // Spring back: bottom beads have farther to go and start a beat later.
      beads.forEach((b, i) => gsap.to(b, { y: 0, duration: 0.9 * t, ease: `elastic.out(1, ${p.spring})`, delay: (i / n) * 0.12 * t, overwrite: true }));
      gsap.to(pull, { y: 0, duration: 0.9 * t, ease: `elastic.out(1, ${p.spring})`, delay: 0.12 * t, overwrite: true });
      gsap.to(drawer, { xPercent: open ? 0 : 105, duration: 0.6 * t, ease: open ? 'back.out(1.4)' : 'power2.in', delay: 0.1 * t });
    };

    let drag = null;
    let skipClick = false;
    k.on(pull, 'pointerdown', (e) => {
      pull.setPointerCapture(e.pointerId);
      drag = { y0: e.clientY, d: 0 };
    });
    k.on(pull, 'pointermove', (e) => {
      if (!drag) return;
      drag.d = clamp(e.clientY - drag.y0, 0, 4 * em(pull));
      stretch(drag.d);
      gsap.set(pull, { y: drag.d });
    });
    const end = () => {
      if (!drag) return;
      const pulled = drag.d > em(pull);
      skipClick = drag.d > 3;
      if (pulled) release();
      else (stretch(0), gsap.to(pull, { y: 0, duration: 0.4, ease: 'back.out(3)' }));
      drag = null;
    };
    k.on(pull, 'pointerup', end);
    k.on(pull, 'pointercancel', end);
    k.on(pull, 'click', () => {
      if (skipClick) return (skipClick = false);
      if (reducedMotion) return release();
      const d = 2.5 * em(pull);
      gsap.timeline()
        .to(beads, { y: (i) => d * ((i + 1) / n), duration: 0.15, ease: 'power2.out' })
        .to(pull, { y: d, duration: 0.15, ease: 'power2.out' }, 0)
        .call(release);
    });

    return () => k.destroy();
  },
};
