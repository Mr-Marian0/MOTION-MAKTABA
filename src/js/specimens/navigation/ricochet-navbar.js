/** Ricochet Navbar: the marker is a ball that ricochets off the bar's top and bottom edges on its way to the link you picked. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { links, chooser } from './_nav.js';

export const meta = {
  title: 'Ricochet Navbar',
  element: 'Navbar',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Collision-responsive', 'Boundary-aware', 'Physics-driven'],
  effect: ['Ricocheting', 'Collision-motion', 'Bouncing'],
  purpose: ['Orientation', 'Feedback', 'Delight'],
  properties: ['Position', 'Scale'],
  description: 'A ball sits under the current link. Click another and the ball is fired at an angle: it ricochets between the bar\'s top and bottom edges like a pinball, squashing and throwing a spark at every hit, and comes to rest under the new link with a couple of small hops. The farther the link, the more ricochets.',
  params: [
    { key: 'labels', label: 'Links', group: 'Content', type: 'text', default: 'Play, Scores, Arcade, Shop, Help' },
    { key: 'every', label: 'Ricochet every', group: 'Motion', type: 'range', min: 2, max: 10, step: 0.5, unit: 'em', default: 4, live: true },
    { key: 'speed', label: 'Ball speed', group: 'Motion', type: 'range', min: 20, max: 120, step: 5, unit: 'em/s', default: 55, live: true },
    { key: 'sparks', label: 'Sparks', group: 'Appearance', type: 'toggle', default: true, live: true },
    tone('#b3412e'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-nv sp-rco">
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">${links(labelsOf(p.labels, ['Play', 'Scores', 'Arcade', 'Shop', 'Help']))}</ul>
          <i class="sp-rco__ball" aria-hidden="true"></i>
        </nav>
        <p class="sp-note">Click a link at the other end</p>
      </div>`);
    const bar = k.$('.sp-bar');
    const ball = k.$('.sp-rco__ball');
    const as = k.$$('.sp-nv__links a');
    const cx = (a) => a.getBoundingClientRect().left + a.offsetWidth / 2 - bar.getBoundingClientRect().left - bar.clientLeft;
    const floor = () => bar.clientHeight - ball.offsetHeight - 2;
    const spark = (x, y, up) => {
      if (!p.sparks) return;
      const s = document.createElement('i');
      s.className = 'sp-rco__spark';
      bar.append(s);
      gsap.fromTo(s, { x: x + ball.offsetWidth / 2, y: up ? y : y + ball.offsetHeight, scale: 0.2, autoAlpha: 1 }, { scale: 1.6, autoAlpha: 0, duration: 0.4, ease: 'power2.out', onComplete: () => s.remove() });
    };
    let tl;

    const pick = chooser(k, as, (i) => {
      tl?.kill();
      const x1 = cx(as[i]) - ball.offsetWidth / 2;
      if (reducedMotion) return gsap.set(ball, { x: x1, y: floor() });
      const em = parseFloat(getComputedStyle(bar).fontSize);
      const x0 = gsap.getProperty(ball, 'x');
      const top = 2;
      const bottom = floor();
      const hits = Math.max(1, Math.round(Math.abs(x1 - x0) / (Number(p.every) * em)));
      const v = Number(p.speed) * em;
      tl = gsap.timeline();
      let x = x0;
      let y = gsap.getProperty(ball, 'y');
      for (let h = 1; h <= hits * 2; h++) {
        // alternate walls; the last segment lands on the floor under the target
        const nx = x0 + ((x1 - x0) * h) / (hits * 2);
        const ny = h % 2 ? top : bottom;
        const dur = Math.hypot(nx - x, ny - y) / v;
        tl.to(ball, { x: nx, y: ny, duration: dur, ease: 'none' })
          .call(spark, [nx, ny, h % 2])
          .to(ball, { scaleY: 0.55, scaleX: 1.4, transformOrigin: h % 2 ? '50% 0%' : '50% 100%', duration: 0.04, yoyo: true, repeat: 1 });
        x = nx;
        y = ny;
      }
      tl.to(ball, { keyframes: { y: [bottom, bottom - em * 0.8, bottom, bottom - em * 0.3, bottom] }, duration: 0.5, ease: 'none' });
    });
    k.resize(bar, () => !tl?.isActive() && gsap.set(ball, { x: cx(as[pick.at]) - ball.offsetWidth / 2, y: floor() }));

    return () => k.destroy();
  },
};
