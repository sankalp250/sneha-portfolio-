"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, createScope } from "animejs";
import { MOTION_DURATION, MOTION_EASE, REDUCED_MOTION_QUERY } from "@/lib/motion";

type ScrollRevealProps = {
  children: ReactNode;
  delay?: number;
  distance?: number;
  className?: string;
};

/**
 * Scroll-triggered entrance wrapper using IntersectionObserver + Anime.js v5.
 *
 * Design decisions:
 * - No scroll hijacking or scrubbed timelines.
 * - Elements start visible on SSR (safe if JS fails or is disabled).
 * - Triggers once when entering the viewport, respects prefers-reduced-motion,
 *   and reverts cleanly via Anime.js Scope on unmount.
 */
export function ScrollReveal({
  children,
  delay = 0,
  distance = 22,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const scope = createScope({
      root: element,
      mediaQueries: {
        reduceMotion: REDUCED_MOTION_QUERY,
      },
    });

    let observer: IntersectionObserver | null = null;

    scope.add((self) => {
      if (self?.matches.reduceMotion) {
        element.style.opacity = "1";
        element.style.transform = "none";
        return;
      }

      // Check if already above/in viewport on mount to avoid hiding visible sections
      const rect = element.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        return;
      }

      element.style.opacity = "0";
      element.style.transform = `translateY(${distance}px)`;

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry?.isIntersecting) return;

          animate(element, {
            opacity: [0, 1],
            y: [distance, 0],
            duration: MOTION_DURATION.base,
            delay,
            ease: MOTION_EASE.out,
          });

          observer?.disconnect();
          observer = null;
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
      );

      observer.observe(element);
    });

    return () => {
      observer?.disconnect();
      scope.revert();
    };
  }, [delay, distance]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
