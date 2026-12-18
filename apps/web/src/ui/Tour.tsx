/**
 * A hands-on English tour for new learners, written for people who rarely use apps: each
 * step asks them to try one control, and "Next" lights up once they have. It explains how
 * the app works and never says what a toki pona word means (the practice word "lomu" is
 * made up). After it, the app is toki pona only; the settings panel can show it again.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { Pic, Svg100, Vg } from '../art/Art';
import { D } from '../art/pictures';
import { canSpeak, say } from '../speech';
import { Icon, Stars, SysIcon } from './common';
import { useApp } from './context';

type Done = () => void;

/** A big pulsing ring around the thing to tap. */
const Glow = ({ on, children }: { on: boolean; children: ReactNode }) => <span className={`tglow${on ? ' on' : ''}`}>{children}</span>;

function TryHint({ ok, todo, done }: { ok: boolean; todo: string; done: string }) {
  return <p className={`ttry${ok ? ' ok' : ''}`}>{ok ? `✓ ${done}` : `👉 ${todo}`}</p>;
}

function WordStep({ done, ok }: { done: Done; ok: boolean }) {
  const [tip, setTip] = useState(false);
  return (
    <>
      <p>Words with dots under them have a hint.</p>
      <div className="tdemo">
        <Glow on={!ok}>
          <button
            className="tword"
            aria-label="practice word"
            onClick={() => {
              setTip(true);
              done();
            }}
          >
            <b>lomu</b>
            <i>LOH-moo</i>
          </button>
        </Glow>
        {tip && (
          <div className="ttip">
            <Icon n="bulb" />
            <span>A hint, usually a picture, appears here.</span>
          </div>
        )}
      </div>
      <TryHint ok={ok} todo="Tap the word above." done="That's how you get a hint. (lomu is a made-up practice word.)" />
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
          <b>lomu</b>
          <i>LOH-moo</i>
        </span>
        <Glow on={!ok}>
          <button
            className="spk"
            aria-label="play sound"
            onClick={() => {
              // The demo plays even if the app is muted, so the learner hears what it does.
              say('lomu', false);
              done();
            }}
          >
            <SysIcon n="spk" />
          </button>
        </Glow>
      </div>
      <TryHint ok={ok} todo="Tap the speaker button." done="Turn your volume up if you heard nothing." />
      <p className="tsub">The speaker at the top of a lesson turns sound on and off.</p>
    </>
  );
}

function SayLineStep({ done, ok }: { done: Done; ok: boolean }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <p>The grey line under a word shows how to say it. A switch at the top turns it on or off.</p>
      <div className="tdemo col">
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
        <span className="tword static">
          <b>lomu</b>
          {show && <i>LOH-moo</i>}
        </span>
      </div>
      <TryHint ok={ok} todo="Tap the switch." done="Tap it again any time to bring the line back." />
    </>
  );
}

function TypeStep({ done, ok }: { done: Done; ok: boolean }) {
  const [v, setV] = useState('');
  const [fb, setFb] = useState<null | boolean>(null);
  const check = () => {
    const good = v.trim().toLowerCase() === 'lomu';
    setFb(good);
    if (good) done();
  };
  return (
    <>
      <p>
        Some questions ask you to type. Type <b>lomu</b> in the box, then tap the check button.
      </p>
      <form
        className="tform"
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <Glow on={!ok && !v}>
          <input
            className="tin"
            value={v}
            onChange={(e) => {
              setV(e.target.value);
              setFb(null);
            }}
            placeholder="tap here to type"
            aria-label="practice answer"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
        </Glow>
        <Glow on={!ok && !!v}>
          <button className="btn tchk" type="submit" disabled={!v.trim()} aria-label="check">
            <Icon n="chk" />
          </button>
        </Glow>
      </form>
      {fb === true && <div className="tfb ok">✓ Right answers turn the bottom green and you hear the word.</div>}
      {fb === false && <div className="tfb no">Not quite: type lomu exactly. Wrong answers turn the bottom red and show the right one.</div>}
    </>
  );
}

function IdkStep({ done, ok }: { done: Done; ok: boolean }) {
  return (
    <>
      <p>Don't know an answer? That's fine, and it's useful: the app then knows what to teach you.</p>
      <div className="tdemo">
        <Glow on={!ok}>
          <button className="btn gh q tq" aria-label="I don't know" onClick={done}>
            ?
          </button>
        </Glow>
      </div>
      <TryHint ok={ok} todo="Tap the question mark." done="The app shows you the answer, and asks again a little later." />
    </>
  );
}

