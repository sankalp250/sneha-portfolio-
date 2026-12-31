"use client";

import { useEffect, useRef } from "react";

/**
 * Whisper-thin 2px Signal Vermilion reading progress hairline docked cleanly
 * beneath the sticky 72px header on Case Study pages only.
 * Pure GPU `scaleX` driven via rAF — zero React re-renders, zero floating UI.
 */
export function ReadingProgressLine() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let rafId: number | null = null;

    const update = () => {
      rafId = null;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / max));
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    };

    const schedule = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-[72px] right-0 left-0 z-40 h-[2px] w-full bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-[var(--color-accent)] will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
