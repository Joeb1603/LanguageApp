/**
 * Movement (Joe, 2026-12-24: "make sure all movement is animated nicely"). What simply appears is animated in styles.css
 * ("Movement"). This file does what CSS can't: things that move because the layout changed (Glide), and things that
 * leave, which React has already taken away.
 *
 * Nothing here holds up a tap: the screen changes at once, as before, and only its drawing catches up, with transforms
 * the phone can run by itself. With "reduce motion" on, and in tests, nothing moves.
 */
import { Component, type ReactNode } from 'react';

/** Quick off the mark, soft landing. The same curve as --ease in styles.css. */
export const EASE = 'cubic-bezier(.22,1,.36,1)';
const GLIDE_MS = 340;
/** How long a block on its way lets taps through to what's under it. */
const FLY_MS = 140;

const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const canMove = () => typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function' && !still();

export function move(el: Element, frames: Keyframe[], ms: number, easing = EASE): Animation | undefined {
  return canMove() ? el.animate(frames, { duration: ms, easing }) : undefined;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** A box by its centre. */
const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
};

/** Where a page ends, not counting what runs on under a panel sliding up. */
export const bottomOf = (page: HTMLElement) => page.getBoundingClientRect().bottom + Math.min(0, parseFloat(page.style.marginBottom) || 0);

/** Where the bottom of something on a page is once every move is over. */
export function restBottom(el: HTMLElement, page: HTMLElement): number {
  let y = el.offsetHeight - page.scrollTop;
  for (let x: HTMLElement | null = el; x; x = x.offsetParent as HTMLElement | null) y += x.offsetTop;
  // The tour's piece of the path is scrolled itself, inside the page.
  for (let x = el.parentElement; x && x !== page; x = x.parentElement) y -= x.scrollTop;
  return y;
}

/** What glides when the layout around it changes. Not the rows that hold choices and blocks: those move one by one. */
const GLIDES = ':is(.body,.tbody)>*:not(.opts,.tiles,.tpick), .opt, .tile:not(.u), .tpick>*:not(.opts), .tpopw~*';
/** These change size too, and what's in them is scaled evenly, so a picture never looks stretched. */
const SIZED = '.opt, .card';
/** The answer panel (not the little ones a word card shows as examples), and what slides or fades away instead of vanishing. */
const PANEL = ':is(#app,.tour)>.sheet';
const LEAVES = `${PANEL}, #pop`;
const BARS = '.prog i, .segs i';

const partsOf = (el: Element) => (el.matches(SIZED) ? [...(el.querySelector(':scope>.pbr') ?? el).children] : []);

interface Was {
  page: Element | null;
  bottom: number;
  right: number;
  kb: boolean;
  fb: boolean;
  boxes: Map<unknown, { box: Box; parts: Map<Element, Box>; line: boolean }>;
  leaving: { el: HTMLElement; at: Box; app: Box }[];
  bar: number | null;
}

/** A block is another element once it's placed, so it's known by its number. */
const idOf = (el: Element) => (el instanceof HTMLElement && el.dataset.fl) || el;

const inLine = (el: Element) => !!el.closest('.line');

const moving = new WeakMap<Element, Animation>();
const gone = new WeakSet<Element>();

function run(el: Element, frames: Keyframe[]) {
  moving.get(el)?.cancel();
  const a = el.animate(frames, { duration: GLIDE_MS });
  moving.set(el, a);
}

/** From where it was to where it is, size included, with its parts kept in proportion all the way. */
function glide(el: Element, a: Box, b: Box, was: Map<Element, Box>, flies: boolean) {
  const sized = b.w > 0 && b.h > 0 && el.matches(SIZED) && (Math.abs(a.w - b.w) > 1 || Math.abs(a.h - b.h) > 1);
  // Something that only grew keeps its top where it was.
  if (!sized) a = { ...a, y: a.y - a.h / 2 + b.h / 2 };
  if (!sized && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1) return;
  const parts = sized ? partsOf(el).map((p) => ({ p, to: boxOf(p), base: getComputedStyle(p).transform.replace('none', ''), f: [] as Keyframe[] })).filter((x) => x.to.w > 0) : [];
  const own: Keyframe[] = [];
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const e = 1 - (1 - i / N) ** 4;
    const mix = (p: number, q: number) => p + (q - p) * e;
    const [x, y] = [mix(a.x, b.x), mix(a.y, b.y)];
    const [sx, sy] = sized ? [mix(a.w / b.w, 1), mix(a.h / b.h, 1)] : [1, 1];
    own.push({ transform: `translate(${x - b.x}px,${y - b.y}px) scale(${sx},${sy})` });
    for (const { p, to, base, f } of parts) {
      const from = was.get(p) ?? to;
      const s = mix(from.w / to.w, 1);
      const tx = (mix(from.x, to.x) - x) / sx - (to.x - b.x);
      const ty = (mix(from.y, to.y) - y) / sy - (to.y - b.y);
      // On top of a transform of its own (the browse arrows centre themselves with one).
      f.push({ transform: `${base} translate(${tx}px,${ty}px) scale(${s / sx},${s / sy})` });
    }
  }
  run(el, own);
  for (const { p, f } of parts) run(p, f);
  // A block flying to the line or back mustn't take the tap meant for the block it passes over. Only that one: the rest
  // can be tapped as they shift (pitfall 60).
  if (flies && el instanceof HTMLElement) {
    el.style.pointerEvents = 'none';
    setTimeout(() => (el.style.pointerEvents = ''), FLY_MS);
  }
}

