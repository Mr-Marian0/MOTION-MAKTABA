/** Glide Sidebar: a paper plane marks the current item and glides to the next one: it banks out, pitches toward where it is going and flares to land. */
import { kit, bars, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Glide Sidebar',
  element: 'Sidebar',
  trigger: ['Click', 'Keyboard', 'Idle'],
  behavior: ['Inertial', 'Direction-aware', 'Looping'],
  effect: ['Gliding', 'Floating', 'Hovering'],
  purpose: ['Orientation', 'Delight'],
  properties: ['Position', 'Rotation'],
  description: 'A folded paper plane points at the current page. Pick another and it glides there on a wide, slow curve, nose pitched toward its destination, and flares level to land. While it waits, it hovers on the air.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Hangar, Flights, Routes, Logbook, Crew, Settings' },
    { key: 'bank', label: 'Curve out', group: 'Motion', type: 'range', min: 0, max: 5, step: 0.25, unit: 'em', default: 2.5, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.5, max: 2.5, step: 0.1, unit: 's', default: 1.2, live: true },
    { key: 'hover', label: 'Hover while idle', group: 'Behavior', type: 'toggle', default: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-gld">
        <nav class="sp-nv__side" aria-label="Specimen sidebar">
          <b>Menu</b>
          <ul>${links(labelsOf(p.labels, ['Hangar', 'Flights', 'Routes', 'Logbook', 'Crew', 'Settings']))}</ul>
          <span class="sp-gld__plane" aria-hidden="true"><svg viewBox="0 0 24 16"><path d="M0 1 24 8 0 15 5 8Z" /><path d="M5 8 24 8 8 11Z" /></svg></span>
        </nav>
        <div class="sp-nv__page"><p class="sp-note sp-note--inline">Pick a page in the sidebar</p>${bars(6)}</div>
      </div>`);
    const plane = k.$('.sp-gld__plane');
    const art = plane.firstElementChild;
    const as = k.$$('.sp-nv__side a');
    const yOf = (a) => a.offsetTop + a.offsetHeight / 2;
    const idle = p.hover && !reducedMotion && gsap.to(art, { y: '-0.25em', rotation: -3, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });

    const pick = chooser(k, as, (i) => {
      const y = yOf(as[i]);
      const from = gsap.getProperty(plane, 'y');
      const dir = Math.sign(y - from);
      const d = Number(p.speed);
      gsap.killTweensOf(plane);
      if (reducedMotion) return gsap.set(plane, { y });
      idle?.pause();
      const em = parseFloat(getComputedStyle(plane).fontSize);
      gsap.timeline({ onComplete: () => idle?.resume() })
        .to(plane, { y, duration: d, ease: 'sine.inOut' }, 0)
        .to(plane, { x: Number(p.bank) * em, duration: d / 2, ease: 'sine.out', yoyo: true, repeat: 1 }, 0) // bank out and back
        .to(plane, { rotation: dir * 28, duration: d * 0.35, ease: 'power2.out' }, 0) // pitch toward the target
        .to(plane, { rotation: -dir * 10, duration: d * 0.4, ease: 'sine.inOut' }, d * 0.55) // flare
        .to(plane, { rotation: 0, duration: 0.6, ease: 'back.out(2)' });
    });
    k.resize(k.$('.sp-nv__side'), () => !gsap.isTweening(plane) && gsap.set(plane, { y: yOf(as[pick.at]) }));

    return () => k.destroy();
  },
};
