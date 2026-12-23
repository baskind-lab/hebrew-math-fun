/** 🎁 The weekly chest: practise on five days of the week (from Sunday) and it opens with a rare squishy. */
import { today } from './util.ts';
import { save } from './core.ts';
import { newSquishy } from './cabin/squishy.ts';
import { celebrate } from './cabin/celebrate.ts';
import type { Player } from './types.ts';

export const CHEST_DAYS = 5;
const thisWeek = () => today(new Date().getDay());

/** How many days of this week (from Sunday) had practice. */
export function weekDays(p: Player, now = new Date()) {
  const from = new Date(now);
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - from.getDay());
  return new Set(p.hist.filter((h) => h.t >= +from).map((h) => new Date(h.t).toDateString())).size;
}

/** Has this week's chest been opened? */
export const chestOpen = (p: Player) => p.chest === thisWeek();

/** Is it waiting to be opened? */
export const chestReady = (p: Player) => !chestOpen(p) && weekDays(p) >= CHEST_DAYS;

/** Opens the chest: a rare squishy (with a crown and a star) joins the collection. */
export function openChest(p: Player) {
  const sq = { ...newSquishy(), acc: '👑', item: '🌟' };
  p.squishies.push(sq);
  p.chest = thisWeek();
  save();
  celebrate('תֵּבַת הָאוֹצָר נִפְתְּחָה! 🎁', `${sq.name} הַנָּדִיר נִכְנַס לַמַּדָּף 🧸`);
}
