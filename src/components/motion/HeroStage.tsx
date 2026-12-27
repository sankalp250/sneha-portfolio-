"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createScope, createTimeline, stagger } from "animejs";
import { MOTION_DURATION, MOTION_EASE, REDUCED_MOTION_QUERY } from "@/lib/motion";

type HeroStageProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Coordinates the warm editorial hero entrance using Anime.js v5 `createTimeline`.
 * Animates eyebrow, staggered 2-line display headline, copy/CTAs, portrait clip-path
 * reveal + scale settle (1.04 → 1), and the bottom metadata baseline.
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
          y: [12, 0],
          duration: MOTION_DURATION.base - 80,
        })
        .add(
          "[data-hero-line]",
          {
            opacity: [0, 1],
            y: ["106%", "0%"],
            duration: MOTION_DURATION.slow,
            delay: stagger(95),
          },
          "-=460",
        )
        .add(
          "[data-hero-portrait]",
          {
            clipPath: ["inset(8% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
            opacity: [0.01, 1],
            duration: MOTION_DURATION.slow + 120,
          },
          "-=760",
        )
        .add(
          "[data-hero-portrait-inner]",
          {
            scale: [1.04, 1],
            duration: MOTION_DURATION.slow + 220,
          },
          "-=980",
        )
        .add(
          "[data-hero-reveal]",
          {
            opacity: [0, 1],
            y: [16, 0],
            duration: MOTION_DURATION.base,
            delay: stagger(80),
          },
          "-=620",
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

    return () => {
      scope.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
