"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowsOutSimple } from "@phosphor-icons/react";
import { ImageReveal } from "@/components/motion/ImageReveal";
import { LightboxViewer, type LightboxSlide } from "@/components/motion/LightboxViewer";
import { SanityImage } from "@/components/sanity/SanityImage";
import { getSanityImageUrl } from "@/sanity/lib/image";
import type {
  GalleryLayoutVariant,
  SanityImageAssetRef,
  SanityShowcaseImage,
} from "@/sanity/types";

type ScreenGalleryProps = {
  images: SanityShowcaseImage[];
  layout?: GalleryLayoutVariant;
  tone?: "light" | "dark";
};

/**
 * Aspect-ratio-aware interactive gallery with built-in Lightbox viewer.
 * Clicking any mobile screenshot, design-system sheet, or UX diagram opens
 * the full-screen zoomable modal with arrow-key / Escape navigation.
 */
export function ScreenGallery({
  images,
  layout = "grid-2",
  tone = "light",
}: ScreenGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const slides: LightboxSlide[] = useMemo(() => {
    const list: LightboxSlide[] = [];
    for (const [idx, item] of (images ?? []).entries()) {
      const src = getSanityImageUrl(item.image);
      if (!src) continue;
      const asset = item.image?.asset as SanityImageAssetRef | undefined;
      list.push({
        id: item._key ?? `${item.alt}-${idx}`,
        src,
        alt: item.alt,
        caption: item.caption,
        label: item.screenCategory ? item.screenCategory.toUpperCase() : undefined,
        lqip: asset?.metadata?.lqip,
        width: asset?.metadata?.dimensions?.width,
        height: asset?.metadata?.dimensions?.height,
      });
    }
    return list;
  }, [images]);

  const handleClose = useCallback(() => setActiveIndex(null), []);

  if (!images || images.length === 0) return null;

  const isDark = tone === "dark";

  const renderTrigger = (
    item: SanityShowcaseImage,
    idx: number,
    options: {
      aspectRatio: "auto" | "16/10" | "16/9" | "4/3" | "3/4" | "phone" | "1/1";
      fitMode: "cover" | "contain";
      sizes: string;
    },
  ) => {
    const slideId = item._key ?? `${item.alt}-${idx}`;
    const targetSlideIdx = slides.findIndex((s) => s.id === slideId);
    const canOpen = targetSlideIdx >= 0;

    if (!canOpen) {
      return (
        <SanityImage
          image={item.image}
          alt={item.alt}
          caption={item.caption}
          aspectRatio={options.aspectRatio}
          fitMode={options.fitMode}
          tone={tone}
          sizes={options.sizes}
        />
      );
    }

    return (
      <button
        type="button"
        onClick={() => setActiveIndex(targetSlideIdx)}
        aria-label={`Inspect ${item.caption ?? item.alt} in lightbox`}
        className="group relative block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
      >
        <div className="relative overflow-hidden rounded-[var(--radius-frame)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1">
          <SanityImage
            image={item.image}
            alt={item.alt}
            caption={item.caption}
            aspectRatio={options.aspectRatio}
            fitMode={options.fitMode}
            tone={tone}
            sizes={options.sizes}
          />
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-3 right-3 inline-flex h-8 w-8 translate-y-1 items-center justify-center rounded-[var(--radius-pill)] border opacity-0 shadow-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 ${
              isDark
                ? "border-white/25 bg-[#08080a]/85 text-white"
                : "border-black/15 bg-[#f3f2ee]/92 text-[var(--color-ink)]"
            }`}
          >
            <ArrowsOutSimple size={14} weight="regular" />
          </span>
        </div>
      </button>
    );
  };

  // Full-width stack for wide diagrams, case-study sheets, or single images
  if (
    layout === "diagram" ||
    layout === "stack" ||
    (images.length === 1 && layout !== "gallery-phone")
  ) {
    return (
      <>
        <div className="space-y-10">
          {images.map((item, idx) => (
            <ImageReveal key={item._key ?? `${item.alt}-${idx}`} delay={idx * 60}>
              {renderTrigger(item, idx, {
                aspectRatio: layout === "diagram" ? "auto" : (item.aspectRatio ?? "auto"),
                fitMode: layout === "diagram" ? "contain" : (item.fitMode ?? "contain"),
                sizes: "(max-width: 1400px) 95vw, 1320px",
              })}
            </ImageReveal>
          ))}
        </div>
        <LightboxViewer
          slides={slides}
          activeIndex={activeIndex}
          onClose={handleClose}
          onChangeIndex={setActiveIndex}
        />
      </>
    );
  }

  if (layout === "gallery-phone" && images.length > 1) {
    return (
      <>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((item, idx) => (
            <ImageReveal key={item._key ?? `${item.alt}-${idx}`} delay={(idx % 3) * 70}>
              <div className="space-y-2.5">
                {item.screenCategory ? (
                  <p
                    className={`font-mono text-[11px] tracking-[0.1em] uppercase ${
                      isDark
                        ? "text-[var(--color-accent-on-dark)]"
                        : "text-[var(--color-accent-on-light)]"
                    }`}
                  >
                    {item.screenCategory}
                  </p>
                ) : null}
                {renderTrigger(item, idx, {
                  aspectRatio: item.aspectRatio ?? "phone",
                  fitMode: item.fitMode ?? "contain",
                  sizes: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px",
                })}
              </div>
            </ImageReveal>
          ))}
        </div>
        <LightboxViewer
          slides={slides}
          activeIndex={activeIndex}
          onClose={handleClose}
          onChangeIndex={setActiveIndex}
        />
      </>
    );
  }

  if (layout === "gallery-phone" && images.length === 1) {
    const item = images[0]!;
    return (
      <>
        <ImageReveal>
          {renderTrigger(item, 0, {
            aspectRatio: item.aspectRatio ?? "auto",
            fitMode: item.fitMode ?? "contain",
            sizes: "(max-width: 1400px) 95vw, 1320px",
          })}
        </ImageReveal>
        <LightboxViewer
          slides={slides}
          activeIndex={activeIndex}
          onClose={handleClose}
          onChangeIndex={setActiveIndex}
        />
      </>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {images.map((item, idx) => (
          <ImageReveal key={item._key ?? `${item.alt}-${idx}`} delay={(idx % 2) * 70}>
            {renderTrigger(item, idx, {
              aspectRatio: item.aspectRatio ?? "auto",
              fitMode: item.fitMode ?? "contain",
              sizes: "(max-width: 768px) 100vw, (max-width: 1400px) 48vw, 640px",
            })}
          </ImageReveal>
        ))}
      </div>
      <LightboxViewer
        slides={slides}
        activeIndex={activeIndex}
        onClose={handleClose}
        onChangeIndex={setActiveIndex}
      />
    </>
  );
}
