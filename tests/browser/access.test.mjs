// Accessibility (IS 5568 / WCAG 2.2 AA), the keyboard alone, and that what moves all the time is easy on the battery.
import AxeBuilder from '@axe-core/playwright';
import { expect, inRound, test } from './site.mjs';

test('no WCAG problems on the main screens, and nothing repaints all the time', async ({ page, site }) => {
  const problems = [],
    heavy = new Set();
  // a tall screen: what is always at the bottom ("now we practise") covers nothing
  await page.setViewportSize({ width: page.viewportSize().width, height: 2400 });
  for (const h of ['', 'math', 'math-addsub-learn', 'math-addsub-play', 'report', 'shop', 'a11y']) {
    await site.go(h, 600);
    // what is still coming in is half transparent
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.playState !== 'running' || a.effect.getTiming().iterations === Infinity),
    );
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    problems.push(...violations.map((v) => `#${h}: ${v.id} (${v.nodes[0]?.target})`));
    // it may only move (the graphics chip does it)
    const names = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.effect.getTiming().iterations === Infinity)
        .filter((a) =>
          a.effect
            .getKeyframes()
            .flatMap(Object.keys)
            .some(
              (p) => !/^(offset|computedOffset|easing|composite|transform|translate|rotate|scale|opacity)$/.test(p),
            ),
        )
        .map((a) => a.animationName),
    );
    names.forEach((n) => heavy.add(n));
  }
  expect(problems).toEqual([]);
  expect([...heavy]).toEqual([]);
});
test('the site works with the keyboard alone', async ({ page, site }) => {
  await site.go('math', 600);
  const play = page.locator('a.play[href="#math-addsub-play"]');
  await expect(async () => {
    await page.keyboard.press('Tab');
    await expect(play).toBeFocused({ timeout: 50 });
  }).toPass({ intervals: [0] });
  await page.keyboard.press('Enter');
  await inRound(page);
  await page.keyboard.press(String(1 + (await page.evaluate(() => G.q.opts.findIndex((o) => o.v === G.q.ans)))));
  await page.waitForFunction(() => G.i === 1);
});
