import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/react";
import { SanityImage } from "@/components/sanity/SanityImage";
import type { SanityImageField } from "@/sanity/types";

const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="max-w-[65ch] text-base leading-relaxed text-[var(--color-ink)]">
        {children}
      </p>
    ),
    h3: ({ children }) => (
      <h3 className="max-w-[60ch] pt-4 font-[family-name:var(--font-display)] text-2xl font-medium tracking-tight text-[var(--color-ink)]">
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4 className="max-w-[60ch] pt-3 font-[family-name:var(--font-display)] text-lg font-medium text-[var(--color-ink)]">
        {children}
      </h4>
    ),
    blockquote: ({ children }) => (
      <blockquote className="max-w-[62ch] border-l-2 border-[var(--color-accent)] pl-5 text-lg italic leading-relaxed text-[var(--color-paper-muted)]">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }) => (
      <ul className="max-w-[65ch] list-disc space-y-2 pl-6 text-base leading-relaxed text-[var(--color-ink)]">
        {children}
      </ul>
    ),
    number: ({ children }) => (
      <ol className="max-w-[65ch] list-decimal space-y-2 pl-6 text-base leading-relaxed text-[var(--color-ink)]">
        {children}
      </ol>
    ),
  },
  marks: {
    strong: ({ children }) => <strong className="font-semibold text-[var(--color-ink)]">{children}</strong>,
    em: ({ children }) => <em className="italic">{children}</em>,
    code: ({ children }) => (
      <code className="rounded-[var(--radius-frame)] bg-[var(--color-paper-elevated)] px-1.5 py-0.5 font-mono text-sm">
        {children}
      </code>
    ),
    link: ({ children, value }) => {
      const href = typeof value?.href === "string" ? value.href : "#";
      const isExternal = href.startsWith("http");
      return (
        <a
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="underline decoration-[var(--color-accent)] underline-offset-4 transition-colors hover:text-[var(--color-accent-on-light)]"
        >
          {children}
        </a>
      );
    },
  },
  types: {
    image: ({ value }) => {
      const imageValue = value as SanityImageField & { fitMode?: "cover" | "contain" };
      if (!imageValue?.asset) return null;
      return (
        <div className="my-6">
          <SanityImage
            image={imageValue}
            alt={imageValue.alt ?? "Case study visual"}
            caption={imageValue.caption}
            aspectRatio="auto"
            fitMode={imageValue.fitMode ?? "contain"}
            tone="light"
          />
        </div>
      );
    },
  },
};

type RichTextProps = {
  value: PortableTextBlock[] | undefined;
};

export function RichText({ value }: RichTextProps) {
  if (!value || value.length === 0) return null;
  return (
    <div className="space-y-4">
      <PortableText value={value} components={portableTextComponents} />
    </div>
  );
}
