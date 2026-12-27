"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, createScope } from "animejs";
import { MOTION_DURATION, MOTION_EASE, REDUCED_MOTION_QUERY } from "@/lib/motion";

type ImageRevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
};

/**
 * Editorial clip-path reveal mask + subtle scale settle powered by Anime.js v5.
 *
 * - Elements remain visible on SSR and under prefers-reduced-motion.
 * - Triggers once via IntersectionObserver with full scope cleanup on unmount.
 */
export function ImageReveal({ children, delay = 0, className = "" }: ImageRevealProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const scope = createScope({
      root: outer,
      mediaQueries: {
        reduceMotion: REDUCED_MOTION_QUERY,
      },
    });

    let observer: IntersectionObserver | null = null;

    scope.add((self) => {
      if (self?.matches.reduceMotion) {
        outer.style.clipPath = "none";
        outer.style.opacity = "1";
        inner.style.transform = "none";
        return;
      }

      const rect = outer.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.9) {
        return;
      }

      outer.style.clipPath = "inset(10% 0% 0% 0%)";
      outer.style.opacity = "0";
      inner.style.transform = "scale(1.05)";

      observer = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting) return;

          animate(outer, {
            clipPath: ["inset(10% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
            opacity: [0, 1],
            duration: MOTION_DURATION.slow + 120,
            delay,
            ease: MOTION_EASE.out,
          });

          animate(inner, {
            scale: [1.05, 1],
            duration: MOTION_DURATION.slow + 220,
            delay,
            ease: MOTION_EASE.out,
          });

          observer?.disconnect();
          observer = null;
        },
        { threshold: 0.14, rootMargin: "0px 0px -30px 0px" },
      );

      observer.observe(outer);
    });

    return () => {
      observer?.disconnect();
      scope.revert();
    };
  }, [delay]);

  return (
    <div ref={outerRef} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
