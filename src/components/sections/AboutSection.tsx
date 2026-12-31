import { SITE_CONFIG } from "@/data/site";
import { DividerReveal } from "@/components/motion/DividerReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";

/**
 * Clean warm-white editorial About section (#f3f2ee).
 * Concise identity, philosophy, working approach, and three core principles.
 */
export function AboutSection() {
  const { about } = SITE_CONFIG;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 border-b border-[var(--color-paper-border)] bg-[var(--color-paper)] text-[var(--color-ink)]"
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 py-24 md:px-10 md:py-32 lg:px-12 lg:py-36">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left column: identity, statement & concise bio */}
          <TextStaggerReveal variant="mask" className="space-y-6 lg:col-span-5">
            <div data-stagger-line className="space-y-2">
              <h2
                id="about-heading"
                className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight leading-[1.04] md:text-6xl"
              >
                {about.name}
              </h2>
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--color-accent-on-light)] uppercase">
                {about.role}
              </p>
            </div>

            <p
              data-stagger-line
              className="max-w-[32ch] font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight leading-[1.28] text-[var(--color-ink)] md:text-3xl"
            >
              {about.statement}
            </p>

            <p
              data-stagger-line
              className="max-w-[44ch] text-sm leading-relaxed text-[var(--color-paper-muted)] md:text-base"
            >
              {about.bio}
            </p>
          </TextStaggerReveal>

          {/* Right column: philosophy, approach & 3 core principles */}
          <div className="space-y-14 lg:col-span-6 lg:col-start-7">
            <div>
              <DividerReveal className="bg-[var(--color-paper-border)]" />
              <ScrollReveal
                distance={16}
                className="grid grid-cols-1 gap-8 pt-8 sm:grid-cols-2"
              >
                <div className="space-y-2.5">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-medium text-[var(--color-ink)]">
                    {about.philosophy.heading}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-paper-muted)]">
                    {about.philosophy.body}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-medium text-[var(--color-ink)]">
                    {about.approach.heading}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-paper-muted)]">
                    {about.approach.body}
                  </p>
                </div>
              </ScrollReveal>
            </div>

            <ol>
              <DividerReveal className="bg-[var(--color-paper-border)]" delay={60} />
              {about.principles.map((principle, index) => (
                <li key={principle.index}>
                  <ScrollReveal
                    delay={index * 80}
                    distance={14}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <span className="font-mono text-xs text-[var(--color-accent-on-light)] sm:col-span-2">
                      {principle.index}
                    </span>
                    <div className="space-y-1.5 sm:col-span-10">
                      <h3 className="font-[family-name:var(--font-display)] text-xl font-medium tracking-tight text-[var(--color-ink)]">
                        {principle.title}
                      </h3>
                      <p className="max-w-[52ch] text-sm leading-relaxed text-[var(--color-paper-muted)]">
                        {principle.body}
                      </p>
                    </div>
                  </ScrollReveal>
                  <DividerReveal
                    className="bg-[var(--color-paper-border)]"
                    delay={100 + index * 70}
                  />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
