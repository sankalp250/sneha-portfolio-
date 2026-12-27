import { cache } from "react";
import { isSanityConfigured } from "@/sanity/env";
import { sanityFetch } from "@/sanity/lib/live";
import {
  ALL_PROJECTS_QUERY,
  CASE_STUDY_BY_SLUG_QUERY,
  FEATURED_PROJECTS_QUERY,
  PROJECT_BY_SLUG_QUERY,
} from "@/sanity/lib/queries";
import type {
  SanityCaseStudyDetail,
  SanityProjectDetail,
  SanityProjectSummary,
} from "@/sanity/types";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidSlug(slug: string): boolean {
  return Boolean(slug && slug.length <= 96 && SLUG_PATTERN.test(slug));
}

export const getFeaturedProjects = cache(async (): Promise<SanityProjectSummary[]> => {
  if (!isSanityConfigured || !sanityFetch) return [];
  const { data } = await sanityFetch({
    query: FEATURED_PROJECTS_QUERY,
    tags: ["project"],
  });
  return (data as SanityProjectSummary[]) ?? [];
});

export const getAllPublishedProjects = cache(async (): Promise<SanityProjectSummary[]> => {
  if (!isSanityConfigured || !sanityFetch) return [];
  const { data } = await sanityFetch({
    query: ALL_PROJECTS_QUERY,
    tags: ["project"],
  });
  return (data as SanityProjectSummary[]) ?? [];
});

export const getPublishedProjectBySlug = cache(
  async (slug: string): Promise<SanityProjectDetail | null> => {
    if (!isSanityConfigured || !sanityFetch || !isValidSlug(slug)) return null;
    const { data } = await sanityFetch({
      query: PROJECT_BY_SLUG_QUERY,
      params: { slug },
      tags: ["project", `project:${slug}`, "caseStudy"],
    });
    return (data as SanityProjectDetail | null) ?? null;
  },
);

export const getPublishedCaseStudyBySlug = cache(
  async (slug: string): Promise<SanityCaseStudyDetail | null> => {
    if (!isSanityConfigured || !sanityFetch || !isValidSlug(slug)) return null;
    const { data } = await sanityFetch({
      query: CASE_STUDY_BY_SLUG_QUERY,
      params: { slug },
      tags: ["caseStudy", `caseStudy:${slug}`, "project"],
    });
    return (data as SanityCaseStudyDetail | null) ?? null;
  },
);
