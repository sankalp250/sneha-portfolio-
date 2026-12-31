import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { SITE_CONFIG } from "@/data/site";
import { HeroStage } from "@/components/motion/HeroStage";
import { ButtonLink } from "@/components/ui/ButtonLink";

/**
 * Clean warm editorial light hero centered on Sneha Chakraborty's authentic
 * studio portrait (natural unedited colors, zero dark vignette, zero scroll cue).
 */
export function HeroSection() {
  const { hero, portrait, fullName, roleTitle } = SITE_CONFIG;

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative w-full overflow-hidden bg-[var(--color-paper)] text-[var(--color-ink)]"
    >
      <HeroStage className="mx-auto flex min-h-[calc(100dvh-72px)] w-full max-w-[1400px] items-center px-6 py-12 md:px-10 md:py-14 lg:px-12">
        <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left column: eyebrow, 2-line display headline, intro, CTAs */}
          <div
            className="flex flex-col justify-center lg:col-span-7"
            style={{
              transform:
                "translate3d(calc(var(--px) * -0.18), calc(var(--py) * -0.12), 0)",
            }}
          >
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

            <h1 className="mt-6 font-[family-name:var(--font-display)] text-[clamp(2.8rem,5.4vw,5.4rem)] font-semibold tracking-[-0.035em] leading-[1.0] text-[var(--color-ink)]">
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block will-change-transform lg:whitespace-nowrap">
                  {hero.headlineLines[0]}
                </span>
              </span>
              <span className="block overflow-hidden pb-1">
                <span data-hero-line className="block will-change-transform lg:whitespace-nowrap">
                  with{" "}
                  <span className="text-[var(--color-accent)]">intent.</span>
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
              <ButtonLink
                href={hero.primaryCta.href}
                variant="primary-light"
                transitionTypes={["nav-forward"]}
              >
                {hero.primaryCta.label}
                <ArrowUpRight size={16} weight="regular" />
              </ButtonLink>
              <ButtonLink href={hero.secondaryCta.href} variant="secondary-light">
                {hero.secondaryCta.label}
              </ButtonLink>
            </div>
          </div>

          {/* Right column: Sneha's bright, natural, unedited studio portrait */}
          <figure
            className="mx-auto w-full max-w-[340px] sm:max-w-[400px] lg:col-span-5 lg:ml-auto lg:mr-0 lg:max-w-[440px]"
            style={{
              transform:
                "translate3d(calc(var(--px) * 0.16), calc(var(--py) * 0.12), 0)",
            }}
          >
            <div
              data-hero-portrait
              className="overflow-hidden rounded-[var(--radius-frame)] border border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)]"
            >
              <div className="relative aspect-[3/4] w-full will-change-transform">
                <Image
                  src={portrait.src!}
                  alt={portrait.alt}
                  fill
                  priority
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 400px, 440px"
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
      </HeroStage>
    </section>
  );
}
