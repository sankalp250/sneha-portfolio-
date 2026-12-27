import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";

/**
 * Public read-only Sanity client using the Sanity CDN.
 * Returns null-safe config when unconfigured so builds pass cleanly prior to credential setup.
 */
export const client = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: true,
      perspective: "published",
    })
  : null;
