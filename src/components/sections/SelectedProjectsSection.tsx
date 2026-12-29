import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { SanityImage } from "@/components/sanity/SanityImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { ProjectCardHover } from "@/components/motion/ProjectCardHover";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";
import type { SanityProjectSummary } from "@/sanity/types";

type SelectedProjectsSectionProps = {
  projects: SanityProjectSummary[];
};

/**
 * Renders featured published projects retrieved dynamically from Sanity CMS.
 * Alternates editorial composition cleanly without hardcoding project slugs.
 */
export function SelectedProjectsSection({ projects }: SelectedProjectsSectionProps) {
  return (
    <section
      id="selected-projects"
      aria-labelledby="selected-projects-heading"
      className="scroll-mt-20 bg-[var(--color-paper)] text-[var(--color-ink)]"
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 pt-20 pb-24 md:px-10 md:pt-28 md:pb-32 lg:px-12">
        <TextStaggerReveal className="flex flex-col gap-3 border-t border-[var(--color-paper-border)] pt-10 pb-16 md:flex-row md:items-end md:justify-between">
          <h2
            id="selected-projects-heading"
            data-stagger-line
            className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight leading-[1.05] md:text-6xl"
          >
            Selected projects
          </h2>
          {projects.length > 0 ? (
            <p data-stagger-line className="font-mono text-xs text-[var(--color-paper-muted)]">
              01 — {String(projects.length).padStart(2, "0")} · Interface Showcase & Case Study
            </p>
          ) : null}
        </TextStaggerReveal>

        {projects.length === 0 ? (
          <div className="rounded-[var(--radius-frame)] border border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)] px-8 py-16 text-center">
            <p className="font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-[var(--color-ink)]">
              No featured projects published yet.
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--color-paper-muted)]">
              Published projects marked as Featured in Sanity Studio will appear here automatically
              without redeploying.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/projects" variant="primary-light">
                Browse Projects
                <ArrowUpRight size={16} weight="regular" />
              </ButtonLink>
              <ButtonLink href="/studio" variant="secondary-light">
                Open Studio
                <ArrowUpRight size={16} weight="regular" />
              </ButtonLink>
            </div>
          </div>
        ) : (
          <div className="space-y-24 lg:space-y-32">
            {projects.map((project, idx) => {
              const isReversed = idx % 2 === 1;
              const indexLabel = String(idx + 1).padStart(2, "0");
              const coverTone = project.accentTone ?? (isReversed ? "dark" : "light");

              return (
                <article
                  key={project._id}
                  className={`grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 ${
                    idx > 0
                      ? "border-t border-[var(--color-paper-border)] pt-16 lg:pt-24"
                      : ""
                  } ${isReversed ? "lg:items-start" : "lg:items-end"}`}
                >
                  <div
                    className={
                      isReversed
                        ? "order-1 lg:order-2 lg:col-span-7"
                        : "lg:col-span-8"
                    }
                  >
                    <ImageReveal delay={isReversed ? 100 : 0}>
                      <ProjectCardHover className="overflow-hidden rounded-[var(--radius-frame)]">
                        <div data-project-media className="will-change-transform">
                          <SanityImage
                            image={project.coverImage}
                            alt={project.coverImage?.alt ?? `${project.title} project preview`}
                            aspectRatio={project.coverImage?.aspectRatio ?? "16/10"}
                            fitMode="cover"
                            tone={coverTone}
                            eager={idx < 2}
                            fallbackLabel={project.title}
                            fallbackEyebrow={project.category}
                            fallbackNote="Upload a cover image in Sanity Studio"
                            sizes="(max-width: 1024px) 100vw, (max-width: 1400px) 62vw, 880px"
                          />
                        </div>
                      </ProjectCardHover>
                    </ImageReveal>
                  </div>

                  <TextStaggerReveal
                    delay={isReversed ? 60 : 80}
                    className={`flex flex-col gap-6 ${
                      isReversed
                        ? "order-2 lg:order-1 lg:col-span-5 lg:pt-6"
                        : "lg:col-span-4 lg:pb-2"
                    }`}
                  >
                    <div className="space-y-3">
                      <div
                        data-stagger-line
                        className="flex items-center justify-between font-mono text-xs text-[var(--color-paper-muted)]"
                      >
                        <span>{indexLabel}</span>
                        <span>{project.year || project.formatLabel || "UI/UX"}</span>
                      </div>
                      <h3
                        data-stagger-line
                        className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight md:text-5xl"
                      >
                        {project.title}
                      </h3>
                      <p
                        data-stagger-line
                        className="text-sm font-medium text-[var(--color-accent-on-light)]"
                      >
                        {project.category}
                      </p>
                      <p
                        data-stagger-line
                        className="max-w-[46ch] text-base leading-relaxed text-[var(--color-paper-muted)]"
                      >
                        {project.fullDescription || project.shortDescription}
                      </p>
                    </div>

                    <div data-stagger-line className="flex flex-wrap items-center gap-3">
                      <ButtonLink href={`/projects/${project.slug}`} variant="primary-light">
                        Explore Project
                        <ArrowUpRight size={16} weight="regular" />
                      </ButtonLink>
                      {project.caseStudySlug ? (
                        <ButtonLink
                          href={`/case-studies/${project.caseStudySlug}`}
                          variant="secondary-light"
                        >
                          Read Case Study
                          <ArrowUpRight size={16} weight="regular" />
                        </ButtonLink>
                      ) : null}
                    </div>
                  </TextStaggerReveal>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
