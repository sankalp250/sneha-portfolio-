"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

const SANITY_CDN_ORIGIN = "https://cdn.sanity.io";

function sanityCdnLoader({ src, width, quality }: ImageLoaderProps): string {
  try {
    const url = new URL(src);
    if (url.origin === SANITY_CDN_ORIGIN) {
      url.searchParams.set("w", String(width));
      url.searchParams.set("q", String(quality ?? 78));
      url.searchParams.set("auto", "format");
      url.searchParams.set("fit", "max");
      return url.toString();
    }
  } catch {
    // Fall back to the original src if it cannot be parsed as an absolute URL.
  }

  return src;
}

export type SanityCdnImageProps = Omit<ImageProps, "loader">;

/**
 * Direct Sanity CDN image wrapper backed by Next.js <Image>.
 * Bypasses `/_next/image` server-side re-encoding so browsers receive AVIF/WebP
 * directly from Sanity's edge CDN with full responsive `srcSet`, `sizes`, LQIP,
 * and `fit=max` (never upscaling past source resolution).
 */
export function SanityCdnImage({ alt, quality = 78, ...props }: SanityCdnImageProps) {
  return <Image alt={alt} loader={sanityCdnLoader} quality={quality} {...props} />;
}
