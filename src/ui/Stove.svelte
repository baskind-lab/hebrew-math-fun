<!-- Between the two doors: an iron stove that burns in the evening and when it looks like winter outside, its logs, and the child's hero warming up beside it. -->
<script lang="ts">
  import { me } from '../core.ts';
  import { burn } from '../cabin/fire.ts';
  import { heroPic } from '../cabin/heroes.ts';
  import { outside } from '../cabin/weather.svelte.ts';
  import bark from '../images/textures/thatch.webp';
  import slice from '../images/textures/log-slice.webp';

  const { classList } = document.documentElement,
    lit = $derived(outside().looks === 'winter' || classList.contains('night') || classList.contains('dusk'));
  /** The split logs beside the stove: where each lies. */
  const PILE = [
    [4, 44],
    [30, 46],
    [57, 44],
    [16, 23],
    [44, 24],
    [30, 3],
  ] as const;
</script>

<div class="hearth" aria-hidden="true">
  <svg class="woodpile" viewBox="0 0 130 70">
    <defs>
      <pattern id="bark" width="60" height="60" patternUnits="userSpaceOnUse">
        <image href={bark} width="60" height="60" />
      </pattern>
      <linearGradient id="round" x2="0" y2="1">
        <stop stop-color="#fff" stop-opacity=".25" /><stop offset=".4" stop-opacity="0" /><stop
          offset="1"
          stop-opacity=".75"
        />
      </linearGradient>
    </defs>
    {#each PILE as [x, y], i (i)}
      {#each ['#5b371c', 'url(#bark)', 'url(#round)'] as fill (fill)}
        <rect x={x + 8} {y} width="50" height="22" rx="9" {fill} />
      {/each}
      <image href={slice} {x} y={y - 1} width="22" height="24" preserveAspectRatio="none" />
    {/each}
  </svg>
  <div class={['stove', { lit }]}>
    <svg viewBox="0 -110 100 310">
      <defs>
        <linearGradient id="cast" x2="1">
          <stop stop-color="#1b1b1f" /><stop offset=".22" stop-color="#77777f" /><stop
            offset=".45"
            stop-color="#3c3c43"
          />
          <stop offset="1" stop-color="#101013" />
        </linearGradient>
        <radialGradient id="soot" cy=".9">
          <stop stop-color={lit ? '#a8480c' : '#2a1a10'} /><stop offset="1" stop-color="#0c0603" />
        </radialGradient>
      </defs>
      <g fill="url(#cast)">
        <circle cx="50" cy="-95" r="14" /><path d="M41-95a9 9 0 0 1 18 0V94H41z" /><path d="M38-30h24v5H38z" /><path
          d="M38 50h24v5H38zM36 86h28v8H36z"
        />
        <path d="M22 176l-6 22h9l7-22zM78 176l6 22h-9l-7-22z" />
        <path d="M8 94h84q4 0 4 5v4H4v-4q0-5 4-5z" /><path d="M10 103h80v68q0 7-7 7H17q-7 0-7-7z" />
        <path d="M6 172h88v6H6z" />
      </g>
      <rect x="17" y="110" width="66" height="54" rx="5" fill="#26262b" stroke="#6b6b73" />
      <rect x="21.5" y="116" width="57" height="42" rx="3" fill="url(#soot)" />
      <path d="M30 154h38M34 149h32" stroke="#4a2a12" stroke-width="6" stroke-linecap="round" />
      <path d="M88 130v14" stroke="#d9a441" stroke-width="4" stroke-linecap="round" />
      <path d="M36 169h28" stroke="#0a0a0c" stroke-width="2.5" stroke-dasharray="5 3" />
    </svg>
    {#if lit}<div class="fire"><canvas {@attach (el) => burn(el)}></canvas></div>{/if}
  </div>
  <div class="warm">{@html heroPic(me()?.avatar?.replace('h:', '') ?? '')}</div>
</div>
