/**
 * A hands-on English tour for new learners, written for people who rarely use apps. It
 * starts with what toki pona is, then has them try each control with real, easy words
 * ("Next" lights up once they have), shows a real lesson example, explains the path, and
 * shows how to put the app on the Home Screen. Tips sit next to what they point at, with an
 * arrow. After it, the app is toki pona only; the settings panel can show it again.
 */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { ALL_WORDS, GIVE_UP, LessonRun, PATH_UNITS, UNLOCK_STARS, isQuestion, lesson, nearly, ph, replay, sceneOf, seeded, type ProgressEvent, type Step as LessonStep } from '@toki/core';
import { AltCtx, Pic, PicBrowser, Scene, Svg100, Vg } from '../art/Art';
import { D } from '../art/pictures';
import type { Controller } from '../controller';
import { noteTourAt, tourReached } from '../seen';
import { canSpeak, say, stopSpeaking } from '../speech';
import { Bl, Icon, SysIcon } from './common';
import { AnswerRow, BuildTiles, GO_SETTLE_MS, PickCard, Sheet, TypeCard } from './Lesson';
import { HintCard } from './HintPop';
import { AppContext, useApp } from './context';
import { ReviewButtons, UnitBanner, UnitSection } from './Path';
import { Done as LessonEnd } from './Screens';
import { Glide, bottomOf, glideScroll, popPics, restBottom, settle } from './motion';

type Done = () => void;

/** A big pulsing ring around the thing to tap. */
const Glow = ({ on, children }: { on: boolean; children: ReactNode }) => <span className={`tglow${on ? ' on' : ''}`}>{children}</span>;

/** A speech bubble with an arrow pointing at what it's about: up (it's above) or down (below). */
/**
 * A tour tip. ok: green; ok={false}: coral, a wrong answer (QA, 2026-12-18: wrong tips were the same yellow as
 * instructions); unset: yellow. `aim`: a selector for the control it's about, inside the same step; the bubble
 * moves under it and its arrow points at it (Joe, 2026-12-18: "Tap ?" pointed at the check button).
 */
export function Callout({ dir = 'up', ok, aim, children }: { dir?: 'up' | 'down'; ok?: boolean; aim?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const box = el?.parentElement;
    const t = aim && el?.closest('.tbody, .tdemo-root, body')?.querySelector<HTMLElement>(aim);
    if (!el || !box || !t) return;
    const place = () => {
      // Measured from where its margin starts: the box's content edge (Codex, PR 29: padding put it 22px off), or, with
      // the phone on its side, the tour's second column.
      el.style.marginLeft = '0px';
      const x0 = el.getBoundingClientRect().left;
      const room = box.getBoundingClientRect().left + box.clientLeft + box.clientWidth - parseFloat(getComputedStyle(box).paddingRight) - x0;
      const tr = t.getBoundingClientRect();
      const w = el.offsetWidth;
      const cx = tr.left + tr.width / 2 - x0;
      // The bubble's left, kept inside its box, as near to centred on the target as fits.
      const left = Math.max(0, Math.min(room - w, cx - w / 2));
      el.style.marginLeft = `${left}px`;
      el.style.setProperty('--ax', `${Math.max(16, Math.min(w - 16, cx - left))}px`);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  });
  return (
    <div ref={ref} className={`tcall ${dir}${ok ? ' ok' : ok === false ? ' no' : ''}${aim ? ' aim' : ''}`} role="note" data-aim={aim}>
      {children}
    </div>
  );
}

/** A real word as it looks in lessons: the word, its sound line, and a dotted underline. */
const Word = ({ w, dots = true }: { w: string; dots?: boolean }) => (
  <>
    <b className={dots ? '' : 'nd'}>{w}</b>
    <i>{ph(w)}</i>
  </>
);

function WordStep({ done, ok }: { done: Done; ok: boolean }) {
  const [pinned, setPinned] = useState(false);
  const pin = { on: pinned, toggle: () => setPinned((x) => !x) };
  return (
    <>
      <p>In lessons, words with dots under them have a hint.</p>
      <div className="tdemo col">
        {/* The hint card as it looks in lessons, popping up above the word (Joe, 2026-12-18).
            The word starts near the top and glides down as the card pops up, so both fit on a phone. */}
        <div className={`tpopw${ok ? ' on' : ''}`} aria-hidden={!ok}>
          <div>
            <div className="pop tpop" data-testid={ok ? 'tour-hint' : undefined}>
              <HintCard k="suno" demoPin={pin} />
            </div>
          </div>
        </div>
        <Glow on={!ok}>
          <button className="tword" aria-label="hint word" onClick={done}>
            <Word w="suno" />
          </button>
        </Glow>
        <Callout ok={ok || undefined}>{ok ? "A hint shows the word's pictures. In lessons it closes by itself." : 'Tap the word'}</Callout>
      </div>
    </>
  );
}

