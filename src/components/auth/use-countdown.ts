"use client";

import * as React from "react";

/** Contagem regressiva em segundos; recomeça quando `restartKey` muda. */
export function useCountdown(seconds: number, restartKey: number) {
  const [left, setLeft] = React.useState(seconds);
  const [key, setKey] = React.useState(restartKey);
  if (key !== restartKey) {
    setKey(restartKey);
    setLeft(seconds);
  }
  React.useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);
  return left;
}
