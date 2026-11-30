/** Sort Breadcrumbs: hover a crumb and its label glitches by pixel-sorting: each row of pixels is sorted by brightness, smearing the letters into streaks, then snapping back. */
import { kit, labelsOf } from '../_kit.js';
import { tone } from '../_params.js';
import { crumbs, chooser } from './_nav.js';

export const meta = {
  title: 'Sort Breadcrumbs',
  element: 'Breadcrumbs',
  trigger: ['Hover', 'Click', 'Keyboard'],
  behavior: ['Randomized', 'Transient', 'Hover-dependent'],
  effect: ['Pixel-sorting', 'Glitching'],
  purpose: ['Feedback', 'Branding', 'Delight'],
  properties: ['Typography', 'Color'],
  description: 'Point at a crumb and its label glitches the way pixel-sorting art does: along every row of pixels a stretch is re-ordered from light to dark, so the letters smear sideways into streaks, in bands of different lengths, before the sort is undone and the word snaps back. Clicking a crumb runs a longer, harder sort in the accent colour.',
  params: [
    { key: 'path', label: 'Path', group: 'Content', type: 'text', default: 'Root, Sys, Media, Glitch, Art' },
    { key: 'reach', label: 'Sort length', group: 'Motion', type: 'range', min: 0.2, max: 1.5, step: 0.05, unit: '×', default: 0.9, live: true },
    { key: 'band', label: 'Band height', group: 'Shape', type: 'range', min: 1, max: 8, step: 1, unit: 'px', default: 3, live: true },
    tone('#b3412e', 'tone', '--sp-accent', 'Glitch colour'),
  ],
};

export default {
  mount(stage, p, { gsap, reducedMotion }) {
    const k = kit(stage, gsap);
    const path = labelsOf(p.path, ['Root', 'Sys', 'Media', 'Glitch', 'Art']);
    k.html(`
      <div class="sp sp-nv sp-nv--center sp-pxs">
        <nav aria-label="Breadcrumb"><ol class="sp-nv__crumbs">${crumbs(path)}</ol></nav>
        <p class="sp-note">Hover the crumbs</p>
      </div>`);
    const as = k.$$('.sp-nv__crumbs a');
    const busy = new Set();

    const glitch = (a, hard) => {
      if (reducedMotion || busy.has(a)) return;
      busy.add(a);
      const cs = getComputedStyle(a);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.ceil(a.offsetWidth * dpr);
      const h = Math.ceil(a.offsetHeight * dpr);
      const cv = document.createElement('canvas');
      cv.className = 'sp-pxs__canvas';
      cv.width = w;
      cv.height = h;
      a.append(cv);
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      ctx.scale(dpr, dpr);
      ctx.fillStyle = getComputedStyle(a.closest('.sp-nv__crumbs')).backgroundColor;
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = cs.letterSpacing;
      ctx.fillStyle = hard ? cs.getPropertyValue('--sp-accent') || cs.color : cs.color;
      ctx.textBaseline = 'middle';
      ctx.fillText(a.textContent, parseFloat(cs.paddingLeft), a.offsetHeight / 2 + 0.5);
      const src = ctx.getImageData(0, 0, w, h);
      const out = ctx.createImageData(w, h);
      const lum = (d, i) => d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
      const bandH = Number(p.band) * dpr;
      const reach = Array.from({ length: Math.ceil(h / bandH) }, () => 0.3 + Math.random() * 0.9); // each band sorts a different length
      const s = k.track({ k: 0 });
      const render = () => {
        out.data.set(src.data);
        const d = out.data;
        for (let y = 0; y < h; y++) {
          const end = Math.min(w, Math.floor(s.k * w * reach[Math.floor(y / bandH)] * Number(p.reach)));
          if (end < 2) continue;
          const row = [];
          for (let x = 0; x < end; x++) row.push((y * w + x) * 4);
          const px = row.map((i) => [lum(src.data, i), src.data[i], src.data[i + 1], src.data[i + 2], src.data[i + 3]]);
          px.sort((m, n) => n[0] - m[0]); // light → dark: the ink piles up at the end of the run as a streak
          row.forEach((i, j) => ((d[i] = px[j][1]), (d[i + 1] = px[j][2]), (d[i + 2] = px[j][3]), (d[i + 3] = px[j][4])));
        }
        ctx.putImageData(out, 0, 0);
      };
      gsap.timeline({ onComplete: () => (cv.remove(), busy.delete(a)) })
        .to(s, { k: 1, duration: hard ? 0.35 : 0.22, ease: 'steps(6)', onUpdate: render })
        .to(s, { k: 0, duration: hard ? 0.3 : 0.18, ease: 'steps(4)', onUpdate: render }, hard ? '+=0.12' : '+=0.04');
    };

    chooser(k, as, (i) => glitch(as[i], true), path.length - 1);
    as.forEach((a) => k.on(a, 'pointerenter', () => glitch(a, false)));

    return () => k.destroy();
  },
};
