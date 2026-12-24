<!-- The child's hero from head to foot, standing in a picture of the world outside; when `at` changes they walk there. -->
<script lang="ts">
  import type { Spot } from '../cabin/outdoors.ts';
  import { heroOf, standingPic } from '../cabin/heroes.ts';
  import { me } from '../core.ts';

  let { at, walks = false, cheer = false }: { at: Spot; walks?: boolean; cheer?: boolean } = $props();
  const id = heroOf((me()!.avatar ?? '').replace('h:', '')).id;

  function live(el: HTMLElement) {
    void import('../cabin/friends3d.ts').then(({ stand }) => stand(el, id, () => ({ walks, cheer }))).catch(() => {});
  }
</script>

<div class="walker" style="left:{at[0]}%;top:{at[1]}%;height:{at[2]}%" aria-hidden="true" {@attach live}>
  <img src={standingPic(id)} alt="" />
</div>
