/** Merge Sidebar: the menu dot splits into separate link chips that fly into a column, then close their gaps and merge into one solid sidebar. Closing splits them apart and implodes them back into the dot. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { page, toggle } from './_pn.js';

export const meta = {
  title: 'Merge Sidebar',
  element: 'Sidebar panel',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Staggered', 'Reversible'],
  effect: ['Merging', 'Reconstructing', 'Imploding', 'Splitting'],
  purpose: ['Continuity', 'Navigation', 'Delight'],
  properties: ['Position', 'Spacing', 'Radius', 'Scale'],
  description: 'Closed, the menu is a single dot. Open it and the dot bursts into separate rounded link chips that fly into a column; then the gaps between them close and their corners square off until they fuse into one solid sidebar. Closing splits the panel back into chips that implode into the dot.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Home, Projects, Team, Billing, Settings' },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.4, step: 0.05, unit: 's', default: 0.6, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Sidebar'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = String(p.labels || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 7);
    k.html(`
      <div class="sp sp-pn sp-mrg">
        ${page('Workspace', 'Overview', bars(6))}
        <button type="button" class="sp-mrg__dot" aria-expanded="false" aria-label="Menu"><i></i><i></i><i></i></button>
        <nav class="sp-mrg__side" aria-label="Main">${labels.map((l) => `<a href="#" class="sp-mrg__chip">${esc(l)}</a>`).join('')}</nav>
      </div>`);
    const dot = k.$('.sp-mrg__dot');
    const side = k.$('.sp-mrg__side');
    const chips = k.$$('.sp-mrg__chip');
    const fromDot = (c) => {
      const a = dot.getBoundingClientRect();
      const b = c.getBoundingClientRect();
      return { x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2) };
    };
    gsap.set(chips, { autoAlpha: 0 });
    let tl;

    toggle(k, dot, (open) => {
      const t = reducedMotion ? 0 : Number(p.speed);
      tl?.kill();
      tl = gsap.timeline();
      if (open) {
        side.classList.remove('is-merged');
        gsap.set(side, { rowGap: '0.7em', paddingBlock: '0em' });
        gsap.set(chips, { borderRadius: '1.4em', x: 0, y: 0 });
        const offs = chips.map(fromDot);
        tl.to(dot, { scale: 1.3, duration: t * 0.2, ease: 'power2.out' })
          .to(dot, { scale: 1, duration: t * 0.3, ease: 'back.out(3)' })
          .fromTo(chips, { x: (i) => offs[i].x, y: (i) => offs[i].y, scale: 0.2, autoAlpha: 1 }, { x: 0, y: 0, scale: 1, duration: t, ease: 'back.out(1.4)', stagger: t * 0.08 }, '<')
          .to(side, { rowGap: '0em', paddingBlock: '1.2em', duration: t * 0.6, ease: 'power3.inOut' })
          .to(chips, { borderRadius: '0em', duration: t * 0.6, ease: 'power3.inOut' }, '<')
          .call(() => side.classList.add('is-merged'));
      } else {
        side.classList.remove('is-merged');
        tl.to(side, { rowGap: '0.7em', paddingBlock: '0em', duration: t * 0.5, ease: 'power2.out' })
          .to(chips, { borderRadius: '1.4em', duration: t * 0.5, ease: 'power2.out' }, '<')
          .add(() => {
            const offs = chips.map((c) => {
              const o = fromDot(c);
              return { x: o.x + gsap.getProperty(c, 'x'), y: o.y + gsap.getProperty(c, 'y') };
            });
            gsap.to(chips, { x: (i) => offs[i].x, y: (i) => offs[i].y, scale: 0.15, autoAlpha: 0, duration: t * 0.8, ease: 'power3.in', stagger: { each: t * 0.05, from: 'end' } });
          })
          .fromTo(dot, { scale: 1.35 }, { scale: 1, duration: t * 0.4, ease: 'back.out(2.5)' }, `+=${t * 0.8}`);
      }
    }, side);

    return () => (tl?.kill(), k.destroy());
  },
};
