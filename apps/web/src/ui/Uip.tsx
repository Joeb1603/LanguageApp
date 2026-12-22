/**
 * Previews of where an interface word appears in the app, shown when that word is taught
 * (unit 0 and 1 lessons). Decorative copies of real buttons, not clickable.
 */
import type { ReactNode } from 'react';
import { lesson } from '@toki/core';
import { Pic, Svg100 } from '../art/Art';
import { D, I } from '../art/pictures';
import { Bl, Icon, Tp } from './common';
import { Ricon } from './Path';

const Retk = () => (
  <div className="btn retk">
    <span className="rti">
      <Icon n="redo" />
      <Svg100 body={D.flag} />
    </span>
    <Tp t="o lukin sin" />
  </div>
);
const Weak = () => (
  <div className="btn mixc wk" style={{ position: 'static', margin: 0, background: '#a77bff', boxShadow: '0 4px 0 #7a4fd6' }}>
    <span className="mi">
      <Icon n="sona" />
      <Icon n="tgt" />
    </span>
    <Tp t="o sona e nimi" />
  </div>
);
const Mix = () => (
  <div className="btn mixc" style={{ position: 'static', margin: 0, background: '#5bb8ff', boxShadow: '0 4px 0 #1f78d6' }}>
    <span className="mi">
      <Icon n="redo" />
      <Icon n="mix" />
    </span>
    <Tp t="o pali sin e nimi" />
  </div>
);
const Prompt = ({ i, t }: { i: string; t: string }) => (
  <p className="prompt">
    <Icon n={i} />
    <Tp t={t} />
  </p>
);
const NewTag = () => (
  <span className="tag">
    <Icon n="star" />
    <Tp t="nimi sin" />
  </span>
);

export const UIP: Record<string, () => ReactNode> = {
  tawa: () => (
    <div className="btn">
      <Bl show i="arrow" t="tawa" />
    </div>
  ),
  sona: () => (
    <>
      <div className="btn">
        <Bl show i="sona" t="sona!" />
      </div>
      <Weak />
    </>
  ),
  lukin: () => (
    <>
      <div className="btn">
        <Bl show i="chk" t="o lukin" />
      </div>
      <Retk />
    </>
  ),
  pona: () => (
    <div className="sheet ok">
      <h3>
        <Icon n="yes" />
        <Tp t="pona!" />
      </h3>
    </div>
  ),
  ala: () => (
    <div className="sheet no">
      <h3>
        <Icon n="no" />
        <Tp t="ala!" />
      </h3>
    </div>
  ),
  luka: () => <Prompt i="tap" t="o luka e sitelen" />,
  sitelen: () => (
    <>
      <div className="ur">
        <Pic k="frame" />
        <Prompt i="tap" t="o luka e sitelen" />
      </div>
      <div className="ur">
        <Pic k="write" />
        <div className="in fake">
          <Icon n="pen" />
          <Tp t="o sitelen" />
        </div>
      </div>
    </>
  ),
  sin: () => (
    <>
      <div className="ur">
        <Pic k="newer" />
        <NewTag />
      </div>
      <div className="ur">
        <Pic k="again" />
        <div className="btn">
          <Bl show i="redo" t="o lukin sin" />
        </div>
      </div>
      <div className="ur">
        <Pic k="flag" />
        <Retk />
      </div>
    </>
  ),
  open: () => (
    <div className="node cu" style={{ alignSelf: 'center' }}>
      <div className="ring">
        <Ricon L={lesson('nimi-open')} />
      </div>
      <Tp t="nimi open" />
      <span className="go">
        <Icon n="play" />
        <Tp t="o open!" />
      </span>
    </div>
  ),
  // The path itself: done, next, still to come (review, 2026-12-22: it showed a page title the path no longer has).
  nasin: () => (
    <div className="upath">
      {(['dn', 'cu', 'lk'] as const).map((c, i) => (
        <div className={`node ${c}`} key={c}>
          <div className="ring">
            <Ricon L={lesson(['nimi-open', 'moku', 'ma'][i])} />
            {c === 'dn' && <span className="ok" dangerouslySetInnerHTML={{ __html: I.ok }} />}
          </div>
        </div>
      ))}
    </div>
  ),
  pana: () => <Prompt i="pen" t="o pana e nimi" />,
  nimi: () => (
    <>
      <Prompt i="pen" t="o pana e nimi" />
      <NewTag />
      <Mix />
      <Weak />
    </>
  ),
  pali: () => (
    <>
      <Prompt i="tiles" t="o pali e toki" />
      <Mix />
    </>
  ),
  toki: () => <Prompt i="tiles" t="o pali e toki" />,
};
