import { SITE_CONFIG } from "@/data/site";
import { DividerReveal } from "@/components/motion/DividerReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";

/**
 * Editorial design perspective band directly below the hero.
 * Uses masked headline reveal + hairline scaleX divider draw for distinct cadence.
 */
export function IntroSection() {
  const { intro } = SITE_CONFIG;

  return (
    <section
      id="intro"
      aria-labelledby="intro-heading"
      className="scroll-mt-20 border-t border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)] text-[var(--color-ink)]"
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 py-20 md:px-10 md:py-28 lg:px-12 lg:py-32">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">
          <TextStaggerReveal variant="mask" className="space-y-6 lg:col-span-8">
            <h2
              id="intro-heading"
              data-stagger-line
              className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight leading-[1.06] text-[var(--color-ink)] md:text-5xl lg:text-[3.75rem]"
            >
              {intro.heading}
            </h2>
            <p
              data-stagger-line
              className="max-w-[58ch] text-base leading-relaxed text-[var(--color-paper-muted)] md:text-xl md:leading-relaxed"
            >
              {intro.statement}
            </p>
          </TextStaggerReveal>

          <div className="lg:col-span-4 lg:border-l lg:border-black/15 lg:pl-8">
            <DividerReveal className="mb-6 bg-black/15 lg:hidden" />
            <ScrollReveal
              delay={140}
              distance={14}
              className="grid grid-cols-1 gap-5 sm:grid-cols-3 lg:grid-cols-1"
            >
              {intro.focusAreas.map((area) => (
                <div key={area.label} className="space-y-1">
                  <p className="font-mono text-[11px] tracking-[0.12em] text-[var(--color-accent-on-light)] uppercase">
                    {area.label}
                  </p>
                  <p className="text-sm font-medium text-[var(--color-ink)]">{area.value}</p>
                </div>
              ))}
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
