import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** false saat render server dan hidrasi pertama, true sesudahnya. */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/** Nilai ?key dari URL; null di server. */
export function useQueryParam(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(key),
    () => null,
  );
}
