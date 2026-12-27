import { SITE_CONFIG } from "@/data/site";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";

/**
 * Editorial design perspective band directly below the hero.
 * Communicates Sneha's design point of view rather than describing website structure.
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
          <TextStaggerReveal className="space-y-6 lg:col-span-8">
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

          <ScrollReveal
            delay={120}
            distance={14}
            className="grid grid-cols-1 gap-5 border-t border-black/15 pt-6 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8"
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
    </section>
  );
}
