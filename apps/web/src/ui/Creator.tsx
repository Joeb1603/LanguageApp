/**
 * Making the learner's character, which then stands for mi in the pictures (Joe, 2026-12-24). In the mi lesson it's
 * pictures alone, since mi is the only word for it so far. After the words for hair, clothes and glasses, each choice is
 * also said in toki pona. Picking is silent: only the speaker reads it out (Joe: "speaks too much").
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { CUTS, EYES_SAID, FACES, HAIR_SAID, SPECS, START_LOOK, STYLES, TOP_SAID, lookSays, looksInWords, randomLook, wearsHat, type Look } from '@toki/core';
import { Svg100 } from '../art/Art';
import { EYES, HAIR, SKIN, TOP, person } from '../art/me';
import { INK, c as dot, f as fill } from '../art/pen';
import { Bl, Icon, SysIcon, Spk, Tp } from './common';
import { useApp } from './context';
import { useSettled } from './Lesson';
import { move } from './motion';

type Tab = 'skin' | 'hairs' | 'eye' | 'face' | 'top';
const TABS: [Tab, string][] = [['skin', 'selo'], ['hairs', 'linja lawa'], ['eye', 'lukin'], ['face', 'linja uta'], ['top', 'len']];

/** Part of a character: box is the viewBox. */
export const Person = ({ look, box = '0 0 100 100', className }: { look: Look; box?: string; className?: string }) => (
  <svg className={className} viewBox={box} aria-hidden="true" dangerouslySetInnerHTML={{ __html: person(look) }} />
);
export const HEAD_BOX = '23 0 54 54';

function TabIcon({ t, c }: { t: Tab; c: Look }) {
  switch (t) {
    case 'skin':
      return <Svg100 body={dot(50, 50, 40, SKIN[c.skin][0]) + fill('M50 10a40 40 0 0 1 0 80a27 40 0 0 0 0-80z', SKIN[c.skin][1])} />;
    case 'hairs':
      return <Person className="fit" box="24 1 52 48" look={{ ...c, style: c.style === 'bald' ? 'short' : c.style, face: 'none', spec: 'none' }} />;
    case 'eye':
      return (
        <Svg100
          body={fill('M8 53Q50 13 92 53Q50 93 8 53z', '#fff', `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`) + dot(50, 53, 18, EYES[c.eyes]) + dot(50, 53, 8, INK) + dot(44, 47, 4, '#fff')}
        />
      );
    case 'face':
      return <Person className="fit" box="35 27.5 30 23.5" look={{ ...c, face: c.face === 'none' ? 'tache' : c.face, spec: 'none' }} />;
    case 'top':
      return <Svg100 body={fill('M34 14L12 28L20 48L29 43V88H71V43L80 48L88 28L66 14Q50 28 34 14z', TOP[c.top][0], `stroke="${INK}" stroke-opacity=".25" stroke-width="3" stroke-linejoin="round"`)} />;
  }
}

