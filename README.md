# לומדים בכיף! 🎈

Playful Hebrew (RTL) learning site for 2nd grade – math, language, English and Torah – for phone, tablet and computer.
Installable as an app on Android (PWA) and works offline after the first visit.

## Tech

| Layer       | Tool                                                     |
| ----------- | -------------------------------------------------------- |
| Build & dev | **Vite 8** (Rolldown) – `npm run dev`                    |
| Language    | **TypeScript 7** (native compiler) – `npm run typecheck` |
| Lint/format | **oxlint** + Prettier 3                                  |
| Unit tests  | **Vitest 5** – `npm test`                                |
| Phone E2E   | Playwright on a Pixel 5 profile – `npm run e2e`          |
| App/offline | vite-plugin-pwa (manifest, service worker, icons)        |
| Deploy      | GitHub Actions → GitHub Pages on every push to `main`    |

## Layout

All code is strict TypeScript ES modules in `src/` (no `any`, no `@ts-nocheck`); `main.ts` is the entry.

| Path                                                | What                                                                                   |
| --------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `src/types.ts`                                      | Shapes of the main data: player, question, topic, subject                              |
| `src/util.ts`, `core.ts`                            | Helpers; storage, sound, voice and the adaptive level                                  |
| `src/app.ts`                                        | Router and the practice round (rewards: puzzle, hidden picture, squishy)               |
| `src/games.ts`, `extra.ts`, `money.ts`, `pencil.ts` | Question generators and "learn" pages                                                  |
| `src/arcade.ts`, `whack.ts`                         | Balloons, time challenge, whack-a-mole                                                 |
| `src/world.ts`, `art.ts`, `heroes.ts`, `shop.ts`    | Home (a card per subject world), menu art and topic icons, heroes, the shop            |
| `src/progress.ts`                                   | Mistakes notebook with spaced review (1, 3, 7 days), parent report, weekly words       |
| `src/stories.ts`, `video.ts`, `songs.ts`            | Torah story videos and songs                                                           |
| `src/parashot.ts`, `src/parasha-notes.ts`           | Torah portions: videos and a page per portion (what happens, idea, story)              |
| `src/library.ts`                                    | The library: stories read aloud with each word lit as it is spoken                     |
| `src/knowledge.ts`, `science.ts`, `homeland.ts`     | Science and homeland: learn cards and question banks per topic                         |
| `src/world3d.ts`                                    | The 3D valley (three.js, loaded on demand): walk the hero to a gate per subject        |
| `src/logic.ts`                                      | Thinking: patterns, a 4×4 sudoku, the odd one out, picture equations                   |
| `src/grade2.ts`                                     | More of the 2nd-grade curriculum: shapes, division, halves, measuring, charts, grammar |
| `src/a11y.ts`                                       | Accessibility (IS 5568 / WCAG 2.2 AA): settings, statement, page titles, keyboard      |
| `src/cast.ts`                                       | Drawn characters and animals for the videos                                            |
| `src/streak.ts`, `celebrate.ts`                     | Day streak, end-of-game celebration                                                    |
| `src/voice.ts`                                      | Recording her own voice for dictation words (kept on the device, IndexedDB)            |
| `public/words.json`                                 | Weekly spelling words – edited only by repo writers (the teacher and the parent)       |
| `src/feedback.ts`                                   | 🚩 "Found a mistake?" on every learning screen; reports listed on the parents page     |
| `tools/nikud.ts`, `tools/content-report.ts`         | Nikud spelling rules; the proofreading report (`npm run content`)                      |
| `tests/`                                            | `unit/` (Vitest) and `smoke.mjs` (Playwright)                                          |

## Commands

```bash
npm ci
npm run dev        # http://localhost:8765
npm run check      # typecheck + lint + unit + build + phone E2E
npm run content    # proofreading report: nikud errors, words pointed two ways
```

On a machine with a pre-installed Chromium, set `CHROME_PATH` for the E2E test instead of running `playwright install`.

## Content checks

`tests/unit/content-check.test.ts` runs with every `npm test` (and in CI before each deploy). It asks every question
generator hundreds of questions on every level and fails if:

- a question has no right answer, two right answers, or repeated options;
- a math answer is wrong (the shown expression is worked out again);
- Hebrew nikud breaks a spelling rule (final letters, shin dot, two vowels on a letter, dagesh in a guttural, a missing dagesh at the start of a word);
- an English word is not a real word, or an ABC word does not start with its letter;
- a picture is not one emoji a phone can draw, or text shows `undefined` / `NaN`.

Children (or parents) can tap 🚩 on any learning screen to report a mistake; the parents page lists the reports and sends them on (share sheet on phones, a ready GitHub issue elsewhere).
