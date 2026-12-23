/**
 * The one gate for markup and scripts (Trusted Types; vite.config.ts makes the browser insist on it). Whatever a screen or a
 * library puts on the page passes here first, so text that slipped in from outside can never run as code.
 */
const RUNS = /<\s*(script|iframe|object|embed|base|link|meta)\b|<[^>]*[\s"'/]on\w+\s*=|javascript:/i;
/** Markup with nothing in it that could run. */
export function markup(html: string) {
  if (RUNS.test(html)) throw new TypeError('markup that could run');
  return html;
}
/** The address of a script of this site. */
export function script(url: string, site = new URL('.', document.baseURI).href) {
  const { href } = new URL(url, site);
  if (!href.startsWith(site)) throw new TypeError('a script from elsewhere');
  return href;
}

interface Policies {
  createPolicy: (
    name: string,
    rules: { createHTML: typeof markup; createScriptURL: (url: string) => string },
  ) => unknown;
}
const types = (globalThis as { trustedTypes?: Policies }).trustedTypes;
if (types) {
  const ours = types.createPolicy('default', { createHTML: (s) => markup(s), createScriptURL: (s) => script(s) });
  types.createPolicy = () => ours; // libraries bring gates that let everything through: they get this one
}
