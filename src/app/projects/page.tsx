import type { Metadata } from "next";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { getAllPublishedProjects } from "@/sanity/lib/fetchers";
import { SanityImage } from "@/components/sanity/SanityImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { PageTransition } from "@/components/motion/PageTransition";
import { ProjectCardHover } from "@/components/motion/ProjectCardHover";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Published UI/UX projects with dedicated showcase pages and separate design process case studies.",
};

export default async function ProjectsIndexPage() {
  const projects = await getAllPublishedProjects();

  return (
    <PageTransition>
      <div className="bg-[var(--color-paper)] text-[var(--color-ink)]">
        <section className="mx-auto w-full max-w-[1400px] px-6 pt-16 pb-14 md:px-10 md:pt-24 lg:px-12">
          <TextStaggerReveal variant="mask">
            <p
              data-stagger-line
              className="font-mono text-xs tracking-[0.16em] text-[var(--color-accent-on-light)] uppercase"
            >
              Selected Work · Index
            </p>
            <h1
              data-stagger-line
              className="mt-4 max-w-4xl font-[family-name:var(--font-display)] text-5xl font-semibold tracking-tight leading-[1.02] md:text-7xl"
            >
              Projects and case studies, clearly separated.
            </h1>
            <p
              data-stagger-line
              className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--color-paper-muted)] md:text-lg"
            >
              Every project opens two distinct destinations: a showcase page focused on finished UI and
              design systems, and a case-study page focused on process and decisions.
            </p>
          </TextStaggerReveal>
        </section>

      <section className="mx-auto w-full max-w-[1400px] px-6 pb-24 md:px-10 md:pb-32 lg:px-12">
        {projects.length === 0 ? (
          <div className="rounded-[var(--radius-frame)] border border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)] px-8 py-20 text-center">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight">
              No published projects yet.
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[var(--color-paper-muted)]">
              Create and publish a project document in Sanity Studio to see it listed here
              automatically.
            </p>
            <div className="mt-6">
              <ButtonLink href="/studio" variant="primary-light">
                Open Studio
                <ArrowUpRight size={16} weight="regular" />
              </ButtonLink>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-paper-border)] border-t border-b border-[var(--color-paper-border)]">
            {projects.map((project, idx) => (
              <article
                key={project._id}
                className="grid grid-cols-1 gap-8 py-14 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-20"
              >
                <div className="lg:col-span-7">
                  <ImageReveal>
                    <ProjectCardHover className="overflow-hidden rounded-[var(--radius-frame)]">
                      <div data-project-media className="will-change-transform">
                        <SanityImage
                          image={project.coverImage}
                          alt={project.coverImage?.alt ?? `${project.title} project preview`}
                          aspectRatio={project.coverImage?.aspectRatio ?? "16/10"}
                          fitMode="cover"
                          tone={project.accentTone ?? "light"}
                          priority={idx === 0}
                          eager={idx === 1}
                          fallbackLabel={project.title}
                          fallbackEyebrow={project.category}
                          fallbackNote="Upload a cover image in Sanity Studio"
                          sizes="(max-width: 1024px) 100vw, (max-width: 1400px) 56vw, 780px"
                        />
                      </div>
                    </ProjectCardHover>
                  </ImageReveal>
                </div>

                <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-4 font-mono text-xs text-[var(--color-paper-muted)]">
                      <span>{String(idx + 1).padStart(2, "0")}</span>
                      <span>{project.year || project.formatLabel || "UI/UX"}</span>
                    </div>
                    <h2 className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight md:text-5xl">
                      {project.title}
                    </h2>
                    <p className="text-sm font-medium text-[var(--color-accent-on-light)]">
                      {project.category}
                    </p>
                    <p className="max-w-[52ch] text-base leading-relaxed text-[var(--color-paper-muted)]">
                      {project.fullDescription || project.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <ButtonLink
                      href={`/projects/${project.slug}`}
                      variant="primary-light"
                      transitionTypes={["nav-forward"]}
                    >
                      Explore Project
                      <ArrowUpRight size={16} weight="regular" />
                    </ButtonLink>
                    {project.caseStudySlug ? (
                      <ButtonLink
                        href={`/case-studies/${project.caseStudySlug}`}
                        variant="secondary-light"
                        transitionTypes={["nav-forward"]}
                      >
                        Read Case Study
                        <ArrowUpRight size={16} weight="regular" />
                      </ButtonLink>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      </div>
    </PageTransition>
  );
}
