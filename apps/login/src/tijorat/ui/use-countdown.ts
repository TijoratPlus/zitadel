"use client";

import { useCallback, useEffect, useState } from "react";

/** Seconds left of a cooldown that starts on mount; restart() begins it again. */
export function useCountdown(totalSeconds: number) {
  const [endsAt, setEndsAt] = useState(() => Date.now() + totalSeconds * 1000);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (now >= endsAt) {
      return;
    }
    const timer = window.setTimeout(() => setNow(Date.now()), 1000);
    return () => window.clearTimeout(timer);
  }, [now, endsAt]);

  const restart = useCallback(() => {
    const start = Date.now();
    setNow(start);
    setEndsAt(start + totalSeconds * 1000);
  }, [totalSeconds]);

  return { seconds: Math.max(0, Math.ceil((endsAt - now) / 1000)), restart };
}
