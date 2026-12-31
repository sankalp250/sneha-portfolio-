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
  index: number;
};

type LayerConfig = {
  dxPct: number; // horizontal offset in % of phone width at full spread
  dyPct: number; // vertical offset in % of phone height at full spread
  dz: number; // depth separation along Z axis (px)
  rotY: number; // subtle Y tilt per layer (deg)
  minOpacity: number; // depth falloff (pure GPU opacity, no slow live blur!)
};

// Centered 5-layer symmetrical fan tuned so outer screens stay clear of header & footer
const LAYER_CONFIGS: LayerConfig[] = [
  { dxPct: -216, dyPct: 5, dz: -110, rotY: 14, minOpacity: 0.72 },
  { dxPct: -110, dyPct: 1, dz: -45, rotY: 8, minOpacity: 0.88 },
  { dxPct: 0, dyPct: -2, dz: 40, rotY: 0, minOpacity: 1 },
  { dxPct: 110, dyPct: 1, dz: -45, rotY: -8, minOpacity: 0.88 },
  { dxPct: 216, dyPct: 5, dz: -110, rotY: -14, minOpacity: 0.72 },
];

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Single dark cinema project showcase with a buttery-smooth 60fps scroll-camera
 * exploded view. Uses pure GPU-composited `transform` and `opacity` (zero live
 * CSS blur filters, zero Three.js, zero React re-renders per scroll frame).
 * Phone height scales dynamically via `clamp(230px, 46vh, 390px)` so it NEVER
 * overlaps the title or bottom bar on short laptops (1366×768) or tall screens.
 */