function PickStep({ done, ok }: { done: Done; ok: boolean }) {
  const [sel, setSel] = useState<string | null>(null);
  const ks = ['kili', 'telo', 'tomo', 'suno'];
  return (
    <>
      <p>Other questions show pictures. Tap the picture you think fits.</p>
      <div className="tgrid">
        {ks.map((k) => (
          <button
            key={k}
            className={`opt${sel === k ? ' sel' : ''}${!ok ? ' tpulse' : ''}`}
            aria-label={`picture ${ks.indexOf(k) + 1}`}
            onClick={() => {
              setSel(k);
              done();
            }}
          >
            <Pic k={k} />
          </button>
        ))}
      </div>
      <TryHint ok={ok} todo="Tap any picture." done="In a lesson, the word above the pictures tells you which one." />
    </>
  );
}

function TilesStep({ done, ok }: { done: Done; ok: boolean }) {
  const words = ['lomu', 'sa', 'nalo'];
  const [arr, setArr] = useState<number[]>([]);
  const add = (i: number) => {
    const next = [...arr, i];
    setArr(next);
    if (next.length === words.length) done();
  };
  return (
    <>
      <p>
        To make a sentence, tap word blocks in order. Tap a placed block to take it back. Make: <b>lomu sa nalo</b> (made-up words)
      </p>
      <div className="tline">
        {arr.map((i) => (
          <button key={i} className="tile" onClick={() => setArr(arr.filter((x) => x !== i))}>
            {words[i]}
          </button>
        ))}
        {!arr.length && <span className="tsub">your sentence goes here</span>}
      </div>
      <div className="tiles">
        {words.map(
          (w, i) =>
            !arr.includes(i) && (
              <button key={i} className={`tile${!ok ? ' tpulse' : ''}`} onClick={() => add(i)}>
                {w}
              </button>
            ),
        )}
      </div>
      <TryHint ok={ok} todo="Tap the three blocks." done="Then you'd tap the check button, just like typing." />
    </>
  );
}

function PathStep({ done, ok }: { done: Done; ok: boolean }) {
  return (
    <>
      <p>
        The path is your map. The <b>glowing circle</b> is your next lesson.
      </p>
      <div className="tdemo">
        <Glow on={!ok}>
          <button className="node cu tnode" aria-label="next lesson" onClick={done}>
            <div className="ring">
              <Pic k="suno" />
            </div>
          </button>
        </Glow>
      </div>
      <TryHint ok={ok} todo="Tap the circle." done="That starts a lesson. The ✕ at the top left of a lesson leaves it." />
    </>
  );
}

interface Step {
  h: string;
  /** Steps with a task: Next waits until it's done. */
  task?: (done: Done, ok: boolean) => ReactNode;
  body?: ReactNode;
}

