/** 📊 The parent report's numbers: skills mastered per subject, scores, the week, and the report as text to send. */
import { grade, gx } from './core.ts';
import { topicKeys, topicOf } from './daily.ts';
import { KSKILL } from './content/knowledge.ts';
import { GL, isMastered, subOf } from './progress.ts';
import { SUBJECTS } from './content/subjects.ts';
import { ago } from './util.ts';
import type { Player, Stat, Subject } from './types.ts';

const FADE = 14 * 864e5; // a mastered skill untouched for two weeks wants a refresh

/** Skill levels: mastered, faded (mastered, untouched for 2 weeks), on the way, not started. */
export type Level = 'm' | 'f' | 'w' | 'n';
export const LEVEL: Record<Level, [icon: string, name: string]> = {
  m: ['✅', 'שולט'],
  f: ['🔁', 'כדאי לרענן'],
  w: ['🌱', 'בדרך'],
  n: ['⚪', 'עוד לא התחיל'],
};
/** The level's name, said of this child (שולט / שולטת). */
export const lvName = (lv: Level, p: Player) =>
  gx(LEVEL[lv][1], LEVEL[lv][1].replace('שולט', 'שולטת').replace('התחיל', 'התחילה'), p);
/** Right answers out of all, in percent. */
export const pct = (a: Stat) => Math.round((a.ok / a.n) * 100);
/** What a generator practises, in words: its own name, or its topic's. */
const skillName = (g: string) =>
  GL[g] || KSKILL[g] || SUBJECTS.flatMap((s) => s.topics).find((t) => !t.mix && t.g.includes(g))?.t || g;

/** Every skill of a subject with its level: mastered = 8+ answers and 80%+ of the last ones right. */
function skillsOf(p: Player, s: Subject): [name: string, lv: Level][] {
  const by = new Map<string, Stat>(),
    seen = new Set<string>(); // a generator can sit in several topics (e.g. the mixed one): count it once
  for (const t of s.topics)
    for (const g of t.g) {
      if (seen.has(g)) continue;
      seen.add(g);
      const name = skillName(g),
        a = p.gs?.[g],
        m = by.get(name) ?? { n: 0, ok: 0, r: '', t: 0 };
      if (a)
        by.set(name, { n: m.n + a.n, ok: m.ok + a.ok, r: (m.r + (a.r ?? '')).slice(-10), t: Math.max(m.t!, a.t ?? 0) });
      else by.set(name, m);
    }
  return [...by].map(([name, a]) => [
    name,
    !a.n ? 'n' : isMastered(a) ? (a.t && Date.now() - a.t > FADE ? 'f' : 'm') : 'w',
  ]);
}
/** One subject: its skills, how many are mastered, its score, and the answers per skill and per detail. */
function subjectReport(p: Player, s: Subject) {
  const skills = skillsOf(p, s),
    done = skills.filter(([, lv]) => lv === 'm' || lv === 'f').length,
    by: Record<string, Stat> = {};
  for (const [g, a] of Object.entries(p.gs ?? {})) {
    if (subOf(g) !== s.id) continue;
    const n = skillName(g),
      m = (by[n] ??= { n: 0, ok: 0 });
    m.n += a.n;
    m.ok += a.ok;
  }
  const rows = Object.entries(by).toSorted((a, b) => pct(b[1]) - pct(a[1])),
    ready = rows.filter(([, a]) => a.n >= 5);
  return {
    s,
    skills,
    done,
    share: skills.length ? Math.round((done / skills.length) * 100) : 0,
    gr: grade(p, s.id),
    rows,
    details: Object.entries(p.tags ?? {})
      .filter(([, a]) => a.sub === s.id && a.n >= 2)
      .toSorted((a, b) => pct(a[1]) - pct(b[1])),
    strong: ready.filter(([, a]) => pct(a) >= 85).map(([n]) => n),
    weak: ready.filter(([, a]) => pct(a) < 70).toSorted((a, b) => pct(a[1]) - pct(b[1])),
  };
}
/** Finished tasks on each of the last 7 days, oldest first: [day letter, count]. */
function week(p: Player) {
  const day = (t: number) => new Date(t).toDateString();
  return Array.from({ length: 7 }, (_, i) => {
    const d = ago(6 - i);
    return [
      d.toLocaleDateString('he-IL', { weekday: 'narrow' }),
      p.hist.filter((h) => day(h.t) === day(+d)).length,
    ] as const;
  });
}
/** The one topic to practise together this week: the lowest score in the last answers of its skills, if under 80%. */
function together(p: Player) {
  const topics = topicKeys().flatMap((key) => {
    const t = topicOf(key)!,
      last = t.mix ? '' : t.g.map((g) => p.gs?.[g]?.r ?? '').join('');
    return last.length < 5
      ? []
      : [{ key, name: t.t, share: Math.round((last.replaceAll('0', '').length / last.length) * 100) }];
  });
  return topics.filter((t) => t.share < 80).toSorted((a, b) => a.share - b.share)[0];
}
/** The whole report. */
export function reportOf(p: Player) {
  const subs = SUBJECTS.map((s) => subjectReport(p, s)),
    mastered = subs.reduce((a, r) => a + r.done, 0),
    total = subs.reduce((a, r) => a + r.skills.length, 0);
  const text = [`דוח התקדמות – ${p.name}`, `${gx('שולט', 'שולטת', p)} ב־${mastered} מתוך ${total} מיומנויות`];
  for (const r of subs) {
    text.push(
      '',
      `${r.s.t}${r.gr != null ? ` – ציון ממוצע ${r.gr}` : ''} – ${gx('שולט', 'שולטת', p)} ב־${r.done} מתוך ${r.skills.length} מיומנויות`,
      ...r.rows.map(([n, a]) => `  ${n}: ${pct(a)}% (${a.n} שאלות)`),
    );
    if (r.strong.length) text.push(`  ${gx('חזק', 'חזקה', p)} ב: ${r.strong.join(', ')}`);
    if (r.weak.length) text.push('  כדאי לתרגל: ' + r.weak.map(([n]) => n).join(', '));
  }
  return {
    subs,
    mastered,
    total,
    share: total ? Math.round((mastered / total) * 100) : 0,
    gr: grade(p),
    week: week(p),
    together: together(p),
    strong: subs.flatMap((r) => r.strong).slice(0, 5),
    text: text.join('\n'),
  };
}
