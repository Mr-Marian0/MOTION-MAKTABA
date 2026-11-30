/** Holo Tabs: the active tab is a holographic foil sticker: its colours shift and it tilts as the pointer moves, and a glint sweeps over it when chosen. */
import { kit, esc, labelsOf, bars } from '../_kit.js';
import { tabs, chooser } from './_nav.js';

export const meta = {
  title: 'Holo Tabs',
  element: 'Tabs',
  trigger: ['Cursor move', 'Click', 'Keyboard', 'Idle'],
  behavior: ['Pointer-tracking', 'Looping', 'State-dependent'],
  effect: ['Holographic-motion', 'Iridescent-motion', 'Light-effect'],
  purpose: ['Focus', 'Delight', 'Branding'],
  properties: ['Color', 'Rotation'],
  description: 'The active tab is printed on holographic foil. Move the pointer over the tabs and the foil tilts toward it while its rainbow sheen slides across, as light catching a real hologram would; left alone, the colours drift slowly. Choosing a tab sends a bright glint sweeping across the new foil.',
  params: [
    { key: 'labels', label: 'Tabs', group: 'Content', type: 'text', default: 'Common, Rare, Holo, Secret' },
    { key: 'tilt', label: 'Tilt', group: 'Motion', type: 'range', min: 0, max: 25, step: 1, unit: '°', default: 12, live: true },
    { key: 'vivid', label: 'Colour strength', group: 'Appearance', type: 'range', min: 0.2, max: 1, step: 0.05, default: 0.6, css: '--sp-vivid' },
    { key: 'drift', label: 'Idle drift', group: 'Behavior', type: 'toggle', default: true },
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['Common', 'Rare', 'Holo', 'Secret']).slice(0, 5);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-holo">
        <div class="sp-nv__tabs" role="tablist" aria-label="Specimen tabs">${tabs(labels)}</div>
        <section class="sp-nv__sheet" role="tabpanel"><b>${esc(labels[0])}</b>${bars(3)}</section>
      </div>`);
    const list = k.$('.sp-nv__tabs');
    const tbs = k.$$('.sp-nv__tab');
    const title = k.$('.sp-nv__sheet b');
    const s = k.track({ px: 50, py: 50, drift: 0 });
    const paint = () => {
      list.style.setProperty('--hx', `${(s.px + s.drift) % 200}%`);
      list.style.setProperty('--hy', `${s.py}%`);
    };
    if (p.drift && !reducedMotion) gsap.to(s, { drift: 100, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: paint });
    paint();

    const pick = chooser(k, tbs, (i, prev) => {
      title.textContent = labels[i];
      gsap.to(tbs[prev], { rotationX: 0, rotationY: 0, duration: 0.4 });
      if (!reducedMotion) gsap.fromTo(tbs[i], { '--glint': '-60%' }, { '--glint': '160%', duration: 0.8, ease: 'power2.inOut' });
    });
    k.on(list, 'pointermove', (e) => {
      const r = list.getBoundingClientRect();
      const u = (e.clientX - r.left) / r.width;
      const v = (e.clientY - r.top) / r.height;
      gsap.to(s, { px: u * 100, py: v * 100, duration: 0.4, ease: 'power2.out', onUpdate: paint, overwrite: 'auto' });
      if (reducedMotion) return;
      const t = tbs[pick.at].getBoundingClientRect();
      const tu = Math.max(-1, Math.min(1, ((e.clientX - t.left) / t.width) * 2 - 1));
      const tv = Math.max(-1, Math.min(1, ((e.clientY - t.top) / t.height) * 2 - 1));
      gsap.to(tbs[pick.at], { rotationY: tu * Number(p.tilt), rotationX: -tv * Number(p.tilt), transformPerspective: 400, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
    });
    k.on(list, 'pointerleave', () => gsap.to(tbs[pick.at], { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' }));

    return () => k.destroy();
  },
};
