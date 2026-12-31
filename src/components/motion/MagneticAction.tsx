"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { createAnimatable, type AnimatableObject } from "animejs";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";

type MagneticActionProps = {
  children: ReactNode;
  strengthX?: number;
  strengthY?: number;
  className?: string;
};

/**
 * Subtle magnetic cursor pull (4–6px max) powered by Anime.js v5 `createAnimatable`.
 * - Single reused animatable instance (zero overlapping tweens, zero React re-renders).
 * - Mouse pointers only; cleanly disabled under `prefers-reduced-motion`.
 */
export function MagneticAction({
  children,
  strengthX = 5,
  strengthY = 4,
  className = "",
}: MagneticActionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimatableObject | null>(null);
  const reducedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    reducedRef.current = mq.matches;

    const onChange = (event: MediaQueryListEvent) => {
      reducedRef.current = event.matches;
      if (event.matches && animRef.current) {
        animRef.current.x(0, 0);
        animRef.current.y(0, 0);
      }
    };
    mq.addEventListener("change", onChange);

    animRef.current = createAnimatable(el, {
      x: { unit: "px", duration: 240, ease: "outQuart" },
      y: { unit: "px", duration: 240, ease: "outQuart" },
    });

    return () => {
      mq.removeEventListener("change", onChange);
      animRef.current?.revert();
      animRef.current = null;
    };
  }, []);

  const handleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reducedRef.current || event.pointerType !== "mouse") return;
    const el = ref.current;
    const anim = animRef.current;
    if (!el || !anim) return;

    const rect = el.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;

    anim.x(Math.max(-1, Math.min(1, nx)) * strengthX);
    anim.y(Math.max(-1, Math.min(1, ny)) * strengthY);
  };

  const handleLeave = () => {
    if (reducedRef.current) return;
    animRef.current?.x(0, 360);
    animRef.current?.y(0, 360);
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
