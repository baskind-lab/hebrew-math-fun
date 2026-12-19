/** Screens registered by feature modules: location.hash === name shows view(). No imports, so any module may register at load time. */
export const ROUTES: Record<string, () => void> = {};
export const route = (name: string, view: () => void) => {
  ROUTES[name] = view;
};

/** Screens whose module loads only when first opened (big content the home screen does not need). */
const LAZY: [RegExp, () => Promise<unknown>][] = [];
export const lazyRoute = (re: RegExp, load: () => Promise<unknown>) => void LAZY.push([re, load]);
/** Loads the module of screen `h` once; null if no lazy module has it. */
export function loadRoute(h: string): Promise<unknown> | null {
  const i = LAZY.findIndex(([re]) => re.test(h));
  return i < 0 ? null : LAZY.splice(i, 1)[0]![1]();
}
