import { createContext, useContext } from 'react';
import type { Action, Controller } from '../controller';

export const AppContext = createContext<Controller | null>(null);

/** The controller plus shortcuts. Components re-render when the controller changes. */
export function useApp() {
  const ctl = useContext(AppContext);
  if (!ctl) throw new Error('useApp outside AppContext');
  return { ctl, p: ctl.p, run: ctl.run, act: (a: Action) => ctl.act(a) };
}
