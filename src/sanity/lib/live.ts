import { defineLive } from "next-sanity/live";
import { client } from "@/sanity/lib/client";

const readToken = process.env.SANITY_API_READ_TOKEN;

/**
 * Configures Next-Sanity Live Content API for published content.
 *
 * Security notes:
 * - `browserToken` is explicitly disabled (`false`) so SANITY_API_READ_TOKEN
 *   is never serialized or exposed to browser code.
 * - `serverToken` is only supplied server-side when configured (required for
 *   private datasets or future Draft Mode previews).
 * - Public datasets serve published content without needing a browser token.
 */
const live = client
  ? defineLive({
      client,
      serverToken: readToken || false,
      browserToken: false,
    })
  : null;

export const sanityFetch = live?.sanityFetch ?? null;
export const SanityLive = live?.SanityLive ?? null;
