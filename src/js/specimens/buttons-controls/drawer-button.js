/** Drawer Button: the button is a drawer front. Hover slides it open a crack to show what's inside; click slams it shut with a rattle. */
import { kit, esc, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Drawer Button',
  element: 'Primary button',
  trigger: ['Hover', 'Focus', 'Click', 'Keyboard'],
  behavior: ['Hover-dependent', 'Reversible', 'Interruptible'],
  effect: ['Sliding', 'Recoiling', 'Shaking'],
  purpose: ['Affordance', 'Feedback', 'Storytelling'],
  properties: ['Position', 'Size', 'Shadow'],
  description: 'The button is the front of a desk drawer. Hover and it slides out toward you, showing the papers filed inside. Click and it slams shut, rattles, and the label on the front changes.',
  params: [
    { key: 'labels', label: 'Labels', group: 'Content', type: 'text', default: 'File it, Filed' },
    { key: 'inside', label: 'Inside text', group: 'Content', type: 'text', default: 'Invoices · 2026' },
    { key: 'open', label: 'Slide out', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.1, unit: 'em', default: 1.1, live: true },
    tone('#3e2c1f'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const labels = labelsOf(p.labels, ['File it', 'Filed']);
    k.html(`
      <div class="sp sp-bc sp-drawer">
        <div class="sp-drawer__cab">
          <span class="sp-drawer__inside" aria-hidden="true"><i></i><i></i><i></i><em>${esc(p.inside)}</em></span>
          <button type="button" class="sp-drawer__front"><i class="sp-drawer__handle" aria-hidden="true"></i><span class="sp-drawer__txt">${esc(labels[0])}</span></button>
        </div>
        <p class="sp-note">Hover · click</p>
      </div>`);
    const front = k.$('.sp-drawer__front');
    const txt = k.$('.sp-drawer__txt');
    const d = (t) => (reducedMotion ? 0 : t);
    let i = 0;
    const out = () => gsap.to(front, { y: `${p.open}em`, scale: 1.04, duration: d(0.45), ease: 'power3.out', overwrite: 'auto' });
    const shut = () => gsap.to(front, { y: 0, scale: 1, duration: d(0.4), ease: 'power2.inOut', overwrite: 'auto' });

    k.on(front, 'pointerenter', out);
    k.on(front, 'focus', out);
    k.on(front, 'pointerleave', shut);
    k.on(front, 'blur', shut);
    k.on(front, 'click', () => {
      i = (i + 1) % labels.length;
      txt.textContent = labels[i];
      if (reducedMotion) return gsap.set(front, { y: 0, scale: 1 });
      gsap.timeline()
        .to(front, { y: 0, scale: 1, duration: 0.14, ease: 'power4.in', overwrite: 'auto' })
        .to(front, { keyframes: { x: [-3, 3, -2, 2, -1, 0], rotation: [-1, 1, -0.5, 0] }, duration: 0.4, ease: 'none' })
        .to(front, { y: `${p.open * 0.5}em`, duration: 0.5, ease: 'power2.out' }, '+=0.25');
    });

    return () => k.destroy();
  },
};