/** A copy of something React has just removed, sliding or fading away. It can't be tapped, read out or focused. */
function leave({ el, at, app }: Was['leaving'][number]) {
  const root = document.getElementById('app');
  if (!root || gone.has(el)) return;
  gone.add(el);
  const copy = el.cloneNode(true) as HTMLElement;
  copy.removeAttribute('id');
  copy.classList.add('gone');
  Object.assign(copy.style, { left: `${at.x - at.w / 2 - (app.x - app.w / 2)}px`, top: `${at.y - at.h / 2 - (app.y - app.h / 2)}px`, width: `${at.w}px`, height: `${at.h}px` });
  // In a holder, so rules about a screen that has a panel don't take this for one.
  const holder = document.createElement('div');
  holder.className = 'ghost';
  holder.inert = true;
  holder.setAttribute('aria-hidden', 'true');
  holder.append(copy);
  root.append(holder);
  // Beside the question (a phone on its side), the panel leaves by the side it came from.
  const out = el.matches('.sheet') ? (at.w < app.w * 0.7 ? 'translateX(100%)' : 'translateY(100%)') : 'scale(.9)';
  const a = copy.animate([{}, { transform: out, opacity: el.matches('.sheet') ? 1 : 0 }], { duration: el.matches('.sheet') ? 240 : 140, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
  const done = () => holder.remove();
  a.onfinish = done;
  a.oncancel = done;
}

/** Whatever it holds glides to its new place when a change moves it, and panels slide away when they go.
 * It only sees changes that redraw it, so a tour step that keeps its own state has one of its own inside the tour's. */
export class Glide extends Component<{ on: boolean; children: ReactNode }> {
  getSnapshotBeforeUpdate(): Was | null {
    const root = canMove() && document.getElementById('app');
    if (!root) return null;
    const boxes: Was['boxes'] = new Map();
    if (this.props.on)
      for (const el of root.querySelectorAll(GLIDES)) boxes.set(idOf(el), { box: boxOf(el), parts: new Map(partsOf(el).map((p) => [p, boxOf(p)])), line: inLine(el) });
    const bar = root.querySelector(BARS);
    const app = boxOf(root);
    const page = root.querySelector<HTMLElement>('.body, .tbody');
    return {
      page,
      bottom: page ? bottomOf(page) : 0,
      right: page ? page.getBoundingClientRect().right : 0,
      fb: !!page?.matches('.fb'),
      kb: root.classList.contains('kb'),
      boxes,
      leaving: [...root.querySelectorAll<HTMLElement>(LEAVES)].map((el) => ({ el, at: boxOf(el), app })),
      bar: bar && bar.getBoundingClientRect().width,
    };
  }

  componentDidUpdate(_p: unknown, _s: unknown, was: Was | null) {
    const root = was && document.getElementById('app');
    if (!was || !root) return;
    for (const l of was.leaving) if (!l.el.isConnected) leave(l);
    // Each question has a bar of its own, so it carries on from where the last one's was.
    const bar = root.querySelector(BARS);
    const w = bar?.getBoundingClientRect().width ?? 0;
    if (bar && was.bar !== null && w > was.bar + 1) move(bar, [{ transform: `translateX(${was.bar - w}px)` }, { transform: 'none' }], 500);
    const page = root.querySelector<HTMLElement>('.body, .tbody');
    // Another question or tour page comes in by itself (styles.css).
    if (!this.props.on || !page || page !== was.page) return;
    // The keyboard coming up lays a typing question out for it straight away: it moves by itself quite enough.
    if (!was.kb && root.classList.contains('kb')) return;
    // Back to the top before measuring, as App does when a question is answered (only then: a hint opened later mustn't move it).
    if (!was.fb && page.matches('.body.fb') && page.scrollTop) page.scrollTop = 0;
    const els = [...root.querySelectorAll(GLIDES)].flatMap((el) => {
      const w0 = was.boxes.get(idOf(el));
      return w0 ? [{ el, w0 }] : [];
    });
    // Measured where they'll end up, not part way through an earlier move.
    for (const { el } of els) for (const x of [el, ...partsOf(el)]) moving.get(x)?.cancel();
    const to = els.map(({ el }) => boxOf(el));
    // The answer line glides with the blocks on it, so a block on it only has the rest of its own way to go.
    const l = els.findIndex(({ el }) => el.matches('.line'));
    const by = l < 0 ? { x: 0, y: 0 } : { x: els[l].w0.box.x - to[l].x, y: els[l].w0.box.y - els[l].w0.box.h / 2 - (to[l].y - to[l].h / 2) };
    els.forEach(({ el, w0 }, i) => {
      if (!to[i].w || !w0.box.w) return;
      const tile = el.matches('.tile');
      const from = tile && inLine(el) ? { ...w0.box, x: w0.box.x - by.x, y: w0.box.y - by.y } : w0.box;
      glide(el, from, to[i], w0.parts, tile && w0.line !== inLine(el));
    });
    // The panel takes its room from the page at once. The page goes on under it while it slides up, laid out as if it
    // didn't, so what's still there shows until it's covered.
    if (root.querySelector(PANEL)) {
      const now = getComputedStyle(page);
      // To the right instead with a phone on its side, where the panel comes in beside it.
      const lost = { Bottom: was.bottom - bottomOf(page), Right: was.right - page.getBoundingClientRect().right };
      for (const side of ['Bottom', 'Right'] as const) {
        if (lost[side] <= 1) continue;
        // Less what an earlier change, or a Glide inside this one, has just added.
        const pad = parseFloat(now[`padding${side}`]) + Math.min(0, parseFloat(page.style[`margin${side}`]) || 0);
        // The tour's page has a set width and is centred, so a margin alone would move it, not widen it.
        if (side === 'Right') Object.assign(page.style, { width: `${page.offsetWidth + lost.Right}px`, maxWidth: 'none', marginLeft: '0' });
        page.style[`margin${side}`] = `${-lost[side]}px`;
        page.style[`padding${side}`] = `${pad + lost[side]}px`;
        setTimeout(() => {
          page.style[`margin${side}`] = page.style[`padding${side}`] = '';
          if (side === 'Right') page.style.width = page.style.maxWidth = page.style.marginLeft = '';
        }, GLIDE_MS);
      }
    }
  }

  render() {
    return this.props.children;
  }
}

const scrolling = new WeakMap<Element, Animation>();

/** Ends a scroll still gliding, so places can be measured, and says how far it still had to go. */
export function settle(page: HTMLElement): number {
  let left = 0;
  for (const el of page.children) {
    const a = scrolling.get(el);
    if (!a) continue;
    if (a.playState === 'running') left = parseFloat(getComputedStyle(el).translate.split(' ')[1] ?? '0') || 0;
    a.cancel();
    scrolling.delete(el);
  }
  return left;
}

/** Scrolls a page by `by` px: it's there at once, and what's on it glides up. `left`: what an earlier glide still had to go. */
export function glideScroll(page: HTMLElement, by: number, but?: Element | null, left = settle(page)) {
  const from = page.scrollTop;
  page.scrollTop += by;
  const d = page.scrollTop - from + left;
  if (Math.abs(d) < 1) return;
  for (const el of page.children) {
    // `translate`, not transform, so it adds to a glide already under way.
    const a = el === but ? undefined : move(el, [{ translate: `0 ${d}px` }, { translate: '0 0' }], 450);
    if (a) scrolling.set(el, a);
  }
}

/** The swap button gave a question other pictures: they pop in, and its arrows turn. */
export function popPics() {
  const root = document.getElementById('app');
  root?.querySelectorAll('.opt>*, .swc .scene>*:not(.sgn)').forEach((el) => move(el, [{ transform: 'scale(.82)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], 280));
  root?.querySelectorAll('.swp .ic').forEach((el) => move(el, [{ transform: 'rotate(-180deg)' }, { transform: 'none' }], 380));
}
