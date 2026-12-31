import { SITE_CONFIG } from "@/data/site";
import { DividerReveal } from "@/components/motion/DividerReveal";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TextStaggerReveal } from "@/components/motion/TextStaggerReveal";

export function SkillsSection() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-20 bg-[var(--color-paper)] text-[var(--color-ink)]"
    >
      <div className="mx-auto w-full max-w-[1400px] px-6 py-24 md:px-10 md:py-32 lg:px-12">
        <TextStaggerReveal variant="mask" className="max-w-3xl">
          <p
            data-stagger-line
            className="font-mono text-xs tracking-[0.16em] text-[var(--color-accent-on-light)] uppercase"
          >
            Capabilities & Toolkit
          </p>
          <h2
            id="skills-heading"
            data-stagger-line
            className="mt-4 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight leading-[1.05] md:text-6xl"
          >
            Skills
          </h2>
        </TextStaggerReveal>

        <div className="mt-14 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {SITE_CONFIG.skills.map((group, index) => (
            <div key={group.id} className="flex flex-col gap-6">
              <DividerReveal className="bg-[var(--color-ink)]/22" delay={index * 90} />
              <ScrollReveal delay={index * 100} distance={16} className="flex flex-col gap-6">
                <div className="space-y-2">
                  <span className="font-mono text-xs text-[var(--color-paper-muted)]">
                    0{index + 1}
                  </span>
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight">
                    {group.category}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-paper-muted)]">
                    {group.summary}
                  </p>
                </div>

                <ul className="flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="skill-pill rounded-[var(--radius-pill)] border border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-ink)]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </ScrollReveal>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
