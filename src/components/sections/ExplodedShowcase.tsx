"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { ArrowUpRight, ArrowsOutSimple } from "@phosphor-icons/react";
import { SanityCdnImage } from "@/components/sanity/SanityCdnImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { LightboxViewer, type LightboxSlide } from "@/components/motion/LightboxViewer";
import { getSanityImageUrl } from "@/sanity/lib/image";
import type { SanityImageAssetRef, SanityProjectDetail } from "@/sanity/types";
import { REDUCED_MOTION_QUERY } from "@/lib/motion";

type ExplodedShowcaseProps = {
  project: SanityProjectDetail;
  index: number;
};

type LayerConfig = {
  dxPct: number;
  dyPct: number;
  dz: number;
  rotY: number;
  minOpacity: number;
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
 * Dark cinema project showcase with frame-rate-independent lerped 60fps
 * scroll-camera exploded view, pointer-driven specular rim sheen (pure CSS
 * radial gradients + transform, zero live blur), and clickable screens that
 * open the interactive Lightbox viewer with full keyboard navigation.
 */
export function ExplodedShowcase({ project, index }: ExplodedShowcaseProps) {
  const runwayRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const screens = useMemo(() => {
    return (project.showcaseImages ?? [])
      .slice(0, 5)
      .map((item, idx) => {
        const asset = item.image?.asset as SanityImageAssetRef | undefined;
        const url = getSanityImageUrl(item.image);
        return {
          key: item._key ?? `${item.alt}-${idx}`,
          alt: item.alt,
          caption: item.caption,
          label: item.caption?.split("—")[0]?.trim() || item.screenCategory || `Screen 0${idx + 1}`,
          index: String(idx + 1).padStart(2, "0"),
          url,
          lqip: asset?.metadata?.lqip,
          width: asset?.metadata?.dimensions?.width,
          height: asset?.metadata?.dimensions?.height,
        };
      })
      .filter((s): s is typeof s & { url: string } => Boolean(s.url));
  }, [project.showcaseImages]);

  const lightboxSlides: LightboxSlide[] = useMemo(
    () =>
      screens.map((s) => ({
        id: s.key,
        src: s.url,
        alt: s.alt,
        caption: s.caption ?? s.label,
        label: `${project.title} · ${s.label}`,
        lqip: s.lqip,
        width: s.width,
        height: s.height,
      })),
    [screens, project.title],
  );

  // Frame-rate-independent exponential lerp loop — auto-sleeps when settled (0 idle CPU)
  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage || screens.length === 0) return;

    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    let rafId: number | null = null;
    let lastTime = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let initialized = false;

    const applyProgress = (rawProgress: number) => {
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

    const readTarget = () => {
      if (mediaQuery.matches || !desktopQuery.matches) return 0.8;
      const rect = runway.getBoundingClientRect();
      const headerOffset = 72;
      const scrollable = Math.max(1, rect.height - (window.innerHeight - headerOffset));
      return clamp01((headerOffset - rect.top) / scrollable);
    };

    const tick = (now: number) => {
      rafId = null;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      // Exponential smoothing tuned for silky wheel-tick gliding (~90ms feel)
      if (mediaQuery.matches || !desktopQuery.matches) {
        currentProgress = targetProgress;
      } else {
        const lambda = 11;
        const alpha = 1 - Math.exp(-lambda * dt);
        currentProgress += (targetProgress - currentProgress) * alpha;
      }

      if (Math.abs(targetProgress - currentProgress) < 0.0008) {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        lastTime = 0;
        return;
      }

      applyProgress(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      targetProgress = readTarget();
      if (!initialized) {
        initialized = true;
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        return;
      }
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    scheduleTick();
    window.addEventListener("scroll", scheduleTick, { passive: true });
    window.addEventListener("resize", scheduleTick, { passive: true });
    mediaQuery.addEventListener("change", scheduleTick);
    desktopQuery.addEventListener("change", scheduleTick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleTick);
      window.removeEventListener("resize", scheduleTick);
      mediaQuery.removeEventListener("change", scheduleTick);
      desktopQuery.removeEventListener("change", scheduleTick);
    };
  }, [screens.length]);

  // Subtle pointer-driven specular rim sheen (pure CSS variables, zero re-renders)
  const handleStagePointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const mx = clamp01((event.clientX - rect.left) / rect.width) * 100;
    const my = clamp01((event.clientY - rect.top) / rect.height) * 100;
    stage.style.setProperty("--mx", `${mx.toFixed(1)}%`);
    stage.style.setProperty("--my", `${my.toFixed(1)}%`);
  }, []);

  const handleCloseLightbox = useCallback(() => setLightboxIdx(null), []);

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
        onPointerMove={handleStagePointerMove}
        className="relative flex w-full flex-col justify-between overflow-hidden px-6 py-16 md:px-10 lg:sticky lg:top-[72px] lg:h-[calc(100dvh-72px)] lg:px-12 lg:py-8"
        style={
          {
            "--cam-rx": "0deg",
            "--cam-ry": "0deg",
            "--cam-scale": "0.96",
            "--explode": "0",
            "--callout-opacity": "0",
            "--mx": "50%",
            "--my": "45%",
          } as React.CSSProperties
        }
      >
        {/* Subtle low-key spotlight following cursor gently */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(48% 42% at var(--mx) var(--my), rgba(232,72,36,0.11) 0%, rgba(8,8,10,0) 70%), radial-gradient(58% 48% at 50% 54%, rgba(255,255,255,0.065) 0%, rgba(8,8,10,0) 70%)",
          }}
        />

        {/* Soft watermark title in the background */}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-[family-name:var(--font-display)] text-[clamp(5.5rem,17vw,15rem)] font-bold tracking-[-0.05em] whitespace-nowrap text-white/[0.035] select-none"
        >
          {project.title.toUpperCase()}
        </p>

        {/* Top header — clean, uncluttered, zero DEPTH meter */}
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

        {/* Desktop 60fps 3D exploded camera stage — every screen clickable for Lightbox */}
        <div
          className="relative z-10 mx-auto my-2 hidden min-h-0 w-full max-w-[1400px] flex-1 items-center justify-center lg:flex"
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
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    aria-label={`Inspect ${project.title} ${screen.label} screen`}
                    className={`group relative aspect-[9/19.5] h-[clamp(235px,46vh,395px)] cursor-pointer overflow-hidden rounded-[20px] border bg-[#111114] p-1.5 text-left shadow-[0_28px_70px_rgba(0,0,0,0.68)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 hover:border-[var(--color-accent)]/75 focus-visible:outline-2 focus-visible:outline-[var(--color-accent)] ${
                      isCenter
                        ? "border-white/30 ring-1 ring-[var(--color-accent)]/40"
                        : "border-white/15"
                    }`}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-black">
                      <SanityCdnImage
                        src={screen.url}
                        alt={screen.alt}
                        fill
                        loading="eager"
                        sizes="210px"
                        placeholder={screen.lqip ? "blur" : "empty"}
                        blurDataURL={screen.lqip}
                        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                      {/* Specular rim sheen overlay (pure CSS gradient, no live blur) */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={{
                          background:
                            "radial-gradient(120% 80% at var(--mx) var(--my), rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 58%)",
                        }}
                      />
                      {/* Subtle expand icon chip appearing on hover */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2 bottom-2 inline-flex h-7 w-7 translate-y-1 items-center justify-center rounded-[var(--radius-pill)] bg-[#08080a]/80 text-white opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
                      >
                        <ArrowsOutSimple size={13} weight="regular" />
                      </span>
                    </div>
                  </button>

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

        {/* Mobile / tablet calm horizontal showcase — also clickable for Lightbox */}
        <div className="relative z-10 my-8 flex gap-4 overflow-x-auto pb-2 lg:hidden">
          {screens.map((screen, idx) => (
            <button
              key={screen.key}
              type="button"
              onClick={() => setLightboxIdx(idx)}
              aria-label={`Inspect ${project.title} ${screen.label} screen`}
              className="w-[172px] shrink-0 cursor-pointer space-y-2 text-left"
            >
              <div className="relative aspect-[9/19.5] w-full overflow-hidden rounded-[18px] border border-white/15 bg-[#111114] p-1.5 shadow-2xl">
                <div className="relative h-full w-full overflow-hidden rounded-[12px] bg-black">
                  <SanityCdnImage
                    src={screen.url}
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
            </button>
          ))}
        </div>

        {/* Bottom action bar */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1400px] shrink-0 flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-4">
          <p className="font-mono text-[11px] tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
            {project.year || project.formatLabel || "UI/UX Project"} · {screens.length} Core Screens · Click any screen to zoom
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink
              href={`/projects/${project.slug}`}
              variant="primary-dark"
              transitionTypes={["nav-forward"]}
            >
              Explore {project.title}
              <ArrowUpRight size={15} weight="regular" />
            </ButtonLink>
            {project.caseStudySlug ? (
              <ButtonLink
                href={`/case-studies/${project.caseStudySlug}`}
                variant="secondary-dark"
                transitionTypes={["nav-forward"]}
              >
                Read Case Study
                <ArrowUpRight size={15} weight="regular" />
              </ButtonLink>
            ) : null}
          </div>
        </div>
      </div>

      <LightboxViewer
        slides={lightboxSlides}
        activeIndex={lightboxIdx}
        onClose={handleCloseLightbox}
        onChangeIndex={setLightboxIdx}
      />
    </section>
  );
}
