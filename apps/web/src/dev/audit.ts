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
    const st = getComputedStyle(el);
    const fg = rgb(st.color);
    const bg = bgOf(el);
    if (!fg || !bg) continue;
    const against = (c: Rgb) => {
      const [a, b] = [lum(c), lum(bg)].sort((x, y) => y - x);
      return (a + 0.05) / (b + 0.05);
    };
    // An outlined letter or star (the gold stars) is read by its outline.
    const line = parseFloat(st.webkitTextStrokeWidth) >= 1 ? rgb(st.webkitTextStrokeColor) : null;
    const ratio = Math.max(against(fg), line ? against(line) : 0);
    if (ratio < 3) out.push(`contrast ${ratio.toFixed(1)}: ${name(el)}`);
  }
  // Tour: hint bubbles and demo content must sit above the bottom buttons, inside the screen.
  const foot = document.querySelector('.tour .tfoot');
  if (foot) {
    // With the phone on its side they're down the right, beside the page: its own bottom edge is what counts.
    const beside = foot.getBoundingClientRect().left >= (document.querySelector('.tour .tbody')?.getBoundingClientRect().right ?? Infinity) - 1;
    const top = beside ? innerHeight : foot.getBoundingClientRect().top;
    for (const el of document.querySelectorAll('.tour .tbody .tcall, .tour .tfb, .tour .tbody > *')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (el.matches('.tcall, .tfb') && r.bottom > top) out.push(`behind the bottom buttons: ${name(el)}`);
      const nx = document.querySelector('.tour .tnext')?.getBoundingClientRect();
      if (nx && el.matches('.tcall, .tfb') && r.bottom > nx.top && r.top < nx.bottom && r.right > nx.left && r.left < nx.right)
        out.push(`under the "Now tap Next" bubble: ${name(el)}`);
      if (r.right > innerWidth + 1 || r.left < -1) out.push(`off the side of the screen: ${name(el)}`);
    }
    // "Now tap Next" points at Next (code review, 2026-12-23: with the phone on its side it pointed at Back).
    const tip = document.querySelector('.tour .tnext .tcall')?.getBoundingClientRect();
    if (tip && !document.elementFromPoint(tip.left + tip.width / 2, tip.bottom + 34)?.closest('.tfoot .btn:not(.gh)')) out.push('the "Now tap Next" bubble is not over Next');
    // The thing a step asks you to tap must be in view without scrolling (QA, 2026-12-18: the ? step's
    // glowing ? sat under the tour's buttons).
    for (const el of document.querySelectorAll('.tour .tbody .tglow.on, .tour .tbody .tmark, .tour .tbody .tpulse, .tour .tswp .swp')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom > top + 1) out.push(`the control to tap is below the bottom buttons: ${name(el)}`);
    }
  }
  // Anything to tap must be reachable: not covered by another element (a hint bubble, the tour's bottom
  // buttons) where it's on screen, and an answer panel fully on screen. Joe, 2026-12-18: "Now tap Next"
  // sat over the green panel, whose → was cut off, and the old checks only looked at hint bubbles.
  for (const el of document.querySelectorAll<HTMLElement>('#app button, #app input')) {
    // (Inert things in a tour demo are only to look at.)
    if (!visible(el) || el.closest('[aria-hidden=true],[inert]')) continue;
    // Under "start again?" on purpose.
    if (document.querySelector('.askw') && !el.closest('.askw')) continue;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (y < 0 || y > innerHeight || x < 0 || x > innerWidth) continue;
    // Only what's inside its own scroll area's view counts; the rest is reached by scrolling.
    const box = el.closest('.tbody, .body, .mko')?.getBoundingClientRect();
    if (box && (y < box.top || y > box.bottom)) continue;
    const top = document.elementFromPoint(x, y);
    // Scrolling under a sticky header (the path's practice row and unit banner) is expected.
    const sticky = top && [...document.querySelectorAll('.pcol > .mixrow, .pcol > .ubar')].some((h) => h.contains(top));
    if (top && top !== el && !el.contains(top) && !sticky && !top.closest('.tglow, .tpulse')?.contains(el))
      out.push(`covered: ${name(el)} by ${name(top)}`);
  }
  for (const el of document.querySelectorAll('#app .sheet')) {
    const r = el.getBoundingClientRect();
    if (visible(el) && (r.bottom > innerHeight + 1 || r.top < 0)) out.push(`answer panel not fully on screen: ${name(el)}`);
  }
  // A tip aimed at a control must point at it (Joe, 2026-12-18: "Tap ?" pointed at the check button).
  for (const el of document.querySelectorAll<HTMLElement>('.tcall[data-aim]')) {
    const t = el.closest('.tbody, body')!.querySelector<HTMLElement>(el.dataset.aim!);
    if (!t) {
      out.push(`tip aimed at nothing (${el.dataset.aim}): ${name(el)}`);
      continue;
    }
    const ax = el.getBoundingClientRect().left + parseFloat(getComputedStyle(el).getPropertyValue('--ax') || '0');
    const r = t.getBoundingClientRect();
    // On the control's centre, give or take 6px (Codex, PR 29: 22px off still landed on the button).
    if (Math.abs(ax - (r.left + r.width / 2)) > 6) out.push(`tip's arrow is off ${el.dataset.aim}'s centre: ${name(el)}`);
  }
  if (innerHeight > 760) out.push(`note: also check at 375 × 700 (an iPhone's screen minus its status and home bars)`);
  return out;
}
