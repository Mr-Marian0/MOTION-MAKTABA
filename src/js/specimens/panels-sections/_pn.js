/**
 * Shared wiring for the Panels & Sections designs added two per motion-effect family (second round).
 * Pair with `@import url('_panel.css');` in the design's CSS.
 */
import { esc } from '../_kit.js';

/** Font size of el in px (1em). */
export const em = (el) => parseFloat(getComputedStyle(el).fontSize);

/** A page mock: kicker, heading and n placeholder lines. */
export const page = (kick, title, lines = '') =>
  `<div class="sp-pn__page"><span class="sp-pn__kick">${esc(kick)}</span><b class="sp-pn__h">${esc(title)}</b>${lines}</div>`;

/**
 * Open/close button: click flips aria-expanded, keeps `panel` (if given) inert while closed,
 * and calls run(open). Returns { get open, set(v) }.
 */
export function toggle(k, btn, run, panel) {
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    if (panel) panel.inert = !open;
    run(open);
  };
  if (panel) panel.inert = true;
  k.on(btn, 'click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  return { get open() { return btn.getAttribute('aria-expanded') === 'true'; }, set };
}

/** Accordion: one open section at a time. onChange(i, open) for each section whose state changes. */
export function accordion(k, heads, onChange) {
  heads.forEach((h, i) =>
    k.on(h, 'click', () => {
      const open = h.getAttribute('aria-expanded') !== 'true';
      heads.forEach((x, j) => {
        const on = open && j === i;
        if ((x.getAttribute('aria-expanded') === 'true') === on) return;
        x.setAttribute('aria-expanded', String(on));
        onChange(j, on);
      });
    })
  );
}

/** Seeded pseudo-random 0–1 (stable shapes across mounts). */
export const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
