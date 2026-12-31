"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { SanityCdnImage } from "@/components/sanity/SanityCdnImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { getSanityImageUrl } from "@/sanity/lib/image";
import type { SanityProjectDetail } from "@/sanity/types";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";

type ExplodedShowcaseProps = {
  project: SanityProjectDetail;
};

type LayerConfig = {
  dx: number; // horizontal spread at full explosion (px)
  dy: number; // vertical drift at full explosion (px)
  dz: number; // depth separation along Z axis (px)
  rotY: number; // subtle Y tilt per layer (deg)
  blur: number; // optical depth-of-field blur on far planes (px)
};

// Centered 5-layer symmetrical fan for depth-of-field exploded inspection
const LAYER_CONFIGS: LayerConfig[] = [
  { dx: -420, dy: 4, dz: -150, rotY: 16, blur: 1.2 },
  { dx: -215, dy: -6, dz: -65, rotY: 9, blur: 0.4 },
  { dx: 0, dy: -16, dz: 60, rotY: 0, blur: 0 },
  { dx: 215, dy: -6, dz: -65, rotY: -9, blur: 0.4 },
  { dx: 420, dy: 4, dz: -150, rotY: -16, blur: 1.2 },
];

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Full-bleed low-key scroll camera showcase that separates a real Sanity
 * project's mobile screens along the X/Y/Z axes with optical depth-of-field.
 * Uses pure GPU-composited CSS 3D + requestAnimationFrame (zero Three.js,
 * zero React state updates per scroll frame, zero scroll hijacking).
 */
