<!-- For parents: the topic of the week, first on the daily path (behind the parents' lock). -->
<script lang="ts">
  import { me, save, toast } from '../core.ts';
  import { adultGate } from '../parent-lock.ts';
  import { nameOf, topicKeys } from '../daily.ts';

  const p = me()!;
  let v = $state(p.focus ?? '');

  async function keep() {
    if (!(await adultGate())) return;
    p.focus = v || undefined;
    p.path = undefined; // the new focus shows on today's path
    save();
    toast(v ? `🎯 נושא השבוע: ${nameOf(v)}` : '🎯 בלי נושא קבוע');
  }
</script>

<div class="panel">
  <h2>🎯 נושא השבוע</h2>
  <p class="hint">הנושא שבחרתם יופיע ראשון במסלול היומי.</p>
  <div class="focus">
    <select aria-label="נושא השבוע" bind:value={v}>
      <option value="">– בלי נושא קבוע –</option>
      {#each topicKeys() as k (k)}<option value={k}>{nameOf(k)}</option>{/each}
    </select>
    <button class="btn2" onclick={keep}>שמירה</button>
  </div>
</div>
