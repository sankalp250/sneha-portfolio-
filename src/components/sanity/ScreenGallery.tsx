import { ImageReveal } from "@/components/motion/ImageReveal";
import { SanityImage } from "@/components/sanity/SanityImage";
import type { GalleryLayoutVariant, SanityShowcaseImage } from "@/sanity/types";

type ScreenGalleryProps = {
  images: SanityShowcaseImage[];
  layout?: GalleryLayoutVariant;
  tone?: "light" | "dark";
};

/**
 * Aspect-ratio-aware gallery supporting tall mobile UI screens without cropping,
 * two-column grids, stacked editorial sequences, and full-width UX diagrams.
 */
export function ScreenGallery({
  images,
  layout = "grid-2",
  tone = "light",
}: ScreenGalleryProps) {
  if (!images || images.length === 0) return null;

  // Render a single wide/diagram image cleanly at full width instead of squishing into a multi-column track.
  if (layout === "diagram" || layout === "stack" || (images.length === 1 && layout !== "gallery-phone")) {
    return (
      <div className="space-y-10">
        {images.map((item, idx) => (
          <ImageReveal key={item._key ?? `${item.alt}-${idx}`} delay={idx * 60}>
            <SanityImage
              image={item.image}
              alt={item.alt}
              caption={item.caption}
              aspectRatio={layout === "diagram" ? "auto" : (item.aspectRatio ?? "auto")}
              fitMode={layout === "diagram" ? "contain" : (item.fitMode ?? "contain")}
              tone={tone}
              sizes="(max-width: 1400px) 95vw, 1320px"
            />
          </ImageReveal>
        ))}
      </div>
    );
  }

  if (layout === "gallery-phone" && images.length > 1) {
    return (
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((item, idx) => (
          <ImageReveal key={item._key ?? `${item.alt}-${idx}`} delay={(idx % 3) * 70}>
            <div className="space-y-2.5">
              {item.screenCategory ? (
                <p
                  className={`font-mono text-[11px] tracking-[0.1em] uppercase ${
                    tone === "dark"
                      ? "text-[var(--color-accent-on-dark)]"
                      : "text-[var(--color-accent-on-light)]"
                  }`}
                >
                  {item.screenCategory}
                </p>
              ) : null}
              <SanityImage
                image={item.image}
                alt={item.alt}
                caption={item.caption}
                aspectRatio={item.aspectRatio ?? "phone"}
                fitMode={item.fitMode ?? "contain"}
                tone={tone}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
              />
            </div>
          </ImageReveal>
        ))}
      </div>
    );
  }

  if (layout === "gallery-phone" && images.length === 1) {
    const item = images[0]!;
    return (
      <ImageReveal>
        <SanityImage
          image={item.image}
          alt={item.alt}
          caption={item.caption}
          aspectRatio={item.aspectRatio ?? "auto"}
          fitMode={item.fitMode ?? "contain"}
          tone={tone}
          sizes="(max-width: 1400px) 95vw, 1320px"
        />
      </ImageReveal>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
      {images.map((item, idx) => (
        <ImageReveal key={item._key ?? `${item.alt}-${idx}`} delay={(idx % 2) * 70}>
          <SanityImage
            image={item.image}
            alt={item.alt}
            caption={item.caption}
            aspectRatio={item.aspectRatio ?? "auto"}
            fitMode={item.fitMode ?? "contain"}
            tone={tone}
            sizes="(max-width: 768px) 100vw, (max-width: 1400px) 48vw, 640px"
          />
        </ImageReveal>
      ))}
    </div>
  );
}
