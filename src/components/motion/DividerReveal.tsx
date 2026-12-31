"use client";

import { useEffect, useRef } from "react";
import { animate, createScope } from "animejs";
import { MOTION_DURATION, MOTION_EASE, REDUCED_MOTION_QUERY } from "@/lib/motion";

type DividerRevealProps = {
  className?: string;
  delay?: number;
};

/**
 * Hairline horizontal rule that draws cleanly from left to right using pure
 * GPU `scaleX(0 → 1)` when entering the viewport. Safe under reduced motion.
 */
export function DividerReveal({ className = "", delay = 0 }: DividerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const scope = createScope({
      root: el,
      mediaQueries: { reduceMotion: REDUCED_MOTION_QUERY },
    });

    let observer: IntersectionObserver | null = null;

    scope.add((self) => {
      if (self?.matches.reduceMotion) {
        el.style.transform = "scaleX(1)";
        return;
      }

      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        return;
      }

      el.style.transform = "scaleX(0)";

      observer = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting) return;
          animate(el, {
            scaleX: [0, 1],
            duration: MOTION_DURATION.slow,
            delay,
            ease: MOTION_EASE.out,
          });
          observer?.disconnect();
          observer = null;
        },
        { threshold: 0.1, rootMargin: "0px 0px -24px 0px" },
      );

      observer.observe(el);
    });

    return () => {
      observer?.disconnect();
      scope.revert();
    };
  }, [delay]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`h-px w-full origin-left will-change-transform ${className}`}
    />
  );
}
