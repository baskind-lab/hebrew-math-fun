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
