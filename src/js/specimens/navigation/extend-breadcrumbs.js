/** Extend Breadcrumbs: a long path is folded into "…"; hover or press it and the hidden crumbs extend out one after another, pushing the trail longer. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { noJump } from './_nav.js';

export const meta = {
  title: 'Extend Breadcrumbs',
  element: 'Breadcrumbs',
  trigger: ['Hover', 'Click', 'Focus'],
  behavior: ['Hover-dependent', 'Sequential', 'Reversible'],
  effect: ['Extending', 'Scaling', 'Retracting'],
  purpose: ['Wayfinding', 'Orientation'],
  properties: ['Size', 'Layout', 'Opacity'],
  description: 'A deep path shows only its ends with "…" between them. Hover the trail (or press "…") and the hidden crumbs extend out of the gap one by one, each pushing the rest of the trail along; leave and they retract back in.',
  params: [
    { key: 'path', label: 'Path', group: 'Content', type: 'text', default: 'Home, Studio, Projects, 2026, Motion, Navbar' },
    { key: 'stagger', label: 'Stagger', group: 'Motion', type: 'range', min: 0, max: 0.3, step: 0.01, unit: 's', default: 0.09, live: true },
    tone('#a07a52'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const path = labelsOf(p.path, ['Home', 'Studio', 'Projects', '2026', 'Motion', 'Navbar']);
    const mid = path.slice(1, -1);
    const sep = '<span class="sp-nv__sep" aria-hidden="true">/</span>';
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-ext">
        <nav aria-label="Breadcrumb">
          <ol class="sp-nv__crumbs">
            <li><a href="#">${esc(path[0])}</a></li>
            <li class="sp-ext__more">${sep}<button type="button" class="sp-nv__plain sp-ext__dots" aria-expanded="false" aria-label="Show ${mid.length} hidden levels">…</button></li>
            ${mid.map((l) => `<li class="sp-ext__seg">${sep}<a href="#">${esc(l)}</a></li>`).join('')}
            ${path.length > 1 ? `<li>${sep}<a href="#" aria-current="page">${esc(path.at(-1))}</a></li>` : ''}
          </ol>
        </nav>
        <p class="sp-note">Hover the trail · or press “…”</p>
      </div>`);
    const trail = k.$('.sp-nv__crumbs');
    const more = k.$('.sp-ext__more');
    const dots = k.$('.sp-ext__dots');
    const segs = k.$$('.sp-ext__seg');
    noJump(k);
    gsap.set(segs, { width: 0, autoAlpha: 0 });
    if (!mid.length) more.hidden = true;
    let open = false;

    const set = (v) => {
      if (v === open || !mid.length) return;
      open = v;
      dots.setAttribute('aria-expanded', String(v));
      const d = reducedMotion ? 0 : 1;
      const each = Number(p.stagger) * d;
      gsap.killTweensOf([more, ...segs]);
      if (v) {
        gsap.to(more, { width: 0, autoAlpha: 0, duration: 0.25 * d, ease: 'power2.in' });
        gsap.to(segs, { width: 'auto', autoAlpha: 1, duration: 0.5 * d, ease: 'expo.out', stagger: each, delay: 0.1 * d });
        segs.forEach((s, i) => gsap.fromTo(s.lastChild, { scaleX: 0.3 }, { scaleX: 1, duration: 0.7 * d, ease: 'back.out(2.2)', delay: 0.1 * d + i * each }));
      } else {
        gsap.to(segs, { width: 0, autoAlpha: 0, duration: 0.3 * d, ease: 'power3.in', stagger: { each: each * 0.6, from: 'end' } });
        gsap.to(more, { width: 'auto', autoAlpha: 1, duration: 0.4 * d, ease: 'back.out(2)', delay: (0.2 + each * mid.length * 0.6) * d });
      }
    };
    k.on(trail, 'pointerenter', () => set(true));
    k.on(trail, 'pointerleave', () => !trail.contains(document.activeElement) && set(false));
    k.on(dots, 'click', () => set(!open));
    k.on(trail, 'focusout', (e) => !trail.contains(e.relatedTarget) && set(false));

    return () => k.destroy();
  },
};
