import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { COUNTS, PLACED, SCENED, START_LOOK, SHOWN_AS, UNITS, coloursIn, countsIn, doingIn, labelLearned, lesson, norm, ph, sceneOf, weakestFirst, wordsOf, type LookPart, type SceneItem, type Step } from '@toki/core';
import { NOT_FOR } from '../art/alts';
import { AltCtx, DoPic, Four, Meant, Pic, PicBrowser, Together, hasTogether, Ppk, Scene, Sign, TalePic, Vg, hasAlts, hasSentAlts, drawing, sentPic, shownAt } from '../art/Art';
import { D, HP, VAR } from '../art/pictures';
import { SCENES } from '../art/scenes';
import { ALONE } from '../art/telling';
import { Bl, HideContext, Hw, Icon, Lbl, MuteBtn, PartBar, PinB, Spk, SysIcon, Tp, phWord, type DemoPin } from './common';
import { say, stopSpeaking } from '../speech';
import { useApp } from './context';
import { Creator, HEAD_BOX, Person } from './Creator';
import { move, popPics } from './motion';
import { UIP } from './Uip';

type TypeStep = Extract<Step, { t: 'type' }>;

/**
 * A sentence word by word, on one line: each word under one small picture, tap to hear it. One picture, not the
 * word's grid (li and e: their sign): grids broke the sentence over several lines (user experience test, 2026-12-22).
 */
export function Gl({ s }: { s: string }) {
  const { p } = useApp();
  const ws = s.split(' ');
  // Colours as in the scene: "waso li laso" had a yellow duck here, and laso on a leaf is green.
  const hue = coloursIn(ws);
  const many = countsIn(ws);
  // A sentence drawn as one scene always has the same cat in it, so the words under it take their main pictures:
  // other ones put a cow under an orange cat (check, 2026-12-23).
  // (Nor may the words under a sentence's four pictures change: they go with the first.)
  const v = SCENED.has(s) || hasTogether(s) ? 0 : undefined;
  return (
    <div className={`gl${ws.length > 6 ? ' two' : ''}`}>
      {ws.map((w, i) => {
        const does = doingIn(ws, i);
        return (
          <button key={i} className={`gw${D[w] ? '' : ' pt'}`} data-say={w}>
            {does ? <DoPic k={w} does={does} v={v} /> : D[w] ? <Pic k={w} v={v} c={hue[i]} n={many[i]} d={SHOWN_AS[s]?.[w]} me={ws[0] === 'mi'} sent /> : <span className="sp">{(w === 'li' || w === 'e') && <Sign w={w} />}</span>}
            <b>{w}</b>
            {p.phon && <i>{phWord(w)}</i>}
          </button>
        );
      })}
    </div>
  );
}

/** A sentence with a blank, showing what is being typed. */
function SentQ({ q, typed }: { q: Pick<TypeStep, 'q' | 'a'>; typed: string }) {
  const { p, run } = useApp();
  const fb = run!.fb;
  return (
    <>
      <p className={`sent${q.q === '_' ? ' solo' : ''}`}>
        {q.q.split(' ').map((w, i) => (
          <span key={i}>
            {i > 0 && ' '}
            {w === '_' ? (
              <span className={`blank${fb && fb.ok === true ? ' g' : ''}`} id="blank">
                {fb ? q.a : typed || '___'}
              </span>
            ) : (
              <Hw t={w} />
            )}
          </span>
        ))}
      </p>
      {/* Answered, a long sentence's is in the panel, which would cut this one off. */}
      {p.phon && q.q !== '_' && !(fb && q.q.split(' ').length > 6) && <p className="sph">{ph(fb ? q.q.replace('_', q.a) : q.q)}</p>}
    </>
  );
}

/** Words of the current question that can be pinned from the feedback sheet. */
export function PinRow({ st, demo }: { st: Step; demo?: DemoPin }) {
  const ws = st.t === 'pick' || st.t === 'learn' ? [st.k] : st.t === 'type' ? [st.a] : st.t === 'me' ? st.a.split(' ') : String('s' in st ? st.s : '').split(' ').filter((x) => D[x]);
  // Room for five with their pictures: in a story's long sentence, the ones that need practice most.
  const { p } = useApp();
  const all = [...new Set(ws)].filter(Boolean);
  const weak = all.length > 5 ? weakestFirst(p.words, all, Date.now()).slice(0, 5) : all;
  const u = all.filter((k) => weak.includes(k));
  if (!u.length) return null;
  // a after something is its !, as in the row above: not a second face beside pona's (Joe, 2026-12-30).
  const inSentence = 's' in st || (st.t === 'type' && st.q !== '_');
  const pic = (k: string) => drawing(k === 'a' && inSentence ? sentPic(k, 0) : k) || HP[k] || '';
  return (
    <div className="pinr">
      {u.map((k) => (
        <span className="pw" key={k}>
          <svg className="pic sm" viewBox="0 0 100 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: pic(k) }} />
          <PinB k={k} demo={demo} />
        </span>
      ))}
    </div>
  );
}

