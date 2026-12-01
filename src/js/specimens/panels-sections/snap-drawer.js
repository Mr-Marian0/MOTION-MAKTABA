/** Snap Drawer: a bottom drawer you drag by its handle. Let go and it snaps to the nearest resting height (peek, half, full), overshooting and rebounding into place; a flick carries it on to the next stop. */
import { kit, bars, clamp } from '../_kit.js';
import { tone } from '../_params.js';
import { page } from './_pn.js';

export const meta = {
  title: 'Snap Drawer',
  element: 'Drawer',
  trigger: ['Drag', 'Swipe', 'Click', 'Keyboard'],
  behavior: ['Draggable', 'Snap-to-position', 'Velocity-aware', 'Bounce-responsive'],
  effect: ['Snapping', 'Rebound-motion', 'Overshoot-motion'],
  purpose: ['Affordance', 'Feedback', 'Hierarchy'],
  properties: ['Position', 'Size'],
  description: 'A drawer at the bottom of the page with three resting heights: peek, half and full. Drag its handle and it follows you; let go and it snaps to the closest stop, overshooting a little and rebounding into place. A quick flick throws it to the next stop. Click the handle or use the arrow keys to step between stops.',
  params: [
    { key: 'bounce', label: 'Rebound', group: 'Motion', type: 'range', min: 0, max: 3, step: 0.1, default: 1.6, live: true },
    { key: 'flick', label: 'Flick sensitivity', group: 'Behavior', type: 'range', min: 0.2, max: 2, step: 0.1, unit: '×', default: 1, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Drawer'),
  ],
};

const STOPS = [0.18, 0.5, 0.88]; // fraction of the stage height shown
const NAMES = ['Peek', 'Half', 'Full'];

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-snap">
        ${page('Maps', 'Nearby cafés', bars(6))}
        <aside class="sp-snap__sheet">
          <button type="button" class="sp-snap__handle" aria-label="Drawer height: Peek"><i></i></button>
          <b class="sp-snap__title">12 places open now</b>
          <ul class="sp-snap__list">${['Kaffe Ro · 2 min', 'Mill & Co · 5 min', 'Bönan · 7 min', 'Paper Cup · 9 min', 'Haus · 11 min'].map((x) => `<li>${x}</li>`).join('')}</ul>
        </aside>
      </div>`);
    const root = k.$('.sp-snap');
    const sheet = k.$('.sp-snap__sheet');
    const handle = k.$('.sp-snap__handle');
    let at = 0;
    const yFor = (f) => root.clientHeight * (1 - f); // sheet top position
    const go = (i, vel = 0) => {
      at = clamp(i, 0, STOPS.length - 1);
      handle.setAttribute('aria-label', `Drawer height: ${NAMES[at]}`);
      gsap.to(sheet, { y: yFor(STOPS[at]), duration: reducedMotion ? 0 : 0.6 + Math.min(0.3, Math.abs(vel) * 0.1), ease: `back.out(${p.bounce})`, overwrite: true });
    };
    k.resize(root, () => gsap.set(sheet, { y: yFor(STOPS[at]) }));

    let drag = null;
    k.on(handle, 'pointerdown', (e) => {
      handle.setPointerCapture(e.pointerId);
      gsap.killTweensOf(sheet);
      drag = { y0: e.clientY, s0: gsap.getProperty(sheet, 'y'), last: e.clientY, t: performance.now(), v: 0, moved: false };
    });
    k.on(handle, 'pointermove', (e) => {
      if (!drag) return;
      const now = performance.now();
      drag.v = (e.clientY - drag.last) / Math.max(1, now - drag.t); // px per ms, + = downward
      drag.last = e.clientY;
      drag.t = now;
      if (Math.abs(e.clientY - drag.y0) > 3) drag.moved = true;
      gsap.set(sheet, { y: clamp(drag.s0 + e.clientY - drag.y0, yFor(0.95), yFor(0.1)) });
    });
    let skipClick = false;
    const end = () => {
      if (!drag) return;
      skipClick = drag.moved;
      if (drag.moved) {
        const shown = 1 - gsap.getProperty(sheet, 'y') / root.clientHeight;
        let i = STOPS.reduce((b, s, j) => (Math.abs(s - shown) < Math.abs(STOPS[b] - shown) ? j : b), 0);
        const flick = -drag.v * Number(p.flick); // + = flung upward
        if (flick > 0.5) {
          const up = STOPS.findIndex((s) => s > shown + 0.02); // next stop above
          i = up >= 0 ? up : STOPS.length - 1;
        } else if (flick < -0.5) {
          let down = 0; // next stop below
          STOPS.forEach((s, j) => s < shown - 0.02 && (down = j));
          i = down;
        }
        go(i, drag.v);
      }
      drag = null;
    };
    k.on(handle, 'pointerup', end);
    k.on(handle, 'pointercancel', end);
    k.on(handle, 'click', () => (skipClick ? (skipClick = false) : go(at === STOPS.length - 1 ? 0 : at + 1)));
    k.on(handle, 'keydown', (e) => {
      const d = { ArrowUp: 1, ArrowDown: -1 }[e.key];
      if (d) (e.preventDefault(), go(at + d));
    });

    return () => k.destroy();
  },
};
