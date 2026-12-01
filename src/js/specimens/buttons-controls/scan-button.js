/** Scan Button: hovering runs a glowing scan line across the button over a faint grid; a click scans fast a few times, then marks it verified. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { btn } from './_bc.js';

export const meta = {
  title: 'Scan Button',
  element: 'Primary button',
  trigger: ['Hover', 'Focus', 'Click', 'Keyboard'],
  behavior: ['Hover-dependent', 'Repeating', 'State-dependent'],
  effect: ['Scanning', 'Sweeping', 'Shimmering'],
  purpose: ['Feedback', 'Affordance', 'Progress'],
  properties: ['Position', 'Opacity', 'Color'],
  description: 'Hover and a faint grid shows on the button while a bright scan line sweeps across it again and again. Click and it scans three times quickly, then turns into a "verified" button. Click again to reset.',
  params: [
    { key: 'labels', label: 'Labels', group: 'Content', type: 'text', default: 'Verify ID, Verified' },
    { key: 'speed', label: 'Sweep time', group: 'Motion', type: 'range', min: 0.4, max: 2.4, step: 0.1, unit: 's', default: 1.1, live: true },
    { key: 'passes', label: 'Click passes', group: 'Behavior', type: 'range', min: 1, max: 5, step: 1, default: 3, live: true },
    tone('#4f6b4a'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const [idle, done] = labelsOf(p.labels, ['Verify ID', 'Verified']).concat('Verified');
    const fx = '<span class="sp-scan__glass" aria-hidden="true"><i class="sp-scan__grid"></i><i class="sp-scan__beam"></i></span>';
    k.html(`<div class="sp sp-bc sp-scan">${btn(idle, 'sp-scan__btn', fx)}<p class="sp-note">Hover · click</p></div>`);
    const b = k.$('.sp-scan__btn');
    const txt = k.$('.sp-bc__txt');
    const grid = k.$('.sp-scan__grid');
    const beam = k.$('.sp-scan__beam');
    let loop;
    let busy = false;
    const sweep = (d, repeat) => gsap.fromTo(beam, { left: '-10%', autoAlpha: 1 }, { left: '105%', duration: d, ease: 'power1.inOut', repeat, repeatDelay: d * 0.25 });
    const start = () => {
      if (reducedMotion || busy) return;
      gsap.to(grid, { autoAlpha: 1, duration: 0.3 });
      loop?.kill();
      loop = sweep(Number(p.speed), -1);
    };
    const stop = () => {
      if (busy) return;
      loop?.kill();
      gsap.to([grid, beam], { autoAlpha: 0, duration: 0.3 });
    };
    k.on(b, 'pointerenter', start);
    k.on(b, 'focus', start);
    k.on(b, 'pointerleave', stop);
    k.on(b, 'blur', stop);
    k.on(b, 'click', () => {
      if (busy) return;
      if (b.classList.contains('is-done')) return (b.classList.remove('is-done'), (txt.textContent = idle));
      if (reducedMotion) return (b.classList.add('is-done'), (txt.textContent = done));
      busy = true;
      loop?.kill();
      gsap.set(grid, { autoAlpha: 1 });
      const d = Number(p.speed) * 0.35;
      gsap.timeline({ onComplete: () => ((busy = false), b.matches(':hover') && start()) })
        .add(sweep(d, Number(p.passes) - 1))
        .call(() => (b.classList.add('is-done'), (txt.textContent = done)))
        .to([grid, beam], { autoAlpha: 0, duration: 0.3 })
        .fromTo(b, { scale: 1.08 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' }, '<');
    });

    return () => k.destroy();
  },
};
