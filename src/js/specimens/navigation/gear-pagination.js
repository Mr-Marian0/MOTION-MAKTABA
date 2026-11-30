/** Gear Pagination: the page marker is a toothed rack riding on a train of gears; as it slides to the new page every gear turns, big ones one way and the idlers between them the other. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';
import { pages, chooser } from './_nav.js';

const R = 1.2; // big gear pitch radius, em (meshes with the rack)
const r = 0.6; // idler pitch radius, em (meshes with the two big gears beside it)

/** A gear outline: `teeth` trapezoid teeth around a pitch circle of radius `pr` (em). */
const gear = (pr, teeth) => {
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const w = Math.PI / teeth;
    [[a - w * 0.55, pr - 0.16], [a - w * 0.3, pr + 0.16], [a + w * 0.3, pr + 0.16], [a + w * 0.55, pr - 0.16]].forEach(([t, rr]) => pts.push(`${(Math.cos(t) * rr).toFixed(3)},${(Math.sin(t) * rr).toFixed(3)}`));
  }
  return `<svg class="sp-gr__gear" viewBox="-${pr + 0.3} -${pr + 0.3} ${2 * pr + 0.6} ${2 * pr + 0.6}" style="width:${2 * pr + 0.6}em;height:${2 * pr + 0.6}em"><polygon points="${pts.join(' ')}" /><circle r="${pr * 0.25}" /><line x1="0" y1="0" x2="${pr * 0.7}" y2="0" /></svg>`;
};

export const meta = {
  title: 'Gear Pagination',
  element: 'Pagination',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Synchronized', 'Coordinated', 'Discrete'],
  effect: ['Gear-motion', 'Mechanical-rotation', 'Mechanical-motion'],
  purpose: ['Progress', 'Feedback', 'Delight'],
  properties: ['Rotation', 'Position'],
  description: 'Under the page numbers runs a little machine. The marker is a toothed rack resting on a row of gears, one under each page, with small idler gears meshed between them. Pick a page and the rack slides over: the big gears roll along with it and the idlers spin the opposite way, faster, exactly as meshed teeth would.',
  params: [
    { key: 'pages', label: 'Pages', group: 'Content', type: 'range', min: 3, max: 8, step: 1, default: 6 },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.1, unit: 's', default: 0.9, live: true },
    tone('#6e4f33'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const n = Number(p.pages) || 6;
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-gr">
        <nav class="sp-nv__pill" aria-label="Pagination">
          ${pages(n)}
          <div class="sp-gr__machine" aria-hidden="true">
            ${Array.from({ length: n }, () => `<span class="sp-gr__big">${gear(R, 10)}</span>`).join('')}
            ${Array.from({ length: n - 1 }, () => `<span class="sp-gr__idler">${gear(r, 5)}</span>`).join('')}
            <i class="sp-gr__rack"></i>
          </div>
        </nav>
        <p class="sp-note">Pick a page</p>
      </div>`);
    const btns = k.$$('.sp-nv__pg');
    const rack = k.$('.sp-gr__rack');
    const bigs = k.$$('.sp-gr__big');
    const idlers = k.$$('.sp-gr__idler');
    const s = k.track({ x: 0 });
    const cx = (b) => b.offsetLeft + b.offsetWidth / 2;

    const draw = () => {
      const em = parseFloat(getComputedStyle(rack).fontSize);
      const turn = (s.x / (R * em)) * (180 / Math.PI); // rolling without slipping: angle = distance / radius
      gsap.set(rack, { x: s.x });
      gsap.set(bigs.map((b) => b.firstChild), { rotation: turn });
      gsap.set(idlers.map((b) => b.firstChild), { rotation: -turn * (R / r) + 36 }); // opposite way, R/r times as fast
    };
    const layout = () => {
      const em = parseFloat(getComputedStyle(rack).fontSize);
      const xs = btns.map(cx);
      bigs.forEach((b, i) => gsap.set(b, { x: xs[i] }));
      idlers.forEach((b, i) => {
        const half = (xs[i + 1] - xs[i]) / 2;
        const v = Math.sqrt(Math.max(0, ((R + r) * em) ** 2 - half ** 2)); // drop the idler until it touches both neighbours
        gsap.set(b, { x: xs[i] + half, y: v });
      });
      gsap.set(rack, { width: btns[0].offsetWidth, xPercent: -50 });
    };

    const pick = chooser(k, btns, (i) => {
      gsap.killTweensOf(s);
      gsap.to(s, { x: cx(btns[i]), duration: reducedMotion ? 0 : Number(p.speed), ease: 'power2.inOut', onUpdate: draw });
    });
    k.resize(k.$('.sp-nv__pill'), () => (layout(), gsap.isTweening(s) || (s.x = cx(btns[pick.at])), draw()));

    return () => k.destroy();
  },
};
