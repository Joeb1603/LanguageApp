import { createContext, Fragment, useContext, useEffect, useRef, type ReactNode } from 'react';
import { clean, labelLearned, norm, ph, PH } from '@toki/core';
import { RawSvg, Svg100 } from '../art/Art';
import { D, HP, HPAT, I, IC } from '../art/pictures';
import { SEEN_KEY } from '../seen';
import { useApp } from './context';

/** Words that have a tap hint (a picture or a pattern). */
export const hasHint = (k: string) => !!(D[k] || HP[k] || HPAT[k]);

/** In these phrases a word means something narrower, so its hint shows a specific picture. */
export const SEN: Record<string, Record<string, string>> = {
  'o luka e sitelen': { luka: 'tap', sitelen: 'frame' },
  'o luka e nimi': { luka: 'tap' },
  'o sitelen': { sitelen: 'write' },
  'o lukin': { lukin: 'check' },
  'o open!': { open: 'start' },
  'o open': { open: 'start' },
  'nimi open': { open: 'first' },
  'nimi sin': { sin: 'newer' },
  'o lukin sin': { sin: 'again' },
  'o pali sin e nimi': { sin: 'again' },
};

/** Words hidden as ??? while their answer is being typed. */
export const HideContext = createContext<Set<string> | null>(null);

/** A phrase with tappable hint words. */
export function Hw({ t }: { t: string }) {
  const sm = SEN[norm(t)] || {};
  const ws = t.split(' ');
  return (
    <>
      {ws.map((w, i) => {
        const k = clean(w);
        return (
          <Fragment key={i}>
            {i > 0 && ' '}
            {hasHint(k) ? (
              <span data-h={k} data-s={sm[k]}>
                {w}
              </span>
            ) : (
              w
            )}
          </Fragment>
        );
      })}
    </>
  );
}

/**
 * toki pona text with its pronunciation spelling underneath.
 * nh: no hints (the word is the answer being asked about). by: a badge that belongs to the words, on their line.
 */
export function Tp({ t, c = '', nh, by }: { t: string; c?: string; nh?: boolean; by?: ReactNode }) {
  const { p } = useApp();
  const hide = useContext(HideContext);
  const ws = t.split(' ');
  const hx = (x: string) => !!hide && hide.has(x.replace(/[!?.,]/g, ''));
  if (hide && ws.some(hx)) {
    return (
      <span className={`w ${c}`}>
        <b>
          {ws.map((x, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              {hx(x) ? '???' : <Hw t={x} />}
            </Fragment>
          ))}
        </b>
        {p.phon && <i>{ws.map((x) => (hx(x) ? '???' : ph(x))).join(' ')}</i>}
      </span>
    );
  }
  return (
    <span className={`w ${c}`}>
      <b>
        {nh ? t : <Hw t={t} />}
        {by}
      </b>
      {p.phon && <i>{ph(t)}</i>}
    </span>
  );
}

export const Icon = ({ n }: { n: keyof typeof IC | string }) => <RawSvg html={IC[n]} />;
export const SysIcon = ({ n }: { n: string }) => <RawSvg html={I[n]} />;

/** Icon followed by a label: the icon carries the meaning. */
const seenLabels = (): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]') as string[]);
  } catch {
    return new Set();
  }
};

/** The red "something new" badge. */
export const NewBadge = ({ c = '', words = true }: { c?: string; words?: boolean }) => <span className={`nbdg ${c}`}>✨{words && ' sin!'}</span>;

/**
 * A button's words. They appear once the learner knows them (see labelLearned), with a small
 * "sin!" the first time; until then the button is icon-only and the words are for screen readers.
 * beside: the badge sits right beside the words, for a name with other things under it.
 */