export function Creator({ words }: { words: boolean }) {
  const { p, act } = useApp();
  const [c, setC] = useState<Look>(() => p.look ?? START_LOOK);
  const [tab, setTab] = useState<Tab>('top');
  // What was picked last, which the words are about.
  const [last, setLast] = useState<keyof Look | 'beard'>('top');
  // ✓ comes up where the card's sona! was: a double tap there mustn't save a character nobody has seen.
  const settled = useSettled();
  const opts = useRef<HTMLDivElement>(null);
  const hat = wearsHat(c);
  const set = <K extends keyof Look>(k: K, v: Look[K]) => {
    setC({ ...c, [k]: v });
    setLast(k);
  };
  const open = (t: Tab) => {
    setTab(t);
    setLast(({ skin: 'skin', hairs: hat ? 'scarf' : c.style === 'bald' ? 'style' : 'hair', eye: 'eyes', face: 'face', top: 'top' } as const)[t]);
    opts.current?.scrollTo(0, 0);
  };
  const colours = (k: 'hair' | 'scarf' | 'eyes' | 'top', list: string[], said: string[], says: keyof Look | 'beard' = k) => (
    <div className="mksw">
      {list.map((x, i) => (
        <button key={i} aria-pressed={c[k] === i} aria-label={said[i]} onClick={() => (set(k, i), setLast(says))}>
          <i style={{ background: x }} />
        </button>
      ))}
    </div>
  );
  const grid = (k: 'style' | 'spec' | 'face' | 'cut', list: string[], box: string, five = false) => (
    <div className={`mkg${five ? ' five' : ''}`}>
      {list.map((v) => (
        <button key={v} aria-pressed={c[k] === v} aria-label={v} onClick={() => set(k, v)}>
          <Person look={{ ...c, [k]: v }} box={box} />
        </button>
      ))}
    </div>
  );
  // With this many to choose from, the character shrinks to head and shoulders so more of them fit (Joe).
  const many = tab === 'hairs' || tab === 'face';
  // The character grows or shrinks along with its box (.mkh's height, styles.css), instead of jumping.
  const me = useRef<HTMLDivElement>(null);
  const was = useRef(many);
  useLayoutEffect(() => {
    const el = me.current?.querySelector('.mkme');
    if (el && was.current !== many) move(el, [{ scale: `${many ? 66 / 92 : 92 / 66}` }, { scale: '1' }], 320);
    was.current = many;
  }, [many]);
  const light = (a: string[][]) => a.map((x) => x[0]);
  const says = words ? lookSays(last, c) : 'mi';
  return (
    <div className={`mk${many ? ' many' : ''}${words ? '' : ' pics'}`}>
      <div className="mkh" ref={me}>
        <svg className="hill" viewBox="0 0 400 80" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 40Q110 0 230 34T400 22V80H0z" fill="#7fd08a" />
          <path d="M0 62Q150 34 400 58V80H0z" fill="#5cc46d" />
        </svg>
        <Person className="mkme" look={c} box={many ? '0 0 100 66' : '0 0 100 92'} />
        <button
          className="ib"
          aria-label="dice"
          onClick={() => {
            setC(randomLook(Math.random));
            open(tab);
            setLast('top');
          }}
        >
          <Icon n="dice" />
        </button>
      </div>
      <div className={`big mks${says.split(' ').length > 5 ? ' long' : ''}`}>
        <Tp t={says} />
        <Spk t={says} />
      </div>
      <div className="mkt" role="tablist">
        {TABS.map(([t, l]) => (
          <button key={t} role="tab" aria-selected={tab === t} aria-label={l} onClick={() => open(t)}>
            <TabIcon t={t} c={c} />
          </button>
        ))}
      </div>
      <div className="mko" ref={opts}>
        {tab === 'skin' && (
          <div className="mkg">
            {SKIN.map((_, i) => (
              <button key={i} aria-pressed={c.skin === i} aria-label={`selo ${i + 1}`} onClick={() => set('skin', i)}>
                <Person look={{ ...c, skin: i }} box={HEAD_BOX} />
              </button>
            ))}
          </div>
        )}
        {tab === 'hairs' && (
          <>
            {hat ? colours('scarf', light(TOP), TOP_SAID) : c.style !== 'bald' && colours('hair', light(HAIR), HAIR_SAID)}
            {grid('style', STYLES, '18 0 64 64', true)}
          </>
        )}
        {tab === 'eye' && (
          <>
            {colours('eyes', EYES, EYES_SAID)}
            {grid('spec', SPECS, '31 15 38 38')}
          </>
        )}
        {tab === 'face' && (
          <>
            {c.face !== 'none' && colours('hair', light(HAIR), HAIR_SAID, 'beard')}
            {grid('face', FACES, '26 18 48 48', true)}
          </>
        )}
        {tab === 'top' && (
          <>
            {colours('top', light(TOP), TOP_SAID)}
            {grid('cut', CUTS, '16 22 68 72')}
          </>
        )}
      </div>
      <div className="act">
        <button className="btn" aria-label="pona" onClick={() => settled() && act({ type: 'look', look: c })}>
          <Bl i="chk" t="pona" />
        </button>
      </div>
    </div>
  );
}

/** The learner's character, opened from the path to make or change it. ✕ leaves it as it was. */
export function Character() {
  const { p, act } = useApp();
  return (
    <>
      <div className="bar">
        <button className="ib" aria-label="weka" onClick={() => act({ type: 'path' })}>
          <SysIcon n="x" />
        </button>
      </div>
      <Creator words={looksInWords(p)} />
    </>
  );
}
