# לומדים בכיף! 🎈

A playful Hebrew (RTL) learning site for pre-K to grade 4 – maths, Hebrew, English, Torah, science and homeland – for phone,
tablet and computer. It installs as an app (PWA), works offline after the first visit, and keeps everything on the device.

Live: https://baskind-lab.github.io/hebrew-math-fun/

```bash
npm ci
npm run dev        # http://localhost:8765
npm run check      # types, lint, unit tests, build and every browser test – what CI runs before each deploy
npm run content    # proofreading report: nikud errors, words pointed two ways
```

Built with **Svelte 5**, **TypeScript**, **Vite** and **Vitest**; browser tests use Playwright (set `CHROME_PATH` to use an
installed Chromium). Every push to `main` is checked and deployed to GitHub Pages.

## How it fits together

| Where             | What                                                                                                       |
| ----------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/subjects.ts` | The table of contents: every subject, and its topics in the order a child sees them                        |
| `src/*.ts`        | Data and logic: question generators, topics, levels, coins, the round (`round.ts`), the report             |
| `src/ui/*.svelte` | The screens, and the parts they share (`TopBar`, `Options`, `Finish`, `Keypad`…)                           |
| `src/app.ts`      | The router: the address (`#math`, `#math-addsub-learn`, `#shop`) → a screen                                |
| `src/css/*.css`   | One file per screen; `base` and `theme` hold what screens share. `index.css` sets the order they win in    |
| `tests/unit/`     | Rules every topic and question keeps, scoring, the report, spaced review                                   |
| `tests/*.mjs`     | A real browser: main flows, every kind of answer, every way in and out, device sizes, a tour of all topics |

One rule keeps it simple: **modules in `src/` never import a screen**; only `app.ts` (and other screens) do.

## Adding things

**A topic.** In the module of its kind (`math-plus.ts`, `reading.ts`, …) write a generator and a topic, then put the topic's id
in its place in `subjects.ts` (the helpers come from `util.ts`):

```ts
G_.double = (l) => {
  const n = rnd(1, 5 * l); // l is the level, 1–10
  return { q: 'כמה זה פעמיים?', html: eq(n), opts: numOpts(2 * n), ans: 2 * n };
};
Object.assign(GL, { double: 'הכפלה' }); // its name in the parent report

export const TOPICS: TopicsBy = {
  math: [
    { id: 'double', t: 'פי שניים', ic: '✌️', gr: [2, 3], g: ['double'], learn: tips('פי שניים = המספר ועוד עצמו.') },
  ],
};
```

`gr` is the school stages it is for (0 pre-K, 1 kindergarten, 2–5 grades 1–4). The board, practice, levels, the daily path, the
report and the bonus games follow by themselves; `npm test` says what is missing.

**A science or homeland topic.** Its name in `science.ts` / `homeland.ts`, its cards and questions in the `-body.ts` beside it.

**A kind of answer** (besides choosing, typing, paying…). A component that takes `{ q }` and calls `correct()` or `miss()` from
`round.ts`; add it to `ANSWERS` in `ui/Round.svelte` and to `type` in `types.ts`.

**A screen.** `ui/Name.svelte` (start it with `<TopBar back="" title="…" />`), a line in `app.ts`, and `css/name.css` listed in
`css/index.css`.

**A bonus game.** Add it to `ARC` in `arcade.ts` with a `start`, as `memory.ts` does; end it with `ui/Finish.svelte`.

**The week's words.** `public/words.json`; the page `#admin` makes its text from the teacher's message.

## Content checks

`npm test` asks every generator hundreds of questions on every level, and fails if a question has no right answer or two, not
exactly four options, a wrong sum, a nikud mistake, an English word that is not a word, or a picture a phone cannot draw.

Children and parents can tap 🚩 in a game to report a mistake; the reports wait in the parent report, ready to send.
