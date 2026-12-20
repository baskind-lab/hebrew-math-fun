/** Screens registered by feature modules: location.hash === name shows view(). No imports, so any module may register at load time. */
export const ROUTES: Record<string, () => void> = {};
export const route = (name: string, view: () => void) => {
  ROUTES[name] = view;
};
