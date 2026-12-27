# Sneha Chakraborty — UI/UX Designer Portfolio

A CMS-driven UI/UX designer portfolio built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Anime.js v5**, and **Sanity CMS**.

New projects and case studies can be created, updated, illustrated, published, and unpublished **without modifying React code or redeploying Vercel**.

---

## 1. Live Architecture Overview

| Layer | Technology | Purpose |
| --- | --- | --- |
| Framework | Next.js `16.5.3` (App Router, Turbopack) | Server Components by default, dynamic `[slug]` routing |
| UI Runtime | React `19.3.1` + TypeScript `5.7` | Strict type safety across components and CMS queries |
| Styling | Tailwind CSS `4.3.5` (`@theme inline`) | Warm editorial palette (`#f3f2ee` paper, `#111113` ink, `#0b0b0c` manifesto bands, `#e84824` accent) |
| Motion | Anime.js `5.1.0` | Coordinated hero timeline, `clipPath` reveals, staggered headings, `createAnimatable()` hover parallax (no scroll hijacking) |
| Icons | `@phosphor-icons/react` | Single consistent icon family |
| CMS & CDN | Sanity `7.1` + `next-sanity` `13.6` | Embedded Studio at `/studio`, Live Content API (`defineLive`), responsive CDN images |
| Hosting | Vercel | Automatic builds from GitHub `main` |

**Design separation rule (mandatory):**
- **Project Showcase pages** (`/projects/[slug]`) present finished UI screens, cover mockups, design system sheets/notes, and the external **View Figma Design** link.
- **Case Study pages** (`/case-studies/[slug]`) tell the UX story (problem & opportunity, research, competitive analysis, persona, ideation, user flows, wireframes, design decisions, high-fidelity designs, learnings) using reusable Portable Text & gallery blocks.
- **Do not merge these two page types.**
- **Do not label Figma Design URLs as interactive prototypes** unless a separate verified prototype URL is supplied.

---

## 2. Routes

| Route | Behavior | Source |
| --- | --- | --- |
| `/` | Homepage — warm editorial hero with Sneha's real portrait, Intro, Featured Projects from Sanity, dark About manifesto (portrait not repeated), Capabilities, Contact, Footer | `src/app/page.tsx` |
| `/projects` | Index of all published Sanity projects ordered by `displayOrder` | `src/app/projects/page.tsx` |
| `/projects/[slug]` | Dynamic finished-UI showcase (`dynamicParams = true`, zero hardcoded slugs, `404` on unknown/draft slugs) | `src/app/projects/[slug]/page.tsx` |
| `/case-studies/[slug]` | Dynamic UX case study with sticky chapter menu (`dynamicParams = true`, `404` on unknown/draft slugs) | `src/app/case-studies/[slug]/page.tsx` |
| `/studio` | Embedded Sanity Studio (authenticated via Sanity account; header/footer/`<SanityLive />` hidden here) | `src/app/studio/[[...tool]]/page.tsx` |
| `/api/revalidate` | Optional HMAC-verified webhook endpoint (fails closed if `SANITY_REVALIDATE_SECRET` is unset) | `src/app/api/revalidate/route.ts` |

---

## 3. Project Folder Structure

