"use client";

import { useCallback, useMemo, useState } from "react";
import { ArrowsOutSimple } from "@phosphor-icons/react";
import { LightboxViewer, type LightboxSlide } from "@/components/motion/LightboxViewer";
import { SanityImage } from "@/components/sanity/SanityImage";
import { getSanityImageUrl } from "@/sanity/lib/image";
import type { SanityImageAssetRef, SanityImageField } from "@/sanity/types";

type InteractiveSanityImageProps = {
  image: SanityImageField | null | undefined;
  alt: string;
  caption?: string;
  aspectRatio?: "auto" | "16/10" | "16/9" | "4/3" | "3/4" | "phone" | "1/1";
  fitMode?: "cover" | "contain";
  tone?: "light" | "dark";
  priority?: boolean;
  sizes?: string;
  fallbackLabel?: string;
  fallbackEyebrow?: string;
  fallbackNote?: string;
  className?: string;
};

/**
 * Click-to-zoom wrapper around SanityImage for hero covers on Project Showcase
 * and Case Study pages. Falls back gracefully to non-clickable empty state when
 * no asset URL exists.
 */
export function InteractiveSanityImage(props: InteractiveSanityImageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const slides: LightboxSlide[] = useMemo(() => {
    const src = getSanityImageUrl(props.image);
    if (!src) return [];
    const asset = props.image?.asset as SanityImageAssetRef | undefined;
    return [
      {
        id: props.alt,
        src,
        alt: props.alt,
        caption: props.caption ?? props.alt,
        lqip: asset?.metadata?.lqip,
        width: asset?.metadata?.dimensions?.width,
        height: asset?.metadata?.dimensions?.height,
      },
    ];
  }, [props.image, props.alt, props.caption]);

  const handleClose = useCallback(() => setOpenIndex(null), []);

  if (slides.length === 0) {
    return <SanityImage {...props} />;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenIndex(0)}
        aria-label={`Inspect ${props.caption ?? props.alt} in lightbox`}
        className="group relative block w-full cursor-zoom-in text-left focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
      >
        <SanityImage {...props} />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-4 right-4 inline-flex h-9 w-9 translate-y-1 items-center justify-center rounded-[var(--radius-pill)] border opacity-0 shadow-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 ${
            props.tone === "dark"
              ? "border-white/25 bg-[#08080a]/85 text-white"
              : "border-black/15 bg-[#f3f2ee]/92 text-[var(--color-ink)]"
          }`}
        >
          <ArrowsOutSimple size={15} weight="regular" />
        </span>
      </button>

      <LightboxViewer
        slides={slides}
        activeIndex={openIndex}
        onClose={handleClose}
        onChangeIndex={setOpenIndex}
      />
    </>
  );
}
