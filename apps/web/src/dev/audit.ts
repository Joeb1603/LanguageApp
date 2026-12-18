/**
 * Screen audit for development (CLAUDE.md, "Before a PR"): run `__audit()` in the browser on each tour
 * step and key screen at iPhone size (375 × 812). It lists what a learner couldn't read or reach:
 * - text with too little contrast against what's behind it (in either theme the page is in);
 * - tour hint bubbles or demo content hidden behind the bottom buttons or off screen.
 * Born from Joe's screenshots of 2026-12-18 (white on pale chips, a hint bubble under the footer).
 */
type Rgb = [number, number, number, number];

function rgb(c: string): Rgb | null {
  const m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
  return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
}
function lum([r, g, b]: Rgb): number {
  const f = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}
/** The first solid background behind an element (gradients and images are skipped as unknown). */
function bgOf(el: Element | null): Rgb | null {
  for (; el; el = el.parentElement) {
    const s = getComputedStyle(el);
    if (s.backgroundImage !== 'none') return null;
    const c = rgb(s.backgroundColor);
    if (c && c[3] > 0.9) return c;
  }
  return rgb(getComputedStyle(document.body).backgroundColor);
}
const visible = (el: Element) => {
  const r = el.getBoundingClientRect();
  const s = getComputedStyle(el);
  return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.opacity !== '0';
};

export function audit(): string[] {
  const out: string[] = [];
  const name = (el: Element) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')} "${(el.textContent || '').trim().slice(0, 30)}"`;
  // Contrast: every element with its own text or an icon.
  for (const el of document.querySelectorAll('#app *')) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) || el.matches('svg.ic');
    if (!own || !visible(el) || el.closest('.sr,[aria-hidden=true]')) continue;
    const fg = rgb(getComputedStyle(el).color);
    const bg = bgOf(el);
    if (!fg || !bg) continue;
    const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    if (ratio < 3) out.push(`contrast ${ratio.toFixed(1)}: ${name(el)}`);
  }
  // Tour: hint bubbles and demo content must sit above the bottom buttons, inside the screen.
  const foot = document.querySelector('.tour .tfoot');
  if (foot) {
    const top = foot.getBoundingClientRect().top;
    for (const el of document.querySelectorAll('.tour .tcall, .tour .tfb, .tour .tbody > *')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (el.matches('.tcall, .tfb') && r.bottom > top) out.push(`behind the bottom buttons: ${name(el)}`);
      if (r.right > innerWidth + 1 || r.left < -1) out.push(`off the side of the screen: ${name(el)}`);
    }
  }
  return out;
}
