import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { full } from '@toki/core';
import type { Controller } from './controller';
import { hasAlts } from './art/Art';
import { wear } from './art/me';
import { say, stopSpeaking, canSpeak, holdAudio, readyAudio, restAudio, wakeAudio } from './speech';
import type { Updater } from './update';
import { AppContext, UpdaterContext } from './ui/context';
import { HintPop, type Hint } from './ui/HintPop';
import { keyboardRoom } from './keyboard';
import { Lesson } from './ui/Lesson';
import { PathScreen } from './ui/Path';
import { Character } from './ui/Creator';
import { Done, Milestone, Overview, PlaceResults, Stats } from './ui/Screens';
import { Settings } from './ui/Settings';
import { Tour } from './ui/Tour';
import { Glide } from './ui/motion';

const WIDE = () => matchMedia('(min-width:1000px)').matches;
/** How long the path's opening reveal runs before it moves down to the next lesson. */
const REVEAL_MS = 1500;
const ANDROID = typeof navigator !== 'undefined' && /Android/.test(navigator.userAgent);

/**
 * Where Android's back button leaves the app. `mile` too: it's where back stops the placement quiz, and
 * leaving picks up there again once a unit is passed (review, 2026-12-24).
 */
const HOME = new Set<Controller['scr']>(['path', 'tour', 'mile']);

function Screen({ ctl }: { ctl: Controller }) {
  switch (ctl.scr) {
    case 'res':
      return <PlaceResults />;
    case 'mile':
      return <Milestone />;
    case 'path':
      return <PathScreen />;
    case 'les':
      return ctl.run && !ctl.run.finished ? <Lesson key={`${ctl.runSerial}-${ctl.run.i}`} /> : null;
    case 'ov':
      return <Overview />;
    case 'stats':
      return <Stats />;
    case 'done':
      return <Done />;
    case 'me':
      return <Character />;
    case 'tour':
      return <Tour />;
  }
}

/** What to read aloud when a screen or step first appears. */
function autoSayText(ctl: Controller): { key: unknown; t: string; bell?: boolean } | null {
  // A checked typing answer reads the right word out, whether you got it or not.
  const fb = ctl.scr === 'les' ? ctl.run?.fb : null;
  const cur = ctl.run?.step;
  if (fb && cur?.t === 'type') return { key: fb, t: cur.q === '_' ? cur.a : full(cur), bell: fb.ok === true };
  if (fb && cur?.t === 'typeS') return { key: fb, t: cur.s, bell: fb.ok === true };
  // Every right answer gets the da-ding, then the answer read out (Joe, 2026-12-22). Wrong and helped ones never ring.
  if (fb?.ok === true) return { key: fb, t: fb.txt, bell: true };
  const st = ctl.scr === 'les' && ctl.run && !ctl.run.fb ? ctl.run.step : undefined;
  if (!st) return null;
  if (st.t === 'typeS') return st.ear ? { key: st, t: st.s } : null;
  const t = st.t === 'learn' || st.t === 'pick' ? st.k : st.t === 'rule' ? st.p : st.t === 'pair' ? st.a[1] : st.t === 'among' ? st.k : st.t === 'tale' ? st.f[0].s : st.t === 'see' || st.t === 'pickS' ? st.s : null;
  return t ? { key: st, t } : null;
}