export function ExplodedShowcase({ project, index }: ExplodedShowcaseProps) {
  const runwayRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const screens = (project.showcaseImages ?? [])
    .slice(0, 5)
    .map((item, idx) => ({
      key: item._key ?? `${item.alt}-${idx}`,
      alt: item.alt,
      label: item.caption?.split("—")[0]?.trim() || item.screenCategory || `Screen 0${idx + 1}`,
      index: String(idx + 1).padStart(2, "0"),
      url: getSanityImageUrl(item.image),
      lqip:
        item.image?.asset && "metadata" in item.image.asset
          ? item.image.asset.metadata?.lqip
          : undefined,
    }))
    .filter((s) => Boolean(s.url));

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage || screens.length === 0) return;

    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    let rafId: number | null = null;
    let lastProgress = -1;

    const applyProgress = (rawProgress: number) => {
      if (Math.abs(rawProgress - lastProgress) < 0.001) return;
      lastProgress = rawProgress;

      const explode = easeOutCubic(clamp01(rawProgress / 0.65));
      const settle = easeOutCubic(clamp01((rawProgress - 0.65) / 0.35));

      const camRotateX = 10 * explode * (1 - settle * 0.6);
      const camRotateY = -8 * explode * (1 - settle * 0.85);
      const camScale = 0.96 + 0.05 * explode - 0.01 * settle;

      stage.style.setProperty("--cam-rx", `${camRotateX.toFixed(2)}deg`);
      stage.style.setProperty("--cam-ry", `${camRotateY.toFixed(2)}deg`);
      stage.style.setProperty("--cam-scale", camScale.toFixed(3));
      stage.style.setProperty("--explode", explode.toFixed(4));
      stage.style.setProperty("--callout-opacity", clamp01((explode - 0.3) / 0.38).toFixed(3));
    };

    const update = () => {
      rafId = null;
      if (mediaQuery.matches || !desktopQuery.matches) {
        applyProgress(0.8);
        return;
      }

      const rect = runway.getBoundingClientRect();
      const headerOffset = 72;
      const scrollable = Math.max(1, rect.height - (window.innerHeight - headerOffset));
      const progress = clamp01((headerOffset - rect.top) / scrollable);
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

  const indexLabel = String(index + 1).padStart(2, "0");

  return (
    <section
      ref={runwayRef}
      aria-label={`${project.title} showcase`}
      className={`relative w-full bg-[#08080a] text-[var(--color-paper)] lg:h-[185vh] ${
        index > 0 ? "border-t border-white/10" : ""
      }`}
    >
      <div
        ref={stageRef}
        className="relative flex w-full flex-col justify-between overflow-hidden px-6 py-16 md:px-10 lg:sticky lg:top-[72px] lg:h-[calc(100dvh-72px)] lg:px-12 lg:py-8"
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
        {/* Subtle low-key spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(58% 48% at 50% 54%, rgba(255,255,255,0.07) 0%, rgba(8,8,10,0) 70%), radial-gradient(38% 34% at 72% 38%, rgba(232,72,36,0.13) 0%, rgba(8,8,10,0) 72%)",
          }}
        />

        {/* Soft watermark title in the background */}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-[family-name:var(--font-display)] text-[clamp(5.5rem,17vw,15rem)] font-bold tracking-[-0.05em] whitespace-nowrap text-white/[0.035] select-none"
        >
          {project.title.toUpperCase()}
        </p>

        {/* Top header — clean, no DEPTH meter */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1400px] shrink-0 flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-[var(--color-accent-on-dark)] uppercase">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]" />
              {indexLabel} · {project.category}
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl xl:text-5xl">
              {project.title} — Anatomy of the interface
            </h2>
          </div>

          <p className="hidden max-w-[38ch] text-right text-sm leading-relaxed text-[var(--color-ink-muted)] xl:block">
            {project.shortDescription}
          </p>
        </div>

        {/* Desktop 60fps 3D exploded camera stage — height-driven so zero overlap on ANY screen */}
        <div
          className="relative z-10 mx-auto my-2 hidden w-full max-w-[1400px] flex-1 min-h-0 items-center justify-center lg:flex"
          style={{ perspective: "1400px" }}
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
                    transform: `translate3d(calc(var(--explode) * ${cfg.dxPct}%), calc(var(--explode) * ${cfg.dyPct}%), calc(var(--explode) * ${cfg.dz}px)) rotateY(calc(var(--explode) * ${cfg.rotY}deg))`,
                    opacity: isCenter
                      ? 1
                      : `calc(1 - var(--explode) * ${(1 - cfg.minOpacity).toFixed(2)})`,
                  }}
                >
                  <div
                    className={`relative h-[clamp(235px,46vh,395px)] aspect-[9/19.5] overflow-hidden rounded-[20px] border bg-[#111114] p-1.5 shadow-[0_28px_70px_rgba(0,0,0,0.68)] ${
                      isCenter
                        ? "border-white/30 ring-1 ring-[var(--color-accent)]/40"
                        : "border-white/15"
                    }`}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-black">
                      <SanityCdnImage
                        src={screen.url!}
                        alt={screen.alt}
                        fill
                        loading="eager"
                        sizes="210px"
                        placeholder={screen.lqip ? "blur" : "empty"}
                        blurDataURL={screen.lqip}
                        className="object-cover"
                      />
                    </div>
                  </div>

                  {/* Callout label */}
                  <div
                    className="mt-2.5 flex flex-col items-center gap-0.5"
                    style={{ opacity: "var(--callout-opacity)" }}
                  >
                    <span className="font-mono text-[10px] tracking-[0.08em] text-[var(--color-accent-on-dark)]">
                      {screen.index}
                    </span>
                    <span className="max-w-[140px] truncate text-center text-[11px] text-white/85">
                      {screen.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile / tablet calm horizontal showcase */}
        <div className="relative z-10 my-8 flex gap-4 overflow-x-auto pb-2 lg:hidden">
          {screens.map((screen) => (
            <div key={screen.key} className="w-[172px] shrink-0 space-y-2">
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

        {/* Bottom action bar */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1400px] shrink-0 flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-4">
          <p className="font-mono text-[11px] tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
            {project.year || project.formatLabel || "UI/UX Project"} · {screens.length} Core Screens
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
