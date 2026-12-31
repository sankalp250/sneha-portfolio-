import { SITE_CONFIG } from "@/data/site";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";

/**
 * Dark editorial manifesto section (#0b0b0c).
 * Intentionally does NOT repeat Sneha's hero photograph — centers typography,
 * design philosophy, working approach, and three core principles.
 */
export function AboutSection() {
  const { about } = SITE_CONFIG;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 bg-[var(--color-ink-band)] text-[var(--color-paper)]"
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 py-24 md:px-10 md:py-32 lg:px-12 lg:py-36">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left column: identity & editorial statement */}
          <TextStaggerReveal className="space-y-6 lg:col-span-5">
            <div data-stagger-line className="space-y-2">
              <h2
                id="about-heading"
                className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight leading-[1.04] md:text-6xl"
              >
                {about.name}
              </h2>
              <p className="font-mono text-xs tracking-[0.14em] text-[var(--color-accent-on-dark)] uppercase">
                {about.role}
              </p>
            </div>

            <p
              data-stagger-line
              className="max-w-[32ch] font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight leading-[1.28] text-[var(--color-paper)]/90 md:text-3xl"
            >
              {about.statement}
            </p>

            <p
              data-stagger-line
              className="max-w-[46ch] text-sm leading-relaxed text-[var(--color-ink-muted)] md:text-base"
            >
              {about.bio}
            </p>
          </TextStaggerReveal>

          {/* Right column: philosophy, approach & 3 core principles */}
          <div className="space-y-14 lg:col-span-6 lg:col-start-7">
            <ScrollReveal
              distance={16}
              className="grid grid-cols-1 gap-8 border-t border-white/15 pt-8 sm:grid-cols-2"
            >
              <div className="space-y-2.5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-medium text-[var(--color-paper)]">
                  {about.philosophy.heading}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {about.philosophy.body}
                </p>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-medium text-[var(--color-paper)]">
                  {about.approach.heading}
                </h3>
                <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {about.approach.body}
                </p>
              </div>
            </ScrollReveal>

            <ol className="divide-y divide-white/12 border-t border-b border-white/12">
              {about.principles.map((principle, index) => (
                <li key={principle.index}>
                  <ScrollReveal
                    delay={index * 70}
                    distance={14}
                    className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                  >
                    <span className="font-mono text-xs text-[var(--color-accent-on-dark)] sm:col-span-2">
                      {principle.index}
                    </span>
                    <div className="space-y-1.5 sm:col-span-10">
                      <h3 className="font-[family-name:var(--font-display)] text-xl font-medium tracking-tight text-[var(--color-paper)]">
                        {principle.title}
                      </h3>
                      <p className="max-w-[52ch] text-sm leading-relaxed text-[var(--color-ink-muted)]">
                        {principle.body}
                      </p>
                    </div>
                  </ScrollReveal>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
