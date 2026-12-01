/** Barrel Hero: the headline's words barrel-roll one after another, a full turn around their own horizontal axis, swapping to the next message as they roll. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Barrel Hero',
  element: 'Hero section',
  trigger: ['Load', 'Click', 'Keyboard'],
  behavior: ['Auto-advancing', 'Staggered', 'Cyclic', 'Pausable'],
  effect: ['Barrel-roll', 'Rotating', 'Wave-path-motion'],
  purpose: ['Storytelling', 'Branding', 'Decoration'],
  properties: ['Rotation', 'Position', 'Depth (z)'],
  description: 'The big headline changes message every few seconds. Each word does a barrel roll, a full turn around its own horizontal axis while bobbing on a little wave, swapping to its new word as it rolls; the words go one after another, left to right. Click the headline to roll it now.',
  params: [
    { key: 'lines', label: 'Messages (| between)', group: 'Content', type: 'text', default: 'We make bold things | We ship calm things | We keep good things' },
    { key: 'every', label: 'Every', group: 'Behavior', type: 'range', min: 1.5, max: 8, step: 0.5, unit: 's', default: 3.5, live: true },
    { key: 'speed', label: 'Roll time', group: 'Motion', type: 'range', min: 0.3, max: 1.5, step: 0.05, unit: 's', default: 0.8, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Accent'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const msgs = String(p.lines || '').split('|').map((s) => s.trim().split(/\s+/)).filter((m) => m[0]);
    const n = Math.max(...msgs.map((m) => m.length));
    k.html(`
      <div class="sp sp-pn sp-barrel">
        <div class="sp-pn__center">
          <span class="sp-pn__kick">Studio Halvard</span>
          <button type="button" class="sp-barrel__line" aria-live="polite">${Array.from({ length: n }, (_, i) => `<span class="sp-barrel__w">${msgs[0][i] || ''}</span>`).join(' ')}</button>
          <span class="sp-pn__btn">See the work</span>
        </div>
      </div>`);
    const line = k.$('.sp-barrel__line');
    const ws = k.$$('.sp-barrel__w');
    let m = 0;
    let tl;
    const next = () => {
      m = (m + 1) % msgs.length;
      tl?.progress(1);
      if (reducedMotion) return ws.forEach((w, i) => (w.textContent = msgs[m][i] || ''));
      const t = Number(p.speed);
      tl = gsap.timeline();
      ws.forEach((w, i) => {
        const at = i * t * 0.18;
        tl.fromTo(w, { rotationX: 0 }, { rotationX: -360, duration: t, ease: 'power2.inOut' }, at)
          .to(w, { keyframes: { y: [0, '-0.25em', '0.15em', 0] }, duration: t, ease: 'sine.inOut' }, at)
          .call(() => (w.textContent = msgs[m][i] || ''), null, at + t * 0.25);
      });
      tl.set(ws, { rotationX: 0 });
    };
    let auto;
    const schedule = () => {
      auto?.kill();
      if (!reducedMotion) auto = gsap.delayedCall(Number(p.every), () => (next(), schedule()));
    };
    schedule();
    k.on(line, 'click', () => (next(), schedule()));

    return () => (auto?.kill(), tl?.kill(), k.destroy());
  },
};
