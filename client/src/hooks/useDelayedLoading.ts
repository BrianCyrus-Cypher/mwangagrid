import { useState, useEffect, useRef } from "react";

export function useDelayedLoading(isLoading: boolean, minDurationMs = 220) {
  const [showLoader, setShowLoader] = useState(isLoading);
  const startTimeRef = useRef<number>(isLoading ? Date.now() : 0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (isLoading) {
      startTimeRef.current = Date.now();
      setShowLoader(true);
    } else if (showLoader && startTimeRef.current) {
      const elapsed = Date.now() - startTimeRef.current;
      const remaining = Math.max(0, minDurationMs - elapsed);
      if (remaining === 0) {
        setShowLoader(false);
      } else {
        timerRef.current = setTimeout(() => setShowLoader(false), remaining);
      }
    } else {
      setShowLoader(false);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isLoading, minDurationMs, showLoader]);

  return showLoader;
}
