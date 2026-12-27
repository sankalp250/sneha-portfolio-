export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-10-01";

export const dataset =
  process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export const projectId =
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "";

/**
 * Sanity project IDs contain lowercase alphanumeric characters and hyphens.
 * Treating blank/placeholder values as unconfigured lets `next build` succeed
 * safely before credentials are added without shipping a hardcoded project fallback.
 */
export const isSanityConfigured = Boolean(
  projectId && /^[a-z0-9-]+$/.test(projectId),
);
