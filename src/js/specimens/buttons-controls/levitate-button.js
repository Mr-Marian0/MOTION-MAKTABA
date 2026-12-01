/** Levitate Button: hovering lifts the button off its shadow and it hangs in the air, drifting softly; leaving sets it down with a small bump. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Levitate Button',
  element: 'Primary button',
  trigger: ['Hover', 'Focus', 'Click'],
  behavior: ['Hover-dependent', 'Suspended', 'Looping', 'Interruptible'],
  effect: ['Levitation', 'Hovering', 'Squashing'],
  purpose: ['Affordance', 'Focus', 'Delight'],
  properties: ['Position', 'Shadow', 'Rotation', 'Blur'],
  description: 'Hover and the button rises off the page while its shadow shrinks and blurs below it, then it hangs there, drifting and tilting gently. Click to give it a little push higher. Move away and it settles down with a soft bump.',
  params: [
    { key: 'label', label: 'Label', group: 'Content', type: 'text', default: 'Take off' },
    { key: 'height', label: 'Height', group: 'Motion', type: 'range', min: 0.4, max: 2.4, step: 0.1, unit: 'em', default: 1.2, live: true },
    { key: 'drift', label: 'Drift', group: 'Motion', type: 'range', min: 0, max: 0.6, step: 0.05, unit: 'em', default: 0.25, live: true },
    tone('#2f4a6b'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const text = labelsOf(p.label, ['Take off'])[0];
    k.html(`<div class="sp sp-bc sp-lev"><div class="sp-lev__wrap">${btn(text, 'sp-lev__btn')}<i class="sp-lev__shadow" aria-hidden="true"></i></div><p class="sp-note">Hover · click</p></div>`);
    const b = k.$('.sp-lev__btn');
    const sh = k.$('.sp-lev__shadow');
    let floating;
    const up = () => {
      floating?.kill();
      if (reducedMotion) return gsap.set(b, { y: `-${p.height}em` });
      const h = Number(p.height);
      const dr = Number(p.drift);
      gsap.to(sh, { scale: 0.65, opacity: 0.35, filter: 'blur(3px)', duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
      floating = gsap.timeline()
        .to(b, { y: `-${h}em`, duration: 0.6, ease: 'power3.out' })
        .add(gsap.to(b, { y: `-${h + dr}em`, rotation: 1.2, duration: 1.3, ease: 'sine.inOut', repeat: -1, yoyo: true }));
    };
    const down = () => {
      floating?.kill();
      gsap.to(sh, { scale: 1, opacity: 0.6, filter: 'blur(0px)', duration: 0.4, ease: 'power2.in', overwrite: 'auto' });
      if (reducedMotion) return gsap.set(b, { y: 0 });
      gsap.timeline()
        .to(b, { y: 0, rotation: 0, duration: 0.35, ease: 'power2.in', overwrite: 'auto' })
        .to(b, { scaleY: 0.9, scaleX: 1.05, duration: 0.08, transformOrigin: '50% 100%' })
        .to(b, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    };
    k.on(b, 'pointerenter', up);
    k.on(b, 'focus', up);
    k.on(b, 'pointerleave', down);
    k.on(b, 'blur', down);
    k.on(b, 'click', () => {
      if (reducedMotion) return;
      floating?.kill();
      floating = gsap.timeline({ onComplete: up })
        .to(b, { y: `-${Number(p.height) + 0.8}em`, duration: 0.18, ease: 'power2.out' })
        .to(b, { y: `-${p.height}em`, duration: 0.8, ease: 'elastic.out(1, 0.5)' });
    });

    return () => (floating?.kill(), k.destroy());
  },
};
