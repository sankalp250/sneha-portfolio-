import Link from "next/link";
import { PRIMARY_NAV, SITE_CONFIG } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[var(--color-ink-band)] text-[var(--color-paper)]">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-10 px-6 py-12 md:flex-row md:items-end md:justify-between md:px-10 lg:px-12">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-[var(--color-accent)]"
            />
            <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
              {SITE_CONFIG.fullName}
            </span>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[var(--color-ink-muted)]">
            {SITE_CONFIG.roleTitle} — showcasing finished interface craft and separate design
            process case studies.
          </p>
        </div>

        <div className="flex flex-col gap-6 md:items-end">
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-7 gap-y-2">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-paper)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <p className="font-mono text-xs text-[var(--color-ink-muted)]">
            © {new Date().getFullYear()} {SITE_CONFIG.fullName}
          </p>
        </div>
      </div>
    </footer>
  );
}
