/** Strobe Sidebar: the sidebar sweeps in like a subject under a strobe light, leaving freeze-frame outlines at regular moments along its path that fade away one by one. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Strobe Sidebar',
  element: 'Sidebar panel',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Time-driven', 'Discrete', 'Reversible'],
  effect: ['Afterimage-motion', 'Echo-motion', 'Sliding'],
  purpose: ['Delight', 'Continuity', 'Branding'],
  properties: ['Position', 'Opacity', 'Border'],
  description: 'Open the menu and the sidebar sweeps in as if lit by a strobe: at regular beats along the way it leaves an outline of itself frozen in place, like a multi-exposure photo. The outlines, spaced wide where it moved fast and close where it slowed, fade out one by one after it arrives.',
  params: [
    { key: 'flashes', label: 'Flashes', group: 'Appearance', type: 'range', min: 2, max: 10, step: 1, default: 6 },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.6, step: 0.05, unit: 's', default: 0.7, live: true },
    { key: 'fade', label: 'Fade time', group: 'Motion', type: 'range', min: 0.3, max: 3, step: 0.1, unit: 's', default: 1.2, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Sidebar'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.flashes);
    k.html(`
      <div class="sp sp-pn sp-strobe">
        ${page('Gallery', 'Long exposure', bars(6))}
        ${'<i class="sp-strobe__ghost" aria-hidden="true"></i>'.repeat(n)}
        <aside class="sp-strobe__side"><nav aria-label="Rooms">${['Rooms', 'Prints', 'Artists', 'Visit'].map((l) => `<a href="#">${esc(l)}</a>`).join('')}</nav></aside>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-strobe__btn" aria-expanded="false">Menu</button>
      </div>`);
    const side = k.$('.sp-strobe__side');
    const ghosts = k.$$('.sp-strobe__ghost');
    gsap.set(side, { xPercent: -105 });
    let tl;

    toggle(k, k.$('.sp-strobe__btn'), (open) => {
      tl?.kill();
      gsap.killTweensOf(ghosts);
      gsap.set(ghosts, { autoAlpha: 0 });
      if (reducedMotion) return gsap.set(side, { xPercent: open ? 0 : -105 });
      const t = Number(p.speed);
      tl = gsap.timeline().to(side, { xPercent: open ? 0 : -105, duration: t, ease: open ? 'power3.out' : 'power3.in' });
      // Flash at evenly spaced moments: drop a frozen outline where the sidebar is right then.
      ghosts.forEach((g, i) => {
        const at = (t * (i + 0.5)) / n;
        tl.call(() => {
          gsap.set(g, { xPercent: gsap.getProperty(side, 'xPercent'), autoAlpha: 0.7 });
          gsap.to(g, { autoAlpha: 0, duration: Number(p.fade), delay: (n - i) * 0.08, ease: 'power1.in' });
        }, null, at);
      });
    }, side);

    return () => (tl?.kill(), k.destroy());
  },
};
