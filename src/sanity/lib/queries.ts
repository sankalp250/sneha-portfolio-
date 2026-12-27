import { defineQuery } from "next-sanity";

const IMAGE_PROJECTION = `{
  asset->{
    _id,
    url,
    metadata {
      lqip,
      dimensions { width, height, aspectRatio }
    }
  },
  hotspot,
  crop,
  alt,
  caption,
  aspectRatio
}`;

const SHOWCASE_IMAGE_PROJECTION = `{
  _key,
  image ${IMAGE_PROJECTION},
  alt,
  caption,
  screenCategory,
  aspectRatio,
  fitMode,
  displayOrder
}`;

/*
 * Visibility rule:
 * - Client is locked to `perspective: "published"`, so Sanity native drafts
 *   (`drafts.*`) and unpublished documents are NEVER returned publicly.
 * - `(!defined(publicationStatus) || publicationStatus != "draft")` ensures
 *   documents published via Sanity's native Publish action appear immediately
 *   even if created/imported without setting the optional custom toggle,
 *   while still honoring an explicit "draft" override.
 */
const PUBLISHED_FILTER = `(!defined(publicationStatus) || publicationStatus != "draft")`;

export const FEATURED_PROJECTS_QUERY = defineQuery(/* groq */ `
  *[
    _type == "project" &&
    defined(slug.current) &&
    featured == true &&
    ${PUBLISHED_FILTER}
  ] | order(displayOrder asc, _createdAt asc) {
    _id,
    title,
    "slug": slug.current,
    category,
    shortDescription,
    fullDescription,
    year,
    formatLabel,
    accentTone,
    featured,
    displayOrder,
    coverImage ${IMAGE_PROJECTION},
    figmaDesignUrl,
    "caseStudySlug": select(
      !defined(caseStudy->publicationStatus) || caseStudy->publicationStatus != "draft" => caseStudy->slug.current,
      null
    )
  }
`);

export const ALL_PROJECTS_QUERY = defineQuery(/* groq */ `
  *[
    _type == "project" &&
    defined(slug.current) &&
    ${PUBLISHED_FILTER}
  ] | order(displayOrder asc, _createdAt asc) {
    _id,
    title,
    "slug": slug.current,
    category,
    shortDescription,
    fullDescription,
    year,
    formatLabel,
    accentTone,
    featured,
    displayOrder,
    coverImage ${IMAGE_PROJECTION},
    figmaDesignUrl,
    "caseStudySlug": select(
      !defined(caseStudy->publicationStatus) || caseStudy->publicationStatus != "draft" => caseStudy->slug.current,
      null
    )
  }
`);

export const PROJECT_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[
    _type == "project" &&
    slug.current == $slug &&
    ${PUBLISHED_FILTER}
  ][0] {
    _id,
    title,
    "slug": slug.current,
    category,
    shortDescription,
    fullDescription,
    year,
    roleLabel,
    platformLabel,
    formatLabel,
    accentTone,
    featured,
    displayOrder,
    publicationStatus,
    coverImage ${IMAGE_PROJECTION},
    showcaseGalleryLayout,
    showcaseHighlights[] {
      _key,
      heading,
      description
    },
    showcaseImages[] | order(displayOrder asc) ${SHOWCASE_IMAGE_PROJECTION},
    designSystemImages[] | order(displayOrder asc) ${SHOWCASE_IMAGE_PROJECTION},
    designSystemTokens[] {
      _key,
      group,
      name,
      valueNote
    },
    figmaDesignUrl,
    "caseStudySlug": select(
      !defined(caseStudy->publicationStatus) || caseStudy->publicationStatus != "draft" => caseStudy->slug.current,
      null
    ),
    "caseStudyTitle": select(
      !defined(caseStudy->publicationStatus) || caseStudy->publicationStatus != "draft" => caseStudy->title,
      null
    )
  }
`);

export const CASE_STUDY_BY_SLUG_QUERY = defineQuery(/* groq */ `
  *[
    _type == "caseStudy" &&
    slug.current == $slug &&
    ${PUBLISHED_FILTER}
  ][0] {
    _id,
    title,
    "slug": slug.current,
    introduction,
    publicationStatus,
    metadata[] {
      _key,
      label,
      value
    },
    heroImage ${IMAGE_PROJECTION},
    sections[] {
      _key,
      sectionType,
      title,
      anchorId,
      framingNote,
      body[] {
        ...,
        _type == "image" => {
          ...,
          asset->{
            _id,
            url,
            metadata {
              lqip,
              dimensions { width, height, aspectRatio }
            }
          }
        }
      },
      layoutVariant,
      images[] | order(displayOrder asc) ${SHOWCASE_IMAGE_PROJECTION}
    },
    "project": select(
      !defined(project->publicationStatus) || project->publicationStatus != "draft" => project->{
        title,
        "slug": slug.current,
        figmaDesignUrl
      },
      null
    )
  }
`);
