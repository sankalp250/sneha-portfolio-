"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createScope, createTimeline, stagger } from "animejs";
import { MOTION_DURATION, MOTION_EASE, REDUCED_MOTION_QUERY } from "@/lib/motion";

type HeroStageProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Coordinates the full-bleed low-key hero entrance using Anime.js v5 plus
 * subtle GPU-only depth-of-field parallax on pointer move & scroll (no React
 * re-renders per frame, complete cleanup on unmount, reduced-motion safe).
 */
export function HeroStage({ children, className = "" }: HeroStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const scope = createScope({
      root,
      mediaQueries: {
        reduceMotion: REDUCED_MOTION_QUERY,
      },
    });

    let rafId: number | null = null;
    let targetX = 0;
    let targetY = 0;
    let currentScroll = 0;

    const flushParallax = () => {
      rafId = null;
      root.style.setProperty("--px", `${targetX.toFixed(2)}px`);
      root.style.setProperty("--py", `${targetY.toFixed(2)}px`);
      root.style.setProperty("--sy", `${currentScroll.toFixed(1)}px`);
    };

    const scheduleFlush = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(flushParallax);
    };

    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;

    const onPointerMove = (e: PointerEvent) => {
      if (reduced || e.pointerType !== "mouse") return;
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetX = nx * 28;
      targetY = ny * 18;
      scheduleFlush();
    };

    const onScroll = () => {
      if (reduced) return;
      currentScroll = Math.min(window.scrollY, window.innerHeight);
      scheduleFlush();
    };

    scope.add((self) => {
      if (self?.matches.reduceMotion) return;

      const timeline = createTimeline({
        defaults: {
          ease: MOTION_EASE.out,
        },
      });

      timeline
        .add("[data-hero-eyebrow]", {
          opacity: [0, 1],
          y: [14, 0],
          duration: MOTION_DURATION.base - 60,
        })
        .add(
          "[data-hero-line]",
          {
            opacity: [0, 1],
            y: ["112%", "0%"],
            duration: MOTION_DURATION.slow + 60,
            delay: stagger(105),
          },
          "-=460",
        )
        .add(
          "[data-hero-portrait]",
          {
            opacity: [0, 1],
            scale: [1.06, 1],
            duration: MOTION_DURATION.slow + 240,
          },
          "-=820",
        )
        .add(
          "[data-hero-reveal]",
          {
            opacity: [0, 1],
            y: [18, 0],
            duration: MOTION_DURATION.base,
            delay: stagger(90),
          },
          "-=680",
        )
        .add(
          "[data-hero-baseline]",
          {
            opacity: [0, 1],
            y: [10, 0],
            duration: MOTION_DURATION.base - 100,
          },
          "-=420",
        );
    });

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      scope.revert();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={className}
      style={
        {
          "--px": "0px",
          "--py": "0px",
          "--sy": "0px",
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}
