<!-- The old oil lamp in the home screen's top bar: a tap puts the light in the cabin out (dim, no sounds, hardly a movement) or on again. -->
<script lang="ts">
  import { lampArt } from '../art.ts';
  import { isQuiet, save, setQuiet } from '../core.ts';

  let lit = $state(!isQuiet());

  // the light goes out by itself at 19:00 (fx.ts)
  $effect(() => {
    const look = setInterval(() => (lit = !isQuiet()), 5000);
    return () => clearInterval(look);
  });
  function tap() {
    lit = !lit;
    setQuiet(!lit);
    save();
  }
</script>

<button class={['tool', 'lamp', { lit }]} onclick={tap} aria-pressed={lit} aria-label="המנורה: האור בבקתה">
  {@html lampArt}
</button>
