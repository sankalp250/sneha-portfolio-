import Link from "next/link";
import { isSanityConfigured } from "@/sanity/env";
import { StudioClient } from "@/components/sanity/StudioClient";

export const dynamic = "force-dynamic";

export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  if (!isSanityConfigured) {
    return (
      <section className="mx-auto flex min-h-[75dvh] w-full max-w-3xl flex-col justify-center gap-6 px-6 py-24">
        <p className="font-mono text-xs tracking-[0.14em] text-[var(--color-accent-on-light)] uppercase">
          Sanity Studio Setup Required
        </p>
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight md:text-5xl">
          Connect your Sanity project to unlock Studio.
        </h1>
        <p className="max-w-[60ch] text-base leading-relaxed text-[var(--color-paper-muted)]">
          Copy <code className="font-mono text-sm">.env.example</code> to{" "}
          <code className="font-mono text-sm">.env.local</code>, add your{" "}
          <code className="font-mono text-sm">NEXT_PUBLIC_SANITY_PROJECT_ID</code> and dataset
          name, and restart the server. Studio authentication and publishing are managed directly
          through your Sanity account.
        </p>
        <div>
          <Link
            href="/"
            className="inline-flex items-center rounded-[var(--radius-pill)] bg-[var(--color-ink)] px-6 py-3 text-sm font-medium text-[var(--color-paper)] transition-colors hover:bg-[#242428]"
          >
            Back to portfolio
          </Link>
        </div>
      </section>
    );
  }

  return <StudioClient />;
}
