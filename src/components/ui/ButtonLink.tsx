import Link from "next/link";
import type { ReactNode } from "react";
import { MagneticAction } from "@/components/motion/MagneticAction";

type ButtonVariant = "primary-dark" | "secondary-dark" | "primary-light" | "secondary-light";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  "primary-dark":
    "bg-[var(--color-accent)] text-[var(--color-ink)] hover:bg-[#ff5f3b] border border-transparent",
  "secondary-dark":
    "bg-transparent text-[var(--color-paper)] border border-white/25 hover:border-white/75 hover:bg-white/6",
  "primary-light":
    "bg-[var(--color-ink)] text-[var(--color-paper)] border border-transparent hover:bg-[#242428]",
  "secondary-light":
    "bg-transparent text-[var(--color-ink)] border border-black/25 hover:border-black/75 hover:bg-black/5",
};

type ButtonLinkProps = {
  href: string;
  variant: ButtonVariant;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  transitionTypes?: string[];
  magnetic?: boolean;
};

/**
 * Pill-shaped interactive link following the locked radius and contrast system.
 * Adds subtle `createAnimatable` magnetic pull on primary buttons and crisp
 * icon glide on hover while keeping parent pages as Server Components.
 */
export function ButtonLink({
  href,
  variant,
  children,
  className = "",
  ariaLabel,
  transitionTypes,
  magnetic,
}: ButtonLinkProps) {
  const isPrimary = variant === "primary-dark" || variant === "primary-light";
  const enableMagnetic = magnetic ?? isPrimary;

  const linkEl = (
    <Link
      href={href}
      aria-label={ariaLabel}
      transitionTypes={transitionTypes}
      className={`group inline-flex items-center justify-center gap-2 rounded-[var(--radius-pill)] px-6 py-3 text-sm font-medium whitespace-nowrap transition-all duration-200 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.98] [&_svg]:transition-transform [&_svg]:duration-200 hover:[&_svg]:translate-x-0.5 hover:[&_svg]:-translate-y-0.5 ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </Link>
  );

  if (enableMagnetic) {
    return (
      <MagneticAction strengthX={5} strengthY={4}>
        {linkEl}
      </MagneticAction>
    );
  }

  return linkEl;
}
