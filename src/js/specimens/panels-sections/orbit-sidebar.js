/** Orbit Sidebar: collapsed, the menu icons circle the avatar like moons. Expanding pulls them out of orbit into a labelled column; collapsing sends them back to circling. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Orbit Sidebar',
  element: 'Sidebar panel',
  trigger: ['Load', 'Click', 'Keyboard'],
  behavior: ['Orbiting', 'Toggle-dependent', 'Continuous', 'Reversible'],
  effect: ['Revolving', 'Circular-motion', 'Orbiting'],
  purpose: ['Navigation', 'Delight', 'Branding'],
  properties: ['Position', 'Opacity', 'Size'],
  description: 'When the sidebar is collapsed its menu icons revolve slowly around the profile picture like little moons. Expand it and each one breaks orbit and slides into a column with its label beside it; collapse it and they drift back into their circle and keep going round.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Home, Search, Inbox, Saved, Settings' },
    { key: 'period', label: 'Orbit time', group: 'Motion', type: 'range', min: 3, max: 20, step: 0.5, unit: 's', default: 9, live: true },
    { key: 'speed', label: 'Expand time', group: 'Motion', type: 'range', min: 0.3, max: 1.5, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Sidebar'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const links = String(p.labels || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 7);
    k.html(`
      <div class="sp sp-pn sp-orb">
        ${page('Profile', 'Ada Ruiz', bars(6))}
        <aside class="sp-orb__side">
          <button type="button" class="sp-orb__me" aria-expanded="false" aria-label="Menu">AR</button>
          <nav class="sp-orb__nav" aria-label="Main">${links.map((l) => `<a href="#" class="sp-orb__link"><b aria-hidden="true">${esc(l[0])}</b><span>${esc(l)}</span></a>`).join('')}</nav>
        </aside>
      </div>`);
    const side = k.$('.sp-orb__side');
    const ls = k.$$('.sp-orb__link');
    const labels = k.$$('.sp-orb__link span');
    const st = k.track({ m: 0, a: 0 }); // m: 0 orbit, 1 column; a: orbit angle
    const n = ls.length;
    const paint = () => {
      ls.forEach((l, i) => {
        const ang = st.a + (i / n) * Math.PI * 2;
        const ox = 2.6 + Math.cos(ang) * 2.4; // orbit around the avatar center (2.6em, 2.6em)
        const oy = 2.6 + Math.sin(ang) * 2.4;
        const cx = 1.2;
        const cy = 6.4 + i * 2.6;
        gsap.set(l, { x: `${ox + (cx - ox) * st.m}em`, y: `${oy + (cy - oy) * st.m}em` });
      });
      gsap.set(labels, { autoAlpha: Math.max(0, st.m * 2 - 1) });
      side.style.width = `${5.2 + st.m * 7.8}em`;
    };
    paint();
    const tick = (_, dt) => {
      if (st.m >= 1) return;
      st.a += ((dt / 1000) * Math.PI * 2) / Number(p.period);
      paint();
    };
    if (!reducedMotion) gsap.ticker.add(tick);

    toggle(k, k.$('.sp-orb__me'), (open) => {
      gsap.to(st, { m: open ? 1 : 0, duration: reducedMotion ? 0 : Number(p.speed), ease: 'power3.inOut', onUpdate: paint, onComplete: paint, overwrite: true });
    }); // no inert: the orbiting icons stay usable while collapsed

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
