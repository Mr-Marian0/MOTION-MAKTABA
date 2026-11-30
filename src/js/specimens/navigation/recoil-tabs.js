/** Recoil Tabs: choosing a tab fires it: it kicks back with recoil and rebounds, and an aftershock runs out through the neighbouring tabs and the panel. */
import { kit, esc, labelsOf, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { tabs, chooser } from './_nav.js';

export const meta = {
  title: 'Recoil Tabs',
  element: 'Tabs',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Cascading', 'Event-driven', 'Elastic'],
  effect: ['Recoil-motion', 'Aftershock-motion', 'Rebound-motion'],
  purpose: ['Feedback', 'Delight'],
  properties: ['Position', 'Scale', 'Rotation'],
  description: 'Pick a tab and it fires like a stamp coming down: it kicks back hard, squashes, and rebounds into place. The jolt does not stop there: an aftershock travels outward, jolting each neighbouring tab a little later and a little less, and finally gives the panel a small shudder.',
  params: [
    { key: 'labels', label: 'Tabs', group: 'Content', type: 'text', default: 'Stamp, Ink, Paper, Seal, Wax' },
    { key: 'kick', label: 'Recoil', group: 'Motion', type: 'range', min: 0.2, max: 1.5, step: 0.05, unit: 'em', default: 0.7, live: true },
    { key: 'spread', label: 'Aftershock reach', group: 'Motion', type: 'range', min: 0, max: 1, step: 0.05, default: 0.6, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Stamp', 'Ink', 'Paper', 'Seal', 'Wax']).slice(0, 5);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-rcl">
        <div class="sp-nv__tabs" role="tablist" aria-label="Specimen tabs">${tabs(labels)}</div>
        <section class="sp-nv__sheet" role="tabpanel"><b>${esc(labels[0])}</b>${bars(3)}</section>
      </div>`);
    const tbs = k.$$('.sp-nv__tab');
    const sheet = k.$('.sp-nv__sheet');
    const title = k.$('.sp-nv__sheet b');

    chooser(k, tbs, (i) => {
      title.textContent = labels[i];
      if (reducedMotion) return;
      const kick = Number(p.kick);
      gsap.killTweensOf([...tbs, sheet]);
      gsap.timeline()
        .to(tbs[i], { y: `-${kick}em`, scaleY: 0.8, scaleX: 1.1, duration: 0.07, ease: 'power3.out' }) // recoil
        .to(tbs[i], { y: 0, scaleY: 1, scaleX: 1, duration: 0.7, ease: 'elastic.out(1.1, 0.3)' }); // rebound
      tbs.forEach((t, j) => {
        const dist = Math.abs(j - i);
        if (!dist) return;
        const amt = kick * Number(p.spread) * 0.6 ** dist;
        const side = Math.sign(j - i);
        gsap.timeline({ delay: 0.06 * dist })
          .to(t, { y: `-${amt}em`, x: `${side * amt * 0.5}em`, rotation: side * amt * 6, duration: 0.06, ease: 'power2.out' })
          .to(t, { y: 0, x: 0, rotation: 0, duration: 0.6, ease: 'elastic.out(1, 0.35)' });
      });
      const last = 0.06 * Math.max(i, tbs.length - 1 - i);
      gsap.timeline({ delay: last + 0.04 })
        .to(sheet, { y: `${kick * Number(p.spread) * 0.35}em`, duration: 0.05 })
        .to(sheet, { y: 0, duration: 0.5, ease: 'elastic.out(1, 0.3)' });
    });

    return () => k.destroy();
  },
};
