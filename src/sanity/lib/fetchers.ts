import { cache } from "react";
import { isSanityConfigured } from "@/sanity/env";
import { client } from "@/sanity/lib/client";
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
const IS_DEV = process.env.NODE_ENV === "development";

export function isValidSlug(slug: string): boolean {
  return Boolean(slug && slug.length <= 96 && SLUG_PATTERN.test(slug));
}

/**
 * Fetches published Sanity data with reliable freshness:
 * - In development: bypasses Next.js `.next/dev/cache/fetch-cache` (`no-store`)
 *   and reads directly from the API so newly uploaded assets appear immediately
 *   without stale empty-state caches surviving across CLI uploads or restarts.
 * - In production: serves fast ISR-cached responses via Sanity's edge CDN with
 *   a 30s revalidate window plus tagged invalidation for `/api/revalidate`
 *   (avoiding `defineLive`'s hardcoded 1-year `revalidate: false` trap when no
 *   browser tab is open during updates or bulk imports).
 */
async function fetchSanity<T>(
  query: string,
  params: Record<string, unknown>,
  tags: string[],
): Promise<T | null> {
  if (!isSanityConfigured || !client) return null;

  if (IS_DEV) {
    return client.fetch<T>(query, params, {
      perspective: "published",
      useCdn: false,
      cache: "no-store",
    });
  }

  return client.fetch<T>(query, params, {
    perspective: "published",
    useCdn: true,
    next: { revalidate: 30, tags },
  });
}

export const getFeaturedProjects = cache(async (): Promise<SanityProjectSummary[]> => {
  const data = await fetchSanity<SanityProjectSummary[]>(
    FEATURED_PROJECTS_QUERY,
    {},
    ["project"],
  );
  return data ?? [];
});

export const getAllPublishedProjects = cache(async (): Promise<SanityProjectSummary[]> => {
  const data = await fetchSanity<SanityProjectSummary[]>(
    ALL_PROJECTS_QUERY,
    {},
    ["project"],
  );
  return data ?? [];
});

export const getPublishedProjectBySlug = cache(
  async (slug: string): Promise<SanityProjectDetail | null> => {
    if (!isValidSlug(slug)) return null;
    const data = await fetchSanity<SanityProjectDetail | null>(
      PROJECT_BY_SLUG_QUERY,
      { slug },
      ["project", `project:${slug}`, "caseStudy"],
    );
    return data ?? null;
  },
);

export const getPublishedCaseStudyBySlug = cache(
  async (slug: string): Promise<SanityCaseStudyDetail | null> => {
    if (!isValidSlug(slug)) return null;
    const data = await fetchSanity<SanityCaseStudyDetail | null>(
      CASE_STUDY_BY_SLUG_QUERY,
      { slug },
      ["caseStudy", `caseStudy:${slug}`, "project"],
    );
    return data ?? null;
  },
);
