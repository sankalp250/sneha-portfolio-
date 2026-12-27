"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { createAnimatable, type AnimatableObject } from "animejs";
import { MOTION_EASE, REDUCED_MOTION_QUERY } from "@/lib/motion";

type ProjectCardHoverProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Smooth pointer parallax & subtle hover scale powered by Anime.js v5 `createAnimatable`.
 * Reuses a single animatable instance instead of spawning overlapping tweens on mousemove,
 * avoids React re-renders, respects prefers-reduced-motion, and reverts cleanly on unmount.
 */
export function ProjectCardHover({ children, className = "" }: ProjectCardHoverProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const animatableRef = useRef<AnimatableObject | null>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const card = cardRef.current;
    const media = card?.querySelector<HTMLElement>("[data-project-media]");
    if (!media) return;

    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    reducedMotionRef.current = mediaQuery.matches;

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      if (event.matches && animatableRef.current) {
        animatableRef.current.x(0, 0);
        animatableRef.current.y(0, 0);
        animatableRef.current.scale(1, 0);
      }
    };
    mediaQuery.addEventListener("change", handleMotionChange);

    animatableRef.current = createAnimatable(media, {
      x: { unit: "px", duration: 320, ease: "outQuart" },
      y: { unit: "px", duration: 320, ease: "outQuart" },
      scale: { unit: "", duration: 420, ease: MOTION_EASE.ui },
    });

    return () => {
      mediaQuery.removeEventListener("change", handleMotionChange);
      animatableRef.current?.revert();
      animatableRef.current = null;
    };
  }, []);

  const handleEnter = () => {
    if (reducedMotionRef.current) return;
    animatableRef.current?.scale(1.024);
  };

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reducedMotionRef.current) return;
    const card = cardRef.current;
    const anim = animatableRef.current;
    if (!card || !anim) return;

    const rect = card.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    anim.x(nx * 6);
    anim.y(ny * 4);
  };

  const handleLeave = () => {
    if (reducedMotionRef.current) return;
    const anim = animatableRef.current;
    if (!anim) return;

    anim.scale(1, 380);
    anim.x(0, 380);
    anim.y(0, 380);
  };

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleEnter}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={className}
    >
      {children}
    </div>
  );
}
