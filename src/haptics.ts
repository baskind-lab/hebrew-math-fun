/**
 * Tap feedback: every button sinks a little and a soft ripple spreads from the finger,
 * a soft wooden knock and a tiny vibration on Android (both respect the sound switch). Calm mode keeps just the sink.
 */
import { isMuted, still, tok } from './core.ts';

const TAPPABLE = 'button, [role="button"], .btn2, .learn, .play, .opt, .chip, .back, .mute, .door, .gm, .bk, .rt';

addEventListener(
  'pointerdown',
  (e) => {
    const el = (e.target as Element | null)?.closest?.<HTMLElement>(TAPPABLE);
    if (!el || (el as HTMLButtonElement).disabled) return;
    // answers already make their own sound
    if (!el.matches('.opt')) tok();
    if (!isMuted() && 'vibrate' in navigator) navigator.vibrate(8);
    if (still()) return;
    const r = el.getBoundingClientRect(),
      size = Math.hypot(r.width, r.height) * 2,
      ink = document.createElement('span');
    ink.className = 'ink';
    ink.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    const wrap = document.createElement('span');
    wrap.className = 'inkwrap';
    wrap.append(ink);
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.append(wrap);
    setTimeout(() => wrap.remove(), 600);
  },
  { passive: true },
);