/**
 * Feedback after an answer: right, wrong (with a comparison), or the answer after "?".
 * The tour shows it too, with a demo answer (`demo`): then it sits in place, and its 🎯 and → are the tour's.
 */
export function Sheet({
  st,
  demo,
}: {
  st: Step;
  /** dock: sit at the bottom of the screen in place of the buttons, as in a lesson. */
  demo?: { f: { ok: boolean | null; txt: string; v: string; also?: string; over?: boolean; near?: boolean }; pin?: DemoPin; onGo?: () => void; dock?: boolean };
}) {
  const { p, run, act } = useApp();
  const f = demo ? demo.f : run!.fb!;
  const settled = useSettled(GO_SETTLE_MS);
  // The focus Enter needs, without scrolling: the panel starts below the screen as it slides up, and bringing its → into
  // view would move the whole frame (pitfall 24).
  const go = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!demo) go.current?.focus({ preventScroll: true });
    // Once, as the panel comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Three looks: green (right), coral (wrong), purple (helped by ?: Joe, 2026-12-18, red read as "you did
  // something wrong"). Purple has a ? badge, the answer, and ↻: it counts as a miss and the word comes back.
  // Typed one letter off is purple too (Joe, 2026-12-27), and so is soweli for a bird (Joe, 2026-12-29), with ≈ for the badge and both spellings, as in the coral one.
  // No ↻ once it's been missed too often to be asked again (GIVE_UP).
  const helped = f.ok === null;
  const h = f.ok === true ? 'pona!' : 'ala!';
  let cmp: React.ReactNode = null;
  if ((f.ok === false || f.near) && f.v) {
    cmp =
      st.t === 'pick' ? (
        <div className="cmp">
          <div className="cm y">
            <Ppk k={st.k} />
            <span>
              <Icon n="yes" />
              <Tp t={st.k} nh />
              <Spk t={st.k} />
            </span>
          </div>
          <div className="cm n">
            <Ppk k={f.v} />
            <span>
              <Icon n="no" />
              <Tp t={f.v} nh />
              <Spk t={f.v} />
            </span>
          </div>
        </div>
      ) : (
        <div className="cmp t">
          <div className="cm y">
            <Icon n="yes" />
            <div>
              <Tp t={f.also ?? f.txt} nh />
            </div>
            <Spk t={f.also ?? f.txt} />
          </div>
          <div className="cm n">
            <Icon n={f.near ? 'pen' : 'no'} />
            <div>
              <s>{f.v}</s>
            </div>
          </div>
        </div>
      );
  }
  return (
    <div className={`sheet ${f.ok === true ? 'ok' : helped ? 'hp' : 'no'}${demo && !demo.dock ? ' tsheet' : ''}`}>
      {helped ? (
        <h3>
          <span className="qbdg" aria-label={f.near ? '≈' : '?'}>
            {f.near ? '≈' : '?'}
          </span>
          {!f.over && (
            <span className="back" aria-label="comes back">
              <Icon n="redo" />
            </span>
          )}
        </h3>
      ) : (
        <h3>
          <Icon n={f.ok === true ? 'yes' : 'no'} />
          <Lbl t={h} />
        </h3>
      )}
      {/* Another true sentence is right too; the more exact one comes under it (Joe, 2026-12-23). */}
      {f.also && !f.near && (
        <div className="ans also">
          <Icon n="yes" />
          <Tp t={f.also} nh />
        </div>
      )}
      {/* Joe, 2026-12-18: say the right answer again when you get it right too, with its hint and sound line. */}
      {f.near && cmp}
      {(f.ok === true || (helped && (!f.near || f.also))) && f.txt && (
        <div className="ans okw">
          {f.also && <Icon n="star" />}
          {/* In a tour demo the word opens no hint: the global hint card would save a real 🎯. */}
          <Tp t={f.txt} nh={!!demo} />
          <Spk t={f.txt} />
        </div>
      )}
      {f.ok === false &&
        (cmp || (
          <div className="ans">
            <span className="ar">
              {f.txt}
              <Spk t={f.txt} />
            </span>
            {p.phon && <i>{ph(f.txt)}</i>}
          </div>
        ))}
      {/* A demo panel never pins for real: without a demo 🎯 it shows none (the tour's ? step pinned for real). */}
      {(!demo || demo.pin) && <PinRow st={st} demo={demo?.pin} />}
      <button className="btn" ref={go} onClick={() => settled() && (demo ? demo.onGo?.() : act({ type: 'go' }))}>
        <Bl i="arrow" t="tawa" />
      </button>
    </div>
  );
}

/**
 * A listening question (Joe, 2026-12-29), always a whole sentence: the speaker stands where it or its picture would be. The crossed-out ear is
 * for when you can't listen: the question then shows its words, and so do the ones after it (`quiet` in controller.ts).
 * The tortoise says it slowly (Joe, 2026-12-29). onPlay: the tour's speakers play by themselves.
 */
