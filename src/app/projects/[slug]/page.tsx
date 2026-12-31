import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { getPublishedProjectBySlug } from "@/sanity/lib/fetchers";
import { InteractiveSanityImage } from "@/components/sanity/InteractiveSanityImage";
import { ScreenGallery } from "@/components/sanity/ScreenGallery";
import { DividerReveal } from "@/components/motion/DividerReveal";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { PageTransition } from "@/components/motion/PageTransition";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ExternalFigmaLink } from "@/components/ui/ExternalFigmaLink";

// Allow any newly published Sanity slug to resolve immediately without redeploying.
export const dynamicParams = true;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: `${project.title} — Project Showcase`,
    description: project.shortDescription || project.fullDescription,
  };
}

export default async function ProjectShowcasePage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const hasShowcaseImages = Boolean(project.showcaseImages && project.showcaseImages.length > 0);
  const hasDesignSystemImages = Boolean(
    project.designSystemImages && project.designSystemImages.length > 0,
  );
  const hasDesignSystemTokens = Boolean(
    project.designSystemTokens && project.designSystemTokens.length > 0,
  );
  const hasHighlights = Boolean(
    project.showcaseHighlights && project.showcaseHighlights.length > 0,
  );

  return (
    <PageTransition>
      <div className="bg-[var(--color-paper)] text-[var(--color-ink)]">
        {/* Project Header */}
        <section className="bg-[var(--color-ink-band)] text-[var(--color-paper)]">
          <div className="mx-auto w-full max-w-[1400px] px-6 pt-12 pb-20 md:px-10 md:pt-16 md:pb-24 lg:px-12">
            <Link
              href="/projects"
              transitionTypes={["nav-back"]}
              className="group inline-flex items-center gap-2 text-sm text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-paper)]"
            >
              <ArrowLeft
                size={16}
                weight="regular"
                className="transition-transform duration-200 group-hover:-translate-x-1"
              />
              All projects
            </Link>

            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
              <TextStaggerReveal variant="mask" className="space-y-5 lg:col-span-8">
                <p
                  data-stagger-line
                  className="font-mono text-xs tracking-[0.16em] text-[var(--color-accent-on-dark)] uppercase"
                >
                  Project Showcase · {project.category}
                </p>
                <h1
                  data-stagger-line
                  className="font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight leading-[1.02] md:text-7xl"
                >
                  {project.title}
                </h1>
                <p
                  data-stagger-line
                  className="max-w-2xl text-base leading-relaxed text-[var(--color-ink-muted)] md:text-lg"
                >
                  {project.fullDescription}
                </p>
              </TextStaggerReveal>

              <ScrollReveal
                delay={120}
                distance={14}
                className="flex flex-col gap-3 lg:col-span-4 lg:items-end"
              >
                {project.figmaDesignUrl ? (
                  <ExternalFigmaLink
                    href={project.figmaDesignUrl}
                    label="View Figma Design"
                    variant="primary-dark"
                  />
                ) : null}

                {project.caseStudySlug ? (
                  <ButtonLink
                    href={`/case-studies/${project.caseStudySlug}`}
                    variant="secondary-dark"
                    transitionTypes={["nav-forward"]}
                  >
                    Read Case Study
                    <ArrowUpRight size={16} weight="regular" />
                  </ButtonLink>
                ) : null}
              </ScrollReveal>
            </div>

            <div className="mt-14">
              <DividerReveal className="bg-white/15" />
              <dl className="grid grid-cols-2 gap-6 pt-8 md:grid-cols-4">
                <div>
                  <dt className="font-mono text-xs text-[var(--color-ink-muted)]">Role</dt>
                  <dd className="mt-1.5 text-sm">{project.roleLabel || "UI/UX Design"}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[var(--color-ink-muted)]">Platform</dt>
                  <dd className="mt-1.5 text-sm">{project.platformLabel || "Digital Product"}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[var(--color-ink-muted)]">Type</dt>
                  <dd className="mt-1.5 text-sm">{project.formatLabel || project.category}</dd>
                </div>
                <div>
                  <dt className="font-mono text-xs text-[var(--color-ink-muted)]">Year</dt>
                  <dd className="mt-1.5 text-sm text-[var(--color-accent-on-dark)]">
                    {project.year || "Published"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* Hero Cover Visual — click to zoom in Lightbox */}
        <section className="mx-auto w-full max-w-[1400px] px-6 py-16 md:px-10 md:py-24 lg:px-12">
          <ImageReveal>
            <InteractiveSanityImage
              image={project.coverImage}
              alt={project.coverImage?.alt ?? `${project.title} cover preview`}
              caption={project.coverImage?.caption}
              aspectRatio={project.coverImage?.aspectRatio ?? "16/10"}
              fitMode="cover"
              tone={project.accentTone ?? "light"}
              priority
              fallbackLabel={project.title}
              fallbackEyebrow={project.category}
              fallbackNote="Upload a cover visual in Sanity Studio"
              sizes="(max-width: 1400px) 95vw, 1320px"
            />
          </ImageReveal>
        </section>

      {/* Showcase Highlights */}
      {hasHighlights ? (
        <section className="mx-auto w-full max-w-[1400px] border-t border-[var(--color-paper-border)] px-6 py-16 md:px-10 md:py-20 lg:px-12">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            Showcase scope
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {project.showcaseHighlights!.map((item, idx) => (
              <div
                key={item._key ?? item.heading}
                className="border-t border-[var(--color-paper-border)] pt-5"
              >
                <span className="font-mono text-xs text-[var(--color-accent-on-light)]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-medium">
                  {item.heading}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-paper-muted)]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Interface Screen Gallery */}
      <section className="mx-auto w-full max-w-[1400px] border-t border-[var(--color-paper-border)] px-6 py-16 md:px-10 md:py-24 lg:px-12">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
          Interface gallery
        </h2>
        <p className="mt-3 max-w-xl text-base text-[var(--color-paper-muted)]">
          Selected final screens and UI states for {project.title}.
        </p>

        <div className="mt-10">
          {hasShowcaseImages ? (
            <ScreenGallery
              images={project.showcaseImages!}
              layout={project.showcaseGalleryLayout ?? "gallery-phone"}
              tone="light"
            />
          ) : (
            <div className="rounded-[var(--radius-frame)] border border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)] px-8 py-14 text-center">
              <p className="text-sm text-[var(--color-paper-muted)]">
                No showcase screenshots uploaded yet. Drag and drop images into{" "}
                <strong>Showcase Images</strong> in Sanity Studio to display them here.
              </p>
            </div>
          )}
        </div>

        {project.figmaDesignUrl ? (
          <div className="mt-12 flex flex-col gap-4 border-t border-[var(--color-paper-border)] pt-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[var(--color-paper-muted)]">
              Inspect the full screen layout, styles, and frames directly in the source Figma file.
            </p>
            <ExternalFigmaLink
              href={project.figmaDesignUrl}
              label="View Figma Design"
              variant="primary-light"
            />
          </div>
        ) : null}
      </section>

      {/* Design System Section */}
      {hasDesignSystemTokens || hasDesignSystemImages ? (
        <section className="bg-[var(--color-ink-band)] text-[var(--color-paper)]">
          <div className="mx-auto w-full max-w-[1400px] px-6 py-20 md:px-10 md:py-24 lg:px-12">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
              Design system
            </h2>
            <p className="mt-3 max-w-xl text-base text-[var(--color-ink-muted)]">
              Foundations covering colour, typography, spacing, and components for {project.title}.
            </p>

            {hasDesignSystemTokens ? (
              <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {project.designSystemTokens!.map((token) => (
                  <div
                    key={token._key ?? `${token.group}-${token.name}`}
                    className="rounded-[var(--radius-frame)] border border-[var(--color-ink-border)] bg-[var(--color-ink-elevated)] p-6"
                  >
                    <span className="font-mono text-xs text-[var(--color-accent-on-dark)]">
                      {token.group}
                    </span>
                    <h3 className="mt-3 font-[family-name:var(--font-display)] text-lg font-medium">
                      {token.name}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                      {token.valueNote}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}

            {hasDesignSystemImages ? (
              <div className="mt-12">
                <ScreenGallery
                  images={project.designSystemImages!}
                  layout="diagram"
                  tone="dark"
                />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Cross-link to separate Case Study page */}
      {project.caseStudySlug ? (
        <section className="border-t border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)]">
          <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-6 py-16 md:flex-row md:items-center md:justify-between md:px-10 md:py-20 lg:px-12">
            <div className="space-y-2">
              <p className="text-sm text-[var(--color-paper-muted)]">Looking for the design story?</p>
              <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
                Read the {project.title} case study
              </h2>
            </div>
            <ButtonLink
              href={`/case-studies/${project.caseStudySlug}`}
              variant="primary-light"
              transitionTypes={["nav-forward"]}
            >
              Read Case Study
              <ArrowUpRight size={16} weight="regular" />
            </ButtonLink>
          </div>
        </section>
      ) : null}
      </div>
    </PageTransition>
  );
}