export function ExplodedShowcase({ project }: ExplodedShowcaseProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const screens = (project.showcaseImages ?? []).slice(0, 5).map((item, idx) => ({
    key: item._key ?? `${item.alt}-${idx}`,
    alt: item.alt,
    label: item.caption?.split("—")[0]?.trim() || item.screenCategory || `Screen 0${idx + 1}`,
    index: String(idx + 1).padStart(2, "0"),
    url: getSanityImageUrl(item.image),
    lqip: item.image?.asset && "metadata" in item.image.asset
      ? item.image.asset.metadata?.lqip
      : undefined,
  })).filter((s) => Boolean(s.url));

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage || screens.length === 0) return;

    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    let rafId: number | null = null;

    const applyProgress = (rawProgress: number) => {
      // Smooth camera curve: 0→0.72 explodes apart, 0.72→1 settles upright & wide
      const explode = easeOutCubic(clamp01(rawProgress / 0.72));
      const settle = easeOutCubic(clamp01((rawProgress - 0.72) / 0.28));

      const camRotateX = 14 * explode * (1 - settle * 0.55);
      const camRotateY = -12 * explode * (1 - settle * 0.8);
      const camScale = 0.96 + 0.08 * explode - 0.03 * settle;

      stage.style.setProperty("--cam-rx", `${camRotateX.toFixed(2)}deg`);
      stage.style.setProperty("--cam-ry", `${camRotateY.toFixed(2)}deg`);
      stage.style.setProperty("--cam-scale", camScale.toFixed(3));
      stage.style.setProperty("--explode", explode.toFixed(4));
      stage.style.setProperty("--callout-opacity", clamp01((explode - 0.35) / 0.4).toFixed(3));

      const pct = Math.round(explode * 100);
      if (meterRef.current) meterRef.current.textContent = `${String(pct).padStart(3, "0")}%`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${explode.toFixed(3)})`;
    };

    const update = () => {
      rafId = null;
      if (mediaQuery.matches || !desktopQuery.matches) {
        applyProgress(0.85);
        return;
      }

      const rect = runway.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - window.innerHeight);
      const progress = clamp01(-rect.top / scrollable);
      applyProgress(progress);
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    mediaQuery.addEventListener("change", onScrollOrResize);
    desktopQuery.addEventListener("change", onScrollOrResize);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      mediaQuery.removeEventListener("change", onScrollOrResize);
      desktopQuery.removeEventListener("change", onScrollOrResize);
    };
  }, [screens.length]);

  if (screens.length === 0) return null;

  return (
    <section
      aria-label={`${project.title} exploded interface showcase`}
      ref={runwayRef}
      className="relative w-full bg-[#08080a] text-[var(--color-paper)] lg:h-[210vh]"
    >
      {/* Subtle low-key atmospheric stage lighting */}
      <div
        ref={stageRef}
        className="relative flex w-full flex-col justify-between overflow-hidden px-6 py-20 md:px-10 lg:sticky lg:top-0 lg:h-[100dvh] lg:px-12 lg:py-16"
        style={
          {
            "--cam-rx": "0deg",
            "--cam-ry": "0deg",
            "--cam-scale": "0.96",
            "--explode": "0",
            "--callout-opacity": "0",
          } as React.CSSProperties
        }
      >
        {/* Keylight + vermilion rim glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 48% at 50% 52%, rgba(255,255,255,0.09) 0%, rgba(8,8,10,0) 70%), radial-gradient(40% 35% at 72% 40%, rgba(232,72,36,0.16) 0%, rgba(8,8,10,0) 72%), radial-gradient(50% 45% at 24% 65%, rgba(255,255,255,0.04) 0%, rgba(8,8,10,0) 70%)",
          }}
        />

        {/* Depth-of-field background watermark type inside the scene */}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-[family-name:var(--font-display)] text-[clamp(6rem,18vw,17rem)] font-bold tracking-[-0.05em] whitespace-nowrap text-white/[0.045] select-none blur-[3px]"
        >
          {project.title.toUpperCase()}
        </p>

        {/* Top cinema HUD */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1400px] flex-wrap items-end justify-between gap-4 pt-4">
          <div className="space-y-2">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[var(--color-accent-on-dark)] uppercase">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
              Scroll Camera · Exploded View
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-5xl">
              {project.title} — Anatomy of the interface
            </h2>
          </div>

          <div className="hidden items-center gap-4 lg:flex">
            <div className="w-28">
              <div className="flex items-center justify-between font-mono text-[11px] text-[var(--color-ink-muted)]">
                <span>DEPTH</span>
                <span ref={meterRef} className="tabular-nums text-[var(--color-paper)]">
                  000%
                </span>
              </div>
              <div className="mt-1.5 h-px w-full overflow-hidden bg-white/15">
                <div
                  ref={barRef}
                  className="h-full w-full origin-left bg-[var(--color-accent)]"
                  style={{ transform: "scaleX(0)" }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Desktop 3D exploded camera stage */}
        <div
          className="relative z-10 mx-auto hidden h-[470px] w-full max-w-[1400px] items-center justify-center lg:flex"
          style={{ perspective: "1500px" }}
        >
          <div
            className="relative flex h-full w-full items-center justify-center will-change-transform"
            style={{
              transformStyle: "preserve-3d",
              transform:
                "rotateX(var(--cam-rx)) rotateY(var(--cam-ry)) scale(var(--cam-scale))",
            }}
          >
            {screens.map((screen, idx) => {
              const cfg = LAYER_CONFIGS[idx] ?? LAYER_CONFIGS[2]!;
              const isCenter = idx === 2;

              return (
                <div
                  key={screen.key}
                  className="absolute flex flex-col items-center will-change-transform"
                  style={{
                    zIndex: isCenter ? 30 : 20 - Math.abs(idx - 2) * 5,
                    transformStyle: "preserve-3d",
                    transform: `translate3d(calc(var(--explode) * ${cfg.dx}px), calc(var(--explode) * ${cfg.dy}px), calc(var(--explode) * ${cfg.dz}px)) rotateY(calc(var(--explode) * ${cfg.rotY}deg))`,
                  }}
                >
                  <div
                    className={`relative aspect-[9/19.5] w-[176px] overflow-hidden rounded-[22px] border bg-[#111114] p-1.5 shadow-[0_36px_90px_rgba(0,0,0,0.72)] xl:w-[196px] ${
                      isCenter
                        ? "border-white/30 ring-1 ring-[var(--color-accent)]/40"
                        : "border-white/15"
                    }`}
                    style={{
                      filter: isCenter
                        ? "none"
                        : `blur(calc(var(--explode) * ${cfg.blur}px))`,
                    }}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[16px] bg-black">
                      <SanityCdnImage
                        src={screen.url!}
                        alt={screen.alt}
                        fill
                        loading="eager"
                        sizes="220px"
                        placeholder={screen.lqip ? "blur" : "empty"}
                        blurDataURL={screen.lqip}
                        className="object-cover"
                      />
                    </div>
                  </div>

                  {/* Callout label stays razor-sharp as layers separate */}
                  <div
                    className="mt-3 flex flex-col items-center gap-1"
                    style={{ opacity: "var(--callout-opacity)" }}
                  >
                    <span aria-hidden="true" className="h-3 w-px bg-white/25" />
                    <span className="font-mono text-[11px] tracking-[0.08em] text-[var(--color-accent-on-dark)]">
                      {screen.index}
                    </span>
                    <span className="max-w-[160px] truncate text-center text-xs text-white/85">
                      {screen.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile / tablet calm horizontal showcase */}
        <div className="relative z-10 my-10 flex gap-4 overflow-x-auto pb-2 lg:hidden">
          {screens.map((screen) => (
            <div key={screen.key} className="w-[175px] shrink-0 space-y-2.5">
              <div className="relative aspect-[9/19.5] w-full overflow-hidden rounded-[18px] border border-white/15 bg-[#111114] p-1.5 shadow-2xl">
                <div className="relative h-full w-full overflow-hidden rounded-[12px] bg-black">
                  <SanityCdnImage
                    src={screen.url!}
                    alt={screen.alt}
                    fill
                    sizes="180px"
                    placeholder={screen.lqip ? "blur" : "empty"}
                    blurDataURL={screen.lqip}
                    className="object-cover"
                  />
                </div>
              </div>
              <p className="font-mono text-[11px] text-[var(--color-ink-muted)]">
                <span className="text-[var(--color-accent-on-dark)]">{screen.index}</span>{" "}
                {screen.label}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom cinema action strip */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
          <p className="font-mono text-[11px] tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
            {project.title} — {screens.length} core interface layers
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href={`/projects/${project.slug}`} variant="primary-dark">
              Explore {project.title}
              <ArrowUpRight size={15} weight="regular" />
            </ButtonLink>
            {project.caseStudySlug ? (
              <ButtonLink
                href={`/case-studies/${project.caseStudySlug}`}
                variant="secondary-dark"
              >
                Read Case Study
                <ArrowUpRight size={15} weight="regular" />
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