export function Ear({ t, onQuiet, onPlay, children }: { t: string; onQuiet: () => void; onPlay?: (slow: boolean) => void; children?: ReactNode }) {
  // Back to the answer box, if there is one, so the keyboard stays up.
  const back = () => document.getElementById('ans')?.focus({ preventScroll: true });
  return (
    <div className="big earq">
      <button type="button" className="noear" aria-label="mi kute ala" onClick={() => (stopSpeaking(), onQuiet(), back())}>
        <Icon n="noear" />
      </button>
      <button type="button" className="spk" data-say={onPlay ? undefined : t} aria-label="kalama" onClick={() => (onPlay?.(false), back())}>
        <SysIcon n="spk" />
      </button>
      <button type="button" className="slow" data-say={onPlay ? undefined : t} data-slow="" aria-label="kalama pi tenpo suli" onClick={() => (onPlay?.(true), back())}>
        <Icon n="slow" />
      </button>
      {children}
    </div>
  );
}

/**
 * A choice between the scenes of a pair: the scene, big, and its row of pictures on a strip of its own. Side by side they
 * read as one long line of things, with the cat in it twice (Joe, 2026-12-30: "This reads confusingly").
 */
const Choice = ({ s }: { s: string }) => (
  <div className="cho">
    <svg className="whole" viewBox="0 10 200 96" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ALONE[s] ?? SCENES[s] }} />
    <div className="chr">
      <Scene items={wordsOf(s)} v={0} />
    </div>
  </div>
);

/** A sentence as a scene, with its words' pictures and signs too: the scene alone lost the > of li (Joe, 2026-12-30). */
const Acted = ({ s }: { s: string }) => (
  <>
    <Scene items={[{ k: s.split(' ')[0], whole: s }]} />
    <Scene items={wordsOf(s)} v={0} />
  </>
);

/**
 * A pick question: its instruction, the word and the pictures to choose from. The tour shows it too:
 * `wrong` marks a wrong pick without ending the question, `mark` makes one picture glow.
 */
export function PickCard({
  target,
  opts,
  isS = false,
  fb,
  wrong,
  mark,
  swap,
  onPick,
  ear,
  vs,
}: {
  target: string;
  opts: string[];
  isS?: boolean;
  fb: { v: string } | null;
  wrong?: string;
  mark?: string;
  swap?: React.ReactNode;
  onPick: (k: string) => void;
  /** The word is only heard, until it's answered. */
  ear?: Omit<Parameters<typeof Ear>[0], 't' | 'children'>;
  /** Between the scenes of a pair: each choice is its scene, with its row of pictures on a strip under it. */
  vs?: boolean;
}) {
  return (
    <>
      <p className="prompt">
        <Icon n="tap" />
        <Lbl t="o luka e sitelen" />
      </p>
      {ear && !fb ? (
        <Ear t={target} {...ear}>
          {swap}
        </Ear>
      ) : (
        <div className={`big${target.split(' ').length > 6 ? ' long' : ''}`} style={{ fontSize: isS ? 30 : 44 }}>
          <Tp t={target} nh />
          <Spk t={target} />
          {swap}
        </div>
      )}
      <div className={`opts${isS ? ' one' : ''}${vs ? ' vs' : ''}`}>
        {opts.map((k) => (
          <button
            key={k}
            className={`opt${fb ? (k === target ? ' r' : k === fb.v ? ' x' : '') : k === wrong ? ' x' : ''}${k === mark ? ' tmark' : ''}`}
            disabled={!!fb}
            aria-label={k}
            onClick={() => onPick(k)}
          >
            {vs ? <Choice s={k} /> : <Scene items={isS ? sceneOf(k) : [{ k }]} />}
          </button>
        ))}
      </div>
    </>
  );
}

/** ps: a whole sentence to type. It stays with the keyboard up, since nothing else says to type it all. */
const TypePrompt = ({ s }: { s?: boolean }) => (
  <p className={`prompt${s ? ' ps' : ''}`}>
    <Icon n="pen" />
    <Lbl t={s ? 'o pana e toki' : 'o pana e nimi'} />
  </p>
);

/** A typing question with one picture: its instruction and picture card. The tour shows it too. */
export function TypeCard({ k, start = 0 }: { k: string; start?: number }) {
  return (
    <>
      <TypePrompt />
      <div className="card tc pbq">
        <PicBrowser k={k} start={start} />
      </div>
    </>
  );
}

/** Typed by ear: the speaker is where the picture goes, and the picture comes with the answer. */
const EarCard = ({ t, onQuiet }: { t: string; onQuiet: () => void }) => (
  <>
    <TypePrompt s />
    <div className="card tc earc">
      <Ear t={t} onQuiet={onQuiet} />
    </div>
  </>
);

/**
 * After one word was given for a whole sentence: empty places beside it, for the words still to come. The rest of
 * the sentence isn't counted out, so it's always two (Joe, 2026-12-26).
 */
const More = ({ n }: { n: number }) =>
  n > 0 ? (
    <span className="togo" key={n} role="img" aria-label="…">
      <i />
      <i />
    </span>
  ) : null;

