/** A signed-up child for the tests, playing in the loaded app. */
import { S, enter } from '../../src/core.ts';
import type { Player } from '../../src/types.ts';

export function newPlayer(fields: Partial<Player> = {}): Player {
  const p: Player = {
    name: 'נועם',
    avatar: 'h:cat',
    g: 'm',
    gr: 3,
    coins: 0,
    hist: [],
    squishies: [],
    code: '',
    ...fields,
  };
  S.players = [p];
  enter(p);
  return p;
}
/** The player as the device keeps them: undefined until something saved. */
export const saved = (): Player | undefined => JSON.parse(localStorage.getItem('hmf1') ?? '{}').players?.[0];
/** A finished round of a topic. */
export const played = (topic: string, t: number, s = 90) => {
  const [sub, tp] = topic.split('-') as [string, string];
  return { sub, tp, l: 1, s, t };
};
