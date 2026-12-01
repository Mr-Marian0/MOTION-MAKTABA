/** Flow Hero: hundreds of ink specks drift through an invisible, slowly changing current, drawing soft streamlines behind them; the cursor stirs a whirlpool into the current. */
import { kit } from '../_kit.js';
import { tone } from '../_params.js';

export const meta = {
  title: 'Flow Hero',
  element: 'Hero section',
  trigger: ['Load', 'Cursor move'],
  behavior: ['Procedural', 'Generative', 'Continuous', 'Pointer-tracking'],
  effect: ['Flow-field-motion', 'Perlin-noise-motion', 'Particle-trail'],
  purpose: ['Decoration', 'Branding'],
  properties: ['Position', 'Path', 'Opacity'],
  description: 'Behind the headline, specks of ink drift through an invisible current that bends and changes slowly over time, like smoke in still air. Each speck leaves a fading line, so the current itself becomes visible as streamlines. Move the cursor and it stirs a small whirlpool into the flow.',
  params: [
    { key: 'count', label: 'Specks', group: 'Shape', type: 'range', min: 50, max: 600, step: 10, default: 260 },
    { key: 'scale', label: 'Current size', group: 'Shape', type: 'range', min: 0.5, max: 3, step: 0.1, unit: '×', default: 1.2, live: true },
    { key: 'speed', label: 'Speed', group: 'Motion', type: 'range', min: 0.2, max: 3, step: 0.1, unit: '×', default: 1, live: true },
    tone('#2f4a6b', 'tone', '--sp-accent', 'Ink'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    k.html(`
      <div class="sp sp-pn sp-flow">
        <canvas class="sp-flow__cv" aria-hidden="true"></canvas>
        <div class="sp-pn__center sp-flow__copy"><span class="sp-pn__kick">Studio Drift</span><b class="sp-flow__title">Go with the flow</b><span class="sp-pn__btn">Our process</span></div>
      </div>`);
    const root = k.$('.sp-flow');
    const cv = k.$('.sp-flow__cv');
    const ctx = cv.getContext('2d');
    let W = 0;
    let H = 0;
    let ink = '#2f4a6b';
    let bg = '#fcf8f0';
    const dots = Array.from({ length: Number(p.count) }, () => ({ x: Math.random(), y: Math.random(), life: Math.random() * 200 }));
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = root.clientWidth;
      H = root.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cs = getComputedStyle(root);
      ink = cs.getPropertyValue('--sp-accent').trim() || ink;
      bg = cs.getPropertyValue('--color-paper-core').trim() || bg;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);
    };
    k.resize(root, size);
    let time = 0;
    let stir = null;
    // Smooth pseudo-noise: a few layered sines; cheap and good enough for a slowly turning current.
    const field = (x, y, t) => {
      const s = Number(p.scale);
      return Math.sin(x * 2.1 / s + t * 0.3) * 1.3 + Math.cos(y * 2.7 / s - t * 0.2) * 1.1 + Math.sin((x + y) * 1.3 / s + t * 0.17);
    };
    const step = (dt) => {
      time += dt;
      ctx.fillStyle = bg;
      ctx.globalAlpha = 0.06;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const v = 0.0016 * Number(p.speed);
      dots.forEach((d) => {
        let a = field(d.x * 3, d.y * 3, time);
        if (stir) {
          const dx = d.x - stir.x;
          const dy = d.y - stir.y;
          const r = Math.hypot(dx, dy);
          if (r < 0.18) a = Math.atan2(dy, dx) + Math.PI / 2 + (1 - r / 0.18) * 0.6; // swirl round the cursor
        }
        const nx = d.x + Math.cos(a) * v;
        const ny = d.y + Math.sin(a) * v * (W / H);
        ctx.moveTo(d.x * W, d.y * H);
        ctx.lineTo(nx * W, ny * H);
        d.x = nx;
        d.y = ny;
        if (--d.life < 0 || nx < 0 || nx > 1 || ny < 0 || ny > 1) Object.assign(d, { x: Math.random(), y: Math.random(), life: 120 + Math.random() * 200 });
      });
      ctx.stroke();
      ctx.globalAlpha = 1;
    };
    if (reducedMotion) {
      // One still frame: run the field forward a little so streamlines show.
      requestAnimationFrame(() => { for (let i = 0; i < 60; i++) step(0.016); });
      return () => k.destroy();
    }
    const tick = (_, dt) => W && step(Math.min(dt, 50) / 1000);
    gsap.ticker.add(tick);
    k.on(root, 'pointermove', (e) => {
      const r = root.getBoundingClientRect();
      stir = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    });
    k.on(root, 'pointerleave', () => (stir = null));

    return () => (gsap.ticker.remove(tick), k.destroy());
  },
};
