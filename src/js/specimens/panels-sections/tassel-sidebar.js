/** Tassel Sidebar: the sidebar slides in and stops sharply, but the bookmark tassels hanging from its sections keep going: they trail behind on the way in, swing past and wobble to rest. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Tassel Sidebar',
  element: 'Sidebar panel',
  trigger: ['Click', 'Keyboard', 'Hover'],
  behavior: ['Toggle-dependent', 'Trailing', 'Elastic', 'Staggered'],
  effect: ['Follow-through', 'Secondary-motion', 'Swinging', 'Hair-motion'],
  purpose: ['Delight', 'Continuity', 'Storytelling'],
  properties: ['Rotation', 'Position'],
  description: 'A library sidebar with a fabric bookmark tassel hanging from each section. The panel slides in fast and stops dead, but the tassels lag behind it, swing past when it stops and wobble back to hanging straight, each a moment after the one above. Hovering a section flicks its tassel.',
  params: [
    { key: 'labels', label: 'Sections', group: 'Content', type: 'text', default: 'Fiction, Poetry, History, Science, Maps' },
    { key: 'lag', label: 'Lag', group: 'Motion', type: 'range', min: 10, max: 60, step: 1, unit: '°', default: 35, live: true },
    { key: 'wobble', label: 'Wobble', group: 'Motion', type: 'range', min: 0.1, max: 0.6, step: 0.05, default: 0.22, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Tassels'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const items = String(p.labels || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 7);
    k.html(`
      <div class="sp sp-pn sp-tas">
        ${page('Library', 'Reading list', bars(6))}
        <aside class="sp-tas__side"><nav aria-label="Shelves">${items.map((t) => `<a href="#" class="sp-tas__link">${esc(t)}<i class="sp-tas__tassel" aria-hidden="true"></i></a>`).join('')}</nav></aside>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-tas__btn" aria-expanded="false">Shelves</button>
      </div>`);
    const side = k.$('.sp-tas__side');
    const tassels = k.$$('.sp-tas__tassel');
    gsap.set(side, { xPercent: -102 });
    let tl;

    toggle(k, k.$('.sp-tas__btn'), (open) => {
      tl?.kill();
      if (reducedMotion) return gsap.set(side, { xPercent: open ? 0 : -102 });
      const lag = Number(p.lag) * (open ? -1 : 1); // trailing: they lean back against the motion
      tl = gsap.timeline()
        .to(side, { xPercent: open ? 0 : -102, duration: 0.4, ease: 'power4.out' })
        .to(tassels, { rotation: lag, duration: 0.15, ease: 'power2.out', stagger: 0.02 }, 0)
        .to(tassels, { rotation: 0, duration: 1.6, ease: `elastic.out(1.2, ${p.wobble})`, stagger: 0.05 }, 0.3);
    }, side);
    k.$$('.sp-tas__link').forEach((l, i) =>
      k.on(l, 'pointerenter', () => !reducedMotion && gsap.fromTo(tassels[i], { rotation: 18 }, { rotation: 0, duration: 1.2, ease: `elastic.out(1, ${p.wobble})`, overwrite: true }))
    );

    return () => (tl?.kill(), k.destroy());
  },
};
