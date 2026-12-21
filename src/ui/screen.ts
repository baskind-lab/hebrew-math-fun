/** Shows a Svelte screen in #app, in place of the one before it. */
import { mount, unmount, type Component } from 'svelte';
import { app } from '../util.ts';

let shown: ReturnType<typeof mount> | null = null;
export function show<P extends Record<string, unknown>>(screen: Component<P>, props: P) {
  if (shown) void unmount(shown);
  app.textContent = '';
  shown = mount(screen, { target: app, props });
}
