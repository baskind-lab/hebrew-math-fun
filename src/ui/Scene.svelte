<!-- What is behind the home screen: a window as large as the wall, with the season's weather outside, and an iron stove at its side that burns in the evening and all winter; the child's hero warms up beside it. -->
<script lang="ts">
  import { me } from '../core.ts';
  import { burn } from '../fire.ts';
  import { heroPic } from '../heroes.ts';
  import { rnd, season } from '../util.ts';
  import bark from '../tex/reed.webp';
  import slice from '../tex/slice.webp';

  const VIEWS = import.meta.glob<string>('../tex/{winter,spring,summer,autumn}.webp', {
    eager: true,
    import: 'default',
  });
  /** What flies or falls outside: snow is drawn by the styles. */
  const OUT = {
    winter: [],
    spring: ['🦋', '🐝', '🦋'],
    summer: ['🦋', '🐝'],
    autumn: ['🍂', '🍁', '🍂', '🍁', '🍂', '🍁'],
  };

  const now = season(),
    rain = now === 'autumn' && new Date().getDate() % 3 === 0, // some autumn days are wet
    { classList } = document.documentElement,
    night = classList.contains('night'),
    lit = now === 'winter' || night || classList.contains('dusk');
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

<div class="scene" aria-hidden="true">
  <div class={['window', now, { rain }]}>
    <div class="view" style:background-image="url({VIEWS[`../tex/${now}.webp`]})"></div>
    {#if night}<i class="moon"></i>{/if}
    {#each rain ? [] : OUT[now] as thing, i (i)}
      <span class="out" style:top="{rnd(5, 60)}%" style:animation-delay="{-i * 2.3}s">{thing}</span>
    {/each}
  </div>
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
    <svg viewBox="0 0 100 200">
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
        <path d="M41 6h18v88H41z" /><path d="M38 0h24v8H38zM38 50h24v5H38zM36 86h28v8H36z" />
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
