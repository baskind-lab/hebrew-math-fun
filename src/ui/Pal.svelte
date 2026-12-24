<!-- A drawing of the child's that came alive: it strolls along the floor of the cabin, rests, and jumps when tapped. -->
<script lang="ts">
  import { SIZE, loadDrawing, pose } from '../cabin/living-drawing.ts';
  import { still } from '../core.ts';
  import type { Drawing } from '../types.ts';
  import { rnd } from '../util.ts';

  let { d }: { d: Drawing } = $props();

  function live(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')!,
      pal = canvas.parentElement!,
      floor = pal.parentElement!;
    let timer = 0,
      frame = 0,
      x = rnd(0, 60) / 100,
      gone = false;
    const place = () => (pal.style.translate = `${x * (floor.clientWidth - pal.clientWidth)}px`);
    void loadDrawing(d).then((img) => {
      if (!img || gone) return;
      place();
      pose(ctx, img, d, 0, 1000);
      if (still()) return;
      /** A walk to somewhere else on the floor, then a rest with now and then a blink. */
      function walk() {
        if (document.hidden) return rest();
        const from = x,
          to = rnd(0, 100) / 100,
          time = Math.max(900, Math.abs(to - from) * 6000),
          start = performance.now();
        canvas.style.scale = to < from ? '-1 1' : '';
        const go = (now: number) => {
          const part = Math.min(1, (now - start) / time);
          x = from + (to - from) * part;
          place();
          pose(ctx, img!, d, part < 1 ? (now - start) / 130 : 0, now);
          if (part < 1) frame = requestAnimationFrame(go);
          else rest();
        };
        frame = requestAnimationFrame(go);
      }
      function rest() {
        timer = window.setTimeout(() => {
          pose(ctx, img!, d, 0, 3700); // the eyes shut
          timer = window.setTimeout(() => {
            pose(ctx, img!, d, 0, 1000);
            timer = window.setTimeout(walk, rnd(3, 8) * 1000);
          }, 160);
        }, 1800);
      }
      timer = window.setTimeout(walk, 1200);
    });
    return () => {
      gone = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }
  const jump = (e: MouseEvent) =>
    (e.currentTarget as Element).animate(
      { transform: ['none', 'translateY(-60px) rotate(8deg)', 'none', 'translateY(-20px)', 'none'] },
      700,
    );
</script>

<button class="pal" aria-label="הציור שלי" onclick={jump}>
  <canvas width={SIZE} height={SIZE} {@attach live}></canvas>
</button>
