import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, isSanityConfigured, projectId } from "@/sanity/env";
import type { SanityImageField } from "@/sanity/types";

const builder = isSanityConfigured
  ? createImageUrlBuilder({ projectId, dataset })
  : null;

export function urlFor(source: SanityImageField | null | undefined) {
  if (!builder || !source?.asset) return null;
  return builder.image(source);
}

export function getSanityImageUrl(
  source: SanityImageField | null | undefined,
  options?: { width?: number; height?: number; quality?: number },
): string | null {
  const imageBuilder = urlFor(source);
  if (!imageBuilder) return null;

  let chain = imageBuilder.auto("format");
  if (options?.width) chain = chain.width(options.width);
  if (options?.height) chain = chain.height(options.height);
  if (options?.quality) chain = chain.quality(options.quality);

  return chain.url();
}