export function Lbl({ t, beside }: { t: string; beside?: boolean }) {
  const { ctl, p } = useApp();
  const ok = labelLearned(p, t);
  // Decided the first time the label shows (on mount, or when its words become learned).
  const fresh = useRef<boolean | null>(null);
  // New only if one of its words was learned since the app opened. A label learned earlier but
  // first seen now (a rarely shown button, or progress from before this feature) isn't news.
  const learnedNow = t
    .split(' ')
    .map(clean)
    .some((w) => (p.words[w]?.r ?? 0) > 0 && !ctl.knownAtOpen.has(w));
  // Nor is a word the placement quiz shows you know (its badge also squashed the quiz's header).
  const placing = (ctl.scr === 'les' || ctl.scr === 'mile') && (ctl.run?.place ?? -1) >= 0;
  if (ok && fresh.current === null) fresh.current = learnedNow && !placing && !seenLabels().has(t);
  const isNew = !!fresh.current;
  useEffect(() => {
    // A tour demo's labels aren't really learned: don't spend their first ✨ sin! (Codex, PR 30).
    if (!ok || ctl.demo) return;
    const s = seenLabels();
    if (s.has(t)) return;
    s.add(t);
    try {
      localStorage.setItem(SEEN_KEY, JSON.stringify([...s]));
    } catch {
      /* private mode: the badge just shows again next time */
    }
  }, [ok, t]);
  // A label that holds the answer being typed shows its icon only, not "o ??? e nimi" (QA, 2026-12-18).
  const hide = useContext(HideContext);
  // Screen readers mustn't hear the hidden answer either (Codex, PR 24).
  if (hide && t.split(' ').some((w) => hide.has(clean(w))))
    return <span className="sr">{t.split(' ').map((w) => (hide.has(clean(w)) ? '???' : w)).join(' ')}</span>;
  if (!ok) return <span className="sr">{t}</span>;
  // No words, no label: an empty one still took the button's gap and pushed its icon off centre (Joe, 2026-12-21).
  if (!t.trim()) return null;
  const badge = isNew && <NewBadge c={beside ? 'by' : ''} />;
  return (
    <>
      <Tp t={t} by={beside && badge} />
      {!beside && badge}
    </>
  );
}

/** Icon and label for a button. `show` always shows the words (previews that teach them, first screens). */
export const Bl = ({ i, t, show }: { i: string; t: string; show?: boolean }) => (
  <>
    <Icon n={i} />
    {show ? <Tp t={t} /> : <Lbl t={t} />}
  </>
);

/** Speaker button; the click is handled by the [data-say] listener. */
export const Spk = ({ t }: { t: string }) => (
  <button className="spk" data-say={t} aria-label="kalama">
    <SysIcon n="spk" />
  </button>
);

/** How far through a lesson is, small enough for a button: ▶ with it carries on from there (never quite empty), ↻ with it empty (null) starts again. */
export const PartBar = ({ n }: { n: number | null }) => (
  <span className="pbit" role="img" aria-label={`${Math.round(n ?? 0)}%`}>
    {n !== null && <i style={{ width: `${Math.max(15, n)}%` }} />}
  </span>
);

export function MuteBtn() {
  const { p, act } = useApp();
  return (
    <button className="ib" aria-pressed={p.mute} aria-label="kalama" onClick={() => act({ type: 'mute' })}>
      <SysIcon n={p.mute ? 'off' : 'spk'} />
    </button>
  );
}

/** Pin toggle: pinned words always join the weak-word review. */
/** For the tour: the same pin button, without touching real progress. */
export interface DemoPin {
  on: boolean;
  toggle: () => void;
}

export function PinB({ k, demo }: { k: string; demo?: DemoPin }) {
  const { p, act } = useApp();
  const hide = useContext(HideContext);
  if (hide && hide.has(k)) return null;
  const on = demo ? demo.on : p.pins.has(k);
  return (
    <button
      className={`pin${on ? ' on' : ''}`}
      data-pin={k}
      aria-label="pin"
      aria-pressed={on}
      onClick={() => (demo ? demo.toggle() : act({ type: 'pin', word: k }))}
    >
      <Icon n="tgt" />
    </button>
  );
}

export const Stars = ({ n }: { n: number }) => (
  <>
    {[1, 2, 3].map((x) => (
      <b key={x} className={x <= n ? 'on' : ''}>
        ★
      </b>
    ))}
  </>
);

export const Flag = () => <Svg100 body={D.flag} />;

/** Pronunciation of a single word, for glosses. */
export const phWord = (w: string) => PH[w] || w;