/** A sentence question's answer line and word blocks. The tour's sentence step uses it too. */
export function BuildTiles({
  tiles,
  arr,
  onTile,
  onUntile,
  guide,
  short = 0,
}: {
  tiles: string[];
  arr: number[];
  onTile: (i: number) => void;
  onUntile: (i: number) => void;
  /**
   * Tour only: the one block to tap next (in the answer line if `line`), which glows with its tip right under it;
   * every other block waits (Joe, 2026-12-18: the tips weren't under their blocks, and any order worked).
   */
  guide?: { i: number; line?: boolean; tip: ReactNode } | null;
  /** `LessonRun.short`. */
  short?: number;
}) {
  const tour = guide !== undefined;
  const block = (i: number, line: boolean) => {
    const used = !line && arr.includes(i);
    const target = !!guide && guide.i === i && !!guide.line === line;
    const b = (
      <button
        key={i}
        className={`tile${used ? ' u' : target ? ' tpulse' : ''}`}
        data-say={line ? undefined : tiles[i]}
        data-fl={`t${i}`}
        disabled={tour && !target}
        onClick={() => (line ? onUntile(i) : !used && onTile(i))}
      >
        {tiles[i]}
      </button>
    );
    return target ? (
      <span className="tgw" key={i}>
        {b}
        <span className="tcall up tgt" role="note">
          {guide.tip}
        </span>
      </span>
    ) : (
      b
    );
  };
  return (
    <>
      <div className="line">
        {arr.map((i) => block(i, true))}
        <More n={short} />
      </div>
      <div className="tiles">{tiles.map((_, i) => block(i, false))}</div>
    </>
  );
}

/**
 * How long a new question's ? ignores taps. A second tap meant for the → before it (the panel's → and the ?
 * after it sit in the same place) answered the next question with ? (Joe, 2026-12-21, who asked for a delay).
 */
export const IDK_SETTLE_MS = 600;
/**
 * The same for an answer panel's →: it comes up right where the ? or ✓ was, so a double tap on those skipped
 * the answer (review, 2026-12-22). Shorter, so moving on still feels quick.
 */
export const GO_SETTLE_MS = 350;
/** True once what's on screen has been up for `ms`, long enough to take a tap. <Lesson> is keyed per question. */
export function useSettled(ms = IDK_SETTLE_MS) {
  const at = useRef(0);
  if (!at.current) at.current = Date.now();
  return () => Date.now() - at.current >= ms;
}

/** The ? and check buttons under a question. The tour uses this too, so its demos look like lessons. */
export function AnswerRow({ can, onIdk, onCheck, submit }: { can: boolean; onIdk: () => void; onCheck?: () => void; submit?: boolean }) {
  return (
    <div className="row">
      <button type="button" className="btn gh q" aria-label="mi sona ala" onClick={onIdk}>
        ?
      </button>
      <button className="btn" type={submit ? 'submit' : 'button'} id={submit ? 'sub' : undefined} disabled={!can} onClick={onCheck}>
        <Bl i="chk" t="o lukin" />
      </button>
    </div>
  );
}

function TypeFoot({ hide, typed, setTyped }: { hide: Set<string> | null; typed: string; setTyped: (v: string) => void }) {
  const { ctl, act, p } = useApp();
  const settled = useSettled();
  // Opened with something typed already: ✓ is on at once, right where Carry on was, so a second tap mustn't check it.
  const back = useRef(!!typed);
  // Ready to type straight away. A layout effect, so it's still part of the tap that opened the question:
  // iPhones only bring the keyboard up for a focus that comes from a tap.
  useLayoutEffect(() => document.getElementById('ans')?.focus({ preventScroll: true }), []);
  // Letter hints: each ? fills in one more letter; once every letter is shown, ? shows the answer.
  // Any hint counts as not knowing the word (LessonRun.hintLetter).
  const letter = () => {
    if (!settled()) return;
    act({ type: 'letter', typed });
    const r = ctl.run;
    if (r && !r.fb && r.hinted > 0) {
      setTyped(r.hintText);
      document.getElementById('ans')?.focus();
    }
  };
  return (
    <form
      className="act tf"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        if (norm(typed) && (!back.current || settled())) act({ type: 'answer', kind: 'chk', value: typed });
        // One word of a sentence: back in the box to type the rest, with the keyboard still up.
        if (ctl.run && !ctl.run.fb) document.getElementById('ans')?.focus({ preventScroll: true });
      }}
    >
      <label className="inw">
        <Icon n="pen" />
        <input
          className="in"
          id="ans"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          // Interface words only once learned, like every label (Joe: the starter unit showed "o sitelen...").
          // Only once learned, and not when it gives the answer away.
          placeholder={hide && (hide.has('sitelen') || hide.has('o')) ? '…' : labelLearned(p, 'o sitelen') ? 'o sitelen...' : '…'}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-label="sitelen"
        />
        <More n={ctl.run?.short ?? 0} />
      </label>
      <AnswerRow can={!!norm(typed)} onIdk={letter} submit />
    </form>
  );
}

const NewTag = () => (
  <span className="tag">
    <Icon n="star" />
    <Lbl t="nimi sin" />
  </span>
);

