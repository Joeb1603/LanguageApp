// Contrast check for the stylesheet (Joe, 2026-12-18: white text on pale chips, twice).
// Every rule that paints a solid background is checked against its text colour, in light and dark:
// the colour it sets, or else the page's ink it would inherit. Light backgrounds must set their own text colour.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');

type Theme = 0 | 1; // 0 light, 1 dark
const vars: Record<string, [string, string]> = {};
for (const m of css.matchAll(/--([\w-]+):(light-dark\((#[0-9a-f]{3,6}),(#[0-9a-f]{3,6})\)|#[0-9a-f]{3,6})/gi)) {
  vars[m[1]] = m[3] ? [m[3], m[4]] : [m[2], m[2]];
}

function hex(v: string, th: Theme): string | null {
  v = v.trim().replace(/\s*!important$/, '');
  const lv = v.match(/^light-dark\((#[0-9a-f]{3,6}),\s*(#[0-9a-f]{3,6})\)$/i);
  if (lv) return lv[th + 1];
  const vr = v.match(/^var\(--([\w-]+)\)$/);
  if (vr) return vars[vr[1]]?.[th] ?? null;
  return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v) ? v : null;
}

function lum(h: string): number {
  let s = h.slice(1);
  if (s.length === 3) s = [...s].map((c) => c + c).join('');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(s.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/** Top-level rules (inside @media too), as [selector, declarations]. */
function rules(): [string, Record<string, string>][] {
  const out: [string, Record<string, string>][] = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    const d: Record<string, string> = {};
    for (const part of m[2].split(';')) {
      const i = part.indexOf(':');
      if (i > 0) d[part.slice(0, i).trim()] = part.slice(i + 1).trim();
    }
    out.push([m[1].trim(), d]);
  }
  return out;
}

/**
 * Backgrounds that never hold text (bars, dots, rings, picture tiles), so inheriting the ink is fine.
 * Anything with words or icons in it must not be listed here: give it its own colour instead.
 */
const NO_TEXT = new Set([
  '.prog i', '.dots i.y', '.dots i.n', '.dots i.c', '.ur>.pic', '.pop .hv', '.card', '.sb', '.sb i', '.sb.m i',
  '.sbar i.g', '.sbar b', '.mg', '.chip .vg', '.mbar', '.opt', '.gw .pic,.gw .sp', '.chip .pic', '.node.dn .ring',
  '.node.cu .ring', '.node.lt .ring,.node.lk .ring', '.node.sk .ring', '.node.rv .ring', '.tdots span.dn',
  '.tdots span.on', '.node.rvp.lt .ring,.node.rvp.cu .ring', '.uprog i', '.node.lnp.lt .ring,.node.lnp.cu .ring',
  '.pbd i.on', '.tmeet .pic', '.node.dn .ring>.pic', '.res.g .bdg .ic',
]);

describe('stylesheet contrast', () => {
  it('text on every solid background is readable in light and dark', () => {
    const all = rules();
    // A selector's text colour can be set in another rule for the same selector (the last one wins).
    const colorOf = (sel: string) =>
      all.filter(([s, d]) => d.color && (s === sel || s.split(',').map((x) => x.trim()).includes(sel))).pop()?.[1].color;
    const bad: string[] = [];
    for (const [sel, d] of all) {
      const bgv = d['background-color'] ?? d.background;
      if (!bgv || sel.startsWith(':root') || sel.includes('::')) continue;
      // ...or by a less specific rule for the same element (.btn.mixc for .btn.mixc.wk).
      let own: string | undefined = d.color ?? colorOf(sel);
      for (let base = sel; !own && /^(\.[\w-]+){2,}$/.test(base); ) {
        base = base.replace(/\.[\w-]+$/, '');
        own = colorOf(base);
      }
      // A colour set on purpose next to the background is a design choice; the bug is inheriting the ink.
      if (own || NO_TEXT.has(sel)) continue;
      const cv = 'var(--ink)';
      for (const th of [0, 1] as Theme[]) {
        const bg = hex(bgv, th);
        const fg = hex(cv, th);
        if (!bg || !fg) continue;
        if (ratio(bg, fg) < 3) bad.push(`${sel} (${th ? 'dark' : 'light'}): ${fg} on ${bg}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

// Found by __audit() (2026-12-18): the 🎯 on hint and intro cards sat under the picture browser after it
// and couldn't be tapped.
describe('the 🎯 on picture cards is above the picture browser', () => {
  it('has a z-index', () => {
    expect(css).toMatch(/\.card\.pc>\.pin,\.pop>\.pin\{z-index:2\}/);
  });
});


// Joe, 2026-12-18: after Enter, the green panel's → had a red focus ring, which read as wrong.
describe('focus rings', () => {
  it('are never coral (coral means wrong)', () => {
    for (const m of css.matchAll(/[^{}]*:focus[^{]*\{[^}]*\}/g)) expect(m[0]).not.toMatch(/coral|#e5484d/i);
  });
});

// Joe, 2026-12-20: the li lesson's node (lape's yellow moon) was solid yellow once done: the picture
// was drawn in the same gold as a done ring. A done node's lone picture sits on a white plate, as the
// picture grid (.mg) already does, so no picture can match the ring.
describe('done path nodes keep their picture readable', () => {
  it('puts a lone picture on a white plate', () => {
    expect(css).toMatch(/\.node\.dn \.ring>\.pic\{[^}]*background:#fff[^}]*\}/);
    expect(css).toMatch(/\.mg\{[^}]*background:#fff/);
  });
});

// Joe, 2026-12-20: taps on the sentence blocks, and sometimes on other questions, seemed to do nothing on a phone.
// Quick taps on iPhones can read as a double-tap zoom and be dropped.
describe('taps on a phone', () => {
  it('are never taken as a double-tap zoom, and a pressed block or picture choice reacts', () => {
    const bare = css.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(bare).toMatch(/(^|[}\s])button\{touch-action:manipulation\}/);
    expect(bare).not.toMatch(/(button|\.tile|\.btn)[^{}]*\{[^}]*touch-action:(?!manipulation)/);
    expect(css).toMatch(/\.tile:not\(:disabled\):active\{transform:/);
    expect(css).toMatch(/\.opt:not\(:disabled\):active\{transform:/);
  });
});

// Bug (Joe, 2026-12-21): a labelled replay ("o pali sin") squashed into the small icon-only width.
describe('replay button size', () => {
  it('only an unlabelled replay is the small one', () => {
    expect(css).toContain('.act.two .btn.retk.gh:not(.lbl){flex:0 0 76px}');
    expect(css).not.toMatch(/\.act\.two \.btn\.retk\.gh\{flex:0 0/);
  });
  // Joe, 2026-12-21: the sentence-picture choices made the page scroll on a phone.
  it('sentence-picture choices fill the room left and size their scenes by height', () => {
    expect(css).toContain('.opts.one{flex:1 1 0;min-height:0;');
    expect(css).toMatch(/\.opts\.one \.opt\{container-type:size;/);
    expect(css).toMatch(/\.opts\.one \.scene\{--su:min\(1cqw,calc\([^}]*cqh[^}]*var\(--mw\)\)\)\}/);
  });
});

// User experience test, 2026-12-22 (Joe: fix all of these).
describe('lesson screens keep their parts apart', () => {
  it("picture choices shrink for the answer panel instead of going under it", () => {
    expect(css).toMatch(/\.body>\.opts:not\(\.one\)\{flex:1 1 0;min-height:\d+px;/);
    expect(css).toMatch(/\.body>\.opts:not\(\.one\)>\.opt\{container-type:size;min-height:0;/);
  });
  it('arrows and the swap button have their own space beside the pictures', () => {
    expect(css).toMatch(/\.pbr\{[^}]*padding:0 42px 18px/);
    expect(css).toMatch(/\.card\.swc\.sw\{padding-right:58px/);
    expect(css).toMatch(/#app\.kb \.card\.swc\.sw\{padding-right:58px\}/);
  });
  it('placed blocks are never squeezed onto each other', () => {
    expect(css).toMatch(/\.body>\.line,[^{]*\{flex:none\}/);
  });
  // Bug (Joe, 2026-12-22): it floated over the missed word, hiding its picture and name.
  it('the practise button never floats over the missed words', () => {
    expect(css).not.toMatch(/\.grpb\{[^}]*position:(sticky|absolute|fixed)/);
  });
  // Claude review, 2026-12-23: with nothing wrong, a sentence's picture spilled out of its word-sized chip.
  it('a sentence takes a whole row on end screens, in the green box too', () => {
    expect(css).toMatch(/\.grp:not\(\.sm\) \.chip\.st\{grid-column:1\/-1;flex-direction:row/);
  });
  // Tests ask in whole sentences now (Joe, 2026-12-29): nine right ones pushed the missed one's 🎯 off the screen.
  it('six or more right sentences take thinner rows, so the missed ones stay on screen', () => {
    expect(css).toMatch(/\.grp\.sm:has\(\.chip\.st:nth-child\(6\)\) \.chip\.st\{font-size:14px/);
  });
  // Picture review, 2026-12-23: dark hair, eyelids and arrows couldn't be seen on the word list's dark rows.
  it('pictures in lists sit on a light plate in dark mode', () => {
    expect(css).toMatch(/\.srow>\.pic,\.srow>\.vg\{background:light-dark\(transparent,#d8ecfb\)/);
  });
  it('the sun on end screens is not cut off', () => {
    expect(css).toMatch(/\.hero \.sun\{[^}]*top:\d+px;right:\d+px\}/);
  });
  // Joe, 2026-12-22: on his iPhone ? and ✓ sat behind the bar over the keyboard on moku.
  it('pictures fit the room the keyboard leaves', () => {
    // The rest of the app, behind the keyboard, is kept empty, and the picture's card takes what's left over the box.
    expect(css).toMatch(/#app\.kb::after\{[^}]*height:calc\(100% - var\(--kbh/);
    expect(css).toMatch(/#app:is\(\.kb,\.kept\) \.body>\.card\{flex:1 1 0;[^}]*container-type:size/);
    // Check, 2026-12-23: and on the 48 words with one set of pictures, whose grid is on the card itself, not in .pbr.
    for (const at of css.match(/#app(?:(?:\[data-scr=les\])?\.kb|:is\(\.kb,\.kept\)) [^{}]*\.pbr[^{}]*>\.vg[^{}]*\{/g)!) expect(at).toMatch(/:is\(\.pbr,\.tc\)>/);
    // Code review, 2026-12-24: and never on the small ones in a hint card.
    for (const at of css.match(/#app(?:(?:\[data-scr=les\])?\.kb|:is\(\.kb,\.kept\)) [^{},]*:is\(\.pbr,\.tc\)/g)!) expect(at).toMatch(/(\.kb|\.kept\)) \.body /);
    expect(css).toMatch(/#app:is\(\.kb,\.kept\) \.body :is\(\.pbr,\.tc\)>\.vg:not\(\.two,\.three\)\{width:min\([^}]*var\(--room\)/);
    expect(css).toMatch(/#app:is\(\.kb,\.kept\) \.swc \.scene\{--su:[^}]*cqh/);
  });
  // Joe, 2026-12-28: "Why has this image shrunk so much after I answered it": the same rules size it before and after (the
  // `:is(.kb,.kept)` ones above), with the same padding from side to side, so the pictures don't narrow either.
  it('an answered picture keeps the size it had over the keyboard', () => {
    const pad = (at: RegExp) => css.match(at)!.slice(1).reduce((a, x) => a + Number(x), 0);
    expect(css).toMatch(/#app\.kb \.card\{[^}]*padding:6px\}/);
    expect(css).toMatch(/#app\.kept \.body>\.card\{padding:6px\}/);
    // Not answered yet, the swap button is still there, in its own column.
    expect(css).toMatch(/#app\.kept \.body>\.card\.swc\.sw\{padding-right:58px\}/);
    expect(pad(/#app\.kept \.body\.fb>\.card\.swc\.sw\{padding-left:(\d+)px;padding-right:(\d+)px\}/)).toBe(6 + pad(/#app\.kb \.card\.swc\.sw\{padding-right:(\d+)px\}/));
  });
  // Joe, 2026-12-24: "Images a bit small?" iOS already leaves its keyboard's bar out of what's in view.
  it("the iPhone keyboard's bar is only taken off once", () => {
    expect(css).not.toContain('kbbar');
    expect(css).not.toMatch(/--kbh[^;}]*- 2\d\dpx/);
  });
  // Playing the places lessons, 2026-12-23: two rows of chips hid the last picture choice.
  it("a long sentence's chips stay on one row", () => {
    expect(css).toMatch(/\.sheet \.pinr:has\(>:nth-child\(4\)\)\{flex-wrap:nowrap/);
  });
  // Check, 2026-12-23: the red panel covered half of mu's and utala's pictures, and a story's blocks slid under it.
  it('an answered question makes room for its panel', () => {
    expect(css).toMatch(/\.body\.fb>\.tag\{display:none\}/);
    expect(css).toMatch(/\.body\.fb>\.tc>\.vg:not\(\.two,\.three\)[^{]*\{width:clamp\(96px,calc\(100vh - \d+px\)/);
    expect(css).toMatch(/\.body\.fb>\.line:has\(>:nth-child\(5\)\)\{display:none\}/);
  });
  it('earned stars have an outline that shows on a light page', () => {
    const line = css.match(/\.strs b\.on\{[^}]*-webkit-text-stroke:3px (#[0-9a-f]{6});paint-order:stroke fill/)![1];
    expect(ratio(line, '#ffffff')).toBeGreaterThan(3);
  });
  // Check, 2026-12-23: with the phone on its side, a story's choices were 58px high and the tour's pictures off screen.
  it('stories and the tour use the width of a phone on its side', () => {
    const side = css.split('@media (max-height:500px) and (orientation:landscape)').slice(1).join('');
    expect(side).toMatch(/\.opts\.one:has\(\.whole\)\{[^}]*repeat\(3,1fr\)/);
    expect(side).toMatch(/\.tour \.tbody\{[^}]*grid-template-columns:minmax\(0,2fr\) minmax\(0,3fr\)/);
    // Code review: "Now tap Next" sits over the first button, which has to be Next.
    expect(side).toMatch(/\.tour>\.tfoot\{[^}]*flex-direction:column-reverse/);
    // And it stays put when Back joins it after the first page (code review: a second tap there went back).
    expect(side).toMatch(/\.tour>\.tfoot>\.btn:not\(\.gh\):only-of-type\{margin-bottom:54px\}/);
  });
  // Joe, 2026-12-24: the tip "Tap moku to take it back" pushed moku away from the other blocks on the line.
  it('a tip under a block takes no width from the line', () => {
    expect(css).toMatch(/\.tgw>\.tcall\.tgt\{margin:12px -\d{3}px 0;/);
  });
});

// Joe's screenshot, 2026-12-29: at 36 by 12 the bar for 2/6 looked like a switch turned off.
it("a unit's progress is a thin line, on phones too", () => {
  const px = (v?: string) => parseFloat(v ?? 'NaN');
  const bars = rules().filter(([sel]) => /\.uprog$/.test(sel)).map(([, d]) => d);
  const high = px(bars.filter((d) => d.height).at(-1)!.height);
  for (const d of bars.filter((x) => x.width)) expect(px(d.width) / high).toBeGreaterThanOrEqual(6);
});

describe("the top bar isn't blurred on an iPhone (Joe, 2026-12-24)", () => {
  // From iOS 26 the phone blurs the top of a Home Screen app unless a fixed box with a plain colour is there. Only a real phone shows it.
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const edge = rules().filter(([sel]) => /(^|\s)\.edge$/.test(sel));
  const strip = edge.map(([, d]) => d).find((d) => d.position === 'fixed')!;

  it('has the strip in the page itself, so it is there from the start', () => {
    expect(html).toMatch(/<body>[\s\S]*<div class="edge" aria-hidden="true"><\/div>[\s\S]*<div id="root">/);
  });

  it('is what the phone looks for: fixed, full width, over 10px tall, on top, in a plain colour', () => {
    expect(strip).toMatchObject({ top: '0', left: '0', right: '0', 'z-index': '2147483647' });
    expect(parseFloat(strip.height)).toBeGreaterThan(10);
    for (const [, d] of edge) if (d['background-color']) expect(hex(d['background-color'], 0), d['background-color']).toBeTruthy();
    expect(css).toContain('@media (display-mode:standalone){.edge{display:block');
  });

  it('keeps the sky colour until the app is there, so the status bar matches the page while it starts', () => {
    expect(strip['background-color']).toBe('var(--sky)');
    expect(edge.find(([, d]) => d['background-color'] === 'var(--bg)')![0]).toMatch(/^body:has\(#app\)/);
  });

  it("can't be seen or get in the way of a tap", () => {
    expect(strip['background-clip']).toBe('text');
    expect(strip['pointer-events']).toBe('none');
  });
  // Playing it through, 2026-12-24: on the page that opens with its panel up, the panel sat at the top of the screen.
  it("a lesson's panel in the tour is always at the bottom", () => {
    expect(css).toMatch(/\.tour>\.sheet,\.tour>\.act:not\(\.tfoot\)\{order:1\}/);
  });
});

// Review, PR 104: beside the update button, the badge was hidden behind the character button.
it("the update button's badge stays on the button's corner", () => {
  const d = Object.assign({}, ...rules().filter(([sel]) => sel === '.ver.up .nbdg').map(([, x]) => x));
  expect(d).toMatchObject({ position: 'absolute', right: '-4px' });
  expect(d.left).toBeUndefined();
});