```text
sneha-portfolio/
├── .env.example                 # Template for required/optional environment variables (no secrets)
├── .env.local                   # Local secrets (GITIGNORED — never commit!)
├── .gitignore                   # Excludes .env*, *.zip, imports/* binaries, sneha.jpeg, node_modules, .next
├── sanity.config.ts             # Embedded Studio configuration (/studio)
├── sanity.cli.ts                # Sanity CLI project/dataset config
├── SANITY_SETUP.md              # One-time Sanity project & Vercel setup guide
├── public/
│   └── images/
│       └── sneha/
│           └── portrait.jpg     # Real studio portrait (1024×1536, used ONLY in Hero)
├── imports/                     # Local asset staging for bulk CLI importer
│   └── taskly/
│       ├── manifest.json        # Committed mapping (alt text, captions, aspect ratio, fit mode)
│       ├── cover/               # Local PNG/WebP files (GITIGNORED)
│       ├── showcase/            # Local mobile/web screen exports (GITIGNORED)
│       ├── design-system/       # Local design system & component sheets (GITIGNORED)
│       └── case-study/          # Local process/diagram exports (GITIGNORED)
├── scripts/
│   ├── seed-sanity.ts           # Non-destructive initial seed (createIfNotExists) for Taskly & Auren
│   └── import-sanity-assets.ts  # Reusable bulk Sanity image uploader & patcher
└── src/
    ├── app/                     # App Router routes & globals.css tokens
    ├── components/
    │   ├── layout/              # SiteChrome, SiteHeader, SiteFooter
    │   ├── motion/              # HeroStage, ImageReveal, TextStaggerReveal, ScrollReveal, ProjectCardHover
    │   ├── sanity/              # SanityImage, ScreenGallery, RichText, StudioClient
    │   ├── sections/            # HeroSection, IntroSection, SelectedProjectsSection, AboutSection, SkillsSection, ContactSection
    │   └── ui/                  # ButtonLink, EmailAction, ExternalFigmaLink
    ├── data/
    │   └── site.ts              # Static designer copy, nav, portrait, capabilities, contact config
    ├── lib/
    │   └── motion.ts            # Shared Anime.js v5 easing/duration tokens & reduced-motion query
    ├── sanity/
    │   ├── env.ts               # Public env parsing & isSanityConfigured guard
    │   ├── structure.ts         # Studio Desk ordering
    │   ├── types.ts             # Strict TypeScript query response types
    │   ├── lib/                 # client.ts, image.ts, live.ts, queries.ts, fetchers.ts
    │   └── schemaTypes/         # documents/ (project, caseStudy) & objects/ (showcaseImage, caseStudySection, etc.)
    └── types/
        └── portfolio.ts         # Static site config types
```

---

## 4. Environment Variables

Copy `.env.example` to `.env.local` for local development.

| Variable | Scope | Required? | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Public | **Yes** | Sanity Project ID (`fct4jams`) |
| `NEXT_PUBLIC_SANITY_DATASET` | Public | **Yes** | Dataset name (`production`) |
| `NEXT_PUBLIC_SANITY_API_VERSION` | Public | **Yes** | ISO API version (`2025-10-01`) |
| `SANITY_API_READ_TOKEN` | Server-only | Optional | Viewer token for private datasets / Draft Mode (`browserToken` is locked to `false` in `src/sanity/lib/live.ts`) |
| `SANITY_REVALIDATE_SECRET` | Server-only | Optional | HMAC secret if enabling `/api/revalidate` webhook alongside `defineLive()` |
| `SANITY_API_WRITE_TOKEN` | CLI-only | For scripts | Editor token used ONLY by `scripts/seed-sanity.ts` and `scripts/import-sanity-assets.ts` |

> **Security rules:**
> - **Never** prefix any token or secret with `NEXT_PUBLIC_`.
> - **Never** commit `.env.local` or paste tokens into chats/issues.
> - **Never** add `SANITY_API_WRITE_TOKEN` to Vercel unless a future server-side importer explicitly requires it.
> - Sanity Free plan datasets are **public** — never publish confidential data or NDAs.

---

## 5. Local Development Commands

```bash
# Install dependencies
npm install

# Run local dev server (http://localhost:3000)
npm run dev

# Code quality checks
npm run lint          # ESLint 9 flat config (next lint was removed in Next.js 16)
npm run typecheck     # TypeScript check (tsc --noEmit)
npm run build         # Production build (Turbopack)

# Validate Sanity schemas
npx sanity schema validate

# One-time non-destructive seed (safe to re-run; never overwrites existing docs)
node --env-file=.env.local --experimental-strip-types scripts/seed-sanity.ts

# Bulk image importer (preview first with --dry-run!)
npm run sanity:import-images -- --project taskly --dry-run
npm run sanity:import-images -- --project taskly
npm run sanity:import-images -- --project all --dry-run
```

> **Node version:** Tested on Node `v24.15.0` (native `--env-file` and `--experimental-strip-types`).
> **Do not run `npm audit fix --force`** — it downgrades `sanity` to v5 and `next-sanity` to v11, which breaks Next.js 16 compatibility.

---

## 6. How to Add a Brand-New Project (Zero Code Changes)