export function App({ ctl, updater = null }: { ctl: Controller; updater?: Updater | null }) {
  useSyncExternalStore(ctl.subscribe, ctl.getVersion);
  const app = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState<Hint | null>(null);
  const [kb, setKb] = useState(false);
  /**
   * The question that has been laid out over the keyboard. Its picture keeps that size (.kept) when it's answered, and when
   * the keyboard is put away before that ("Why has this image shrunk so much after I answered it", "Goes smol"; Joe,
   * 2026-12-28 and 29). Not on a page as wide as a computer (an iPad turned on its side), or if no keyboard ever came.
   */
  const fitted = useRef<unknown>(null);
  const [wide, setWide] = useState(WIDE);
  const lastSaid = useRef<unknown>(null);
  const lastAnswer = useRef<unknown>(null);
  // Where the lesson last was, and whether that was a new word's card.
  const lastCard = useRef<{ run: unknown; i: number; isNew: boolean } | null>(null);
  const lastScr = useRef<string | null>(null);
  // The learner has touched the screen since the path came up: don't move it under them.
  const touched = useRef(false);
  const p = ctl.p;
  // Before anything draws: every picture of mi is the learner's character.
  wear(p.look);

  // Hide the hint when the screen changes.
  const step = ctl.run?.step;
  const fb = ctl.run?.fb;
  useEffect(() => setHint(null), [ctl.scr, step, fb]);

  // Moving on silences whatever was still being read (Joe, 2026-12-21: a word or sentence went on playing
  // over the next question or screen when that one had nothing of its own to say). Before the read-aloud
  // effect below, so a step that says something new still does.
  useEffect(() => stopSpeaking(), [ctl.scr, ctl.runSerial, ctl.run?.i]);

  // Read new words and questions aloud.
  const announce = () => {
    const a = autoSayText(ctl);
    // Moving on from a new word's card (its sona! button) plays the soft wood chime (Joe, 2026-12-22), before
    // whatever the next step reads out. Example sentences and words already known don't.
    const was = lastCard.current;
    const r = ctl.run;
    const learned = !!was?.isNew && r === was.run && r?.i === was.i + 1;
    const cur = r?.step;
    lastCard.current = r && { run: r, i: r.i, isNew: (cur?.t === 'learn' || cur?.t === 'rule') && !cur.kn };
    if (a && a.key !== lastSaid.current && a.key !== lastAnswer.current) say(a.t, p.mute, learned ? 'wood' : a.bell ? 'bell' : undefined);
    else if (learned) say('', p.mute, 'wood');
    lastSaid.current = a?.key ?? null;
    // An answer sounds once: coming back to a lesson left on its answer panel mustn't ring again.
    if (a?.bell !== undefined) lastAnswer.current = a.key;
  };
  useEffect(announce);

  // An answer sounds in the tap itself, before its panel is drawn: drawing it first (and, on typing questions,
  // laying the screen out again as the keyboard goes) held the da-ding up (Joe, 2026-12-23).
  const sound = useRef(announce);
  sound.current = announce;
  useEffect(() => {
    const un = ctl.subscribe(() => {
      if (ctl.scr === 'les' && ctl.run?.fb) sound.current();
    });
    return () => void un();
  }, [ctl]);

  // Sound stays ready through a lesson, however long a question takes.
  // Not when muted: the tour's speaker demos still play then, and would keep other apps' music stopped (review).
  const hold = (ctl.scr === 'les' || ctl.scr === 'tour' || ctl.scr === 'me') && !p.mute;
  useEffect(() => holdAudio(hold), [hold]);
  // Opening a lesson is a tap, so sound can start up here rather than at its first answer.
  useEffect(() => {
    if (ctl.scr === 'les' && !p.mute) readyAudio();
  }, [ctl.scr, p.mute]);

  // Start each question at the top.
  useEffect(() => {
    app.current?.querySelector('.body')?.scrollTo(0, 0);
  }, [ctl.runSerial, ctl.run?.i, fb]);

  // Opening the path scrolls to what's next: the review, the current lesson, or the path's end.
  // (QA, 2026-12-18: after placement it opened at the top, thousands of pixels above the current lesson.)
  useEffect(() => {
    const toNext = (smooth = false) => {
      const sc = app.current?.querySelector<HTMLElement>('.body');
      const el = sc?.querySelector<HTMLElement>('.nuup, .node.rv, .node.cu, [data-testid=path-end]');
      if (sc && el) {
        // Scroll only the path's own scroller. Scrolling the element into view also moved the whole frame,
        // pushing the top bar out of sight (Joe, 2026-12-18).
        // Land just under the pinned practice buttons and unit banner, with room above the node.
        const pins = [...sc.querySelectorAll<HTMLElement>('.pcol > .mixrow, .pcol > .ubar')].reduce((h, x) => h + x.offsetHeight + 8, 0);
        const y = el.getBoundingClientRect().top - sc.getBoundingClientRect().top - pins - 24;
        if (y > 0 && smooth) sc.scrollTo({ top: sc.scrollTop + y, behavior: 'smooth' });
        else if (y > 0) sc.scrollTop += y;
      }
    };
    if (ctl.scr === 'path' && lastScr.current !== 'path') {
      // The visit that shows the path opening up: the new units animate in from the top first, then it moves down to
      // the next lesson, which was out of sight below the finished ones (user experience test, 2026-12-22).
      if (ctl.revealing) {
        ctl.revealing = false;
        const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(() => ctl.scr === 'path' && !touched.current && toNext(!still), still ? 0 : REVEAL_MS);
      } else toNext();
    }
    lastScr.current = ctl.scr;
  });

  useEffect(() => {
    touched.current = false;
    const on = () => (touched.current = true);
    addEventListener('pointerdown', on);
    addEventListener('wheel', on, { passive: true });
    return () => {
      removeEventListener('pointerdown', on);
      removeEventListener('wheel', on);
    };
  }, [ctl.scr]);

  // Android's back button goes back to the path instead of leaving the app. (Not on iPhones: a history entry there
  // turns a swipe from the screen's edge, as when browsing pictures, into "back".)
  const deep = ctl.notes || !HOME.has(ctl.scr);
  // One history entry while there's somewhere to go back to (guard). Closing a screen with its own button takes the
  // entry away again (undoing: that step back is ours, not the learner's), so back on the path still leaves the app.
  const guard = useRef(false);
  const undoing = useRef(false);
  useEffect(() => {
    if (!ANDROID) return;
    const sync = () => {
      const d = ctl.notes || !HOME.has(ctl.scr);
      if (undoing.current || d === guard.current) return;
      guard.current = d;
      if (d) history.pushState({ toki: 1 }, '');
      else {
        undoing.current = true;
        history.back();
      }
    };
    sync();
    const back = () => {
      if (undoing.current) undoing.current = false;
      else {
        guard.current = false;
        if (ctl.notes) ctl.act({ type: 'notes' });
        else if (!HOME.has(ctl.scr)) ctl.act({ type: 'path' });
      }
      // Still somewhere to go back to (Settings was open over a lesson): keep an entry for the next press.
      sync();
    };
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, [ctl, deep]);

  useEffect(() => {
    if (p.mute) restAudio(true);
  }, [p.mute]);

  // Off the screen, the app lets go of the phone's sound, so it's not on the lock screen as a music player.
  useEffect(() => {
    const hide = () => document.visibilityState === 'hidden' && restAudio();
    const gone = () => restAudio();
    const press = () => wakeAudio(ctl.p.mute);
    document.addEventListener('visibilitychange', hide);
    addEventListener('pagehide', gone);
    addEventListener('pointerdown', press, true);
    addEventListener('input', press, true);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      removeEventListener('pagehide', gone);
      removeEventListener('pointerdown', press, true);
      removeEventListener('input', press, true);
    };
  }, [ctl]);

  // A question left on screen while they're doing something else isn't a hard one.
  useEffect(() => {
    const away = () => ctl.away();
    document.addEventListener('visibilitychange', away);
    addEventListener('blur', away);
    return () => {
      document.removeEventListener('visibilitychange', away);
      removeEventListener('blur', away);
    };
  }, [ctl]);

  // Browsing a hint's pictures restarts its timer, and a hint that can be browsed stays longer.
  const [hintMoves, setHintMoves] = useState(0);
  useEffect(() => {
    if (!hint) return;
    const t = setTimeout(() => setHint(null), hasAlts(hint.s || hint.k) ? 6000 : 3500);
    return () => clearTimeout(t);
  }, [hint, hintMoves]);

  // Delegated listeners: speakers, tap hints, press-and-hold hints on buttons.
  useEffect(() => {
    const el = app.current!;
    let lp: ReturnType<typeof setTimeout> | undefined;
    let suppress = false;
    const show = (h: HTMLElement) => setHint({ k: h.dataset.h!, s: h.dataset.s, rect: h.getBoundingClientRect() });
    const down = (e: PointerEvent) => {
      // A new first finger: a long press whose click never came (iOS often sends none) mustn't eat this tap.
      // A second finger while one is held leaves it, so letting go of a hint still doesn't press the button.
      if (e.isPrimary) suppress = false;
      const h = (e.target as HTMLElement).closest<HTMLElement>('[data-h]');
      if (!h || !h.closest('button')) return;
      clearTimeout(lp);
      lp = setTimeout(() => {
        suppress = true;
        show(h);
      }, 450);
    };
    const cancel = () => clearTimeout(lp);
    const clickCapture = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-pin]')) return;
      if (suppress) {
        suppress = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      // In a list of words the whole row is the word, its picture included, and a second tap puts it away (Joe, 2026-12-29:
      // the underlined word alone was a small thing to hit).
      const row = t.closest('button') ? null : t.closest<HTMLElement>('[data-row]');
      if (row) {
        const k = row.dataset.row!;
        const pic = row.firstElementChild!;
        const from = pic.contains(t) ? pic : (row.querySelector('[data-h]') ?? pic);
        const rect = from.getBoundingClientRect();
        setHint((h) => (h?.row === k ? null : { k, rect, row: k }));
        e.stopPropagation();
        return;
      }
      const inPop = t.closest('#pop');
      if (!inPop) setHint(null);
      const hh = t.closest<HTMLElement>('[data-h]');
      if (hh && !hh.closest('button')) {
        show(hh);
        e.stopPropagation();
        return;
      }
      const s = t.closest<HTMLElement>('[data-say]');
      if (s && !(s as HTMLButtonElement).disabled) say(s.dataset.say!, ctl.p.mute, undefined, 'slow' in s.dataset);
    };
    const ctx = (e: Event) => {
      if ((e.target as HTMLElement).closest('[data-h]')) e.preventDefault();
    };
    el.addEventListener('pointerdown', down);
    for (const x of ['pointerup', 'pointercancel', 'pointerleave', 'swipestart']) el.addEventListener(x, cancel);
    el.addEventListener('click', clickCapture, true);
    el.addEventListener('contextmenu', ctx);
    return () => {
      el.removeEventListener('pointerdown', down);
      for (const x of ['pointerup', 'pointercancel', 'pointerleave', 'swipestart']) el.removeEventListener(x, cancel);
      el.removeEventListener('click', clickCapture, true);
      el.removeEventListener('contextmenu', ctx);
    };
  }, [ctl]);

  // On phones, a typing question fits the room above the keyboard (keyboard.ts).
  useEffect(() => {
    const el = app.current!;
    const inUse = () => el.dataset.scr === 'les' && document.activeElement?.id === 'ans' && !WIDE();
    const unscroll = () => {
      if (!el.classList.contains('kb') && !inUse()) return;
      window.scrollTo(0, 0);
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
      el.scrollTop = 0;
      const b = el.querySelector('.body');
      if (b) b.scrollTop = 0;
    };
    // Cleared when the app goes: one that ran after that failed (CI, 2026-12-28).
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const later = (f: () => void, ms: number) => {
      const id = setTimeout(() => {
        timers.delete(id);
        f();
      }, ms);
      timers.add(id);
    };
    const lay = (on: boolean, came: boolean) => {
      if (!on && !came) fitted.current = null;
      setKb(on);
    };
    const room = keyboardRoom(el, { typing: inUse, unscroll, lay });
    const resized = () => {
      // An iPad turned on its side is laid out like a computer (code review, 2026-12-24).
      setWide(WIDE());
      if (WIDE()) return setKb(false);
      unscroll();
      room.changed();
    };
    const fin = (e: FocusEvent) => {
      if ((e.target as HTMLElement).id === 'ans' && !WIDE()) {
        room.opening();
        [0, 80, 300, 650].forEach((t) => later(unscroll, t));
      }
    };
    const fout = (e: FocusEvent) => {
      if ((e.target as HTMLElement).id === 'ans')
        later(() => {
          if (document.activeElement?.id !== 'ans') setKb(false);
        }, 250);
    };
    el.addEventListener('focusin', fin);
    el.addEventListener('focusout', fout);
    window.visualViewport?.addEventListener('resize', resized);
    return () => {
      el.removeEventListener('focusin', fin);
      el.removeEventListener('focusout', fout);
      window.visualViewport?.removeEventListener('resize', resized);
      room.stop();
      timers.forEach(clearTimeout);
    };
  }, []);

  // Keyboard layout only while the answer box is on screen. Answering swaps the box for the
  // feedback sheet; leaving kb mode in that same render puts the sheet straight at the bottom,
  // instead of under the shrunk content and then jumping down once the keyboard has closed.
  const typing = ctl.scr === 'les' && (step?.t === 'type' || step?.t === 'typeS') && !fb;
  // Also clear the state itself, so a stale flag can't shrink the next question before its box is focused.
  useEffect(() => {
    if (!typing) setKb(false);
  }, [typing]);
  // Its picture keeps the size it had over the keyboard.
  if (kb && typing) fitted.current = step;
  const kept = ctl.scr === 'les' && !!step && fitted.current === step && !(kb && typing) && !wide;
  const cls = [p.mute && 'mu', kb && typing && 'kb', kept && 'kept', !canSpeak && 'nosay'].filter(Boolean).join(' ');
  return (
    <AppContext.Provider value={ctl}>
      <div className="stage">
        <div id="app" ref={app} className={cls || undefined} data-scr={ctl.scr} aria-live="polite">
          <UpdaterContext.Provider value={updater}>
            {/* The tour has its own, since most of what changes there is its own state. */}
            <Glide on={ctl.scr === 'les'}>
              <Screen ctl={ctl} />
              {hint && app.current && (
                // Another word's hint is another card, so it pops up there instead of jumping over.
                <HintPop key={`${hint.k} ${hint.rect.left} ${hint.rect.top}`} hint={hint} app={app.current} onMove={() => setHintMoves((n) => n + 1)} />
              )}
            </Glide>
          </UpdaterContext.Provider>
        </div>
        <Settings open={ctl.notes} />
      </div>
    </AppContext.Provider>
  );
}
