<!-- The daily path's card on the home screen. -->
<script lang="ts">
  import { BONUS, pathOf, progress } from '../daily.ts';
  import { me } from '../core.ts';

  const p = me()!;
  const n = progress(p),
    all = pathOf(p).length;
</script>

<a class={['quest', { done: n === all }]} href="#daily">
  <span aria-hidden="true">📜</span><b>המסלול היומי</b>
  <small>{n === all ? 'הושלם! ✔' : `${n}/${all} תחנות • +${BONUS} 🪙`}</small>
</a>
