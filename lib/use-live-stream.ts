import { useEffect, useRef } from "react";

/** Interaction events that keep the live loop awake. */
const WAKE_EVENTS = [
  "pointermove",
  "pointerdown",
  "keydown",
  "wheel",
  "scroll",
  "focus",
] as const;

/** Milliseconds of no interaction after which the loop auto-idles. */
const IDLE_MS = 4000;

/**
 * Runs `onTick` roughly once a second while the user is active, then
 * auto-idles after ~4s of no interaction and pauses when the tab is hidden —
 * resuming on the next interaction/focus/visibility change. This mirrors the
 * prototype's simulated WebSocket; point it at a real socket in production.
 *
 * Deliberately uses `setInterval` (not `requestAnimationFrame` or a CSS
 * animation) so the page can actually go idle (Design/DESIGN_SYSTEM.md §3).
 *
 * @param onTick - Callback invoked on each active tick.
 * @param enabled - When false, the loop never starts (default true).
 */
export function useLiveStream(onTick: () => void, enabled = true) {
  const onTickRef = useRef(onTick);
  onTickRef.current = onTick;

  useEffect(() => {
    if (!enabled) return;

    let timer: ReturnType<typeof setInterval> | null = null;
    let lastActivity = Date.now();
    let paused = false;

    const stop = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const start = () => {
      if (timer) return;
      timer = setInterval(() => {
        if (paused || document.hidden || Date.now() - lastActivity > IDLE_MS) {
          stop();
          return;
        }
        onTickRef.current();
      }, 1000);
    };

    const poke = () => {
      lastActivity = Date.now();
      if (!paused) start();
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (paused) stop();
      else poke();
    };

    WAKE_EVENTS.forEach((e) =>
      window.addEventListener(e, poke, { passive: true }),
    );
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      WAKE_EVENTS.forEach((e) => window.removeEventListener(e, poke));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);
}