const NextBtn = ({ t, wait }: { t: string; wait?: boolean }) => {
  const { act, run } = useApp();
  const settled = useSettled(GO_SETTLE_MS);
  // After the character's ✓, or the button that opened the lesson (↻ on an end screen, ▶ on an overview), which sat in
  // the same place, a second tap mustn't skip this card.
  const after = wait || !run?.i || run.steps[run.i - 1]?.t === 'look';
  return (
    <div className="act">
      <button className="btn" onClick={() => (!after || settled()) && act({ type: 'go' })}>
        <Bl i={t === 'sona!' ? 'sona' : 'chk'} t={t} />
      </button>
    </div>
  );
};

/** How long a story stays on a picture where something is said, and where nothing is. */
const TALE_SAID_MS = 2200;
const TALE_MS = 1700;
/** Long enough to hear it out: about half a second a word. */
const saidFor = (s?: string) => (s ? Math.max(TALE_SAID_MS, s.split(' ').length * 550) : TALE_MS);
/** What's said about a picture, by nobody in it, has no tail to its bubble: ale's stories, which only differ in how many. */
const bubble = (k: string) => `said${COUNTS.includes(k) ? ' cap' : ''}`;

/**
 * A story in three pictures, which plays by itself: what's said, and what comes of it (Joe, 2026-12-30: "Command of some
 * kind", after no clue from pairs of pictures). The button goes through it faster, and moves on from the last picture.
 * App.tsx reads out the first one, like any step's.
 */
