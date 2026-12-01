/** Buzz Button: a bell that breathes gently while idle. Click and it vibrates hard with buzz marks either side; hold it and it keeps buzzing. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { icon } from './_bc.js';

export const meta = {
  title: 'Buzz Button',
  element: 'Icon button',
  trigger: ['Idle', 'Click', 'Long-press', 'Keyboard'],
  behavior: ['Looping', 'Long-press-controlled', 'Randomized', 'Interruptible'],
  effect: ['Vibrating', 'Jittering', 'Breathing'],
  purpose: ['Feedback', 'Focus'],
  properties: ['Position', 'Rotation', 'Scale', 'Opacity'],
  description: 'A notification bell that slowly breathes while nothing happens. Click it and it buzzes like a phone on a table, jittering in tiny random steps with buzz marks flickering beside it. Press and hold to keep it buzzing.',
  params: [
    { key: 'amount', label: 'Strength', group: 'Motion', type: 'range', min: 0.5, max: 5, step: 0.25, unit: 'px', default: 2.5, live: true },
    { key: 'length', label: 'Buzz length', group: 'Motion', type: 'range', min: 0.2, max: 1.5, step: 0.05, unit: 's', default: 0.6, live: true },
    { key: 'breathe', label: 'Breathe when idle', group: 'Behavior', type: 'toggle', default: true },
    tone('#b3412e'),
  ],
};

const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0"/></svg>';

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-bc sp-buzz">
        <div class="sp-buzz__wrap">
          <i class="sp-buzz__marks sp-buzz__marks--l" aria-hidden="true"></i>
          ${icon('Notify', BELL, 'sp-buzz__btn')}
          <i class="sp-buzz__marks sp-buzz__marks--r" aria-hidden="true"></i>
        </div>
        <p class="sp-note">Click · hold to keep buzzing</p>
      </div>`);
    const b = k.$('.sp-buzz__btn');
    const svg = k.$('.sp-buzz__btn svg');
    const marks = k.$$('.sp-buzz__marks');
    const breath = !reducedMotion && p.breathe ? gsap.to(b, { scale: 1.05, duration: 1.6, ease: 'sine.inOut', repeat: -1, yoyo: true }) : null;
    let buzz;
    const start = (forever) => {
      buzz?.kill();
      if (reducedMotion) return;
      const a = Number(p.amount);
      breath?.pause();
      gsap.to(marks, { autoAlpha: 1, duration: 0.1, overwrite: true });
      buzz = gsap.to(svg, {
        x: () => gsap.utils.random(-a, a), y: () => gsap.utils.random(-a, a) * 0.4, rotation: () => gsap.utils.random(-a * 3, a * 3),
        duration: 0.035, ease: 'none', repeat: forever ? -1 : Math.round(Number(p.length) / 0.035), repeatRefresh: true, onComplete: end,
      });
      gsap.to(marks, { scaleY: () => gsap.utils.random(0.6, 1.2), duration: 0.07, repeat: -1, repeatRefresh: true, ease: 'none' });
    };
    function end() {
      buzz?.kill();
      gsap.killTweensOf(marks);
      gsap.to(svg, { x: 0, y: 0, rotation: 0, duration: 0.2 });
      gsap.to(marks, { autoAlpha: 0, duration: 0.2 });
      breath?.resume();
    }
    let hold;
    let wasLong = false; // a long press ends with a click event too; don't buzz again for it
    k.on(b, 'pointerdown', () => ((wasLong = false), (hold = gsap.delayedCall(0.3, () => start(true)))));
    const up = () => {
      if (!hold) return;
      wasLong = hold.progress() === 1;
      hold.kill();
      hold = null;
      if (wasLong) end();
    };
    k.on(b, 'pointerup', up);
    k.on(b, 'pointerleave', up);
    k.on(b, 'click', () => (wasLong ? (wasLong = false) : !buzz?.isActive() && start(false)));

    return () => (hold?.kill(), breath?.kill(), k.destroy());
  },
};
