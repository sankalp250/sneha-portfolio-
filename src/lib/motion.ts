/**
 * Centralized motion tokens and reduced-motion utilities for Anime.js v5.
 * Keep pacing restrained and editorial across every component.
 */

export const MOTION_EASE = {
  /** Decisive editorial entrance with a calm settle. */
  out: "outExpo",
  /** Smooth hover and micro-interaction response. */
  ui: "outQuart",
} as const;

export const MOTION_DURATION = {
  fast: 320,
  base: 680,
  slow: 860,
} as const;

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}