export function Tale({ st }: { st: Extract<Step, { t: 'tale' }> }) {
  const { p, ctl } = useApp();
  const [i, setI] = useState(0);
  // Once a picture has been picked it stays, and the story's end has been seen, so it can be left.
  const [end, setEnd] = useState(false);
  const [held, setHeld] = useState(false);
  const show = (n: number) => {
    setI(n);
    if (n === st.f.length - 1) setEnd(true);
    const s = st.f[n].s;
    if (s) say(s, p.mute);
    else stopSpeaking();
  };
  const next = useRef(show);
  next.current = show;
  // Leaving the app stops the sound, and only a press wakes it (pitfall 105), so the story then waits for the button.
  // It also waits under Settings.
  useEffect(() => {
    const on = () => document.visibilityState === 'hidden' && setHeld(true);
    on();
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  const wait = held || ctl.notes;
  useEffect(() => {
    if (wait || i === st.f.length - 1) return;
    const t = setTimeout(() => next.current(i + 1), saidFor(st.f[i].s));
    return () => clearTimeout(t);
  }, [i, wait, st]);
  const { d, s } = st.f[i];
  return (
    <>
      <div className="body">
        {!st.kn && <NewTag />}
        <div className="card tale">
          {/* Heard again, or a word looked up: the story waits for the button. */}
          <p className={`${bubble(st.k)}${s ? '' : ' no'}`} onClickCapture={() => setHeld(true)}>
            {s && (
              <>
                <span>
                  <Marked s={s} k={st.k} />
                </span>
                <Spk t={s} />
              </>
            )}
          </p>
          <TalePic d={d} s={s} />
        </div>
        <div className="frames">
          {st.f.map((x, n) => (
            <button key={x.d} className={n === i ? 'on' : ''} aria-label={`${n + 1}`} aria-current={n === i} onClick={() => (setHeld(true), show(n))}>
              <TalePic d={x.d} s={x.s} />
            </button>
          ))}
        </div>
      </div>
      {end ? (
        <NextBtn t="sona!" wait />
      ) : (
        <div className="act">
          <button className="btn" onClick={() => (setHeld(false), show(i + 1))}>
            <Bl i="arrow" t="tawa" />
          </button>
        </div>
      )}
    </>
  );
}

/** A sentence with word k picked out (for a number, whichever one it has: that's what changes), with the ala that turns it round (tester, 2026-12-23: "ken and ken ala should've been highlighted"). */
const Marked = ({ s, k }: { s: string; k: string }) => (
  <>{s.split(new RegExp(`\\b(${COUNTS.includes(k) ? COUNTS.join('|') : `${k}(?: ala)?`})\\b`)).map((x, i) => (i % 2 ? <mark key={i}>{x}</mark> : <Hw key={i} t={x} />))}</>
);

/** The purple button that swaps every picture in a question for another version. */
const SwapBtn = ({ onSwap }: { onSwap: () => void }) => (
  <button className="swp" aria-label="sitelen ante" onClick={onSwap}>
    <Icon n="swap" />
  </button>
);

/** Whether the swap button has another picture to show. */
export function canSwap(st: Step): boolean {
  // Typed by ear, there's no picture until it's answered.
  if (st.t === 'typeS' && st.ear) return false;
  if (st.t === 'pickS' && st.vs) return false;
  if (st.t === 'pick') return st.o.some(hasAlts);
  const it = pictured(st);
  // A painted picture has no other versions, nor has one its sentence needs (SHOWN_AS).
  return it.filter((i) => !i.c && !i.d).some((i) => (it.length > 1 ? hasSentAlts : hasAlts)(i.k));
}

/** The pictures of a question's sentence that the swap button can move on: none of a scene's, nor of the words under it. */
const shown = (s: string, it: SceneItem[]) => (it[0]?.whole ? [] : it.some((i) => i.f) ? wordsOf(s) : it);

/** The pictures a sentence question shows. */
function pictured(st: Step): SceneItem[] {
  switch (st.t) {
    case 'pickS':
      return st.o.flatMap((s) => sceneOf(s));
    case 'type':
      return shown(st.q.replace('_', st.a), st.sc);
    case 'build':
    case 'typeS':
      return shown(st.s, sceneOf(st.s));
    case 'see':
      return sceneOf(st.s);
    default:
      return [];
  }
}

const hashOf = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/** How much of the learner's character a question shows. */
const PART_BOX: Record<LookPart, string> = { top: '0 0 100 100', head: '14 2 72 72', face: HEAD_BOX, eyes: '33 20 34 26' };

/**
 * ↻ was tapped: start again? It asks, since ↻ sits beside ✕ and a slip would lose the place (Joe, 2026-12-27). The two
 * ways on show what each does: ▶ with the bar as it is, ↻ with it empty. At the top, so it's clear of the keyboard.
 */
function AskAgain({ hide }: { hide: Set<string> | null }) {
  const { run, act, p } = useApp();
  const settled = useSettled(GO_SETTLE_MS);
  // Not when it holds the word being typed.
  const words = !'o lukin sin'.split(' ').some((w) => hide?.has(w));
  const on = useRef<HTMLButtonElement>(null);
  const was = useRef<Element | null>(null);
  // The focus comes here, so Enter doesn't answer the question behind it.
  useLayoutEffect(() => {
    was.current = document.activeElement;
    on.current?.focus({ preventScroll: true });
  }, []);
  const carryOn = () => {
    act({ type: 'carryOn' });
    // Back to the answer box (or an answer panel's →) while it's still part of the tap, which iPhones need to bring the keyboard up again.
    // (The tap on ↻ had already taken the focus from the box, in some browsers.)
    const to = document.querySelector('#ans, #app > .sheet > .btn') ?? was.current;
    if (to instanceof HTMLElement) to.focus({ preventScroll: true });
  };
  return (
    <div
      className="askw"
      onClick={(e) => e.target === e.currentTarget && settled() && carryOn()}
      onKeyDown={(e) => {
        if (e.key === 'Escape') carryOn();
        // Tab stays on the two buttons.
        if (e.key !== 'Tab') return;
        e.preventDefault();
        const b = [...e.currentTarget.querySelectorAll<HTMLElement>('.btn')];
        b[(b.indexOf(document.activeElement as HTMLElement) + 1) % b.length].focus();
      }}
    >
      <div className="ask" role="dialog" aria-modal="true" aria-label={words ? 'o lukin sin?' : '?'}>
        <h3>
          <Icon n="redo" />
          {/* Until its words are learned, the ? alone asks. */}
          {words && labelLearned(p, 'o lukin sin') ? <Lbl t="o lukin sin?" /> : <span>?</span>}
        </h3>
        <button className="btn" ref={on} data-ask="on" aria-label="tawa" onClick={() => settled() && carryOn()}>
          <Icon n="play" />
          <PartBar n={run!.progress} />
        </button>
        <button className="btn gh" data-ask="again" aria-label="again" onClick={() => settled() && act({ type: 'again' })}>
          <Icon n="redo" />
          <PartBar n={null} />
        </button>
      </div>
    </div>
  );
}

export function Lesson() {
  const { run, act, ctl, p } = useApp();
  const r = run!;
  const st = r.step!;
  // Alternative pictures. A word is met with its main picture, and keeps it for the rest of the
  // lesson it's new in; in later lessons each question picks one of its pictures. The swap button
  // moves every picture on, new words included. Learn and rule steps always show the main picture.
  const [sw, setSw] = useState(0);
  useEffect(() => {
    if (sw) popPics();
  }, [sw]);
  const salt = `${ctl.runSerial}-${r.i}`;
  const ver = (k: string) => {
    let v = (ctl.metAtRun.has(k) ? hashOf(`${salt}-${k}`) : 0) + sw;
    // A wrong choice never takes a picture that shows the word asked too.
    const bad = st.t === 'pick' && k !== st.k ? NOT_FOR[st.k] : undefined;
    // (A grid's lists have different lengths: 60 goes through every mix of them. It stops in case all show it.)
    if (bad) for (let i = 60; i > 0 && shownAt(k, v).some((x) => bad.includes(x)); i--) v++;
    return v;
  };
  const alt = st.t === 'learn' || st.t === 'rule' || st.t === 'pair' ? null : ver;
  const FB = r.fb;
  const settled = useSettled();
  // ↻ pops in with the first answer, not again on every question after it.
  const had = useRef(ctl.canRestart);
  const idk = () => settled() && act({ type: 'answer', kind: 'idk' });
  // The typed text is per question (the key on <Lesson> resets it), and still there after ✕ and carrying on.
  const [typed, show] = useState(r.draft);
  const setTyped = (v: string) => {
    r.short = 0;
    ctl.begun(!!v.trim());
    show((r.draft = v));
  };
  // One word of a sentence: a shake, as nothing was marked.
  const shook = useRef(r.short);
  useEffect(() => {
    if (r.short > shook.current)
      document
        .querySelectorAll('#app .inw, #app .line')
        .forEach((el) => move(el, [0, -6, 6, -4, 4, 0].map((x) => ({ translate: `${x}px 0` })), 380, 'ease-in-out'));
    shook.current = r.short;
  }, [r.short]);
  // A whole sentence hides its words too, but not li and e: every instruction has an e in it.
  const hide = FB
    ? null
    : st.t === 'type'
      ? new Set(st.a.split(' '))
      : st.t === 'typeS'
        ? new Set(st.s.split(' ').filter((w) => w !== 'li' && w !== 'e'))
        : null;
  const quiet = { onQuiet: () => act({ type: 'quiet' }) };
  let b: React.ReactNode = null;
  let f: React.ReactNode = null;
  // sw: the card keeps a column for the swap button, once answered too, so its pictures don't change size.
  const swc = `swc${canSwap(st) ? ' sw' : ''}`;
  const swap = !FB && canSwap(st) ? <SwapBtn onSwap={() => setSw((n) => n + 1)} /> : null;

  switch (st.t) {
    case 'learn':
      b = (
        <>
          {!st.kn && <NewTag />}
          <div className="card pc">
            {hasAlts(st.k) ? <PicBrowser k={st.k} /> : VAR[st.k] ? <Vg k={st.k} /> : <Scene items={[{ k: st.k }]} />}
            <PinB k={st.k} />
          </div>
          <div className="big">
            <Tp t={st.k} />
            <Spk t={st.k} />
          </div>
          {r.lesson.ui && UIP[st.k] && (
            <div className="uip" aria-hidden="true">
              {UIP[st.k]()}
            </div>
          )}
        </>
      );
      f = <NextBtn t="sona!" />;
      break;
    case 'rule':
      b = (
        <>
          {!st.kn && <NewTag />}
          <div className="big">
            <Tp t={st.p} />
            <Spk t={st.p} />
          </div>
          <div className="pat">
            {st.p === 'li' ? (
              <>
                <span />
                <b>li</b>
                <span />
              </>
            ) : (
              <>
                <span />
                <b>li</b>
                <span />
                <b>e</b>
                <span />
              </>
            )}
          </div>
          {st.ex.map((s) => (
            // The word-by-word line alone: its pictures are the scene, and both examples fit on one screen.
            <div className="card" key={s}>
              <Gl s={s} />
            </div>
          ))}
        </>
      );
      f = <NextBtn t="sona!" />;
      break;
    case 'pair':
      b = (
        <>
          {!st.kn && <NewTag />}
          <div className="pair">
            {st.a.map((s) => (
              <div className="card" key={s}>
                {/* What someone says is over them, and its row of pictures under them. */}
                {r.lesson.tales && (
                  <p className={bubble(st.k)}>
                    <span>
                      <Marked s={s} k={st.k} />
                    </span>
                    <Spk t={s} />
                  </p>
                )}
                {r.lesson.tales ? <Acted s={s} /> : (
                <>
                <Scene items={[{ k: st.k, whole: s }]} />
                <p className="pl">
                  <span>
                    <Marked s={s} k={st.k} />
                  </span>
                  <Spk t={s} />
                </p>
                </>
                )}
              </div>
            ))}
          </div>
        </>
      );
      f = <NextBtn t="sona!" />;
      break;
    case 'among':
      b = (
        <div className="pair among">
          {st.a.map((w) => (
            <div className="card" key={w}>
              <Meant k={w} />
              <p className="pl">
                {w === st.k ? <mark>{w}</mark> : <Hw t={w} />}
                <Spk t={w} />
              </p>
            </div>
          ))}
        </div>
      );
      f = <NextBtn t="sona!" />;
      break;
    case 'see':
      b = (
        <>
          <div className="card">
            {hasTogether(st.s) ? <Four s={st.s} /> : <Scene items={sceneOf(st.s)} />}
          </div>
          <Gl s={st.s} />
          <div className="big" style={{ fontSize: 16 }}>
            <Spk t={st.s} />
          </div>
        </>
      );
      f = <NextBtn t="sona!" />;
      break;
    case 'pick':
    case 'pickS': {
      const isS = st.t === 'pickS';
      const target = isS ? st.s : st.k;
      b = (
        <PickCard
          target={target}
          opts={st.o}
          isS={isS}
          fb={FB ?? null}
          swap={swap}
          onPick={(k) => act({ type: 'answer', kind: 'opt', value: k })}
          ear={isS && st.ear ? quiet : undefined}
          vs={isS && st.vs}
        />
      );
      if (!FB)
        f = (
          <div className="act">
            <button className="btn gh q wide" aria-label="mi sona ala" onClick={idk}>
              ?
            </button>
          </div>
        );
      break;
    }
    case 'type':
      b = (
        <>
          {st.rv && (
            <span className="tag rv">
              <Icon n="redo" />
              <Lbl t="o lukin sin" />
            </span>
          )}
          {/* One picture: browse that word's pictures, like an intro or hint card (Joe, 2026-12-18).
              A scene of several keeps the swap button. */}
          {st.sc.length === 1 && !st.sc[0].whole && hasAlts(st.sc[0].k) ? (
            <TypeCard k={st.sc[0].k} start={alt ? alt(st.sc[0].k) : 0} />
          ) : (
            <>
            <TypePrompt />
            <div className={`card tc ${swc}`}>
              <Together s={st.q.replace('_', st.a)} items={st.sc} />
              {swap}
            </div>
            </>
          )}
          <SentQ q={st} typed={typed} />
          {!FB && <TypeFoot hide={hide} typed={typed} setTyped={setTyped} />}
        </>
      );
      break;
    case 'typeS':
      b = (
        <>
          {st.ear && !FB ? (
            <EarCard t={st.s} {...quiet} />
          ) : (
            <>
              <TypePrompt s />
              <div className={`card tc ${swc}`}>
                <Together s={st.s} items={sceneOf(st.s)} />
                {swap}
              </div>
            </>
          )}
          {!FB && <TypeFoot hide={hide} typed={typed} setTyped={setTyped} />}
        </>
      );
      break;
    case 'build':
      b = (
        <>
          <p className="prompt">
            <Icon n="tiles" />
            <Lbl t="o pali e toki" />
          </p>
          <div className={`card ${swc}`}>
            <Together s={st.s} items={sceneOf(st.s)} />
            {swap}
          </div>
          <BuildTiles tiles={st.tiles} arr={r.arr} onTile={(i) => act({ type: 'tile', i })} onUntile={(i) => act({ type: 'untile', i })} short={r.short} />
        </>
      );
      f = (
        <div className="act">
          <AnswerRow can={!!r.arr.length} onIdk={idk} onCheck={() => act({ type: 'answer', kind: 'chk' })} />
        </div>
      );
      break;
  }
  if (st.t === 'me')
    b = (
      <>
        <p className="prompt">
          <Icon n="tap" />
          <Lbl t="o luka e nimi" />
        </p>
        <div className="card mkq">
          <Person look={p.look ?? START_LOOK} box={PART_BOX[st.z]} />
        </div>
        <SentQ q={st} typed="" />
        {!FB && (
          <div className="mch">
            {st.o.map((o) => (
              <button key={o} onClick={() => act({ type: 'answer', kind: 'opt', value: o })}>
                <Tp t={o} nh />
              </button>
            ))}
          </div>
        )}
      </>
    );
  if (st.t === 'me' && !FB)
    f = (
      <div className="act">
        <button className="btn gh q wide" aria-label="mi sona ala" onClick={idk}>
          ?
        </button>
      </div>
    );
  if (FB) f = <Sheet st={st} />;

  return (
    <>
    <HideContext.Provider value={hide}>
      <div className="bar">
        <button className="ib" aria-label="weka" onClick={() => act({ type: 'path' })}>
          <SysIcon n="x" />
        </button>
        {ctl.canRestart && (
          <button className={`ib agb${had.current ? '' : ' popn'}`} aria-label="again" onClick={() => act({ type: 'ask' })}>
            <Icon n="redo" />
          </button>
        )}
        {r.place >= 0 ? (
          <div className="pgw">
            <div className="plu">
              {/* How far through the quiz, not the unit's number: one unit has no test, so those jumped from 1 to 3.
                  The unit's picture is the one it has on the path (Joe, 2026-12-24: it wasn't clear which unit it was). */}
              <Pic k={lesson(UNITS[r.place].ls[0]).ic} />
              <span>{`${PLACED.indexOf(r.place) + 1} / ${PLACED.length}`}</span>
              <Lbl t={UNITS[r.place].t} />
            </div>
            {/* One part per unit: gold ones are passed, and the wide one is this unit, filling up as it goes. */}
            <div className="segs">
              {PLACED.map((j) => (
                <span key={j} className={j === r.place ? 'cu' : ctl.placeRes[j] ? 'dn' : ''}>
                  {j === r.place && <i style={{ width: `${r.progress}%` }} />}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className={`prog${ctl.resumedAt === st ? ' rs' : ''}`}>
            <i style={{ width: `${r.progress}%` }} />
          </div>
        )}
        <MuteBtn />
      </div>
      <AltCtx.Provider value={alt}>
        {/* fb: answered, so the instruction and spare blocks make room for the panel. */}
        {st.t === 'look' ? <Creator words={st.words} /> : st.t === 'tale' ? <Tale st={st} /> : <div className={`body${FB ? ' fb' : ''}`}>{b}</div>}
        {f}
      </AltCtx.Provider>
    </HideContext.Provider>
    {ctl.asking && <AskAgain hide={hide} />}
    </>
  );
}
