<!-- The cuckoo clock on the home wall: it keeps the real time and calls each quarter hour; a tap makes it call, say the time and open the Time subject. -->
<script lang="ts">
  import { still } from '../core.ts';
  import { speak } from '../device/voice.ts';
  import { timeWords } from '../content/clock.ts';
  import { CUCKOO_SVG, cuckooCall, now } from '../cabin/cuckoo.ts';

  let h = $state(0),
    m = $state(0),
    calling = $state(0); // bumped on each call, to restart the bird's animation

  function call(say: boolean) {
    cuckooCall();
    if (say) speak(timeWords(h, m));
    if (!still()) calling++;
  }
  $effect(() => {
    let last = -1;
    const set = () => {
      [h, m] = now();
      if (m % 15 === 0 && m !== last && last !== -1) call(false);
      last = m;
    };
    set();
    const id = setInterval(set, 10_000);
    return () => clearInterval(id);
  });
  function tap(e: MouseEvent) {
    call(true);
    if (still() || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const at = location.hash;
    setTimeout(() => location.hash === at && (location.hash = 'time'), 1400);
  }
</script>

{#key calling}
  <a
    class={['cuckoo', { call: calling > 0 }]}
    href="#time"
    style:--h="{(h % 12) * 30 + m / 2}deg"
    style:--m="{m * 6}deg"
    onclick={tap}
  >
    <span class="sr">זמן – שעון קוקיה</span>{@html CUCKOO_SVG}
  </a>
{/key}
