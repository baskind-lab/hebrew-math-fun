<!-- The daily path on the home screen: a scroll in the top bar, and how many of its stops are done. -->
<script lang="ts">
  import { pathOf, progress } from '../daily.ts';
  import { scrollArt } from '../art.ts';
  import { me } from '../core.ts';

  const p = me()!;
  const n = progress(p),
    all = pathOf(p).length;
</script>

<a class={['tool', 'quest', { done: n === all }]} href="#daily" aria-label="המסלול היומי: {n}/{all} תחנות">
  {@html scrollArt}<small>{n === all ? '✔' : `${n}/${all}`}</small>
</a>
