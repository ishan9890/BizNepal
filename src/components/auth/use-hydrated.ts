"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false on the server and during the first paint, true once React is running in
 * the browser. We keep submit buttons disabled until then: if someone clicked
 * before React was ready, the browser would submit the form the old-fashioned
 * way, as a GET, putting the password in the URL and in the browser history.
 */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
