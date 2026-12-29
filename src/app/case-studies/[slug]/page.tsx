import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { getPublishedCaseStudyBySlug } from "@/sanity/lib/fetchers";
import { SanityImage } from "@/components/sanity/SanityImage";
import { ScreenGallery } from "@/components/sanity/ScreenGallery";
import { RichText } from "@/components/sanity/RichText";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ExternalFigmaLink } from "@/components/ui/ExternalFigmaLink";

// Allow any newly published Sanity case-study slug to resolve immediately without redeploying.
export const dynamicParams = true;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = await getPublishedCaseStudyBySlug(slug);
  if (!study) return { title: "Case study not found" };

  return {
    title: study.title,
    description: study.introduction,
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = await getPublishedCaseStudyBySlug(slug);

  if (!study) {
    notFound();
  }

  const sections = study.sections ?? [];

  return (
    <div className="bg-[var(--color-paper)] text-[var(--color-ink)]">
      {/* Editorial Header */}
      <section className="border-b border-[var(--color-paper-border)]">
        <div className="mx-auto w-full max-w-[1400px] px-6 pt-12 pb-16 md:px-10 md:pt-16 md:pb-20 lg:px-12">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-paper-muted)] transition-colors hover:text-[var(--color-ink)]"
          >
            <ArrowLeft size={16} weight="regular" />
            All projects
          </Link>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="space-y-5 lg:col-span-8">
              <p className="font-mono text-xs tracking-[0.16em] text-[var(--color-accent-on-light)] uppercase">
                Case Study
              </p>
              <h1 className="font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight leading-[1.02] md:text-7xl">
                {study.title}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-[var(--color-paper-muted)] md:text-lg">
                {study.introduction}
              </p>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
              {study.project?.slug ? (
                <ButtonLink href={`/projects/${study.project.slug}`} variant="primary-light">
                  Explore Project
                  <ArrowUpRight size={16} weight="regular" />
                </ButtonLink>
              ) : null}
              {study.project?.figmaDesignUrl ? (
                <ExternalFigmaLink
                  href={study.project.figmaDesignUrl}
                  label="Explore Final Designs in Figma"
                  variant="secondary-light"
                />
              ) : null}
            </div>
          </div>

          {study.metadata && study.metadata.length > 0 ? (
            <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-[var(--color-paper-border)] pt-8 md:grid-cols-4">
              {study.metadata.map((item) => (
                <div key={item._key ?? item.label}>
                  <dt className="font-mono text-xs text-[var(--color-paper-muted)]">{item.label}</dt>
                  <dd className="mt-1.5 text-sm font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </section>

      {/* Case Study Hero Visual */}
      <section className="mx-auto w-full max-w-[1400px] px-6 py-12 md:px-10 md:py-16 lg:px-12">
        <SanityImage
          image={study.heroImage}
          alt={study.heroImage?.alt ?? `${study.title} cover visual`}
          caption={study.heroImage?.caption}
          aspectRatio="auto"
          fitMode="contain"
          tone="light"
          priority
          fallbackLabel={study.title}
          fallbackEyebrow="Design Process Story"
          fallbackNote="Upload a hero visual in Sanity Studio"
          sizes="(max-width: 1400px) 95vw, 1320px"
        />
      </section>

      {/* Structured Dynamic Narrative with Sticky Chapter Rail */}
      <section className="mx-auto w-full max-w-[1400px] px-6 pb-24 md:px-10 md:pb-32 lg:px-12">
        {sections.length === 0 ? (
          <div className="rounded-[var(--radius-frame)] border border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)] px-8 py-14 text-center">
            <p className="text-sm text-[var(--color-paper-muted)]">
              Add structured narrative sections in Sanity Studio to populate this case study.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <aside className="lg:col-span-3">
              <nav
                aria-label="Case study chapters"
                className="lg:sticky lg:top-28 lg:border-r lg:border-[var(--color-paper-border)] lg:pr-6"
              >
                <p className="font-mono text-xs text-[var(--color-paper-muted)]">Contents</p>
                <ol className="mt-4 space-y-2.5">
                  {sections.map((section, idx) => (
                    <li key={section._key}>
                      <a
                        href={`#${section.anchorId}`}
                        className="flex items-baseline gap-3 text-sm text-[var(--color-paper-muted)] transition-colors hover:text-[var(--color-ink)]"
                      >
                        <span className="font-mono text-xs text-[var(--color-accent-on-light)]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>

            <div className="space-y-20 lg:col-span-9 lg:pl-4">
              {sections.map((section, idx) => (
                <article
                  key={section._key}
                  id={section.anchorId}
                  className="scroll-mt-28 space-y-6 border-t border-[var(--color-paper-border)] pt-10"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-xs text-[var(--color-accent-on-light)]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                      {section.title}
                    </h2>
                  </div>

                  {section.framingNote ? (
                    <p className="max-w-[65ch] rounded-[var(--radius-frame)] border-l-2 border-[var(--color-accent)] bg-[var(--color-paper-elevated)] px-5 py-4 text-sm leading-relaxed text-[var(--color-paper-muted)]">
                      {section.framingNote}
                    </p>
                  ) : null}

                  <RichText value={section.body} />

                  {section.images && section.images.length > 0 ? (
                    <div className="pt-4">
                      <ScreenGallery
                        images={section.images}
                        layout={section.layoutVariant ?? "stack"}
                        tone="light"
                      />
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Cross-link back to Showcase page */}
      {study.project?.slug ? (
        <section className="bg-[var(--color-ink-band)] text-[var(--color-paper)]">
          <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-6 py-16 md:flex-row md:items-center md:justify-between md:px-10 md:py-20 lg:px-12">
            <div className="space-y-2">
              <p className="text-sm text-[var(--color-ink-muted)]">
                Ready to inspect the finished UI?
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                Explore the {study.project.title} project showcase
              </h2>
            </div>
            <ButtonLink href={`/projects/${study.project.slug}`} variant="primary-dark">
              Explore Project
              <ArrowUpRight size={16} weight="regular" />
            </ButtonLink>
          </div>
        </section>
      ) : null}
    </div>
  );
}
