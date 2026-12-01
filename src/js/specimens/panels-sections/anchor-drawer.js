/** Anchor Drawer: the drawer is lowered on a rope from the top of the page, swinging as it comes down and settling; closing winches it back up. */
import { kit, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Anchor Drawer',
  element: 'Drawer',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Suspended', 'Gravity-driven', 'Reversible'],
  effect: ['Descending', 'Swinging', 'Damped-oscillation'],
  purpose: ['Delight', 'Storytelling', 'Focus'],
  properties: ['Position', 'Rotation'],
  description: 'A notice drawer that hangs from a rope tied to the top of the page. Open it and it is lowered quickly, then the rope catches: it swings from side to side on the rope, smaller each time, and settles. Closing winches it straight back up out of sight.',
  params: [
    { key: 'swing', label: 'Swing', group: 'Motion', type: 'range', min: 0, max: 20, step: 1, unit: '°', default: 10, live: true },
    { key: 'drop', label: 'Lower time', group: 'Motion', type: 'range', min: 0.3, max: 1.6, step: 0.05, unit: 's', default: 0.7, live: true },
    tone('#3e2c1f', 'tone', '--sp-accent', 'Drawer'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-anc">
        ${page('Harbour', 'Today’s sailings', bars(6))}
        <div class="sp-anc__rig">
          <i class="sp-anc__rope" aria-hidden="true"></i>
          <aside class="sp-anc__drawer"><i class="sp-anc__ring" aria-hidden="true"></i><span class="sp-pn__kick">Notice</span><b class="sp-anc__title">Storm delays</b><span class="sp-anc__text">The 14:00 ferry leaves at 15:30.</span></aside>
        </div>
        <button type="button" class="sp-pn__btn sp-pn__corner sp-anc__btn" aria-expanded="false">Notices</button>
      </div>`);
    const rig = k.$('.sp-anc__rig');
    const drawer = k.$('.sp-anc__drawer');
    const up = { yPercent: -110, rotation: 0 };
    gsap.set(rig, up);
    let tl;

    toggle(k, k.$('.sp-anc__btn'), (open) => {
      tl?.kill();
      if (reducedMotion) return gsap.set(rig, open ? { yPercent: 0 } : up);
      const s = Number(p.swing);
      const t = Number(p.drop);
      tl = gsap.timeline();
      if (open)
        tl.to(rig, { yPercent: 0, duration: t, ease: 'power2.in' })
          .to(rig, { yPercent: -2, duration: 0.12, ease: 'power1.out' }) // the rope catches
          .to(rig, { yPercent: 0, duration: 0.2, ease: 'power1.in' })
          .fromTo(rig, { rotation: s }, { rotation: 0, duration: 2.2, ease: 'elastic.out(1, 0.2)' }, t * 0.85);
      else tl.to(rig, { ...up, duration: t * 0.8, ease: 'power2.inOut' });
    }, drawer);

    return () => (tl?.kill(), k.destroy());
  },
};
