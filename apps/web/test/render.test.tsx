// @vitest-environment jsdom
import { act as ract, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { seeded } from '@toki/core';
import { App } from '../src/App';
import { Controller } from '../src/controller';
import { MemoryStorage } from '../src/storage/memory';
import { ProgressStore } from '../src/store';

beforeAll(() => {
  window.matchMedia ||= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  Element.prototype.scrollIntoView ||= function () {};
  Element.prototype.scrollTo ||= function () {};
});
afterEach(cleanup);

async function setup() {
  const store = await ProgressStore.open(new MemoryStorage());
  const ctl = new Controller(store, seeded(3));
  render(<App ctl={ctl} />);
  return ctl;
}

describe('app screens render', () => {
  it('walks from welcome into the intro and through a lesson', async () => {
    const ctl = await setup();
    expect(document.querySelector('[data-scr="home"]')).toBeTruthy();
    fireEvent.click(document.querySelector('.act .btn')!);
    expect(ctl.scr).toBe('ask');
    fireEvent.click(document.querySelector('.btn.no')!);
    expect(ctl.scr).toBe('les');
    // Pronunciation line is shown under words.
    expect(document.querySelector('.big .w i')!.textContent).toBe('SOH-nah');
    let guard = 0;
    while (ctl.scr === 'les' && guard++ < 50) fireEvent.click(document.querySelector('.act .btn')!);
    expect(ctl.scr).toBe('done');
    fireEvent.click(document.querySelector('.act .btn')!);
    expect(ctl.scr).toBe('path');
    expect(document.querySelectorAll('section.unit').length).toBe(7);
    // The next lesson is marked current.
    expect(document.querySelector('.node.cu')).toBeTruthy();
  });

  it('typing questions hide the answer word and fill the blank as you type', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'les', id: 'nimi-open' }));
    while (ctl.run!.step!.t !== 'type') {
      const st = ctl.run!.step!;
      if (st.t === 'pick') ract(() => ctl.act({ type: 'answer', kind: 'opt', value: st.k }));
      ract(() => ctl.act({ type: 'go' }));
    }
    const a = (ctl.run!.step as { a: string }).a;
    const input = screen.getByLabelText('sitelen') as HTMLInputElement;
    fireEvent.change(input, { target: { value: a } });
    expect(document.getElementById('blank')!.textContent).toBe(a);
    fireEvent.submit(input.form!);
    expect(document.querySelector('.sheet.ok')).toBeTruthy();
  });

  it('opens stats and the settings panel', async () => {
    const ctl = await setup();
    ract(() => ctl.act({ type: 'path' }));
    fireEvent.click(screen.getAllByLabelText('sona')[0]);
    expect(ctl.scr).toBe('stats');
    ract(() => ctl.act({ type: 'notes' }));
    expect(document.querySelector('aside.open')).toBeTruthy();
  });
});
