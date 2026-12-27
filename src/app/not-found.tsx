import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";

export default function NotFound() {
  return (
    <section className="flex min-h-[70dvh] items-center bg-[var(--color-ink)] text-[var(--color-paper)]">
      <div className="mx-auto w-full max-w-[1400px] px-6 py-24 md:px-10 lg:px-12">
        <p className="font-mono text-xs text-[var(--color-accent-on-dark)]">404</p>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight md:text-7xl">
          Page not found.
        </h1>
        <p className="mt-4 max-w-md text-base text-[var(--color-ink-muted)]">
          This route does not exist in the portfolio foundation.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-[var(--radius-pill)] bg-[var(--color-accent)] px-6 py-3 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-[#ff5f3b]"
        >
          <ArrowLeft size={16} weight="regular" />
          Back home
        </Link>
      </div>
    </section>
  );
}
