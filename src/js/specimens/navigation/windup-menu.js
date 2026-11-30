/** Windup Menu: before the menu springs open it winds up: the button presses down and twists back, the panel pulls in tight, and only then does everything release. */
import { kit, esc, labelsOf, bars } from '../_kit.js';
import { tone } from '../_params.js';
import { burger, toggler } from './_nav.js';

export const meta = {
  title: 'Windup Menu',
  element: 'Hamburger menu',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Sequential', 'Spring-driven'],
  effect: ['Anticipation-motion', 'Secondary-motion', 'Overshoot-motion'],
  purpose: ['Affordance', 'Feedback', 'Delight'],
  properties: ['Scale', 'Rotation', 'Position'],
  description: 'Every move is announced before it happens. Press the button and it first sinks and twists backwards like a spring being compressed, while the folded panel tucks itself in; then it all lets go and the panel bursts open past full size and settles. Closing winds up the opposite way first, with a small swell, before snapping shut.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Projects, Studio, Shop, Contact' },
    { key: 'windup', label: 'Wind-up', group: 'Motion', type: 'range', min: 0, max: 0.5, step: 0.02, unit: 's', default: 0.22, live: true },
    { key: 'twist', label: 'Twist back', group: 'Motion', type: 'range', min: 0, max: 60, step: 5, unit: '°', default: 30, live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Panel color'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-wnd">
        <div class="sp-wnd__page"><span class="sp-logo">MM</span>${bars(5)}</div>
        <nav class="sp-wnd__panel" aria-label="Specimen menu"><ul>${labelsOf(p.labels, ['Projects', 'Studio', 'Shop', 'Contact']).map((l) => `<li class="sp-wnd__item"><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul></nav>
        ${burger('Open menu')}
        <p class="sp-note">Press the menu button</p>
      </div>`);
    const btn = k.$('.sp-nv__burger');
    const panel = k.$('.sp-wnd__panel');
    const items = k.$$('.sp-wnd__item');
    const [top, mid, low] = btn.children;
    gsap.set(panel, { scale: 0, autoAlpha: 0 });
    let tl;

    toggler(k, stage, btn, panel, (open) => {
      tl?.kill();
      panel.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      const w = Number(p.windup);
      const tw = Number(p.twist);
      tl = gsap.timeline();
      // 1. anticipation: the opposite of what is about to happen
      tl.to(btn, { scaleY: 0.78, scaleX: 1.12, rotation: open ? -tw : tw, y: '0.2em', duration: w, ease: 'power2.out' }, 0);
      if (open) tl.fromTo(panel, { scale: 0.08, autoAlpha: 1 }, { scale: 0.03, duration: w, ease: 'power2.out' }, 0);
      else tl.to(panel, { scale: 1.05, duration: w, ease: 'power2.out' }, 0);
      // 2. release
      tl.addLabel('go', w)
        .to(btn, { scaleY: 1, scaleX: 1, rotation: 0, y: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.4)' }, 'go')
        .to(top, { y: open ? '0.45em' : 0, rotation: open ? 45 : 0, duration: 0.35, ease: 'back.out(3)' }, 'go')
        .to(low, { y: open ? '-0.45em' : 0, rotation: open ? -45 : 0, duration: 0.35, ease: 'back.out(3)' }, 'go')
        .to(mid, { scaleX: open ? 0 : 1, duration: 0.2 }, 'go');
      if (open) {
        tl.to(panel, { scale: 1, duration: 0.55, ease: 'back.out(2.6)' }, 'go')
          .fromTo(items, { y: '-0.8em', autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.45, ease: 'back.out(3)', stagger: 0.05 }, `go+=0.12`);
      } else {
        tl.to(panel, { scale: 0, autoAlpha: 0, duration: 0.25, ease: 'power3.in' }, 'go');
      }
      if (reducedMotion) tl.progress(1);
    });
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
