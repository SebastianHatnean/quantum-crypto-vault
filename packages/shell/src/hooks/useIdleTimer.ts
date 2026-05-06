import { useEffect, useRef, useCallback } from "react";
import { SESSION_IDLE_TIMEOUT_MS } from "../constants/session";

const ACTIVITY_EVENTS = [
  "mousedown",
  "mousemove",
  "keydown",
  "scroll",
  "touchstart",
] as const;

// Calls onIdle after timeoutMs of user inactivity.
// Any user activity (mouse, keyboard, scroll, touch) resets the timer.
export function useIdleTimer(
  onIdle: () => void,
  timeoutMs = SESSION_IDLE_TIMEOUT_MS,
): void {
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  // Store onIdle in a ref so we can always call the latest version without
  // the callback being in the dependency array of reset (which would re-register
  // event listeners on every render).
  const onIdleRef = useRef(onIdle);
  useEffect(() => {
    onIdleRef.current = onIdle;
  }, [onIdle]);

  const reset = useCallback(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => onIdleRef.current(), timeoutMs);
  }, [timeoutMs]);

  useEffect(() => {
    ACTIVITY_EVENTS.forEach((event) =>
      window.addEventListener(event, reset, { passive: true }),
    );
    reset(); // start the timer immediately on mount

    return () => {
      ACTIVITY_EVENTS.forEach((event) =>
        window.removeEventListener(event, reset),
      );
      clearTimeout(timerRef.current);
    };
  }, [reset]);
}
