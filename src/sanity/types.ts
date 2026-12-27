import type { PortableTextBlock } from "@portabletext/react";

export type SanityImageAssetRef = {
  _id?: string;
  url?: string;
  metadata?: {
    lqip?: string;
    dimensions?: {
      width: number;
      height: number;
      aspectRatio: number;
    };
  };
};

export type SanityImageField = {
  _type?: "image";
  asset?: SanityImageAssetRef | { _ref: string; _type: "reference" };
  hotspot?: { x: number; y: number; height: number; width: number };
  crop?: { top: number; bottom: number; left: number; right: number };
  alt?: string;
  caption?: string;
  aspectRatio?: "auto" | "16/10" | "16/9" | "4/3" | "3/4" | "phone" | "1/1";
};

export type SanityShowcaseImage = {
  _key?: string;
  image: SanityImageField;
  alt: string;
  caption?: string;
  screenCategory?: string;
  aspectRatio?: "auto" | "16/10" | "16/9" | "4/3" | "3/4" | "phone" | "1/1";
  fitMode?: "cover" | "contain";
  displayOrder?: number;
};

export type SanityDesignSystemToken = {
  _key?: string;
  group: "Color" | "Typography" | "Spacing" | "Elevation";
  name: string;
  valueNote: string;
};

export type SanityShowcaseHighlight = {
  _key?: string;
  heading: string;
  description: string;
};

export type GalleryLayoutVariant = "stack" | "grid-2" | "gallery-phone" | "diagram";

export type SanityProjectSummary = {
  _id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  year?: string;
  formatLabel?: string;
  accentTone?: "light" | "dark";
  featured?: boolean;
  displayOrder?: number;
  coverImage?: SanityImageField | null;
  figmaDesignUrl?: string | null;
  caseStudySlug?: string | null;
};

export type SanityProjectDetail = SanityProjectSummary & {
  roleLabel?: string;
  platformLabel?: string;
  publicationStatus?: "published" | "draft";
  showcaseGalleryLayout?: GalleryLayoutVariant;
  showcaseHighlights?: SanityShowcaseHighlight[];
  showcaseImages?: SanityShowcaseImage[];
  designSystemImages?: SanityShowcaseImage[];
  designSystemTokens?: SanityDesignSystemToken[];
  caseStudyTitle?: string | null;
};

export type SanityCaseStudySection = {
  _key: string;
  sectionType: string;
  title: string;
  anchorId: string;
  framingNote?: string;
  body?: PortableTextBlock[];
  layoutVariant?: GalleryLayoutVariant;
  images?: SanityShowcaseImage[];
};

export type SanityCaseStudyDetail = {
  _id: string;
  title: string;
  slug: string;
  introduction: string;
  publicationStatus?: "published" | "draft";
  metadata?: { _key?: string; label: string; value: string }[];
  heroImage?: SanityImageField | null;
  sections?: SanityCaseStudySection[];
  project?: {
    title: string;
    slug: string;
    figmaDesignUrl?: string | null;
  } | null;
};