const STEPS: Step[] = [
  {
    h: 'Welcome!',
    body: (
      <>
        <div className="tpics">
          <Pic k="suno" />
        </div>
        <p>You'll learn toki pona only in toki pona. There are no translations, just pictures.</p>
        <p>This short tour shows you every button. It's the only English in the app.</p>
        <p className="tsub">Tap the big button at the bottom to go on.</p>
      </>
    ),
  },
  { h: 'Getting a hint', task: (d, ok) => <WordStep done={d} ok={ok} /> },
  { h: 'Hearing a word', task: (d, ok) => <SoundStep done={d} ok={ok} /> },
  { h: 'How to say it', task: (d, ok) => <SayLineStep done={d} ok={ok} /> },
  { h: 'Choosing a picture', task: (d, ok) => <PickStep done={d} ok={ok} /> },
  { h: 'Typing an answer', task: (d, ok) => <TypeStep done={d} ok={ok} /> },
  { h: "When you don't know", task: (d, ok) => <IdkStep done={d} ok={ok} /> },
  { h: 'Building a sentence', task: (d, ok) => <TilesStep done={d} ok={ok} /> },
  {
    h: 'Many things, or one thing',
    body: (
      <>
        <div className="tpair">
          <div className="tcell">
            <Vg k="soweli" />
          </div>
          <div className="tcell one">
            <Pic k="waso" />
          </div>
        </div>
        <p>
          When a word's picture shows <b>several different things</b>, the word covers all of them.
        </p>
        <p>
          When it shows <b>one thing</b>, the word means just that kind of thing.
        </p>
      </>
    ),
  },
  {
    h: 'One word, several pictures',
    body: (
      <>
        <div className="tpair three">
          <div className="tcell">
            <Pic k="open" />
          </div>
          <div className="tcell">
            <Svg100 className="pic" body={D.start} />
          </div>
          <div className="tcell">
            <Svg100 className="pic" body={D.first} />
          </div>
        </div>
        <p>Some words come with a few different pictures. It's still one word, with related meanings.</p>
        <p>Think about what links the pictures. That link is the word.</p>
      </>
    ),
  },
  { h: 'The path', task: (d, ok) => <PathStep done={d} ok={ok} /> },
  {
    h: 'Signs on the path',
    body: (
      <ul className="tlist">
        <li>
          <span className="tico strs">
            <Stars n={2} />
          </span>
          Get at least two stars in a lesson to open the next one. Fewer mistakes, more stars.
        </li>
        <li>
          <span className="tico">
            <Svg100 className="pic" body={D.flag} />
          </span>
          The flag is a test at the end of each part. Pass it to move on, or take it early to skip ahead.
        </li>
        <li>
          <span className="tico rv">
            <Icon n="redo" />
          </span>
          A blue circle with this arrow is a review of words you're starting to forget. Do it first.
        </li>
        <li>
          <span className="tico">
            <Svg100 className="pic" body={D.lock} />
          </span>
          Grey circles are locked until you get there.
        </li>
      </ul>
    ),
  },
  {
    h: 'Buttons at the top',
    body: (
      <ul className="tlist">
        <li>
          <span className="tico">
            <Icon n="redo" />
            <Icon n="mix" />
          </span>
          Practise a mix of the words you know.
        </li>
        <li>
          <span className="tico">
            <Icon n="sona" />
            <Icon n="tgt" />
          </span>
          Practise your weakest words.
        </li>
        <li>
          <span className="tico">
            <Icon n="stats" />
          </span>
          See how well you know each word.
        </li>
        <li>
          <span className="tico big">i</span>
          Settings, backups, and this tour again.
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
        <p>First, the app asks if you already know some toki pona:</p>
        <ul className="tlist">
          <li>
            <span className="tico">
              <Icon n="up" />
            </span>
            Yes, I know some: a quick check finds where to start.
          </li>
          <li>
            <span className="tico">
              <Icon n="down" />
            </span>
            No, I'm new: start from the very beginning.
          </li>
        </ul>
        <p style={{ marginTop: 14 }}>From here on, everything is in toki pona. Take your time, use the hints, and tap ? whenever you're unsure.</p>
        <p className="tsub">
          You can see this tour again from the <b>i</b> button.
        </p>
      </>
    ),
  },
];

export function Tour() {
  const { act } = useApp();
  const [i, setI] = useState(0);
  const [done, setDone] = useState<Set<number>>(new Set());
  const last = i === STEPS.length - 1;
  const s = STEPS[i];
  const ok = done.has(i);
  const ready = !s.task || ok;
  return (
    <div className="tour" lang="en">
      <div className="tbar">
        <div className="tdots" aria-label={`step ${i + 1} of ${STEPS.length}`}>
          {STEPS.map((_, j) => (
            <span key={j} className={j === i ? 'on' : j < i ? 'dn' : ''} />
          ))}
        </div>
        {!last && (
          <button className="tskip" onClick={() => act({ type: 'tourDone' })}>
            Skip tour
          </button>
        )}
      </div>
      {/* Keyed by step so each page starts scrolled to the top. */}
      <div className="tbody" key={i}>
        <h2>{s.h}</h2>
        {s.task ? s.task(() => setDone((d) => new Set(d).add(i)), ok) : s.body}
      </div>
      <div className="act two">
        {i > 0 && (
          <button className="btn gh" onClick={() => setI(i - 1)}>
            Back
          </button>
        )}
        <button
          className={`btn${ready ? ' tready' : ''}`}
          disabled={!ready}
          onClick={() => (last ? act({ type: 'tourDone' }) : setI(i + 1))}
        >
          {last ? 'Start learning' : ready ? 'Next' : 'Try it first'}
        </button>
      </div>
    </div>
  );
}
