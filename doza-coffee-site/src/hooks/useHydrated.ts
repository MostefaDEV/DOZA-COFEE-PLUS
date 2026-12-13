import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/** false in the prerendered HTML and during hydration, true afterwards (no setState in an effect). */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
