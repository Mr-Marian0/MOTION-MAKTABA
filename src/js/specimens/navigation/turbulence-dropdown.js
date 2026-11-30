/** Turbulence Dropdown: the menu condenses out of a turbulent puff of smoke and settles crisp; closing, it churns up and drifts away. */
import { kit, esc, labelsOf, uid } from '../_kit.js';
import { tone } from '../_params.js';
import { toggler } from './_nav.js';

export const meta = {
  title: 'Turbulence Dropdown',
  element: 'Dropdown',
  trigger: ['Click', 'Hover', 'Keyboard'],
  behavior: ['Toggle-dependent', 'Reversible', 'Transient'],
  effect: ['Turbulence-motion', 'Smoke-motion', 'Fluid-flow'],
  purpose: ['Hierarchy', 'Delight', 'Branding'],
  properties: ['Shape', 'Opacity', 'Blur'],
  description: 'The submenu appears like smoke: it boils up out of the trigger as a churning, torn-edged puff, and the turbulence calms until the panel and its items stand crisp and still. Closing stirs it up again: the panel churns, rises and thins away into the air.',
  params: [
    { key: 'labels', label: 'Items', group: 'Content', type: 'text', default: 'Incense, Candles, Oils, Diffusers' },
    { key: 'opensOn', label: 'Opens on', group: 'Behavior', type: 'choice', options: ['Click', 'Hover'], default: 'Click' },
    { key: 'churn', label: 'Turbulence', group: 'Motion', type: 'range', min: 10, max: 120, step: 5, default: 60, live: true },
    { key: 'speed', label: 'Duration', group: 'Motion', type: 'range', min: 0.3, max: 2, step: 0.1, unit: 's', default: 0.9, live: true },
    tone('#3e2c1f'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const id = uid('smoke');
    k.html(`
      <div class="sp sp-nv sp-trb">
        <svg width="0" height="0" aria-hidden="true" style="position:absolute"><filter id="${id}" x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="${(Math.random() * 99) | 0}" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter></svg>
        <nav class="sp-bar" aria-label="Specimen navigation">
          <span class="sp-logo">MM</span>
          <ul class="sp-nv__links">
            <li><a href="#">Home</a></li>
            <li class="sp-trb__has">
              <button type="button" class="sp-nv__plain sp-nv__trigger" aria-expanded="false">Scents <em aria-hidden="true">▾</em></button>
              <ul class="sp-nv__menu sp-trb__menu">${labelsOf(p.labels, ['Incense', 'Candles', 'Oils', 'Diffusers']).map((l) => `<li><a href="#" tabindex="-1">${esc(l)}</a></li>`).join('')}</ul>
            </li>
            <li><a href="#">Journal</a></li>
          </ul>
        </nav>
        <p class="sp-note">${p.opensOn === 'Hover' ? 'Hover' : 'Press'} “Scents”</p>
      </div>`);
    const has = k.$('.sp-trb__has');
    const trig = k.$('.sp-nv__trigger');
    const menu = k.$('.sp-trb__menu');
    const noise = k.$(`#${id} feTurbulence`);
    const disp = k.$(`#${id} feDisplacementMap`);
    const f = k.track({ scale: 0, freq: 0.03 });
    const apply = () => (disp.setAttribute('scale', f.scale.toFixed(1)), noise.setAttribute('baseFrequency', f.freq.toFixed(4)));
    gsap.set(menu, { autoAlpha: 0 });

    const t = toggler(k, stage, trig, menu, (open) => {
      menu.querySelectorAll('a').forEach((a) => (a.tabIndex = open ? 0 : -1));
      gsap.to(trig.querySelector('em'), { rotation: open ? 180 : 0, duration: 0.4 });
      gsap.killTweensOf([f, menu]);
      if (reducedMotion) return gsap.set(menu, { autoAlpha: open ? 1 : 0 });
      const d = Number(p.speed);
      menu.style.filter = `url(#${id})`;
      const done = () => f.scale < 0.5 && (menu.style.filter = '');
      if (open) {
        gsap.fromTo(f, { scale: Number(p.churn), freq: 0.012 }, { scale: 0, freq: 0.05, duration: d, ease: 'power2.out', onUpdate: apply, onComplete: done });
        gsap.fromTo(menu, { autoAlpha: 0, y: '-0.6em', scale: 0.85 }, { autoAlpha: 1, y: 0, scale: 1, duration: d * 0.7, ease: 'power2.out' });
      } else {
        gsap.to(f, { scale: Number(p.churn) * 1.2, freq: 0.015, duration: d * 0.7, ease: 'power2.in', onUpdate: apply });
        gsap.to(menu, { autoAlpha: 0, y: '-1.6em', scale: 1.08, duration: d * 0.7, ease: 'power1.in' });
      }
    });
    if (p.opensOn === 'Hover') {
      k.on(has, 'pointerenter', () => t.set(true));
      k.on(has, 'pointerleave', () => t.set(false));
    }
    k.$$('a').forEach((a) => k.on(a, 'click', (e) => e.preventDefault()));

    return () => k.destroy();
  },
};
