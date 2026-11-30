/** Wrap Sidebar: the sidebar is a sheet fixed to a wooden rod. Closing it wraps the sheet around the rod slat by slat; opening unwraps it flat. */
import { kit, bars, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

const N = 6; // slats the sheet bends at

export const meta = {
  title: 'Wrap Sidebar',
  element: 'Sidebar',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Reversible', 'Anchored'],
  effect: ['Wrapping', 'Unwrapping', 'Folding'],
  purpose: ['Navigation', 'Continuity', 'Delight'],
  properties: ['Rotation', 'Depth (z)', 'Layout'],
  description: 'The sidebar is a paper sheet tacked to a wooden rod. Press the rod and the sheet wraps itself around it, one slat after another, showing its kraft back as it curls; the page slides over to use the room. Press again and it unwraps flat.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Overview, Projects, Journal, Shop, Contact' },
    { key: 'turn', label: 'Wrap amount', group: 'Shape', type: 'range', min: 180, max: 540, step: 30, unit: '°', default: 360, live: true },
    { key: 'stagger', label: 'Stagger', group: 'Motion', type: 'range', min: 0, max: 0.2, step: 0.01, unit: 's', default: 0.07, live: true },
    tone('#a07a52', 'tone', '--sp-accent', 'Paper back'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const inner = `<b>Index</b><ul>${links(labelsOf(p.labels, ['Overview', 'Projects', 'Journal', 'Shop', 'Contact']))}</ul>`;
    let slats = '';
    for (let i = N - 1; i >= 0; i--) {
      slats = `<div class="sp-wrp__slat"><div class="sp-wrp__face"><div class="sp-nv__side" style="left:${(-i * 13) / N}em">${inner}</div></div><i class="sp-wrp__back"></i>${slats}</div>`;
    }
    k.html(`
      <div class="sp sp-nv sp-wrp">
        <div class="sp-nv__page"><p class="sp-note sp-note--inline">Press the rod to wrap · again to unwrap</p>${bars(6)}</div>
        <nav class="sp-nv__side sp-wrp__flat" aria-label="Specimen sidebar">${inner}</nav>
        <div class="sp-wrp__roll" aria-hidden="true" inert>${slats}</div>
        <button type="button" class="sp-wrp__rod" aria-expanded="true" aria-label="Wrap the sidebar"></button>
      </div>`);
    const flat = k.$('.sp-wrp__flat');
    const roll = k.$('.sp-wrp__roll');
    const rod = k.$('.sp-wrp__rod');
    const page = k.$('.sp-nv__page');
    const parts = k.$$('.sp-wrp__slat');
    chooser(k, k.$$('.sp-wrp__flat a'), () => {});
    let open = true;
    let tl;

    k.on(rod, 'click', () => {
      open = !open;
      rod.setAttribute('aria-expanded', String(open));
      rod.setAttribute('aria-label', open ? 'Wrap the sidebar' : 'Unwrap the sidebar');
      flat.inert = !open;
      tl?.kill();
      const each = Number(p.stagger);
      tl = gsap.timeline();
      if (!open) {
        tl.set(roll, { visibility: 'visible' }).set(flat, { visibility: 'hidden' })
          .to(parts, { rotationY: -Number(p.turn) / N, duration: 0.8, ease: 'power2.inOut', stagger: each })
          .to(page, { left: '4.2em', duration: 0.7, ease: 'expo.out' }, 0.3);
      } else {
        tl.to(page, { left: '15.4em', duration: 0.5, ease: 'power2.inOut' })
          .to(parts, { rotationY: 0, duration: 0.8, ease: 'power2.inOut', stagger: { each, from: 'end' } }, 0)
          .set(flat, { visibility: 'visible' }).set(roll, { visibility: 'hidden' });      }
      tl.fromTo(rod, { scaleX: 1 }, { scaleX: 1.25, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, 0);
      if (reducedMotion) tl.progress(1);
    });

    return () => k.destroy();
  },
};
