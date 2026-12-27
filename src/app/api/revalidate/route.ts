import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { isValidSlug } from "@/sanity/lib/fetchers";

type WebhookPayload = {
  _type?: string;
  slug?: { current?: string } | string;
};

/**
 * Secure HMAC-verified Sanity webhook endpoint for instant on-demand cache invalidation.
 * Requires SANITY_REVALIDATE_SECRET (server-only) and exposes zero write operations.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;

  if (!secret) {
    return NextResponse.json(
      { ok: false, message: "SANITY_REVALIDATE_SECRET is not configured." },
      { status: 500 },
    );
  }

  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(req, secret);

    if (!isValidSignature) {
      return NextResponse.json(
        { ok: false, message: "Invalid webhook signature." },
        { status: 401 },
      );
    }

    if (!body?._type) {
      return NextResponse.json(
        { ok: false, message: "Missing document _type in payload." },
        { status: 400 },
      );
    }

    const rawSlug = typeof body.slug === "string" ? body.slug : body.slug?.current;
    const slug = rawSlug && isValidSlug(rawSlug) ? rawSlug : null;

    if (body._type === "project") {
      revalidateTag("project", "max");
      revalidatePath("/");
      revalidatePath("/projects");
      if (slug) {
        revalidateTag(`project:${slug}`, "max");
        revalidatePath(`/projects/${slug}`);
        revalidatePath(`/case-studies/${slug}`);
      }
      return NextResponse.json({ ok: true, revalidated: "project", slug });
    }

    if (body._type === "caseStudy") {
      revalidateTag("caseStudy", "max");
      revalidatePath("/");
      revalidatePath("/projects");
      if (slug) {
        revalidateTag(`caseStudy:${slug}`, "max");
        revalidatePath(`/case-studies/${slug}`);
        revalidatePath(`/projects/${slug}`);
      }
      return NextResponse.json({ ok: true, revalidated: "caseStudy", slug });
    }

    return NextResponse.json({ ok: true, ignored: body._type });
  } catch (error) {
    console.error("Sanity revalidation webhook error:", error);
    return NextResponse.json(
      { ok: false, message: "Failed to process webhook payload." },
      { status: 500 },
    );
  }
}
