/** Wrap Button: the button is a parcel tied with paper bands. Hover loosens them; click unwraps them one by one, then they wrap back on. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Wrap Button',
  element: 'Primary button',
  trigger: ['Hover', 'Click', 'Keyboard'],
  behavior: ['Sequential', 'Staggered', 'Temporary', 'Reversible'],
  effect: ['Unwrapping', 'Wrapping', 'Swinging'],
  purpose: ['Delight', 'Feedback', 'Storytelling'],
  properties: ['Rotation', 'Scale', 'Position'],
  description: 'Three kraft bands are wrapped around the button like a parcel. Hover and they loosen and swing a little. Click and they peel off one after another, the label changes, and after a moment they wrap back on.',
  params: [
    { key: 'labels', label: 'Labels', group: 'Content', type: 'text', default: 'Open gift, Enjoy!' },
    { key: 'hold', label: 'Stay open', group: 'Behavior', type: 'range', min: 0.5, max: 4, step: 0.25, unit: 's', default: 1.6, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 1.4, step: 0.05, unit: 's', default: 0.6, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const [a, b] = labelsOf(p.labels, ['Open gift', 'Enjoy!']).concat('Enjoy!');
    const bands = [-14, 8, 72].map((r) => `<i class="sp-wrap__band" style="--r:${r}deg" aria-hidden="true"></i>`).join('');
    k.html(`<div class="sp sp-bc sp-wrap">${btn(a, 'sp-wrap__btn', bands)}<p class="sp-note">Hover · click</p></div>`);
    const el = k.$('.sp-wrap__btn');
    const txt = k.$('.sp-bc__txt');
    const bs = k.$$('.sp-wrap__band');
    let busy = null;

    k.on(el, 'pointerenter', () => !busy && !reducedMotion && gsap.to(bs, { scaleY: 1.4, rotation: '+=4', duration: 0.5, ease: 'elastic.out(1, 0.4)', stagger: 0.05 }));
    k.on(el, 'pointerleave', () => !busy && gsap.to(bs, { scaleY: 1, rotation: 0, duration: 0.4, ease: 'power2.out' }));
    k.on(el, 'click', () => {
      if (busy) return;
      const t = reducedMotion ? 0 : Number(p.speed);
      busy = gsap.timeline({ onComplete: () => (busy = null) })
        .to(bs, { scaleX: 0, rotationX: 80, autoAlpha: 0, duration: t, ease: 'power2.in', stagger: { each: t * 0.35, from: 'end' } })
        .call(() => (txt.textContent = b))
        .fromTo(txt, { scale: 0.7 }, { scale: 1, duration: t, ease: 'back.out(3)' })
        .call(() => (txt.textContent = a), null, `+=${Number(p.hold)}`)
        .to(bs, { scaleX: 1, scaleY: 1, rotation: 0, rotationX: 0, autoAlpha: 1, duration: t, ease: 'power3.out', stagger: t * 0.3 });
    });

    return () => k.destroy();
  },
};