function SoundStep({ done, ok }: { done: Done; ok: boolean }) {
  // Without a voice on this device there's nothing to try: say so and move on.
  useEffect(() => {
    if (!canSpeak) done();
    // Once, on showing the step (`done` is a new function each render).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!canSpeak)
    return (
      <>
        <p>Normally a blue speaker button reads words out loud.</p>
        <p className="tsub">This device or browser can't play speech, so you won't see it here. Everything else works.</p>
      </>
    );
  return (
    <>
      <p>The blue speaker button reads a word out loud.</p>
      <div className="tdemo">
        <span className="tword static">
          <Word w="suno" dots={false} />
        </span>
        <div className="tdemo col tight">
          <Glow on={!ok}>
            <button
              className="spk"
              aria-label="play sound"
              onClick={() => {
                // The demo plays even if the app is muted, so the learner hears what it does.
                say('suno', false);
                done();
              }}
            >
              <SysIcon n="spk" />
            </button>
          </Glow>
          {!ok && <Callout>Tap the speaker</Callout>}
        </div>
      </div>
      {ok && <Callout ok>Heard nothing? Turn your volume up.</Callout>}
      <p className="tsub">
        The speaker{' '}
        <span className="tinl" aria-hidden="true">
          <SysIcon n="spk" />
        </span>{' '}
        at the top of a lesson turns all sound on and off.
      </p>
    </>
  );
}

function SayLineStep({ done, ok }: { done: Done; ok: boolean }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <p>The grey line under a word shows how to say it, spelled the English way.</p>
      <div className="tdemo col">
        <span className="tword static">
          <b className="nd">suno</b>
          {show && <i>{ph('suno')}</i>}
        </span>
        <Glow on={!ok}>
          <button
            className={`tg${show ? ' on' : ''}`}
            aria-pressed={show}
            aria-label="sound line switch"
            onClick={() => {
              setShow(!show);
              done();
            }}
          >
            TOH-kee
            <s />
          </button>
        </Glow>
        {!ok && <Callout>This switch is at the top of the path. Tap it.</Callout>}
      </div>
      {/* One bubble at a time (QA, 2026-12-18: this tip and "Now tap Next" showed together). */}
      {ok && <p className="tsub">It hides or shows the line everywhere. Tap it again to bring the line back.</p>}
    </>
  );
}

/** What a step can use of the tour around it. `root` is where a docked panel goes; null outside the tour (tests). */
const TourCtx = createContext<{ next: () => void; root: HTMLElement | null; dock: (on: boolean) => void }>({
  next: () => undefined,
  root: null,
  dock: () => undefined,
});
/** Moves the tour on, for steps whose own button does it, as in the app. */
const useNext = () => useContext(TourCtx).next;

/**
 * Puts a lesson's own bottom part where the tour's Back and Next are, as in a lesson, so there's one way on: its own
 * button (Joe, 2026-12-24: the panel's → and the yellow Next both turned the page, which was confusing).
 */
function Dock({ children }: { children: ReactNode }) {
  const { root, dock } = useContext(TourCtx);
  useLayoutEffect(() => {
    dock(true);
    // Typing is over: the phone's keyboard would cover it.
    if (document.activeElement instanceof HTMLInputElement) document.activeElement.blur();
    return () => dock(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return root ? createPortal(children, root) : <>{children}</>;
}

type DemoAnswer = { ok: boolean | null; txt: string; v: string; near?: boolean };
/** The real answer panel, docked. Its → moves the tour on unless `onGo` says otherwise. Its 🎯 is a demo: nothing is saved. pin={null}: none. */
function DockSheet({ st, f, pin, onGo }: { st: object; f: DemoAnswer; pin?: { on: boolean; toggle: () => void } | null; onGo?: () => void }) {
  const next = useNext();
  const [on, setOn] = useState(false);
  return (
    <Dock>
      <Sheet st={st as LessonStep} demo={{ f, pin: pin === null ? undefined : (pin ?? { on, toggle: () => setOn((x) => !x) }), onGo: onGo ?? next, dock: true }} />
    </Dock>
  );
}

/** Reads an answer out as a lesson does, after the da-ding if it's right: from the tap (iPhones need that), and only if the app isn't muted. */
function useSpeak() {
  const { p } = useApp();
  return (t: string, right: boolean) => say(t, p.mute, right ? 'bell' : undefined);
}

function PickStep({ done, ok }: { done: Done; ok: boolean }) {
  const speak = useSpeak();
  const [sel, setSel] = useState<string | null>(null);
  return (
    <>
      <p>
        Many questions show a word and some pictures: tap the one that fits. You're not being tested yet, so tap the glowing one, with the <b>sun</b>.
      </p>
      {/* The real pick question; its answer panel docks at the bottom (DockSheet), as in a lesson. */}
      <div className="tpick">
        <PickCard
          target="suno"
          opts={['kili', 'telo', 'tomo', 'suno']}
          fb={ok ? { v: 'suno' } : null}
          wrong={sel && sel !== 'suno' ? sel : undefined}
          mark={ok ? undefined : 'suno'}
          onPick={(k) => {
            setSel(k);
            if (k === 'suno') {
              speak('suno', true);
              done();
            }
          }}
        />
      </div>
      {!ok && sel && sel !== 'suno' && <Callout ok={false}>That's not the sun. Tap the glowing picture.</Callout>}
      {ok && (
        <>
          <DockSheet st={{ t: 'pick', k: 'suno', o: [] }} f={{ ok: true, txt: 'suno', v: 'suno' }} />
          <Callout ok>Right! This green panel comes up after each answer. Tap → in it for the next question.</Callout>
        </>
      )}
    </>
  );
}

/** The purple swap button: tapping it gives every picture in a question another version. */
export function SwapStep({ done, ok }: { done: Done; ok: boolean }) {
  const speak = useSpeak();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (v) popPics();
  }, [v]);
  const swapped = v > 0 || ok;
  // The real pick question with its purple swap button, as in a lesson (QA, 2026-12-18: a mock-up whose word and
  // button were cut off under the top bar, with the Next bubble over its tip).
  return (
    <>
      <p>
        Not sure what a picture shows? Tap the <b>purple button</b> next to the word for different ones.
      </p>
      {!ok && (
        <Callout dir="down" ok={swapped || undefined}>
          {swapped ? 'Same words, new pictures. Now tap the birds' : 'Tap the purple button'}
        </Callout>
      )}
      <AltCtx.Provider value={() => v}>
        <div className={`tpick tsm${swapped ? '' : ' tswp'}`}>
          <PickCard
            target="waso"
            opts={['waso', 'tomo', 'suno', 'telo']}
            fb={ok ? { v: 'waso' } : null}
            mark={swapped && !ok ? 'waso' : undefined}
            swap={
              ok ? undefined : (
                <button className="swp" aria-label="swap pictures" onClick={() => setV((n) => n + 1)}>
                  <Icon n="swap" />
                </button>
              )
            }
            onPick={(k) => {
              if (k !== 'waso' || !swapped) return;
              speak('waso', true);
              done();
            }}
          />
        </div>
      </AltCtx.Provider>
      {ok && (
        <>
          <DockSheet st={{ t: 'pick', k: 'waso', o: [] }} f={{ ok: true, txt: 'waso', v: 'waso' }} />
          <Callout ok>Right! The new pictures still mean waso.</Callout>
        </>
      )}
    </>
  );
}

/** The sentence the listening page says. */
const SAID = 'jan li moku';

/** A listening question: the sentence is only heard, slowly with the tortoise, and the crossed-out ear shows its words instead. */
export function ListenStep({ done, ok }: { done: Done; ok: boolean }) {
  const { p } = useApp();
  const speak = useSpeak();
  const [quiet, setQuiet] = useState(false);
  const [wrong, setWrong] = useState<string>();
  // It plays by itself, as in a lesson. After the tour has stopped the last page's sound.
  useEffect(() => {
    if (ok) return;
    const t = setTimeout(() => say(SAID, p.mute), 0);
    return () => clearTimeout(t);
    // Once, on showing the step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <p>Once you know all its words well, a sentence may only be said. This one says <b>jan li moku</b>: tap the glowing picture.</p>
      <div className="tpick tsm">
        <PickCard
          isS
          target={SAID}
          opts={['soweli li lape', SAID]}
          fb={ok ? { v: SAID } : null}
          wrong={wrong}
          mark={ok ? undefined : SAID}
          // The demo plays even if the app is muted, like the speaker's own page.
          ear={quiet ? undefined : { onQuiet: () => setQuiet(true), onPlay: (slow) => say(SAID, false, undefined, slow) }}
          onPick={(k) => {
            setWrong(k === SAID ? undefined : k);
            if (k !== SAID) return;
            speak(SAID, true);
            done();
          }}
        />
      </div>
      {!ok && (
        <Callout dir="up" ok={wrong ? false : undefined}>
          {wrong ? (
            "That's not it. Tap the glowing picture."
          ) : quiet ? (
            'Now the words are shown. Lessons do this for the next hour. Tap the glowing picture.'
          ) : (
            <>
              <span className="tinl" aria-hidden="true">
                <Icon n="slow" />
              </span>{' '}
              says it slowly. Can't listen right now? Tap{' '}
              <span className="tinl" aria-hidden="true">
                <Icon n="noear" />
              </span>{' '}
              to see the words instead.
            </>
          )}
        </Callout>
      )}
      {ok && (
        <>
          <DockSheet st={{ t: 'pickS', s: SAID, o: [] }} f={{ ok: true, txt: SAID, v: SAID }} />
          <Callout ok>Right! Later on, you'll type some of what you hear too.</Callout>
        </>
      )}
    </>
  );
}

/** The first card of the lesson just tapped: the real picture browser, and the card's own button to move on. */
export function BrowseStep({ done, ok }: { done: Done; ok: boolean }) {
  const next = useNext();
  return (
    <>
      <p>
        This is a lesson. It starts with a new word, <b>waso</b>, and you can look through its pictures.
      </p>
      <div className="tbox tbrowse">
        <div className={`card tpb${ok ? '' : ' tarr'}`}>
          <PicBrowser k="waso" onMove={done} />
        </div>
        <span className="tword static">
          <Word w="waso" dots={false} />
        </span>
      </div>
      <Callout ok={ok || undefined}>
        {ok ? 'The dots show how many sets there are. Now tap the yellow button.' : 'Swipe the pictures, or tap the arrow'}
      </Callout>
      {ok && (
        <Dock>
          <div className="act">
            <button className="btn" aria-label="sona!" onClick={next}>
              <Bl i="sona" t="sona!" />
            </button>
          </div>
        </Dock>
      )}
    </>
  );
}

function TypeStep({ done, ok }: { done: Done; ok: boolean }) {
  const speak = useSpeak();
  const [v, setV] = useState('');
  const [fb, setFb] = useState<null | boolean | 'idk' | 'near'>(null);
  const again = () => {
    setV('');
    setFb(null);
  };
  const check = () => {
    const good = v.trim().toLowerCase() === 'suno';
    setFb(good || (nearly(v, 'suno') ? 'near' : false));
    // Spoken as in a lesson (unless muted), from the tap itself so iPhones allow it (Joe, 2026-12-18: the step promised a sound that never came).
    speak('suno', good);
    if (good) done();
  };
  return (
    <>
      <p>Some questions ask you to type the word for a picture.</p>
      {/* The real typing question, as in a lesson. */}
      <TypeCard k="suno" />
      {/* The real typing box and buttons from a lesson. */}
      <form
        className={`act tf tact${!ok && v ? ' tglowchk' : ''}`}
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <Glow on={!ok && !v}>
          <label className="inw">
            <Icon n="pen" />
            <input
              className="in"
              value={v}
              onChange={(e) => {
                setV(e.target.value);
                setFb(null);
              }}
              placeholder="tap here"
              aria-label="practice answer"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
            />
          </label>
        </Glow>
        <AnswerRow can={!!v.trim()} onIdk={() => setFb('idk')} submit />
      </form>
      {fb === null && !ok && <Callout aim={v ? '.tact .btn:not(.q)' : '.tact .in'}>{v ? 'Now tap the yellow check button' : 'Tap the box and type suno'}</Callout>}
      {fb === 'idk' && <Callout>In typing questions, ? gives you a letter. More on that soon. Now type suno and check.</Callout>}
      {/* The real answer panels (QA, 2026-12-18: a red box described the coral panel instead of showing it). */}
      {fb === false && (
        <>
          <DockSheet key="no" st={{ t: 'type', k: 'suno' }} f={{ ok: false, txt: 'suno', v }} onGo={again} />
          <Callout ok={false}>This is what a wrong answer looks like: the right word, and yours crossed out. Tap → and type suno.</Callout>
        </>
      )}
      {fb === 'near' && (
        <>
          <DockSheet key="near" st={{ t: 'type', k: 'suno' }} f={{ ok: null, near: true, txt: 'suno', v }} onGo={again} />
          <Callout>Only one letter off, so the panel is purple, not red. In a lesson, the word comes back later. Tap → and type suno.</Callout>
        </>
      )}
      {(fb === true || (ok && fb === null)) && (
        <>
          <DockSheet key="yes" st={{ t: 'type', k: 'suno' }} f={{ ok: true, txt: 'suno', v: 'suno' }} />
          <Callout ok>Right! You'll hear a da-ding, then the word.</Callout>
        </>
      )}
    </>
  );
}

/** Letter hints: in a typing question, each ? fills in one more letter (the real lesson box and buttons). */
export function LetterStep({ done, ok }: { done: Done; ok: boolean }) {
  const speak = useSpeak();
  const A = 'kili';
  const [v, setV] = useState('');
  const [n, setN] = useState(0);
  const [fb, setFb] = useState<null | boolean>(null);
  // Same rule as lessons: the right start of what's typed stays, plus the next letter.
  const letter = () => {
    const t = v.toLowerCase();
    let good = 0;
    while (good < t.length && good < A.length && t[good] === A[good]) good++;
    const k = Math.min(good + 1, A.length);
    setN(k);
    setV(A.slice(0, k));
    setFb(null);
  };
  const check = () => {
    const good = v.trim().toLowerCase() === A;
    // Typed it without a hint: fine, but the step wants a try of ?.
    setFb(good && !n ? null : good);
    // Lessons read each answer out; so does the tour.
    if (good || n > 0) speak(A, good && !n);
    if (good && n > 0) done();
  };
  let hint: string | null = null;
  if (!ok && fb === null) {
    if (!n) hint = 'Tap ? for the first letter';
    else if (v.trim().toLowerCase() !== A) hint = 'Tap ? again, or type the rest';
    else hint = 'Now tap the yellow check button';
  }
  return (
    <Glide on>
      <p>Stuck on a word you have to type? Tap ? and it fills in one letter at a time.</p>
      <TypeCard k="kili" />
      <form
        className={`act tf tact${hint === 'Now tap the yellow check button' ? ' tglowchk' : ''}`}
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <label className="inw">
          <Icon n="pen" />
          <input
            className="in"
            value={v}
            onChange={(e) => {
              setV(e.target.value);
              setFb(null);
            }}
            aria-label="practice answer"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
        </label>
        <AnswerRow can={!!v.trim()} onIdk={letter} submit />
      </form>
      {hint && <Callout aim={hint === 'Now tap the yellow check button' ? '.tact .btn:not(.q)' : '.tact .btn.q'}>{hint}</Callout>}
      {/* A hinted answer is a miss, so it gets the purple helped panel, as in a lesson (QA, 2026-12-18: it was green here). */}
      {fb === false && <DockSheet key="no" st={{ t: 'type', k: A }} f={nearly(v, A) ? { ok: null, near: true, txt: A, v } : { ok: false, txt: A, v }} onGo={() => setFb(null)} />}
      {(fb === true || (ok && fb === null)) && (
        <>
          <DockSheet key="yes" st={{ t: 'type', k: A }} f={{ ok: null, txt: A, v: '' }} />
          <Callout>A hint means you didn't quite know it: the panel turns purple with ↻, which means kili comes back later for more practice.</Callout>
        </>
      )}
    </Glide>
  );
}

/** Marking a hard word: the real answer panel's 🎯 button, on a demo answer. */
export function PinStep({ done, ok }: { done: Done; ok: boolean }) {
  const next = useNext();
  const [on, setOn] = useState(false);
  const pin = {
    on,
    toggle: () => {
      setOn((x) => !x);
      done();
    },
  };
  return (
    <>
      {/* QA, 2026-12-18: the text said 🎯 but the button draws a target ring; show the real icon inline. */}
      <p>
        Struggling with a word? Tap the target{' '}
        <span className="tinl" aria-hidden="true">
          <Icon n="tgt" />
        </span>{' '}
        after any answer to mark it.
      </p>
      <div className={`tpick tsm tpin${ok ? '' : ' tpinme'}`}>
        <PickCard target="kili" opts={['kili', 'telo', 'waso', 'tomo']} fb={{ v: 'kili' }} onPick={() => undefined} />
      </div>
      <Callout dir="down" ok={ok || undefined}>
        {ok
          ? on
            ? 'Marked! Marked words always come up in your purple practice rounds until you unmark them.'
            : 'Unmarked. Tap the target again to mark it.'
          : 'Tap the target in the green panel'}
      </Callout>
      <DockSheet st={{ t: 'pick', k: 'kili' }} f={{ ok: true, txt: 'kili', v: 'kili' }} pin={pin} onGo={() => ok && next()} />
    </>
  );
}

function IdkStep({ done, ok }: { done: Done; ok: boolean }) {
  const speak = useSpeak();
  // The real pick question with its wide ? button, and the real panel it brings up (QA, 2026-12-18: a bare ?).
  return (
    <>
      <p>
        Don't know an answer? Tap <b>?</b>, and the app knows what to teach you. You haven't met <b>moku</b> yet, so tap <b>?</b>.
      </p>
      <div className="tpick tsm">
        <PickCard target="moku" opts={['telo', 'moku', 'waso', 'tomo']} fb={ok ? { v: '' } : null} onPick={() => undefined} />
      </div>
      {ok ? (
        <>
          <DockSheet st={{ t: 'pick', k: 'moku' }} f={{ ok: null, txt: 'moku', v: '' }} />
          <Callout>The purple panel shows the answer. ↻ means moku comes back a bit later for more practice.</Callout>
        </>
      ) : (
        <>
          {/* No bubble here: the text says what to tap, and the ? glows. A bubble pushed it under the tour's buttons. */}
          <div className="act tact">
            <Glow on>
              <button
                className="btn gh q wide tq"
                aria-label="I don't know"
                onClick={() => {
                  speak('moku', false);
                  done();
                }}
              >
                ?
              </button>
            </Glow>
          </div>
        </>
      )}
    </>
  );
}

/** Which placed blocks to take back: the first one out of place and every one after it, by name. */
export function wrongHint(placed: string[], want: string[]): string {
  const k = placed.findIndex((w, i) => w !== want[i]);
  const back = placed.slice(Math.max(k, 0));
  const names = back.length > 1 ? `${back.slice(0, -1).join(', ')} and ${back[back.length - 1]}` : back[0];
  return `Wrong order: tap ${names} in the line to take ${back.length > 1 ? 'them' : 'it'} back`;
}

export function TilesStep({ done, ok }: { done: Done; ok: boolean }) {
  const speak = useSpeak();
  const words = ['jan', 'li', 'moku'];
  // The blocks as shuffled in a lesson: moku jan li.
  const tiles = ['moku', 'jan', 'li'];
  const MOKU = tiles.indexOf('moku');
  // Coming back to a finished step shows the built sentence (Codex, PR 27: it showed an empty line, every block locked).
  // Otherwise it starts with moku in the wrong place: our mistake, for the learner to fix, which shows that any
  // block can be taken back, not just the last (Joe, 2026-12-24).
  const [arr, setArr] = useState<number[]>(() => (ok ? words : ['jan', 'moku', 'li']).map((w) => tiles.indexOf(w)));
  const [tookBack, setTookBack] = useState(ok);
  const full = arr.length === words.length;
  // One block at a time, with its tip right under it (Joe, 2026-12-18).
  let guide: { i: number; line?: boolean; tip: string } | null = null;
  if (!ok && full && !tookBack) guide = { i: MOKU, line: true, tip: 'Tap moku to take it back' };
  else if (!ok && !full) guide = { i: MOKU, tip: 'Tap moku again' };
  const check = () => {
    speak(words.join(' '), true);
    done();
  };
  return (
    <Glide on>
      <p>
        Later you build sentences by tapping word blocks in order. This one should say <b>jan li moku</b>, but <b>moku</b> is in the wrong place.
      </p>
      {/* The real sentence question from a lesson: its picture, answer line and blocks. */}
      <div className="card swc tbuild">
        <Scene items={sceneOf('jan li moku')} />
      </div>
      <BuildTiles
        tiles={tiles}
        arr={arr}
        guide={guide}
        onTile={(i) => setArr([...arr, i])}
        onUntile={(i) => {
          setArr(arr.filter((x) => x !== i));
          setTookBack(true);
        }}
      />
      {/* The real buttons from under a lesson question. */}
      <div className={`act tact${!ok && full && tookBack ? ' tglowchk' : ''}`}>
        <AnswerRow can={!ok && full && tookBack} onIdk={() => undefined} onCheck={check} />
      </div>
      <div className="tdemo col">
        {!ok && full && tookBack && <Callout aim=".tact .btn:not(.q)">Now tap the yellow check button</Callout>}
        {ok && <Callout ok>Right! You can take back any block, even one in the middle, and the same check button is under every question.</Callout>}
      </div>
      {ok && <DockSheet st={{ t: 'build', s: 'jan li moku' }} f={{ ok: true, txt: 'jan li moku', v: '' }} pin={null} />}
    </Glide>
  );
}

/** A real lesson card, to show what a word with several pictures looks like. */
function OpenExample() {
  return (
    <div className="tbox">
      <div className="tboxh">A real lesson example</div>
      <div className="tdemo tight">
        <span className="tword static">
          <Word w="open" />
        </span>
        {canSpeak && (
          <button className="spk" aria-label="play open" onClick={() => say('open', false)}>
            <SysIcon n="spk" />
          </button>
        )}
      </div>
      <div className="tpair three">
        <div className="tcell">
          <Pic k="open" />
          <small>to open</small>
        </div>
        <div className="tcell">
          <Svg100 className="pic" body={D.start} />
          <small>to start</small>
        </div>
        <div className="tcell">
          <Svg100 className="pic" body={D.first} />
          <small>first</small>
        </div>
      </div>
    </div>
  );
}

/**
 * The path, explained one part at a time on a real piece of it (Joe, 2026-12-18, from the approved mockup): the unit
 * "o tawa" from the real path components, with demo progress. Each step dims everything but one part, with its tip
 * beside it. The demo learner moves on from step to step, so each circle is in the state its tip talks about (Joe,
 * 2026-12-24: the recap was already done, and the brain circle still locked).
 */
const PATH_K = PATH_UNITS.indexOf(1);
type Spot = { at: string; tip: ReactNode; done: string[] };
const SPOTS: Spot[] = [
  { at: 'unit', done: [], tip: 'The path is split into units, like this one. Each has a few lessons, then a test.' },
  { at: 'o-tawa', done: [], tip: 'The coral circle is your next lesson. Tap it.' },
  {
    at: 'o-tawa',
    done: ['o-tawa'],
    tip: `Finished lessons turn gold with a tick. Stars show how well you did, and missing a word ${GIVE_UP} times earns none. ${UNLOCK_STARS} stars open the next lesson. Redo one any time for more.`,
  },
  { at: 'review-1', done: ['o-tawa'], tip: '↻ circles are quick recaps of older words. One also turns up when words start to fade.' },
  { at: 'learn-1', done: ['o-tawa', 'review-1', 'pona-ala'], tip: '🧠🎯 circles practise the words you find hardest, just before the test.' },
  {
    at: 'test-1',
    done: ['o-tawa', 'review-1', 'pona-ala', 'learn-1'],
    tip: '🏁 is the unit test. Pass it to finish the unit and open the next one. You can try it early to skip ahead.',
  },
  {
    at: 'o-luka',
    done: ['o-tawa', 'review-1', 'pona-ala', 'learn-1'],
    tip: 'Grey circles are locked until you get there. Your first unit is just easy picture words.',
  },
];
/** The step that has you tap a circle. As on the path, that opens a lesson: the tour's next page (Joe, 2026-12-24: "not much happens"). */
const TAP = SPOTS.findIndex((s) => s.at === 'o-tawa');

/** Demo progress: everything before the unit "o tawa", then these lessons of it. */
const demoPath = (done: string[]): ProgressEvent[] =>
  ['nimi-open', 'moku', 'ma', 'test-3', 'o-open', ...done].map((lesson): ProgressEvent => ({
    type: 'lessonDone',
    t: Date.now(),
    lesson,
    stars: lesson === 'o-tawa' ? UNLOCK_STARS : 3,
  }));
/** Labels show as words, as they would for someone this far along. */
const ALL_KNOWN = ALL_WORDS.map((w): ProgressEvent => ({ type: 'answer', t: 1, lesson: 'x', step: 'type', word: w, ok: true, typed: true, expected: w, given: w }));

type DemoAct = { type: string; id?: string };
/** The real controller, seeing demo progress: taps do nothing here except what `act` picks out. */
const demoCtl = (ctl: Controller, done: string[], act: (a: DemoAct) => void, more: PropertyDescriptorMap = {}): Controller =>
  Object.create(ctl, {
    p: { value: replay([...demoPath(done), ...ALL_KNOWN]) },
    knownAtOpen: { value: new Set(ALL_WORDS) },
    demo: { value: true },
    needsReview: { value: () => false },
    partDone: { value: () => null },
    act: { value: act },
    ...more,
  });

/** Words in a demo screen open no hint card, by a tap or by holding a button: its 🎯 would mark a word for real (code review). */
function useNoHints(box: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const b = box.current;
    if (!b) return;
    b.querySelectorAll('[data-h]').forEach((x) => x.toggleAttribute('inert', true));
    const stop = (e: Event) => e.stopPropagation();
    b.addEventListener('pointerdown', stop);
    return () => b.removeEventListener('pointerdown', stop);
  });
}

/** Puts a tip above the part it's about, as wide as fits, its arrow pointing down at that part's middle. */
function placeTip(box: HTMLElement, tip: HTMLElement, el: Element) {
  const br = box.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const w = Math.min(300, box.clientWidth - 16);
  const cx = r.left + r.width / 2 - br.left;
  const left = Math.max(8, Math.min(box.clientWidth - w - 8, cx - w / 2));
  tip.style.width = `${w}px`;
  tip.style.left = `${left}px`;
  tip.style.setProperty('--ax', `${cx - left}px`);
  tip.style.top = `${Math.max(box.scrollTop + 8, r.top - br.top + box.scrollTop - tip.offsetHeight - 14)}px`;
}

export function PathWalk({ i }: { i: number }) {
  const { ctl } = useApp();
  const next = useNext();
  const spot = SPOTS[i];
  // Read at tap time, so a reused instance never answers for an earlier step (review, PR 30).
  const now = useRef({ spot, next });
  now.current = { spot, next };
  // The path's steps are one page, so the demo learner's progress moves on in place, circle by circle.
  const demo = useMemo(
    () => demoCtl(ctl, spot.done, (a) => a.type === 'les' && i === TAP && a.id === now.current.spot.at && now.current.next()),
    [ctl, spot, i],
  );
  const box = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const shown = useRef<string | null>(null);
  useLayoutEffect(() => {
    const b = box.current;
    const t = tip.current;
    const lit = b?.querySelector<HTMLElement>(spot.at === 'unit' ? '.ubar' : `.nw[data-id="${spot.at}"]`);
    if (!b || !t || !lit) return;
    // Only the lit part can be reached; the rest is dimmed scenery.
    b.querySelectorAll<HTMLElement>('.nw, .ubar').forEach((x) => {
      const on = x === lit;
      x.classList.toggle('spot', on);
      x.toggleAttribute('inert', !on);
      x.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
    // Placed again when the screen turns or resizes (Codex, PR 30).
    const place = () => {
      const ring = lit.querySelector<HTMLElement>('.ring') ?? lit;
      // Tapping Next quickly gets here with the path still on its way to the last circle.
      const left = settle(b);
      // Scroll the mini path (not the page: pitfall 24) so the circle sits low, with room for its tip above.
      const br = b.getBoundingClientRect();
      const r = ring.getBoundingClientRect();
      const by = r.top + r.height / 2 - (br.top + b.clientHeight * 0.66);
      // On to the next circle: the path glides along to it (after the tip is placed, from where it will be).
      const on = shown.current !== null && shown.current !== spot.at;
      shown.current = spot.at;
      const from = b.scrollTop;
      b.scrollTop += by;
      const moved = b.scrollTop - from;
      placeTip(b, t, ring);
      if (on || left) {
        b.scrollTop = from;
        glideScroll(b, moved, t, left);
      }
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  });
  useNoHints(box);
  return (
    <>
      <p>{i <= TAP ? 'This is your path. You move down it as you finish lessons.' : i === TAP + 1 ? 'Back on the path, your lesson is done.' : 'Further down the path:'}</p>
      <AppContext.Provider value={demo}>
        <div className="tpath tspot" ref={box} data-testid="path-walk">
          <UnitBanner k={PATH_K} />
          <UnitSection k={PATH_K} divider={false} />
          <UnitSection k={PATH_K + 1} />
          <div className="tcall down tside" role="note" ref={tip} data-spot={spot.at} key={spot.at}>
            {spot.tip}
          </div>
        </div>
      </AppContext.Provider>
    </>
  );
}

/** What each button on a lesson's end screen does, in the order the tour has you tap them. */
const END: { act: string; at: string; tip: string }[] = [
  { act: 'prac', at: '.btn.prac', tip: "Practise only the words you missed. This doesn't change the lesson's stars. Tap it." },
  { act: 'retake', at: '.act .retk', tip: 'Do the whole lesson again to earn more stars. Your best result is kept. Tap it.' },
  { act: 'path', at: '.act .btn:not(.retk)', tip: 'Go back to the path. Tap it.' },
];

/** The real end screen of a lesson with one word missed, one button at a time (Joe, 2026-12-24). */
export function EndStep() {
  const { ctl } = useApp();
  const next = useNext();
  const [n, setN] = useState(0);
  const now = useRef({ n, next });
  now.current = { n, next };
  const [demo] = useState(() => {
    const run = new LessonRun(lesson('o-tawa'), replay(demoPath([])), seeded(1), Date.now());
    let missed = false;
    while (!run.finished) {
      const st = run.step!;
      if (isQuestion(st)) {
        const right = st.t === 'pick' ? st.k : st.t === 'type' ? st.a : null;
        const miss: boolean = !missed && st.t === 'pick' && st.k === 'lukin';
        missed ||= miss;
        if (miss || right === null) run.answer('idk', '', Date.now());
        else run.answer(st.t === 'pick' ? 'opt' : 'chk', right, Date.now());
      }
      run.next();
    }
    run.complete(Date.now());
    return demoCtl(
      ctl,
      ['o-tawa'],
      (a) => {
        const at = now.current.n;
        if (a.type !== END[at]?.act) return;
        // The last one goes back to the path: the tour's next page.
        if (at + 1 === END.length) return now.current.next();
        now.current.n = at + 1;
        setN(at + 1);
      },
      { run: { value: run } },
    );
  });
  const box = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const spot = END[n];
  useLayoutEffect(() => {
    const b = box.current;
    if (!b) return;
    const lit = b.querySelector<HTMLElement>(spot.at);
    // Only the button being explained can be tapped.
    b.querySelectorAll<HTMLElement>('button').forEach((x) => {
      const on = x === lit;
      x.toggleAttribute('inert', !on);
      x.classList.toggle('tpulse', on);
    });
    const t = tip.current;
    if (!lit || !t) return;
    const place = () => {
      const sc = lit.closest<HTMLElement>('.body');
      // Scroll the demo's own list, so the button sits low with room for its tip above.
      if (sc) sc.scrollTop += lit.getBoundingClientRect().bottom - sc.getBoundingClientRect().bottom + 8;
      placeTip(b, t, lit);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [spot]);
  useNoHints(box);
  return (
    <>
      <p>Every lesson ends like this. Here, one word was missed.</p>
      <AppContext.Provider value={demo}>
        <div className="tpath tscr" ref={box} data-testid="lesson-end">
          <LessonEnd />
          <div className="tcall down tside" role="note" ref={tip} key={n}>
            {spot.tip}
          </div>
        </div>
      </AppContext.Provider>
    </>
  );
}

/** Running as an installed app (from the Home Screen) rather than in a browser tab. */
export const isInstalled = (): boolean =>
  (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone)').matches) ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

type Phone = 'iphone' | 'android';
const guessPhone = (): Phone => (/Android/i.test(navigator.userAgent) ? 'android' : 'iphone');

/** Chrome's install offer, caught in main.tsx, if the browser made one. */
interface InstallPrompt extends Event {
  prompt(): Promise<void>;
}
type WithInstall = Window & { tpInstall?: InstallPrompt };
const installPrompt = (): InstallPrompt | undefined => (window as WithInstall).tpInstall;

/** The install offer, kept up to date: it can arrive late, and it can only be used once. */
function useInstallPrompt(): [InstallPrompt | undefined, () => void] {
  const [bip, setBip] = useState(installPrompt);
  useEffect(() => {
    const on = () => setBip(installPrompt());
    addEventListener('tp-install', on);
    return () => removeEventListener('tp-install', on);
  }, []);
  const use = () => {
    if (!bip) return;
    (window as WithInstall).tpInstall = undefined;
    setBip(undefined);
    bip.prompt().catch(() => undefined);
  };
  return [bip, use];
}

const Key = ({ children }: { children: ReactNode }) => <span className="tkey">{children}</span>;

function HomeScreenStep() {
  const [phone, setPhone] = useState<Phone>(guessPhone);
  const [bip, install] = useInstallPrompt();
  const steps: Record<Phone, ReactNode[]> = {
    iphone: [
      <>
        In Safari, tap the <Key>☰</Key> menu button on the left of the address bar.
        <span className="tsub"> No ☰? Tap <Key>•••</Key> on the right of it. No ••• either? Go to step 2: Share is at the bottom of the screen.</span>
      </>,
      <>
        Tap <Key>⇧ Share</Key>.
      </>,
      <>
        Tap <Key>⌄ View More</Key>.
      </>,
      <>
        Tap <Key>⊞ Add to Home Screen</Key>, then <b>Add</b>.
      </>,
    ],
    android: [
      <>
        In Chrome, tap the <Key>⋮</Key> menu at the top right.
      </>,
      <>
        Tap <Key>Install app</Key> or <Key>Add to Home screen</Key>.
      </>,
      <>
        Tap <b>Install</b>.
      </>,
    ],
  };
  return (
    <>
      <p>Put toki pona on your Home Screen so it opens like an app, full screen, and works offline.</p>
      {bip && (
        <button className="btn tinstall" onClick={install}>
          Install now
        </button>
      )}
      <div className="ttabs" role="tablist">
        {(['iphone', 'android'] as const).map((k) => (
          <button key={k} role="tab" aria-selected={phone === k} className={phone === k ? 'on' : ''} onClick={() => setPhone(k)}>
            {k === 'iphone' ? 'iPhone' : 'Android'}
          </button>
        ))}
      </div>
      <ol className="tsteps">
        {steps[phone].map((s, j) => (
          <li key={j}>{s}</li>
        ))}
      </ol>
      {/* QA, 2026-12-18: this said progress carries over, but on iPhone the Home Screen app keeps its own, apart from Safari. */}
      <p className="tsub">
        {phone === 'iphone'
          ? "Then open toki pona from your Home Screen and start there. On iPhone it keeps its own progress, separate from Safari's."
          : 'Then open toki pona from your Home Screen and start there.'}{' '}
        Rather stay in the browser? Tap <b>Continue in the browser</b>.
      </p>
    </>
  );
}

interface Step {
  h: string;
  /** Steps with a task: Next waits until it's done. */
  task?: (done: Done, ok: boolean) => ReactNode;
  body?: ReactNode;
  /** Leave the step out (the Home Screen guide when already installed). */
  skip?: () => boolean;
  /** The Next button's label, when it isn't "Next". */
  next?: string;
}

/** One page per part of the path (Joe, 2026-12-18). */
const pathStep = (_: Spot, i: number): Step => (i === TAP ? { h: 'The path', task: () => <PathWalk i={i} /> } : { h: 'The path', body: <PathWalk i={i} /> });

/** The practice buttons at the top of the path and on a unit's bar, and how they differ from its lessons (Joe, 2026-12-24/29). */
function PracticeStep() {
  const { ctl } = useApp();
  const [demo] = useState(() => demoCtl(ctl, ['o-tawa', 'review-1', 'pona-ala', 'learn-1', 'test-1', 'o-luka'], () => undefined));
  return (
    <>
      <p>Finish the first unit and these appear at the top of the path. Blue mixes the words you know. Purple is for your weakest words, and any you marked.</p>
      <AppContext.Provider value={demo}>
        <div className="mixrow tmix" inert>
          <ReviewButtons />
        </div>
        <p>The brain button on a unit's bar practises just that unit:</p>
        <div className="tubar" inert>
          <UnitBanner k={PATH_K + 1} />
        </div>
      </AppContext.Provider>
      <p>Practice is extra: it earns no stars and doesn't move you down the path. The recap and brain circles do both.</p>
    </>
  );
}

export const STEPS: Step[] = [
  // First, in a browser only: on iPhone the Home Screen app keeps its own progress, so adding it after the tour
  // meant doing the tour twice (Joe, 2026-12-18).
  { h: 'First, add it to your Home Screen', body: <HomeScreenStep />, skip: isInstalled, next: 'Continue in the browser' },
  {
    h: 'Welcome!',
    body: (
      <>
        <div className="tpics">
          <Pic k="pona" />
        </div>
        <p>You'll learn toki pona in toki pona.</p>
        <p>This short tour, in English, shows you how everything works.</p>
      </>
    ),
  },
  {
    h: 'What is toki pona?',
    body: (
      <>
        <p>
          toki pona is a small language made by the Canadian linguist <b>Sonja Lang</b>, who first shared it online in <b>2001</b>.
        </p>
        <p>
          It has only about <b>120 words</b>. Each one covers a broad idea, and you combine them to say more. It has 14 sounds,
          with simple spelling, and no tricky grammar.
        </p>
        <p>
          The name means something like "good language". Its idea is to keep things simple: think about what really matters, and
          notice the good in small things.
        </p>
        <details className="tmore">
          <summary>Read more</summary>
          <p>
            Lang made it partly to simplify her own thoughts during a hard time. It draws on languages such as English, Finnish,
            Tok Pisin and Dutch, and on ideas from Taoism.
          </p>
          <p>
            Her book <i>Toki Pona: The Language of Good</i> came out in 2014. A dictionary of how speakers use the words followed in
            2021. Today there are thousands of speakers online, sharing chat, songs, stories and art.
          </p>
          <p>
            Because there are so few words, many things are said by describing them. Learners often say it's one of the quickest
            languages to start speaking.
          </p>
        </details>
      </>
    ),
  },
  {
    h: 'How this app works',
    body: (
      <>
        <p>
          There are <b>no translations</b> here. Instead, every word comes with <b>pictures</b>, so you learn what it means by
          seeing them, the way a child does.
        </p>
        <div className="tbox">
          <div className="tboxh">How you'll meet a word</div>
          <div className="tmeet">
            <Vg k="suno" />
            <span className="tword static">
              <Word w="suno" />
            </span>
          </div>
        </div>
        <p>The pictures show the idea. Under them is the word, and under that, grey, is how to say it.</p>
        <p className="tsub">This tour is the only English in the app. Next, how words work.</p>
      </>
    ),
  },
  { h: 'Getting a hint', task: (d, ok) => <WordStep done={d} ok={ok} /> },
  { h: 'Hearing a word', task: (d, ok) => <SoundStep done={d} ok={ok} /> },
  { h: 'How to say it', task: (d, ok) => <SayLineStep done={d} ok={ok} /> },
  // One page, not two (Joe, 2026-12-24): it used to explain what one picture or several means, with waso as a word
  // with one picture. Nearly every word is a collage now, so there's one thing to say.
  {
    h: 'One word, many things',
    body: (
      <>
        <div className="tbox">
          <div className="tboxh">From real lessons</div>
          <div className="tpair">
            <div className="tcell">
              <Vg k="soweli" />
              <small className="tw">soweli</small>
              <small className="tmean">animals, in general</small>
            </div>
            <div className="tcell">
              <Vg k="waso" />
              <small className="tw">waso</small>
              <small className="tmean">birds, in general</small>
            </div>
          </div>
        </div>
        <p>
          toki pona has only about 120 words, so each word covers a lot. Most words show <b>a few pictures at once</b>, and the
          word means <b>what they have in common</b>.
        </p>
        <p>The pictures change too, so look for the idea, not one drawing.</p>
      </>
    ),
  },
  {
    h: 'One word, several meanings',
    body: (
      <>
        <OpenExample />
        <p>
          Some words come with a few different pictures. <b>open</b> can mean to open, to start, or the first. They're linked:
          opening something starts it.
        </p>
        <p>In lessons there's no English under the pictures. Look for what links them.</p>
      </>
    ),
  },
  // Then someone's first lesson, start to finish (Joe, 2026-12-24): the path, a lesson's questions, its end screen, and
  // back on the path for the rest. On these pages the lesson's own buttons move the tour on, not the tour's Next.
  ...SPOTS.slice(0, TAP + 1).map(pathStep),
  { h: 'A new word', task: (d, ok) => <BrowseStep done={d} ok={ok} /> },
  { h: 'Choosing a picture', task: (d, ok) => <PickStep done={d} ok={ok} /> },
  { h: 'Different pictures', task: (d, ok) => <SwapStep done={d} ok={ok} /> },
  { h: 'Only hearing a sentence', task: (d, ok) => <ListenStep done={d} ok={ok} />, skip: () => !canSpeak },
  { h: "When you don't know", task: (d, ok) => <IdkStep done={d} ok={ok} /> },
  { h: 'Typing an answer', task: (d, ok) => <TypeStep done={d} ok={ok} /> },
  { h: 'One letter at a time', task: (d, ok) => <LetterStep done={d} ok={ok} /> },
  { h: 'Marking a hard word', task: (d, ok) => <PinStep done={d} ok={ok} /> },
  { h: 'Building a sentence', task: (d, ok) => <TilesStep done={d} ok={ok} /> },
  { h: 'The end of a lesson', task: () => <EndStep /> },
  ...SPOTS.slice(TAP + 1).map((sp, j) => pathStep(sp, j + TAP + 1)),
  { h: 'Practice any time', body: <PracticeStep /> },
  {
    h: 'The other buttons',
    body: (
      <ul className="tlist">
        <li>
          <span className="tico dk">
            <Icon n="stats" />
          </span>
          See how well you know each word.
        </li>
        <li>
          <span className="tico">
            <Pic k="mi" />
          </span>
          Your character.
        </li>
        <li>
          <span className="tico dk big">i</span>
          Settings, backups, and this tour again.
        </li>
        <li>
          <span className="tico">
            <SysIcon n="x" />
          </span>
          Leave a lesson. Come straight back to carry on.
        </li>
        <li>
          <span className="tico">
            <Icon n="redo" />
          </span>
          Start the lesson again.
        </li>
        <li>
          <span className="tico">
            <Icon n="arrow" />
          </span>
          Buttons start as pictures only. Their words appear, with a ✨, once you've learned them.
        </li>
      </ul>
    ),
  },
  {
    h: "You're ready!",
    body: (
      <>
        <div className="tpics">
          <Pic k="pona" />
        </div>
        <p>
          From here on, everything is in toki pona. Take your time, use the hints, and tap ? whenever you're unsure.
        </p>
        <FirstQuestion />
        <p className="tsub">
          You can see this tour again from the <b>i</b> button.
        </p>
      </>
    ),
  },
];

/** On the first run the tour ends by asking, in English, where to start (Joe: no English after the tour). */
function FirstQuestion() {
  const { ctl, act } = useApp();
  if (!ctl.tourFirstRun) return null;
  // One button per answer, with what it does written on it (Joe: no separate icons and buttons).
  return (
    <>
      <p className="tq1">
        <b>Have you learned any toki pona before?</b>
      </p>
      <div className="tans">
        <button className="btn yes" onClick={() => act({ type: 'tourDone', then: 'test' })}>
          <b>Yes</b>
          <small>A check, in toki pona, finds where to start. It saves after each part you pass.</small>
        </button>
        <button className="btn no" onClick={() => act({ type: 'tourDone', then: 'new' })}>
          <b>No</b>
          <small>Start with the first simple lesson.</small>
        </button>
      </div>
    </>
  );
}

/** A step's heading, numbered where several share one (the path's). */
const stepId = (s: Step) => `${s.h} ${STEPS.filter((x) => x.h === s.h).indexOf(s) + 1}`;

export function Tour() {
  const { act, ctl } = useApp();
  const [steps] = useState(() => STEPS.filter((s) => !s.skip?.()));
  // A first run picks up where it was if the page was refreshed (Joe, 2026-12-24: it went back to the Home Screen step).
  const [i, setI] = useState(() =>
    ctl.tourAtEnd ? steps.length - 1 : ctl.tourFirstRun ? Math.max(0, steps.findIndex((s) => stepId(s) === tourReached())) : 0,
  );
  const [done, setDone] = useState<Set<number>>(new Set());
  const last = i === steps.length - 1;
  const s = steps[i];
  // Pages come in from the side you're heading to.
  const way = useRef<{ i: number; page?: string | number; back: boolean }>({ i, page: undefined, back: false });
  // The path's steps are one page: changing direction there mustn't bring it in again.
  const page = s.h === 'The path' ? 'path' : i;
  if (way.current.i !== i) way.current = { i, page, back: page === way.current.page ? way.current.back : i < way.current.i };
  const ok = done.has(i);
  const ready = !s.task || ok;
  // A lesson's own panel or button stands in for Back and Next (Dock).
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [docked, setDocked] = useState(false);
  // Back comes up right where the panel's → was, so a double tap on → went back a page (code review; pitfall 75).
  const footAt = useRef(0);
  const dock = (on: boolean) => {
    if (!on) footAt.current = Date.now();
    setDocked(on);
  };
  useEffect(() => {
    if (ctl.tourFirstRun) noteTourAt(stepId(s));
  }, [ctl, s]);
  // A word read out on one step stops when you move to another (Joe, 2026-12-21).
  useEffect(() => stopSpeaking(), [i]);
  // Keep the newest hint bubble or feedback on screen: on a small phone a step's demo can push it
  // below the bottom buttons (Joe, 2026-12-18). Only the step's own scroller moves.
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const b = body.current;
    if (!b) return;
    b.scrollTop = 0;
    // Only a new bubble moves the page, so looking around (scrolling up, swiping a picture) isn't undone.
    let seen: Element | null = null;
    let seenText = '';
    const timers: number[] = [];
    const reveal = () => {
      const tips = [...b.querySelectorAll<HTMLElement>('.tcall, .tfb')].filter((x) => x.offsetParent);
      const tip = tips[tips.length - 1];
      if (!tip) return;
      // Clear of the "Now tap Next" bubble too, which floats over the bottom of the page.
      // On its side the phone has it off to the right, over nothing.
      const nx = document.querySelector('.tour .tnext')?.getBoundingClientRect();
      const page = b.getBoundingClientRect();
      const limit = Math.min(bottomOf(b), nx && nx.left < page.right ? nx.top : Infinity);
      const over = restBottom(tip, b) + 12 - limit;
      if (over > 0) glideScroll(b, over);
    };
    const check = () => {
      const tips = [...b.querySelectorAll<HTMLElement>('.tcall, .tfb')].filter((x) => x.offsetParent);
      const tip = tips[tips.length - 1] ?? null;
      const text = tip?.textContent ?? '';
      if (tip === seen && text === seenText) return;
      seen = tip;
      seenText = text;
      // At once, so the page and the answer panel move together (Joe, 2026-12-24: the panel came up, then the page jumped).
      reveal();
      // Again once opening animations (like the hint card's) have settled.
      timers.push(window.setTimeout(reveal, 450), window.setTimeout(reveal, 1000));
    };
    timers.push(window.setTimeout(check, 50));
    const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(check);
    mo?.observe(b, { childList: true, subtree: true, characterData: true });
    return () => {
      timers.forEach(clearTimeout);
      mo?.disconnect();
    };
  }, [i]);
  return (
    <Glide on>
    <div className="tour" lang="en" ref={setRoot}>
      <div className="tbar">
        {/* The docked answer panel takes the buttons' place, so Back moves up here. */}
        {docked && (
          <button className="tskip tback" onClick={() => setI(i - 1)}>
            Back
          </button>
        )}
        {/* A bar, not a row of dots: 23 dots wrapped onto two lines on a phone (QA, 2026-12-18). */}
        <div className="tdots" role="progressbar" aria-label={`step ${i + 1} of ${steps.length}`} aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={steps.length}>
          <i style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
        </div>
        {!last && (
          <button className="tskip" onClick={() => (ctl.tourFirstRun ? setI(steps.length - 1) : act({ type: 'tourDone' }))}>
            Skip tour
          </button>
        )}
      </div>
      {/* Keyed by step, so each page comes in as a new one. The path's steps are one page, which glides from circle to circle. */}
      <div className={`tbody${way.current.back ? ' bk' : ''}`} key={page} ref={body}>
        <h2>{s.h}</h2>
        <TourCtx.Provider value={{ next: () => !last && setI(i + 1), root, dock }}>
          {s.task ? s.task(() => setDone((d) => new Set(d).add(i)), ok) : s.body}
        </TourCtx.Provider>
      </div>
      {!docked && (
      <div className="act two tfoot">
        {/* Points at the button to press next, on the first page and once a task is done. */}
        {ready && (s.h === 'Welcome!' || (s.task && ok)) && (
          <div className={`tnext${i === 0 ? ' solo' : ''}`}>
            <Callout dir="down">{s.h === 'Welcome!' ? 'Tap here to go on' : 'Now tap Next'}</Callout>
          </div>
        )}
        {i > 0 && (
          <button className="btn gh" onClick={() => Date.now() - footAt.current >= GO_SETTLE_MS && setI(i - 1)}>
            Back
          </button>
        )}
        {last && ctl.tourFirstRun ? null : (
          <button
            className={`btn${ready ? ' tready' : ''}`}
            disabled={!ready}
            onClick={() => (last ? act({ type: 'tourDone' }) : setI(i + 1))}
          >
            {last ? 'Start learning' : ready ? (s.next ?? 'Next') : 'Try it first'}
          </button>
        )}
      </div>
      )}
    </div>
    </Glide>
  );
}
