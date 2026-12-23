import { expect, it, vi } from 'vitest';
import { markup, script } from '../../src/trusted.ts';

it.each([
  '<b class="on">3 > 2</b>',
  '<svg viewBox="0 0 1 1"><path d="M0 0"/></svg>',
  'one = 1',
  '<b>onion = 1</b>',
  '<metal>',
  '<i style="color:red">א</i>',
])('lets through %s', (html) => expect(markup(html)).toBe(html));
it.each([
  '<script>x()</script>',
  '<img src=x onerror=x()>',
  '<img src=x\nonerror = "x()">',
  '<svg/onload=x()>',
  '<a href="JavaScript:x()">א</a>',
  ...['iframe', 'object', 'embed', 'base', 'link', 'meta'].map((tag) => `<b>1</b><${tag} x="1">`),
  '< script >x()</script>',
  "<a href='x'onclick='x()'>א</a>",
])('stops %s', (html) => expect(() => markup(html)).toThrow());

const SITE = 'https://site.example/fun/';
it('runs scripts of this site only', () => {
  expect(script('assets/a.js', SITE)).toBe(`${SITE}assets/a.js`);
  for (const url of [
    'https://evil.example/a.js',
    '//evil.example/a.js',
    '../other/a.js',
    'data:text/javascript,1',
    'blob:https://site.example/1',
  ])
    expect(() => script(url, SITE), url).toThrow();
});

it('the browser gets this gate alone, and so does every library', async () => {
  const createPolicy = vi.fn((_: string, rules: Record<string, (s: string) => string>) => rules),
    types = { createPolicy };
  vi.stubGlobal('trustedTypes', types);
  vi.stubGlobal('document', { baseURI: `${SITE}index.html` });
  vi.resetModules();
  await import('../../src/trusted.ts');
  expect(createPolicy.mock.calls.map(([name]) => name)).toEqual(['default']);
  const theirs = types.createPolicy('goog#html', { createHTML: (s) => s });
  expect(() => theirs.createHTML!('<script>x()</script>')).toThrow('markup that could run');
  expect(() => theirs.createScriptURL!('https://evil.example/a.js')).toThrow('a script from elsewhere');
  expect(theirs.createScriptURL!('a.js')).toBe(`${SITE}a.js`);
  vi.unstubAllGlobals();
});
