/**
 * The site's pictures: every emoji is drawn in 3D by a tiny font of its own (tools/emoji_fonts.py), and the page gets only
 * the fonts of what is written on it: a page that knows all 590 lays out its text several times slower.
 */
import { joined, single } from './pictures.json';

const left = new Set(single);
const EMOJI = /\p{Regional_Indicator}{2}|[\u2190-\u2bff]|\p{Extended_Pictographic}/gu;

const add = (name: string, unicodeRange: string) =>
  document.fonts.add(new FontFace('Pics', `url(pics/${name}.woff2)`, { unicodeRange }));

/** Adds the fonts of the emoji in this text, each of them once. */
function need(text: string | null) {
  for (const [e] of text?.matchAll(EMOJI) ?? []) {
    const codes = Array.from(e, (c) => c.codePointAt(0)!.toString(16)),
      name = codes.join('-');
    if (left.delete(name)) add(name, codes.map((c) => `U+${c}`).join());
  }
}
if (globalThis.FontFace) {
  add('joined', joined); // people made of several emoji (👩‍🚀); first, so that a part that also stands alone has its own font
  need(`${document.body.textContent}⚠`); // that sign is written by the styles (base.css)
  new MutationObserver((all) => {
    for (const { target, addedNodes } of all) {
      if (target.nodeType === Node.TEXT_NODE) need(target.nodeValue);
      for (const n of addedNodes) need(n.textContent);
    }
  }).observe(document.body, { childList: true, characterData: true, subtree: true });
}
