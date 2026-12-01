/** Elevator Sidebar: the sidebar is a lift shaft and its sections are floors. Pick one: the doors close, the car speeds up, rises or sinks to that floor, slows, and the doors open. */
import { kit, esc, bars } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Elevator Sidebar',
  element: 'Sidebar panel',
  trigger: ['Click', 'Keyboard'],
  behavior: ['Selection-dependent', 'Sequential', 'Direction-aware'],
  effect: ['Rising', 'Descending', 'Accelerating', 'Decelerating'],
  purpose: ['Navigation', 'Wayfinding', 'Orientation'],
  properties: ['Position', 'Scale'],
  description: 'Each section in the sidebar is a floor in a lift shaft, with the floor number showing on a little display above. Choose one and the doors slide shut, the car speeds up and travels to that floor (the farther, the longer), slows to a stop, the display updates and the doors open.',
  params: [
    { key: 'labels', label: 'Floors (top first)', group: 'Content', type: 'text', default: 'Rooftop, Studio, Library, Café, Lobby' },
    { key: 'perFloor', label: 'Time per floor', group: 'Motion', type: 'range', min: 0.1, max: 0.6, step: 0.02, unit: 's', default: 0.25, live: true },
    tone('#a07a52', 'tone', '--sp-accent', 'Car'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const floors = String(p.labels || '').split(',').map((s) => s.trim()).filter(Boolean).slice(0, 7);
    const start = floors.length - 1;
    const num = (i) => (i === floors.length - 1 ? 'G' : String(floors.length - 1 - i));
    k.html(`
      <div class="sp sp-pn sp-elev">
        <aside class="sp-elev__shaft">
          <b class="sp-elev__display" aria-live="polite">${num(start)}</b>
          <div class="sp-elev__floors">
            <i class="sp-elev__car" aria-hidden="true"><i class="sp-elev__door sp-elev__door--l"></i><i class="sp-elev__door sp-elev__door--r"></i></i>
            ${floors.map((f, i) => `<button type="button" class="sp-elev__floor"${i === start ? ' aria-current="true"' : ''}><span>${num(i)}</span>${esc(f)}</button>`).join('')}
          </div>
        </aside>
        <div class="sp-pn__page sp-elev__page"><span class="sp-pn__kick sp-elev__kick">Floor ${num(start)}</span><b class="sp-pn__h sp-elev__h">${esc(floors[start])}</b>${bars(5)}</div>
      </div>`);
    const btns = k.$$('.sp-elev__floor');
    const car = k.$('.sp-elev__car');
    const doors = k.$$('.sp-elev__door');
    const display = k.$('.sp-elev__display');
    const kick = k.$('.sp-elev__kick');
    const h = k.$('.sp-elev__h');
    let at = start;
    let tl;
    const yOf = (i) => btns[i].offsetTop;
    k.resize(car, () => !tl?.isActive() && gsap.set(car, { y: yOf(at), height: btns[at].offsetHeight }));

    btns.forEach((b, i) => k.on(b, 'click', () => {
      if (i === at || tl?.isActive()) return;
      const steps = Math.abs(i - at);
      btns[at].removeAttribute('aria-current');
      b.setAttribute('aria-current', 'true');
      at = i;
      const arrive = () => {
        display.textContent = num(i);
        kick.textContent = `Floor ${num(i)}`;
        h.textContent = floors[i];
      };
      if (reducedMotion) return gsap.set(car, { y: yOf(i) }), arrive();
      const d = Number(p.perFloor);
      tl = gsap.timeline()
        .to(doors, { scaleX: 1, duration: 0.25, ease: 'power2.in' })
        .to(car, { y: yOf(i), duration: 0.3 + steps * d, ease: 'power2.inOut' })
        .call(arrive)
        .fromTo(car, { scaleY: 0.97 }, { scaleY: 1, duration: 0.25, ease: 'back.out(3)' })
        .to(doors, { scaleX: 0, duration: 0.35, ease: 'power2.out' });
    }));

    return () => (tl?.kill(), k.destroy());
  },
};
