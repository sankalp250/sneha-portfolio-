import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { SITE_CONFIG } from "@/data/site";
import { HeroStage } from "@/components/motion/HeroStage";
import { ButtonLink } from "@/components/ui/ButtonLink";

/**
 * Warm editorial light hero centered on Sneha Chakraborty's real studio portrait.
 * Desktop uses an asymmetric 2-column composition with an explicit 2-line display headline.
 * Mobile stacks introduction + CTAs first, followed by the full-width 3:4 portrait.
 */
export function HeroSection() {
  const { hero, portrait, fullName, roleTitle } = SITE_CONFIG;

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="bg-[var(--color-paper)] text-[var(--color-ink)]"
    >
      <HeroStage className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-[1400px] flex-col justify-between px-6 pt-10 pb-8 md:px-10 md:pt-12 md:pb-10 lg:px-12 lg:pt-14">
        {/* Main asymmetric split */}
        <div className="grid flex-1 grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: eyebrow, explicit 2-line headline, intro, CTAs */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p
              data-hero-eyebrow
              className="inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.16em] text-[var(--color-paper-muted)] uppercase"
            >
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]"
              />
              {hero.eyebrow}
            </p>

            <h1 className="mt-6 font-[family-name:var(--font-display)] text-[clamp(2.75rem,5.2vw,5.25rem)] font-semibold tracking-[-0.035em] leading-[1.01] text-[var(--color-ink)]">
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block will-change-transform lg:whitespace-nowrap">
                  {hero.headlineLines[0]}
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block will-change-transform lg:whitespace-nowrap">
                  {hero.headlineLines[1]}
                </span>
              </span>
            </h1>

            <p
              data-hero-reveal
              className="mt-6 max-w-[46ch] text-base leading-relaxed text-[var(--color-paper-muted)] md:text-lg"
            >
              {hero.subtext}
            </p>

            <div data-hero-reveal className="mt-8 flex flex-wrap items-center gap-3.5">
              <ButtonLink href={hero.primaryCta.href} variant="primary-light">
                {hero.primaryCta.label}
                <ArrowUpRight size={16} weight="regular" />
              </ButtonLink>
              <ButtonLink href={hero.secondaryCta.href} variant="secondary-light">
                {hero.secondaryCta.label}
              </ButtonLink>
            </div>
          </div>

          {/* Right column: Sneha's authentic studio portrait (3:4, natural colors) */}
          <figure className="mx-auto w-full max-w-[380px] sm:max-w-[420px] lg:col-span-5 lg:ml-auto lg:mr-0 lg:max-w-[440px]">
            <div
              data-hero-portrait
              className="overflow-hidden rounded-[var(--radius-frame)] border border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)]"
            >
              <div
                data-hero-portrait-inner
                className="relative aspect-[3/4] w-full will-change-transform"
              >
                <Image
                  src={portrait.src!}
                  alt={portrait.alt}
                  fill
                  priority
                  sizes="(max-width: 640px) 92vw, (max-width: 1024px) 420px, 440px"
                  className="object-cover"
                  style={{ objectPosition: portrait.objectPosition }}
                />
              </div>
            </div>
            <figcaption
              data-hero-reveal
              className="mt-3 flex items-center justify-between font-mono text-[11px] tracking-[0.06em] text-[var(--color-paper-muted)]"
            >
              <span>{fullName}</span>
              <span>{roleTitle}</span>
            </figcaption>
          </figure>
        </div>

        {/* Clean horizontal metadata baseline */}
        <div
          data-hero-baseline
          className="mt-10 flex items-center justify-between gap-4 border-t border-[var(--color-paper-border)] pt-5"
        >
          <a
            href="#intro"
            className="group inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[var(--color-paper-muted)] uppercase transition-colors hover:text-[var(--color-ink)]"
          >
            <ArrowDown
              size={14}
              weight="regular"
              className="text-[var(--color-accent-on-light)] transition-transform duration-200 group-hover:translate-y-0.5"
            />
            {hero.scrollCue}
          </a>

          <span className="hidden font-mono text-[11px] tracking-[0.08em] text-[var(--color-paper-muted)] sm:inline">
            Selected work · Taskly & Auren
          </span>
        </div>
      </HeroStage>
    </section>
  );
}
