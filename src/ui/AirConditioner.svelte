<!-- In the stove's place when it is hot outside: an air conditioner high on the wall, which tells how hot it is, and the child's hero cooling off under it. -->
<script lang="ts">
  import { me } from '../core.ts';
  import { heroPic } from '../cabin/heroes.ts';

  const { degrees }: { degrees: number } = $props();
</script>

<div class="hearth" aria-hidden="true">
  <svg class="cooler" viewBox="0 0 120 150">
    <defs>
      <linearGradient id="case" x2="0" y2="1">
        <stop stop-color="#fff" /><stop offset=".6" stop-color="#eef1f3" /><stop offset="1" stop-color="#b9c2c9" />
      </linearGradient>
      <linearGradient id="breeze" x2="0" y2="1">
        <stop stop-color="#e8f8ff" stop-opacity=".9" /><stop offset="1" stop-color="#e8f8ff" stop-opacity="0" />
      </linearGradient>
    </defs>
    <rect x="3" y="4" width="114" height="42" rx="8" fill="url(#case)" stroke="#98a3ab" />
    <path d="M9 32h102" stroke="#c9d1d7" />
    <path d="M12 38h96l-5 8H17z" fill="#2c353c" /><path d="M14 40l92 0-3 9H17z" fill="#f7f9fa" stroke="#aab4bb" />
    <rect x="76" y="13" width="32" height="14" rx="3" fill="#10202a" />
    <text x="92" y="24" text-anchor="middle" fill="#7df0c8" font-size="11" direction="ltr">{degrees}°</text>
    {#each [26, 48, 70, 92] as x, i (x)}
      <path
        class="breeze"
        style:animation-delay="{-i * 0.7}s"
        d="M{x} 54q-9 16 0 32t0 32t0 28"
        fill="none"
        stroke="url(#breeze)"
        stroke-width="5"
        stroke-linecap="round"
      />
    {/each}
  </svg>
  <div class="warm cool">{@html heroPic(me()?.avatar?.replace('h:', '') ?? '')}</div>
</div>
