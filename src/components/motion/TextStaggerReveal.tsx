"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { animate, createScope, stagger } from "animejs";
import { MOTION_DURATION, MOTION_EASE, REDUCED_MOTION_QUERY } from "@/lib/motion";

type TextStaggerRevealProps = {
  children: ReactNode;
  delay?: number;
  variant?: "up" | "mask";
  className?: string;
};

/**
 * Staggers child nodes marked with `[data-stagger-line]` when entering the viewport.
 * - `variant="up"`: smooth upward settle.
 * - `variant="mask"`: crisp vertical clip-path wipe + shorter lift for editorial headlines.
 * Keeps content fully readable on SSR and under prefers-reduced-motion.
 */
export function TextStaggerReveal({
  children,
  delay = 0,
  variant = "up",
  className = "",
}: TextStaggerRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    const scope = createScope({
      root: container,
      mediaQueries: {
        reduceMotion: REDUCED_MOTION_QUERY,
      },
    });

    let observer: IntersectionObserver | null = null;

    scope.add((self) => {
      const targets = container.querySelectorAll<HTMLElement>("[data-stagger-line]");
      if (targets.length === 0) return;

      if (self?.matches.reduceMotion) {
        targets.forEach((node) => {
          node.style.opacity = "1";
          node.style.transform = "none";
          node.style.clipPath = "none";
        });
        return;
      }

      const rect = container.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        return;
      }

      targets.forEach((node) => {
        if (variant === "mask") {
          node.style.clipPath = "inset(0% 0% 100% 0%)";
          node.style.transform = "translateY(14px)";
          node.style.opacity = "0";
        } else {
          node.style.opacity = "0";
          node.style.transform = "translateY(20px)";
        }
      });

      observer = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting) return;

          if (variant === "mask") {
            animate(targets, {
              clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
              opacity: [0, 1],
              y: [14, 0],
              duration: MOTION_DURATION.slow,
              delay: stagger(85, { start: delay }),
              ease: MOTION_EASE.out,
            });
          } else {
            animate(targets, {
              opacity: [0, 1],
              y: [20, 0],
              duration: MOTION_DURATION.base + 80,
              delay: stagger(75, { start: delay }),
              ease: MOTION_EASE.out,
            });
          }

          observer?.disconnect();
          observer = null;
        },
        { threshold: 0.14, rootMargin: "0px 0px -36px 0px" },
      );

      observer.observe(container);
    });

    return () => {
      observer?.disconnect();
      scope.revert();
    };
  }, [delay, variant]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
