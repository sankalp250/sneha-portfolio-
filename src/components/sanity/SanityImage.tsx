import { SanityCdnImage } from "@/components/sanity/SanityCdnImage";
import { getSanityImageUrl } from "@/sanity/lib/image";
import type { SanityImageAssetRef, SanityImageField } from "@/sanity/types";

type SanityImageProps = {
  image: SanityImageField | null | undefined;
  alt: string;
  caption?: string;
  aspectRatio?: "auto" | "16/10" | "16/9" | "4/3" | "3/4" | "phone" | "1/1";
  fitMode?: "cover" | "contain";
  tone?: "light" | "dark";
  /** Preloads the LCP image and sets fetchPriority="high". */
  priority?: boolean;
  /** Disables lazy loading without inserting a head preload link. */
  eager?: boolean;
  sizes?: string;
  fallbackLabel?: string;
  fallbackEyebrow?: string;
  fallbackNote?: string;
  className?: string;
};

const ASPECT_CLASSES = {
  "16/10": "aspect-[16/10]",
  "16/9": "aspect-video",
  "4/3": "aspect-[4/3]",
  "3/4": "aspect-[3/4]",
  phone: "aspect-[9/19.5]",
  "1/1": "aspect-square",
} as const;

function getAssetDimensions(image: SanityImageField | null | undefined) {
  const asset = image?.asset as SanityImageAssetRef | undefined;
  return asset?.metadata?.dimensions ?? null;
}

function getAssetLqip(image: SanityImageField | null | undefined) {
  const asset = image?.asset as SanityImageAssetRef | undefined;
  return asset?.metadata?.lqip;
}

/**
 * Responsive Sanity CDN image component backed by Next.js <Image> with a direct
 * Sanity CDN loader (zero `/_next/image` server re-encoding).
 * Supports hotspot/crop, auto format negotiation, LQIP blur placeholders,
 * and `contain` fit mode so tall mobile UI screenshots never lose UI content.
 */
export function SanityImage({
  image,
  alt,
  caption,
  aspectRatio = "16/10",
  fitMode = "cover",
  tone = "light",
  priority = false,
  eager = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 75vw, 1200px",
  fallbackLabel,
  fallbackEyebrow,
  fallbackNote,
  className = "",
}: SanityImageProps) {
  const isDark = tone === "dark";
  const dimensions = getAssetDimensions(image);
  const resolvedRatio = aspectRatio || image?.aspectRatio || "16/10";
  const isAuto = resolvedRatio === "auto" || (fitMode === "contain" && !aspectRatio);
  const imageUrl = getSanityImageUrl(image);
  const lqip = getAssetLqip(image);
  const loadingProp = priority ? undefined : eager ? "eager" : "lazy";
  const fetchPriorityProp = priority ? "high" : undefined;
  const decodingProp = priority ? "sync" : "async";

  if (!imageUrl) {
    const fallbackAspect =
      resolvedRatio !== "auto" ? ASPECT_CLASSES[resolvedRatio] : "aspect-[16/10]";
    return (
      <figure className={className}>
        <div
          role="img"
          aria-label={alt}
          className={`relative flex w-full flex-col justify-between overflow-hidden rounded-[var(--radius-frame)] border p-7 md:p-10 ${fallbackAspect} ${
            isDark
              ? "border-[var(--color-ink-border)] bg-[linear-gradient(155deg,#17171b_0%,#0f0f12_100%)] text-[var(--color-paper)]"
              : "border-[var(--color-paper-border)] bg-[linear-gradient(155deg,#eceae4_0%,#e2dfd7_100%)] text-[var(--color-ink)]"
          }`}
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-0 right-0 h-px w-24 ${
              isDark ? "bg-[var(--color-accent)]/60" : "bg-[var(--color-accent)]/55"
            }`}
          />
          <div className="flex items-center justify-between gap-4">
            <span
              className={`font-mono text-[11px] tracking-[0.12em] uppercase ${
                isDark ? "text-[var(--color-ink-muted)]" : "text-[var(--color-paper-muted)]"
              }`}
            >
              {fallbackEyebrow ?? "Project Media"}
            </span>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent)]/80" />
          </div>
          <div className="max-w-lg space-y-2">
            <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
              {fallbackLabel ?? alt}
            </p>
            <p
              className={`text-sm leading-relaxed ${
                isDark ? "text-[var(--color-ink-muted)]" : "text-[var(--color-paper-muted)]"
              }`}
            >
              {fallbackNote ?? "Upload image in Sanity Studio to display it here."}
            </p>
          </div>
          <div className={`h-px w-full ${isDark ? "bg-white/10" : "bg-black/10"}`} />
        </div>
      </figure>
    );
  }

  const frameBorder = isDark
    ? "border-[var(--color-ink-border)] bg-[var(--color-ink-elevated)]"
    : "border-[var(--color-paper-border)] bg-[var(--color-paper-elevated)]";

  if (isAuto && dimensions) {
    return (
      <figure className={className}>
        <div className={`overflow-hidden rounded-[var(--radius-frame)] border ${frameBorder}`}>
          <SanityCdnImage
            src={imageUrl}
            alt={alt}
            width={dimensions.width}
            height={dimensions.height}
            preload={priority}
            loading={loadingProp}
            fetchPriority={fetchPriorityProp}
            decoding={decodingProp}
            sizes={sizes}
            placeholder={lqip ? "blur" : "empty"}
            blurDataURL={lqip}
            className="h-auto w-full object-contain"
          />
        </div>
        {caption ? (
          <figcaption
            className={`mt-3 text-sm leading-relaxed ${
              isDark ? "text-[var(--color-ink-muted)]" : "text-[var(--color-paper-muted)]"
            }`}
          >
            {caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  const aspectClass =
    resolvedRatio === "auto" ? "aspect-[16/10]" : ASPECT_CLASSES[resolvedRatio];
  const hotspotStyle =
    image?.hotspot && fitMode === "cover"
      ? {
          objectPosition: `${Math.round(image.hotspot.x * 100)}% ${Math.round(
            image.hotspot.y * 100,
          )}%`,
        }
      : undefined;

  return (
    <figure className={className}>
      <div
        className={`relative w-full overflow-hidden rounded-[var(--radius-frame)] border ${aspectClass} ${frameBorder} ${
          fitMode === "contain" ? "p-3 md:p-4" : ""
        }`}
      >
        <SanityCdnImage
          src={imageUrl}
          alt={alt}
          fill
          preload={priority}
          loading={loadingProp}
          fetchPriority={fetchPriorityProp}
          decoding={decodingProp}
          sizes={sizes}
          placeholder={lqip ? "blur" : "empty"}
          blurDataURL={lqip}
          className={fitMode === "contain" ? "object-contain" : "object-cover"}
          style={hotspotStyle}
        />
      </div>
      {caption ? (
        <figcaption
          className={`mt-3 text-sm leading-relaxed ${
            isDark ? "text-[var(--color-ink-muted)]" : "text-[var(--color-paper-muted)]"
          }`}
        >
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
