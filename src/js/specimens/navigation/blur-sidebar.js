/** Blur Sidebar: the highlight streaks between items with real directional motion blur: the faster it moves, the more it smears along its path. */
import { kit, bars, labelsOf, uid } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Blur Sidebar',
  element: 'Sidebar',
  trigger: ['Click', 'Keyboard', 'Hover'],
  behavior: ['Velocity-aware', 'Direction-aware'],
  effect: ['Motion-blur', 'Motion-smear', 'Motion-trail'],
  purpose: ['Orientation', 'Continuity', 'Feedback'],
  properties: ['Position', 'Blur', 'Size'],
  description: 'The highlight behind the current item moves fast, and like a photo of something fast it blurs, but only along the direction it travels and only as much as its speed: sharp when it leaves, a streak at full speed, sharp again as it brakes onto the item. Hovering slides a faint preview the same way.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Dashboard, Races, Drivers, Teams, Tracks, Settings' },
    { key: 'blur', label: 'Blur amount', group: 'Appearance', type: 'range', min: 0, max: 3, step: 0.1, unit: '×', default: 1.4, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.15, max: 1.2, step: 0.05, unit: 's', default: 0.4, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const id = uid('mblur');
    k.html(`
      <div class="sp sp-nv sp-mbl">
        <svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="${id}" x="-20%" y="-150%" width="140%" height="400%"><feGaussianBlur stdDeviation="0 0" /></filter></svg>
        <nav class="sp-nv__side" aria-label="Specimen sidebar">
          <b>Pit wall</b>
          <ul>${links(labelsOf(p.labels, ['Dashboard', 'Races', 'Drivers', 'Teams', 'Tracks', 'Settings']))}</ul>
          <i class="sp-mbl__hl sp-mbl__hl--ghost" aria-hidden="true"></i>
          <i class="sp-mbl__hl" aria-hidden="true" style="filter:url(#${id})"></i>
        </nav>
        <div class="sp-nv__page"><p class="sp-note sp-note--inline">Jump between far-apart items</p>${bars(6)}</div>
      </div>`);
    const hl = k.$('.sp-mbl__hl:not(.sp-mbl__hl--ghost)');
    const ghost = k.$('.sp-mbl__hl--ghost');
    const fe = k.$(`#${id} feGaussianBlur`);
    const as = k.$$('.sp-nv__side a');
    const box = (a) => ({ y: a.offsetTop, height: a.offsetHeight });

    const pick = chooser(k, as, (i) => {
      const t = box(as[i]);
      gsap.killTweensOf(hl);
      if (reducedMotion) return gsap.set(hl, t);
      let last = gsap.getProperty(hl, 'y');
      gsap.to(hl, {
        ...t, duration: Number(p.speed), ease: 'expo.inOut',
        onUpdate() {
          const y = gsap.getProperty(hl, 'y');
          const v = Math.abs(y - last) / Math.max(gsap.ticker.deltaRatio(60), 0.5); // px per 60fps-frame
          last = y;
          fe.setAttribute('stdDeviation', `0 ${(v * 0.35 * Number(p.blur)).toFixed(2)}`); // blur along y only
          gsap.set(hl, { scaleX: 1 - Math.min(v / 400, 0.08) });
        },
        onComplete: () => (fe.setAttribute('stdDeviation', '0 0'), gsap.set(hl, { scaleX: 1 })),
      });
    });
    as.forEach((a) => {
      k.on(a, 'pointerenter', () => !reducedMotion && gsap.to(ghost, { ...box(a), autoAlpha: 1, duration: 0.25, ease: 'power3.out' }));
      k.on(a, 'pointerleave', () => gsap.to(ghost, { autoAlpha: 0, duration: 0.3 }));
    });
    k.resize(k.$('.sp-nv__side'), () => !gsap.isTweening(hl) && gsap.set([hl, ghost], box(as[pick.at])));

    return () => k.destroy();
  },
};
