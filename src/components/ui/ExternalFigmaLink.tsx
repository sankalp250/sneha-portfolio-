import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { MagneticAction } from "@/components/motion/MagneticAction";

type ExternalFigmaLinkVariant =
  | "primary-dark"
  | "secondary-dark"
  | "primary-light"
  | "secondary-light";

const VARIANT_CLASSES: Record<ExternalFigmaLinkVariant, string> = {
  "primary-dark":
    "bg-[var(--color-accent)] text-[var(--color-ink)] hover:bg-[#ff5f3b] border border-transparent",
  "secondary-dark":
    "bg-transparent text-[var(--color-paper)] border border-white/25 hover:border-white/75 hover:bg-white/6",
  "primary-light":
    "bg-[var(--color-ink)] text-[var(--color-paper)] border border-transparent hover:bg-[#242428]",
  "secondary-light":
    "bg-transparent text-[var(--color-ink)] border border-black/25 hover:border-black/75 hover:bg-black/5",
};

type ExternalFigmaLinkProps = {
  href: string;
  label: string;
  variant: ExternalFigmaLinkVariant;
  className?: string;
};

/**
 * Refined external link targeting a verified Figma Design file with subtle
 * magnetic pull and crisp diagonal arrow glide on hover.
 */
export function ExternalFigmaLink({
  href,
  label,
  variant,
  className = "",
}: ExternalFigmaLinkProps) {
  const isPrimary = variant === "primary-dark" || variant === "primary-light";

  const anchor = (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} (opens in a new tab)`}
      className={`group inline-flex items-center justify-center gap-2 rounded-[var(--radius-pill)] px-6 py-3 text-sm font-medium whitespace-nowrap transition-all duration-200 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.98] ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <span>{label}</span>
      <ArrowUpRight
        size={16}
        weight="regular"
        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  );

  if (isPrimary) {
    return (
      <MagneticAction strengthX={5} strengthY={4}>
        {anchor}
      </MagneticAction>
    );
  }

  return anchor;
}
