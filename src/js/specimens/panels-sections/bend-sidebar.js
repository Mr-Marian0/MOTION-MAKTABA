/** Bend Sidebar: drag the sidebar's edge and it bows toward your pointer like a sheet of rubber, then snaps open or shut and springs straight. */
import { kit, bars, clamp } from '../_kit.js';
import { tone } from '../_params.js';
import { page, em } from './_pn.js';

export const meta = {
  title: 'Bend Sidebar',
  element: 'Sidebar panel',
  trigger: ['Drag', 'Click', 'Keyboard'],
  behavior: ['Draggable', 'Elastic', 'Snap-to-position', 'Pointer-tracking'],
  effect: ['Bending', 'Elastic-deformation', 'Stretching'],
  purpose: ['Affordance', 'Feedback', 'Delight'],
  properties: ['Shape', 'Size', 'Path'],
  description: 'A sidebar you can pull open by its edge. While you drag, the edge bends out toward your pointer at the height you grabbed it, like a rubber sheet being stretched. Let go and it snaps fully open or shut, and the edge wobbles straight. The grip also works as a button.',
  params: [
    { key: 'give', label: 'Bend', group: 'Motion', type: 'range', min: 0, max: 2, step: 0.1, unit: '×', default: 1, live: true },
    { key: 'wobble', label: 'Wobble', group: 'Motion', type: 'range', min: 0.15, max: 0.9, step: 0.05, default: 0.3, live: true },
    tone('#4f6b4a', 'tone', '--sp-accent', 'Sidebar'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-bend">
        ${page('Inbox', 'Messages', bars(6))}
        <aside class="sp-bend__side">
          <div class="sp-bend__clip"><nav class="sp-bend__nav" aria-label="Folders"><a href="#">Inbox</a><a href="#">Starred</a><a href="#">Sent</a><a href="#">Archive</a></nav></div>
          <svg class="sp-bend__edge" aria-hidden="true"><path/></svg>
          <button type="button" class="sp-bend__grip" aria-expanded="false" aria-label="Folders"><i></i><i></i><i></i></button>
        </aside>
        <p class="sp-note">Drag the grip · or click it</p>
      </div>`);
    const side = k.$('.sp-bend__side');
    const nav = k.$('.sp-bend__nav');
    const grip = k.$('.sp-bend__grip');
    const path = k.$('.sp-bend__edge path');
    const st = k.track({ w: 0, bend: 0, y: 0.5 }); // px width, px bulge, 0–1 grab height
    let full = 0;
    let rim = 0;
    let open = false;
    nav.inert = true;

    const paint = () => {
      side.style.width = `${rim + st.w}px`;
      const h = side.offsetHeight;
      path.setAttribute('d', `M0 0Q${st.bend.toFixed(1)} ${(st.y * h).toFixed(1)} 0 ${h}Z`);
    };
    const size = () => {
      const e = em(side);
      rim = 1.4 * e;
      full = 12 * e;
      st.w = open ? full : 0;
      paint();
    };
    k.resize(stage, size);
    const settle = (v) => {
      open = v;
      grip.setAttribute('aria-expanded', String(v));
      nav.inert = !v;
      const d = reducedMotion ? 0 : 1;
      gsap.to(st, { w: v ? full : 0, duration: 0.4 * d, ease: 'power3.out', onUpdate: paint, overwrite: 'auto' });
      gsap.to(st, { bend: 0, duration: 1.1 * d, ease: `elastic.out(1, ${p.wobble})`, onUpdate: paint });
    };

    let drag = null;
    k.on(grip, 'pointerdown', (e) => {
      grip.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, w: st.w, moved: false };
    });
    k.on(grip, 'pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 3) drag.moved = true;
      const r = side.getBoundingClientRect();
      const target = drag.w + dx;
      st.w = clamp(target * 0.85 + drag.w * 0.15, 0, full); // the panel trails a little behind the pointer…
      st.bend = clamp((target - st.w) * Number(p.give) * 2, -full * 0.4, full * 0.6); // …so the edge bows toward it
      st.y = clamp((e.clientY - r.top) / r.height, 0.1, 0.9);
      paint();
    });
    let skipClick = false; // the click that ends a drag
    const end = () => {
      if (!drag) return;
      skipClick = drag.moved;
      drag = null;
      if (skipClick) settle(st.w > full / 2);
    };
    k.on(grip, 'pointerup', end);
    k.on(grip, 'pointercancel', end);
    k.on(grip, 'click', () => {
      if (skipClick) return (skipClick = false);
      st.y = 0.5;
      st.bend = reducedMotion ? 0 : (open ? -1 : 1) * full * 0.25;
      settle(!open);
    });

    return () => k.destroy();
  },
};
