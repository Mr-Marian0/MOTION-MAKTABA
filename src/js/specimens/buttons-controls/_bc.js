/**
 * Shared markup + wiring for the Buttons & Controls designs added two per motion-effect family.
 * Pair with `@import url('_bc.css');` in the design's CSS.
 */
import { esc, clamp, slider } from '../_kit.js';

/** Font size of el in px (1em). */
export const em = (el) => parseFloat(getComputedStyle(el).fontSize);

/** Primary button. `inner` goes inside, before the label. */
export const btn = (label, cls = '', inner = '') =>
  `<button type="button" class="sp-bc__btn ${cls}">${inner}<span class="sp-bc__txt">${esc(label)}</span></button>`;

/** Round icon button with an SVG (24×24 viewBox) or text glyph. */
export const icon = (label, glyph, cls = '') =>
  `<button type="button" class="sp-bc__icon ${cls}" aria-label="${esc(label)}">${glyph}</button>`;

/** Switch: a track holding `inner` (a knob by default), with a text label. */
export const sw = (label, cls = '', inner = '<i class="sp-bc__knob"></i>') =>
  `<button type="button" role="switch" aria-checked="false" class="sp-bc__switch ${cls}"><span class="sp-bc__track">${inner}</span><span class="sp-bc__label">${esc(label)}</span></button>`;

/** Checkbox: a box holding `inner`, with a text label. */
export const check = (label, cls = '', inner = '') =>
  `<button type="button" role="checkbox" aria-checked="false" class="sp-bc__check ${cls}"><span class="sp-bc__box">${inner}</span><span class="sp-bc__label">${esc(label)}</span></button>`;

/** Click flips aria-checked (switch / checkbox) and calls run(on). Returns { get on, set(v) }. */
export function flip(k, el, run) {
  const set = (on) => (el.setAttribute('aria-checked', String(on)), run(on));
  k.on(el, 'click', () => set(el.getAttribute('aria-checked') !== 'true'));
  return { get on() { return el.getAttribute('aria-checked') === 'true'; }, set };
}

/** Radio group markup; each option's dot holds `dot`. */
export const radios = (labels, cls = '', dot = '', start = 0) =>
  `<div class="sp-bc__radios ${cls}" role="radiogroup" aria-label="Options">${labels
    .map((l, i) => `<button type="button" role="radio" aria-checked="${i === start}" tabindex="${i === start ? 0 : -1}" class="sp-bc__radio"><span class="sp-bc__dot">${dot}</span><span class="sp-bc__label">${esc(l)}</span></button>`)
    .join('')}</div>`;

/** Radio behavior: click or arrow keys pick; onPick(i, prev) runs on each change. Returns { at }. */
export function radioGroup(k, items, onPick, start = 0) {
  let at = start;
  const go = (i, focus) => {
    i = (i + items.length) % items.length;
    if (focus) items[i].focus();
    if (i === at) return;
    const prev = at;
    at = i;
    items.forEach((el, j) => (el.setAttribute('aria-checked', String(j === i)), (el.tabIndex = j === i ? 0 : -1)));
    onPick(i, prev);
  };
  items.forEach((el, i) => {
    k.on(el, 'click', () => go(i));
    k.on(el, 'keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d) (e.preventDefault(), go(at + d, true));
    });
  });
  return { get at() { return at; } };
}

/** Slider markup: a rail with a fill and a thumb holding `inner`. */
export const rail = (cls = '', inner = '', label = 'Amount') =>
  `<div class="sp-bc__rail ${cls}"><i class="sp-bc__fill"></i><div class="sp-bc__thumb" role="slider" tabindex="0" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100">${inner}</div></div>`;

/**
 * Slider behavior on top of slider() from _kit.js: keeps aria-valuenow, arrow keys step by `step`.
 * onChange(v, prev, how) with how = 'drag' | 'key'. Returns { get v, set(v) }.
 */
export function range(k, railEl, thumb, { value = 50, step = 5, onChange, start, end }) {
  let v = value;
  const set = (x, how = 'drag') => {
    const prev = v;
    v = clamp(x, 0, 100);
    thumb.setAttribute('aria-valuenow', Math.round(v));
    onChange(v, prev, how);
  };
  slider(k, railEl, thumb, { start, end, move: (x) => set(x), key: (d) => set(v + d * step, 'key') });
  thumb.setAttribute('aria-valuenow', Math.round(v));
  return { get v() { return v; }, set };
}

/** Point on a cubic/quadratic SVG path at fraction t (0–1). */
export const along = (path, t) => path.getPointAtLength(path.getTotalLength() * clamp(t, 0, 1));
