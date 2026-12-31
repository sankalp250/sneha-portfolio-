import { ViewTransition, type ReactNode } from "react";

type PageTransitionProps = {
  children: ReactNode;
};

/**
 * Native React 19 / Next.js 16 directional ViewTransition wrapper.
 * - Forward links tagged `transitionTypes={["nav-forward"]}` glide left.
 * - Back links tagged `transitionTypes={["nav-back"]}` glide right.
 * - Standard links fall back to a crisp < 290ms editorial crossfade.
 * - Respects `prefers-reduced-motion` via global CSS.
 */
export function PageTransition({ children }: PageTransitionProps) {
  return (
    <ViewTransition
      enter={{
        "nav-forward": "vt-forward",
        "nav-back": "vt-back",
        default: "vt-fade",
      }}
      exit={{
        "nav-forward": "vt-forward",
        "nav-back": "vt-back",
        default: "vt-fade",
      }}
      default="none"
    >
      <div>{children}</div>
    </ViewTransition>
  );
}
