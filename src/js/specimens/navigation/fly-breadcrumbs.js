/** Fly Breadcrumbs: a small bird perches on the current crumb; pick another and it takes off, flaps over in an arc and lands on it. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { crumbs, chooser } from './_nav.js';

export const meta = {
  title: 'Fly Breadcrumbs',
  element: 'Breadcrumbs',
  trigger: ['Click', 'Keyboard', 'Idle'],
  behavior: ['Direction-aware', 'Looping', 'Procedural'],
  effect: ['Flying', 'Locomotion', 'Curved-path-motion'],
  purpose: ['Wayfinding', 'Orientation', 'Delight'],
  properties: ['Position', 'Rotation', 'Scale'],
  description: 'A little bird perches on the crumb you are on, now and then hopping round or ruffling. Pick another crumb and it crouches, takes off and flaps over in an arc, wings beating faster as it climbs and gliding in to land on the new crumb, facing the way it flew.',
  params: [
    { key: 'path', label: 'Path', group: 'Content', type: 'text', default: 'Park, Woods, Pond, Reeds, Nest' },
    { key: 'arc', label: 'Flight height', group: 'Motion', type: 'range', min: 0.5, max: 5, step: 0.25, unit: 'em', default: 2.2, live: true },
    { key: 'speed', label: 'Flight time', group: 'Motion', type: 'range', min: 0.4, max: 2, step: 0.1, unit: 's', default: 0.9, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Bird'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const path = labelsOf(p.path, ['Park', 'Woods', 'Pond', 'Reeds', 'Nest']);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-fly">
        <nav class="sp-fly__wrap" aria-label="Breadcrumb">
          <ol class="sp-nv__crumbs">${crumbs(path)}</ol>
          <span class="sp-fly__bird" aria-hidden="true"><span class="sp-fly__body">
            <svg viewBox="-12 -12 24 24"><path class="sp-fly__wing sp-fly__wing--back" d="M-1 -2 Q-6 -12 -11 -9 Q-6 -5 -1 0Z" /><ellipse cx="0" cy="0" rx="7" ry="4.6" /><circle cx="5.5" cy="-3.5" r="3.6" /><path class="sp-fly__beak" d="M8.6 -4 L12 -3 L8.6 -2Z" /><circle class="sp-fly__eye" cx="6.3" cy="-4.2" r="0.9" /><path class="sp-fly__wing" d="M-1 -2 Q-4 -12 -10 -10 Q-5 -4 -1 0Z" /><path class="sp-fly__legs" d="M-1 4 L-2 8 M2 4 L2 8" /></svg>
          </span></span>
        </nav>
        <p class="sp-note">Pick a crumb</p>
      </div>`);
    const wrap = k.$('.sp-fly__wrap');
    const bird = k.$('.sp-fly__bird');
    const body = k.$('.sp-fly__body');
    const wings = k.$$('.sp-fly__wing');
    const as = k.$$('.sp-nv__crumbs a');
    const perch = (a) => ({ x: a.getBoundingClientRect().left + a.offsetWidth / 2 - wrap.getBoundingClientRect().left, y: a.getBoundingClientRect().top - wrap.getBoundingClientRect().top });
    gsap.set(wings, { svgOrigin: '-1 0' }); // wings hinge at the shoulder
    let tl;
    let idle;
    const fidget = () => {
      idle?.kill();
      if (reducedMotion) return;
      idle = gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 1.2 })
        .to(body, { y: '-0.3em', duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' })
        .to(wings, { scaleY: 0.6, duration: 0.08, yoyo: true, repeat: 3 }, '+=0.9');
    };

    const pick = chooser(k, as, (i) => {
      tl?.kill();
      idle?.kill();
      const to = perch(as[i]);
      const from = { x: gsap.getProperty(bird, 'x'), y: gsap.getProperty(bird, 'y') };
      const dir = Math.sign(to.x - from.x) || 1;
      if (reducedMotion) return gsap.set(bird, to);
      const em = parseFloat(getComputedStyle(wrap).fontSize);
      const d = Number(p.speed) * (0.7 + Math.min(Math.abs(to.x - from.x) / (20 * em), 0.8));
      const s = k.track({ t: 0 });
      const h = Number(p.arc) * em;
      tl = gsap.timeline({ onComplete: fidget });
      tl.set(body, { scaleX: dir })
        .to(body, { scaleY: 0.75, y: '0.15em', duration: 0.12, ease: 'power2.in' }) // crouch
        .to(body, { scaleY: 1, y: 0, duration: 0.1 })
        .to(wings, { scaleY: -1, duration: 0.07, ease: 'sine.inOut', yoyo: true, repeat: Math.round(d / 0.07) | 1 }, '<') // flap
        .to(s, {
          t: 1, duration: d, ease: 'sine.inOut',
          onUpdate: () => {
            const x = from.x + (to.x - from.x) * s.t;
            const y = from.y + (to.y - from.y) * s.t - Math.sin(Math.PI * s.t) * h;
            gsap.set(bird, { x, y, rotation: dir * (s.t < 0.5 ? -14 : 10) * Math.sin(Math.PI * s.t) });
          },
        }, '<')
        .to(wings, { scaleY: 1, duration: 0.1 })
        .to(body, { scaleY: 0.85, duration: 0.08, yoyo: true, repeat: 1 }, '<'); // touch down
    }, path.length - 1);
    k.resize(wrap, () => !tl?.isActive() && (gsap.set(bird, { ...perch(as[pick.at]), rotation: 0 }), fidget()));

    return () => (idle?.kill(), k.destroy());
  },
};
