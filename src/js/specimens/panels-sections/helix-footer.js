/** Helix Footer: the footer's links are strung along a slowly turning helix, sweeping to the front and round the back in a spiral; hovering the footer stops the spin so you can pick one. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Helix Footer',
  element: 'Footer',
  trigger: ['Load', 'Hover', 'Focus'],
  behavior: ['Auto-rotating', 'Hover-dependent', 'Continuous', 'Pausable'],
  effect: ['Helical-motion', 'Revolving', 'Spiraling'],
  purpose: ['Decoration', 'Navigation', 'Branding'],
  properties: ['Position', 'Scale', 'Depth (z)', 'Opacity'],
  description: 'All the footer links sit on an invisible spiral running across the footer, like beads on a twisted wire. The spiral turns slowly, so each link sweeps up to the front, grows and darkens, then curves round the back, small and faint. Hover or tab into the footer and it eases to a stop.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Shop, Journal, Stores, Careers, Press, Help, Returns, Privacy, Contact' },
    { key: 'period', label: 'Turn time', group: 'Motion', type: 'range', min: 4, max: 30, step: 1, unit: 's', default: 12, live: true },
    { key: 'twist', label: 'Twist', group: 'Shape', type: 'range', min: 0.5, max: 3, step: 0.25, unit: 'turns', default: 1.5, live: true },
    tone('#a07a52', 'tone', '--sp-accent', 'Footer'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const links = String(p.labels || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 12);
    k.html(`
      <div class="sp sp-pn sp-helix">
        ${page('Index', 'Everything else', bars(3))}
        <footer class="sp-helix__foot">
          <i class="sp-helix__axis" aria-hidden="true"></i>
          <nav class="sp-helix__nav" aria-label="Footer">${links.map((l) => `<a href="#" class="sp-helix__link">${esc(l)}</a>`).join('')}</nav>
        </footer>
      </div>`);
    const foot = k.$('.sp-helix__foot');
    const ls = k.$$('.sp-helix__link');
    const st = k.track({ a: 0, rate: 1 });
    const n = ls.length;
    const paint = () => {
      ls.forEach((l, i) => {
        const f = n > 1 ? i / (n - 1) : 0.5;
        const ang = st.a + f * Number(p.twist) * Math.PI * 2;
        const z = Math.cos(ang); // 1 = front
        gsap.set(l, { left: `${6 + f * 88}%`, y: `${Math.sin(ang) * 2.2}em`, scale: 0.65 + (z + 1) * 0.25, autoAlpha: 0.3 + (z + 1) * 0.35, zIndex: Math.round((z + 1) * 50) });
      });
    };
    paint();
    const tick = (_, dt) => {
      st.a += (((dt / 1000) * Math.PI * 2) / Number(p.period)) * st.rate;
      paint();
    };
    if (!reducedMotion) gsap.ticker.add(tick);
    const rate = (v) => gsap.to(st, { rate: v, duration: 0.8, ease: 'power2.out', overwrite: true });
    k.on(foot, 'pointerenter', () => rate(0));
    k.on(foot, 'pointerleave', () => rate(1));
    k.on(foot, 'focusin', () => rate(0));
    k.on(foot, 'focusout', (e) => !foot.contains(e.relatedTarget) && rate(1));

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
