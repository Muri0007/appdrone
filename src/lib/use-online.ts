import * as React from "react";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/** No servidor não há como saber: assume que há internet. */
export const useOnline = () =>
  React.useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
