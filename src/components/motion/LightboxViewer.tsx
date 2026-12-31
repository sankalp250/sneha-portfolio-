"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  X,
} from "@phosphor-icons/react";
import { SanityCdnImage } from "@/components/sanity/SanityCdnImage";

export type LightboxSlide = {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  label?: string;
  lqip?: string;
  width?: number;
  height?: number;
};

type LightboxViewerProps = {
  slides: LightboxSlide[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
};

/**
 * Accessible dark-backed interactive Lightbox viewer for inspecting mobile UI
 * screens, design-system sheets, and full-width case-study slides at up to
 * 1920px directly from Sanity's CDN.
 *
 * Features: keyboard Escape / ArrowLeft / ArrowRight navigation, 1× ↔ 1.65×
 * zoom toggle, counter (e.g. 02 / 05), body scroll lock, and focus restore.
 */
export function LightboxViewer({
  slides,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxViewerProps) {
  const [zoomed, setZoomed] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isOpen = activeIndex !== null && slides.length > 0;
  const safeIndex =
    activeIndex !== null
      ? Math.max(0, Math.min(slides.length - 1, activeIndex))
      : 0;
  const current = isOpen ? slides[safeIndex] : null;
  const hasMultiple = slides.length > 1;

  // Manage body scroll lock, keyboard shortcuts, and focus restoration
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight" && hasMultiple) {
        event.preventDefault();
        setZoomed(false);
        onChangeIndex((safeIndex + 1) % slides.length);
      } else if (event.key === "ArrowLeft" && hasMultiple) {
        event.preventDefault();
        setZoomed(false);
        onChangeIndex((safeIndex - 1 + slides.length) % slides.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, hasMultiple, safeIndex, slides.length, onClose, onChangeIndex]);

  if (!isOpen || !current || typeof document === "undefined") return null;

  const goPrev = () => {
    setZoomed(false);
    onChangeIndex((safeIndex - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setZoomed(false);
    onChangeIndex((safeIndex + 1) % slides.length);
  };

  const indexLabel = `${String(safeIndex + 1).padStart(2, "0")} / ${String(
    slides.length,
  ).padStart(2, "0")}`;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.caption ?? current.alt}
      className="lightbox-backdrop fixed inset-0 z-[120] flex flex-col bg-[#060608]/94 text-[var(--color-paper)] backdrop-blur-md"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {/* Top toolbar */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5 md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <span className="font-mono text-xs tracking-[0.12em] text-[var(--color-accent-on-dark)] tabular-nums">
            {indexLabel}
          </span>
          {current.label ? (
            <span className="truncate text-xs font-medium text-white/80">
              {current.label}
            </span>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((z) => !z)}
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-pill)] border border-white/20 text-white/85 transition-colors hover:border-white/60 hover:text-white"
          >
            {zoomed ? (
              <MagnifyingGlassMinus size={16} weight="regular" />
            ) : (
              <MagnifyingGlassPlus size={16} weight="regular" />
            )}
          </button>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox viewer"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[var(--radius-pill)] border border-white/20 text-white/85 transition-colors hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)] hover:text-[var(--color-ink)]"
          >
            <X size={16} weight="regular" />
          </button>
        </div>
      </div>

      {/* Main media viewport */}
      <div
        className={`relative flex flex-1 items-center justify-center px-4 py-6 md:px-16 ${
          zoomed ? "overflow-auto" : "overflow-hidden"
        }`}
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        {hasMultiple ? (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous image"
            className="absolute top-1/2 left-3 z-20 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-pill)] border border-white/20 bg-[#0b0b0d]/85 text-white/90 transition-all hover:scale-105 hover:border-white/60 md:left-6"
          >
            <ArrowLeft size={18} weight="regular" />
          </button>
        ) : null}

        <div
          className={`lightbox-panel relative flex items-center justify-center ${
            zoomed ? "cursor-zoom-out p-4" : "cursor-zoom-in h-full w-full"
          }`}
          onClick={() => setZoomed((z) => !z)}
        >
          <SanityCdnImage
            key={current.id}
            src={current.src}
            alt={current.alt}
            width={current.width ?? 1600}
            height={current.height ?? 1200}
            sizes={zoomed ? "100vw" : "95vw"}
            placeholder={current.lqip ? "blur" : "empty"}
            blurDataURL={current.lqip}
            loading="eager"
            className={`h-auto w-auto rounded-[var(--radius-frame)] object-contain shadow-[0_32px_90px_rgba(0,0,0,0.75)] transition-all duration-300 ease-out ${
              zoomed
                ? "max-h-none max-w-none w-[min(1650px,135vw)]"
                : "max-h-[calc(100dvh-165px)] max-w-full"
            }`}
          />
        </div>

        {hasMultiple ? (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next image"
            className="absolute top-1/2 right-3 z-20 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[var(--radius-pill)] border border-white/20 bg-[#0b0b0d]/85 text-white/90 transition-all hover:scale-105 hover:border-white/60 md:right-6"
          >
            <ArrowRight size={18} weight="regular" />
          </button>
        ) : null}
      </div>

      {/* Bottom caption strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5 text-xs md:px-8">
        <p className="max-w-3xl leading-relaxed text-white/80">
          {current.caption ?? current.alt}
        </p>
        <p className="hidden font-mono text-[11px] tracking-[0.06em] text-[var(--color-ink-muted)] sm:block">
          {hasMultiple ? "← / → navigate · " : ""}Click image to {zoomed ? "reset" : "zoom"} · Esc to close
        </p>
      </div>
    </div>,
    document.body,
  );
}
