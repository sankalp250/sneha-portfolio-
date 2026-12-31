import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { SITE_CONFIG } from "@/data/site";
import { HeroStage } from "@/components/motion/HeroStage";
import { ButtonLink } from "@/components/ui/ButtonLink";

/**
 * Full-bleed low-key cinema hero.
 * Layers blurred atmospheric typography behind Sneha's natural untouched portrait
 * with razor-sharp foreground display type intersecting the depth plane.
 */
export function HeroSection() {
  const { hero, portrait, fullName, roleTitle } = SITE_CONFIG;

  return (
    <section
      id="hero"
      aria-label="Hero"
      className="relative w-full overflow-hidden bg-[#08080a] text-[var(--color-paper)]"
    >
      <HeroStage className="relative flex min-h-[calc(100dvh-72px)] w-full flex-col justify-between overflow-hidden">
        {/* Low-key directional studio lighting & subtle vermilion rim glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(52% 62% at 68% 42%, rgba(255,255,255,0.11) 0%, rgba(8,8,10,0) 70%), radial-gradient(38% 46% at 84% 28%, rgba(232,72,36,0.22) 0%, rgba(8,8,10,0) 72%), radial-gradient(55% 60% at 18% 72%, rgba(232,72,36,0.08) 0%, rgba(8,8,10,0) 75%)",
          }}
        />

        {/* Back depth-of-field plane: soft blurred oversized type in the scene */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
          style={{
            transform:
              "translate3d(calc(var(--px) * -0.9), calc(var(--py) * -0.6 + var(--sy) * 0.18), 0)",
          }}
        >
          <span className="font-[family-name:var(--font-display)] text-[clamp(7rem,22vw,20rem)] font-bold tracking-[-0.06em] whitespace-nowrap text-white/[0.055] blur-[4px]">
            DESIGN
          </span>
        </div>

        {/* Mid focal plane: Sneha's authentic portrait blended seamlessly into low-key dark */}
        <div
          data-hero-portrait
          className="relative z-10 mx-auto mt-5 w-full max-w-[270px] px-4 sm:max-w-[360px] lg:pointer-events-none lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:w-[52vw] lg:max-w-[780px] lg:px-0"
          style={{
            transform:
              "translate3d(calc(var(--px) * 0.25), calc(var(--py) * 0.2 + var(--sy) * 0.08), 0)",
          }}
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[var(--radius-frame)] lg:aspect-auto lg:h-full lg:rounded-none">
            <Image
              src={portrait.src!}
              alt={portrait.alt}
              fill
              priority
              sizes="(max-width: 1024px) 92vw, 52vw"
              className="object-cover"
              style={{ objectPosition: portrait.objectPosition }}
            />
            {/* Low-key edge vignette (darkens edges ONLY, leaving her face completely natural) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, #08080a 0%, #08080a 4%, rgba(8,8,10,0.82) 18%, rgba(8,8,10,0.12) 52%, rgba(8,8,10,0.34) 100%), linear-gradient(180deg, rgba(8,8,10,0.52) 0%, rgba(8,8,10,0) 24%, rgba(8,8,10,0) 68%, #08080a 100%)",
              }}
            />
          </div>
        </div>

        {/* Front focal plane: razor-sharp editorial typography intersecting the depth field */}
        <div
          className="relative z-20 mx-auto flex w-full max-w-[1400px] flex-1 flex-col justify-center px-6 pt-8 pb-6 md:px-10 lg:px-12 lg:pt-12"
          style={{
            transform:
              "translate3d(calc(var(--px) * -0.35), calc(var(--py) * -0.22 + var(--sy) * -0.06), 0)",
          }}
        >
          <div className="max-w-3xl">
            <p
              data-hero-eyebrow
              className="inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.18em] text-[var(--color-ink-muted)] uppercase"
            >
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_12px_rgba(232,72,36,0.9)]"
              />
              {hero.eyebrow}
            </p>

            <h1 className="mt-6 font-[family-name:var(--font-display)] text-[clamp(3rem,6.4vw,6.25rem)] font-semibold tracking-[-0.04em] leading-[0.98] text-[var(--color-paper)] [text-shadow:0_12px_40px_rgba(0,0,0,0.55)]">
              <span className="block overflow-hidden pb-1.5">
                <span data-hero-line className="block will-change-transform lg:whitespace-nowrap">
                  {hero.headlineLines[0]}
                </span>
              </span>
              <span className="block overflow-hidden pb-1.5">
                <span data-hero-line className="block will-change-transform lg:whitespace-nowrap">
                  with{" "}
                  <span className="text-[var(--color-accent)]">intent.</span>
                </span>
              </span>
            </h1>

            <p
              data-hero-reveal
              className="mt-6 max-w-[44ch] text-base leading-relaxed text-white/75 md:text-lg"
            >
              {hero.subtext}
            </p>

            <div data-hero-reveal className="mt-9 flex flex-wrap items-center gap-3.5">
              <ButtonLink href={hero.primaryCta.href} variant="primary-dark">
                {hero.primaryCta.label}
                <ArrowUpRight size={16} weight="regular" />
              </ButtonLink>
              <ButtonLink href={hero.secondaryCta.href} variant="secondary-dark">
                {hero.secondaryCta.label}
              </ButtonLink>
            </div>
          </div>
        </div>

        {/* Clean full-width bottom metadata baseline */}
        <div
          data-hero-baseline
          className="relative z-20 mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 border-t border-white/12 px-6 py-5 md:px-10 lg:px-12"
        >
          <a
            href="#intro"
            className="group inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[var(--color-ink-muted)] uppercase transition-colors hover:text-[var(--color-paper)]"
          >
            <ArrowDown
              size={14}
              weight="regular"
              className="text-[var(--color-accent-on-dark)] transition-transform duration-200 group-hover:translate-y-0.5"
            />
            {hero.scrollCue}
          </a>

          <span className="font-mono text-[11px] tracking-[0.08em] text-[var(--color-ink-muted)]">
            {fullName} · {roleTitle}
          </span>
        </div>
      </HeroStage>
    </section>
  );
}
