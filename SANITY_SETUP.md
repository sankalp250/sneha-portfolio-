# Sanity CMS Setup Checklist

Follow these steps once to connect your live Sanity project, migrate Taskly & Auren, and enable zero-redeploy publishing on Vercel.

---

## 1. Create Your Sanity Project
1. Go to [https://www.sanity.io/manage](https://www.sanity.io/manage) and sign in.
2. Click **Create new project** (Free plan is sufficient for a portfolio).
3. Name it (e.g. `Sneha Portfolio`) and choose dataset **`production`** (public dataset — never store private/confidential data in published docs).
4. Copy your **Project ID** from **Settings**.

## 2. Configure Local Environment Variables
Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in:
- `NEXT_PUBLIC_SANITY_PROJECT_ID` — your Sanity Project ID
- `NEXT_PUBLIC_SANITY_DATASET` — `production`
- `NEXT_PUBLIC_SANITY_API_VERSION` — `2025-10-01`
- `SANITY_API_READ_TOKEN` — *(optional, server-only)* Viewer token from **API → Tokens** for Live Content API / Draft Mode
- `SANITY_REVALIDATE_SECRET` — strong random secret (e.g. `openssl rand -hex 32`)
- `SANITY_API_WRITE_TOKEN` — *(CLI/seed only, never `NEXT_PUBLIC_`)* Editor token used solely when running `scripts/seed-sanity.ts`

## 3. Configure CORS Origins
In Sanity Manage → **API → CORS origins**, add:
- `http://localhost:3000` (with **Allow credentials** checked)
- `https://<your-vercel-domain>.vercel.app` (with **Allow credentials** checked)
- Any custom domain you attach later

## 4. Seed Taskly & Auren (One-Time Migration)
Run the idempotent migration script to import verified Taskly & Auren content and Figma Design URLs:

```bash
node --env-file=.env.local --experimental-strip-types scripts/seed-sanity.ts
```

*(You can safely re-run it; `createOrReplace` keeps IDs stable and avoids duplicates.)*

## 5. Open Embedded Studio & Create Admin Access
1. Run `npm run dev`.
2. Visit **`http://localhost:3000/studio`**.
3. Sign in with your Sanity account (the project creator is automatically the first **Administrator**; invite additional editors under **Members** in Sanity Manage).
4. Drag and drop your screenshots straight into **Showcase Images**, **Design System Images**, and **Case Study Sections** — then click **Publish**.

## 6. Live Updates & Optional Webhook
- **Primary (Automatic):** `next-sanity` `defineLive()` + `<SanityLive />` automatically reflects published/unpublished changes on public routes (`/`, `/projects`, `/projects/[slug]`, `/case-studies/[slug]`) with **no webhook required**. `<SanityLive />` is intentionally excluded from `/studio`.
- **Optional Webhook (for instant crawler/edge invalidation without waiting for a live browser session):**
  In Sanity Manage → **API → Webhooks**, create a webhook:
  - **URL:** `https://<your-vercel-domain>.vercel.app/api/revalidate`
  - **Dataset:** `production`
  - **Trigger on:** Create, Update, Delete
  - **Filter:** `_type in ["project", "caseStudy"]`
  - **Projection:** `{_type, "slug": slug.current}`
  - **HTTP method:** `POST`
  - **Secret:** exact same value as `SANITY_REVALIDATE_SECRET`

## 7. Connect Vercel
Add all environment variables from `.env.local` in **Vercel → Project Settings → Environment Variables** (omit `SANITY_API_WRITE_TOKEN` from Vercel unless needed by a future server-side importer). Redeploy once.

Afterward, **creating, editing, publishing, or unpublishing any project or case study updates your live site immediately with zero code changes and zero redeploys**.
