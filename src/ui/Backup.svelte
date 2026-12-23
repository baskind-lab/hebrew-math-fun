<!-- For parents: save every player's progress to a file, and open it on another device. -->
<script lang="ts">
  import { enter, toast } from '../core.ts';
  import { adultGate } from '../parent-lock.ts';
  import { backupText, parseBackup } from '../backup.ts';

  let input = $state<HTMLInputElement>();

  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([backupText()], { type: 'application/json' }));
    a.download = `lomdim-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('💾 הגיבוי נשמר');
  }
  async function load() {
    const file = input!.files?.[0];
    input!.value = '';
    if (!file) return;
    const r = parseBackup(await file.text());
    if ('error' in r) return toast(`⚠️ ${r.error}`);
    if (!(await adultGate())) return;
    if (!confirm(`לטעון ${r.data.players.length} שחקנים מהגיבוי? מה שיש עכשיו במכשיר יוחלף.`)) return;
    localStorage.setItem('hmf1', JSON.stringify(r.data));
    enter(); // the players are others now
    location.reload();
  }
</script>

<div class="panel">
  <h2>💾 גיבוי והעברה למכשיר אחר</h2>
  <p class="hint">שומרים קובץ עם ההתקדמות של כל השחקנים, ופותחים אותו באתר במכשיר החדש.</p>
  <div class="center">
    <button class="btn2 alt" id="bksave" onclick={download}>💾 שמירת גיבוי</button>
    <button class="btn2 alt" onclick={() => input!.click()}>📂 טעינת גיבוי</button>
    <input type="file" id="bkload" accept=".json,application/json" hidden bind:this={input} onchange={load} />
  </div>
</div>
