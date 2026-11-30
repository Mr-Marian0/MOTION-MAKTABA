/** Concertina Breadcrumbs: the middle of a long path is pleated up like a paper concertina; hover and it unfolds pleat by pleat into readable crumbs. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Concertina Breadcrumbs',
  element: 'Breadcrumbs',
  trigger: ['Hover', 'Click', 'Focus'],
  behavior: ['Hover-dependent', 'Cascading', 'Reversible'],
  effect: ['Unfolding', 'Folding', 'Compression'],
  purpose: ['Wayfinding', 'Orientation', 'Hierarchy'],
  properties: ['Rotation', 'Size', 'Depth (z)'],
  description: 'The middle levels of a long path are pleated up between the first and last crumb, like a folded paper concertina showing only its zig-zag edges. Hover or focus the trail and the pleats open one after another, each crumb swinging flat on its own fold; leave and they fold back up.',
  params: [
    { key: 'path', label: 'Path', group: 'Content', type: 'text', default: 'Home, Archive, 1998, Letters, Paris, Draft' },
    { key: 'angle', label: 'Fold angle', group: 'Shape', type: 'range', min: 40, max: 88, step: 2, unit: '°', default: 80, live: true },
    { key: 'stagger', label: 'Stagger', group: 'Motion', type: 'range', min: 0, max: 0.25, step: 0.01, unit: 's', default: 0.07, live: true },
    tone('#a07a52', 'tone', '--sp-accent', 'Paper'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const path = labelsOf(p.path, ['Home', 'Archive', '1998', 'Letters', 'Paris', 'Draft']);
    const mid = path.slice(1, -1);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-cnc">
        <nav aria-label="Breadcrumb">
          <ol class="sp-nv__crumbs">
            <li><a href="#">${esc(path[0])}</a></li>
            ${mid.map((l) => `<li class="sp-cnc__seg"><a href="#" class="sp-cnc__leaf">${esc(l)}</a></li>`).join('')}
            ${path.length > 1 ? `<li><a href="#" aria-current="page">${esc(path.at(-1))}</a></li>` : ''}
          </ol>
        </nav>
        <p class="sp-note">Hover the trail to unfold it</p>
      </div>`);
    const trail = k.$('.sp-nv__crumbs');
    const segs = k.$$('.sp-cnc__seg');
    const leaves = k.$$('.sp-cnc__leaf');
    // All hinged on their left edge so each folded pleat stays in its slot; alternate fold directions make the zig-zag.
    const fold = (i) => ({ rotationY: (i % 2 ? -1 : 1) * Number(p.angle), transformOrigin: '0% 50%' });
    leaves.forEach((l, i) => gsap.set(l, { ...fold(i), transformPerspective: 300 }));
    gsap.set(segs, { width: '0.55em' });
    leaves.forEach((l) => (l.tabIndex = -1));
    let open = false;

    const set = (v) => {
      if (v === open || !mid.length) return;
      open = v;
      leaves.forEach((l) => (l.tabIndex = v ? 0 : -1));
      const d = reducedMotion ? 0 : 1;
      const each = Number(p.stagger) * d;
      gsap.killTweensOf([...segs, ...leaves]);
      if (v) {
        gsap.to(segs, { width: 'auto', duration: 0.55 * d, ease: 'power3.out', stagger: each });
        gsap.to(leaves, { rotationY: 0, duration: 0.7 * d, ease: 'back.out(1.6)', stagger: each });
      } else {
        gsap.to(leaves, { rotationY: (i) => fold(i).rotationY, duration: 0.4 * d, ease: 'power2.in', stagger: { each: each * 0.6, from: 'end' } });
        gsap.to(segs, { width: '0.55em', duration: 0.4 * d, ease: 'power2.in', stagger: { each: each * 0.6, from: 'end' } });
      }
    };
    k.on(trail, 'pointerenter', () => set(true));
    k.on(trail, 'pointerleave', () => !trail.contains(document.activeElement) && set(false));
    k.on(trail, 'focusin', () => set(true));
    k.on(trail, 'focusout', (e) => !trail.contains(e.relatedTarget) && set(false));
    k.on(trail, 'click', (e) => (e.preventDefault(), e.target.closest('a') && !open && set(true)));

    return () => k.destroy();
  },
};