1. **Create the document in Sanity Studio:**
   - Open `/studio` (`http://localhost:3000/studio` locally or `https://<your-site>/studio` when deployed) and sign in.
   - Go to **Projects → Create**:
     - Fill in **Title**, **Slug**, **Category**, **Short Description**, **Full Description**, **Figma Design URL** (optional), **Display Order**, and toggle **Featured on Homepage** if desired.
     - Click **Publish**.
   - *(Optional)* Create a matching **Case Study** with the same slug, fill in its structured chapters, link it back to the Project (and link the Project's **Associated Case Study** field), then click **Publish**.

2. **Add images — choose either method:**
   - **Option A (Fastest in Studio):** Drag & drop your screenshots directly into **Cover Image**, **Showcase Images**, **Design System Images**, or **Case Study Sections → Images**, then click **Publish**.
   - **Option B (Bulk CLI Importer — recommended for large Figma exports):**
     1. Create `imports/<slug>/` with subfolders:
        ```text
        imports/<slug>/
        ├── cover/            # e.g. cover.png or mockup.png (ratio 4/3 or 16/10, fitMode: cover)
        ├── showcase/         # Mobile screens (~9:19.5) -> ratio "phone", fitMode "contain"
        ├── design-system/    # Color/type/component sheets -> ratio "auto", fitMode "contain"
        ├── case-study/       # Research, competitive-analysis, persona, user-flows, wireframes, etc.
        └── manifest.json     # Explicit alt text, captions, aspect ratio, fit mode, order, section mapping
        ```
     2. Preview every mapping safely (0 uploads, 0 writes):
        ```bash
        npm run sanity:import-images -- --project <slug> --dry-run
        ```
     3. Upload and attach automatically:
        ```bash
        npm run sanity:import-images -- --project <slug>
        ```

3. **Done:** Because `<SanityLive />` listens to published Sanity updates and dynamic routes export `dynamicParams = true`, the new project appears on `/`, `/projects`, `/projects/<slug>`, and `/case-studies/<slug>` with **zero React code edits and zero Vercel redeploys**.

### Bulk Importer Safety Guarantees (`scripts/import-sanity-assets.ts`)
- **Never** uses `createOrReplace` — only targeted `client.transaction()` patches touching image fields.
- Uses **one patch per array field** inside a transaction (Sanity HTTP Patch API only allows one `insert` per patch object).
- Preserves all existing titles, descriptions, Figma URLs, case-study text, and native draft/published state.
- Deduplicates uploads using Sanity's native **`sha1hash`** (re-running never uploads duplicate binaries) and deterministic `_key` values.
- Bounded upload concurrency (`3` files at a time) with `3` automatic exponential retries.
- Stops cleanly and refuses to patch a project if any manifest entry is missing or unmapped.

### Case Study Image Mapping Keys (`manifest.json`)
When `"role": "case-study"`, set `"section"` to match either the section's `anchorId` or `sectionType`:
- `problem` — Problem & Opportunity
- `research` — Research / Research & Findings
- `competitive-analysis` — Competitive Analysis
- `personas` — Persona
- `ideation` — Ideation
- `user-flows` — User Flows
- `wireframes` — Wireframes
- `design-decisions` — Design Decisions / Typography & Design Direction
- `high-fidelity-designs` — High-Fidelity Designs
- `learnings` — Learnings

See `imports/taskly/manifest.json` as a working reference example.

---

## 7. Instructions for AI Agents Working in This Repo

If you are an AI coding agent (Antigravity, Cursor, Codex, etc.) assisting Sneha in this workspace:

1. **Read `AGENTS.md` first** — this uses Next.js `16.5.3` (App Router, Turbopack, `eslint .` instead of `next lint`).
2. **Never commit secrets** — check `.env.local` exists locally only; never print tokens or add them to tracked files.
3. **Never overwrite CMS content** — always use `createIfNotExists` (for seeding) or targeted `patch` inside `client.transaction()` (for asset attachment). Never use `createOrReplace` on existing documents.
4. **Always run `--dry-run` first** before executing `npm run sanity:import-images` for real uploads, and visually inspect exported images so `alt` text and captions are factually accurate.
5. **Respect image aspect ratios:**
   - Tall mobile UI screens (`~786×1704` or `9:19.5`) → `aspectRatio: "phone"`, `fitMode: "contain"` (never crop nav bars!).
   - Wide design-system/component sheets & case-study diagrams → `aspectRatio: "auto"`, `fitMode: "contain"`.
   - Cover mockups like Taskly (`3200×2558`) → `aspectRatio: "4/3"`, `fitMode: "cover"`.
6. **Never fabricate** research findings, metrics, user quotes, client claims, awards, email addresses, or Figma prototype links.
7. **Keep the hero clean & personal:** Warm light editorial hero (`#f3f2ee`), explicit 2-line display headline (`Interfaces shaped` / `with intent.`), Sneha's real portrait (`/images/sneha/portrait.jpg`) on the right only — **do not** repeat the portrait in the dark About manifesto (`#0b0b0c`), and **do not** re-add Three.js or floating oval navigation.
8. **Run verification before finishing:** `npm run lint`, `npm run typecheck`, and `npm run build` (note: OneDrive on Windows may occasionally cause transient `EPERM` locks when deleting `.next/static/*` during back-to-back builds; wait a moment and retry once).
9. **Sanity Live behavior:** `defineLive()` in `src/sanity/lib/live.ts` keeps `browserToken: false` so `SANITY_API_READ_TOKEN` stays server-only. `<SanityLive />` is mounted inside `SiteChrome` so it runs on public routes only and **never** inside `/studio`.

---

## 8. Editing Static Site Copy (Hero, Bio, Contact, Socials)

Edit **`src/data/site.ts`**:
- **Hero headline / intro / CTAs:** `SITE_CONFIG.hero`
- **Intro section & focus strip:** `SITE_CONFIG.intro`
- **About manifesto & 3 design principles:** `SITE_CONFIG.about`
- **Capabilities & tools:** `SITE_CONFIG.skills`
- **Activate email button (`mailto:` + copy-to-clipboard):** set `SITE_CONFIG.email = "your-real-email@domain.com"`
- **Activate social profile links:** replace `href: null` with verified URLs in `SITE_CONFIG.socialLinks` *(profiles left `null` render honestly as pending labels, never fake links)*.

---

## 9. Current Status of Content & Assets

- **Sneha's portrait:** `public/images/sneha/portrait.jpg` (live in Hero).
- **Taskly (`project-taskly` / `caseStudy-taskly`):** Seeded & published on Sanity (`fct4jams` / `production`); **8 full-resolution PNGs uploaded & verified** (1 cover mockup, 5 mobile screens, 2 design system/component sheets). Case study images pending export.
- **Auren (`project-auren` / `caseStudy-auren`):** Seeded & published on Sanity with verified description & Figma Design URL. Showcase, design-system, and case-study images pending export — drop into `imports/auren/` and run `npm run sanity:import-images -- --project auren --dry-run`.
- **Contact email & social URLs:** Pending verified values in `src/data/site.ts`.

---

## 10. Deploying to Vercel

1. Push changes to **`https://github.com/sankalp250/sneha-portfolio-.git`** (`main`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Add Environment Variables under **Project Settings → Environment Variables**:
   - `NEXT_PUBLIC_SANITY_PROJECT_ID=fct4jams`
   - `NEXT_PUBLIC_SANITY_DATASET=production`
   - `NEXT_PUBLIC_SANITY_API_VERSION=2025-10-01`
   *(Do **not** add `SANITY_API_WRITE_TOKEN` to Vercel.)*
4. Deploy.
5. In **Sanity Manage (`fct4jams`) → API → CORS origins**, add your live Vercel URL (e.g. `https://your-site.vercel.app`) with **Allow credentials** checked so `/studio` login works in production.
6. *(Optional)* Only if you need webhook-driven invalidation for non-JS crawlers, generate a **fresh** random secret (`node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`), store it as `SANITY_REVALIDATE_SECRET` in Vercel, and point a Sanity webhook to `https://<your-site>/api/revalidate`.

---

## 11. Sanity Visibility Rule (Quick Reference)

- Native Sanity **Publish / Unpublish** controls live visibility (`client` uses `perspective: "published"`, so drafts are never shown publicly).
- All GROQ queries filter `(!defined(publicationStatus) || publicationStatus != "draft")`, meaning:
  - Newly published docs appear immediately even if **Visibility Override** was left unset.
  - Setting **Visibility Override** to **Hidden from public site** lets you temporarily unlist a published document.
- If a published Project references an unpublished Case Study, the **Read Case Study** button is automatically hidden to avoid broken `404` links.
