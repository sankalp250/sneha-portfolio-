/**
 * Reusable Sanity Bulk Image Importer CLI
 *
 * Usage:
 *   npm run sanity:import-images -- --dry-run
 *   npm run sanity:import-images -- --project taskly --dry-run
 *   npm run sanity:import-images -- --project taskly
 *   npm run sanity:import-images -- --project all --directory ./imports
 *
 * Safety guarantees:
 * - Never uses createOrReplace or replaces whole documents.
 * - Preserves existing descriptions, Figma URLs, case-study text, and document IDs.
 * - Never auto-publishes documents (reports native draft/published status cleanly).
 * - Deduplicates uploads using Sanity's native SHA-1 asset hash (`sha1hash`).
 * - Deduplicates array items by asset `_ref` and deterministic `_key`.
 * - Bounded concurrency (max 3 simultaneous uploads) with transient retries.
 * - Keeps SANITY_API_WRITE_TOKEN strictly CLI/server-side (never printed).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { createClient, type SanityClient } from "@sanity/client";

type AssetRole = "cover" | "showcase" | "design-system" | "case-study" | "case-study-hero";

type ManifestAsset = {
  file: string;
  role: AssetRole;
  alt: string;
  caption?: string;
  screenCategory?: string;
  aspectRatio?: "auto" | "16/10" | "16/9" | "4/3" | "3/4" | "phone" | "1/1";
  fitMode?: "cover" | "contain";
  displayOrder?: number;
  /** Required when role === "case-study". Matches section.anchorId or section.sectionType. */
  section?: string;
};

type ProjectManifest = {
  projectSlug: string;
  projectDocumentId?: string;
  caseStudyDocumentId?: string;
  assets: ManifestAsset[];
};

type CliOptions = {
  project: string;
  directory: string;
  dryRun: boolean;
  help: boolean;
};

type ResolvedFilePlan = {
  projectSlug: string;
  fileRel: string;
  fileAbs: string;
  ext: string;
  bytes: number;
  sha1: string;
  manifest: ManifestAsset;
  existingAssetId: string | null;
  targetDocId: string | null;
  targetFieldLabel: string;
  status: "ready-upload" | "ready-reuse" | "already-attached" | "unmapped" | "error";
  note: string;
};

const SUPPORTED_EXT = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const UPLOAD_CONCURRENCY = 3;
const MAX_RETRIES = 3;

const CASE_STUDY_FILENAME_MAP: Record<string, string> = {
  "research": "research",
  "research-findings": "research",
  "competitive-analysis": "competitive-analysis",
  "persona": "personas",
  "personas": "personas",
  "ideation": "ideation",
  "user-flow": "user-flows",
  "user-flows": "user-flows",
  "wireframe": "wireframes",
  "wireframes": "wireframes",
  "design-decisions": "design-decisions",
  "high-fidelity": "high-fidelity-designs",
  "learnings": "learnings",
};

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    project: "all",
    directory: "./imports",
    dryRun: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      options.dryRun = true;
    } else if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--project" && argv[i + 1]) {
      options.project = argv[i + 1].trim().toLowerCase();
      i += 1;
    } else if (arg.startsWith("--project=")) {
      options.project = arg.split("=")[1].trim().toLowerCase();
    } else if (arg === "--directory" && argv[i + 1]) {
      options.directory = argv[i + 1].trim();
      i += 1;
    } else if (arg.startsWith("--directory=")) {
      options.directory = arg.split("=")[1].trim();
    }
  }

  return options;
}

function printHelp() {
  console.log(`
Sanity Bulk Image Importer

Usage:
  npm run sanity:import-images -- [options]

Options:
  --project <slug|all>   Target project folder under --directory (default: all)
  --directory <path>     Root imports directory (default: ./imports)
  --dry-run              Validate, hash, resolve docs, and print mapping report (0 uploads, 0 writes)
  --help, -h             Show this help message
`);
}

function toPosixRelative(rootDir: string, fullPath: string): string {
  return path.relative(rootDir, fullPath).split(path.sep).join("/");
}

function makeDeterministicKey(seed: string): string {
  return `imp_${crypto.createHash("sha1").update(seed).digest("hex").slice(0, 12)}`;
}

function computeFileSha1(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha1");
    const stream = fs.createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
    stream.on("error", reject);
  });
}

function humanTitleFromFilename(filename: string): string {
  return path
    .basename(filename, path.extname(filename))
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function listImageFilesRecursive(dir: string): Promise<string[]> {
  if (!fs.existsSync(dir)) return [];
  const entries = await fsp.readdir(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listImageFilesRecursive(full)));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (SUPPORTED_EXT.has(ext)) {
        results.push(full);
      }
    }
  }

  return results.sort((a, b) => a.localeCompare(b));
}

function inferManifestFromPath(projectSlug: string, relPosix: string): ManifestAsset | null {
  const parts = relPosix.split("/");
  const fileBase = path.basename(relPosix, path.extname(relPosix)).toLowerCase();
  const title = humanTitleFromFilename(relPosix);

  if (parts.length === 1 && fileBase === "cover") {
    return {
      file: relPosix,
      role: "cover",
      alt: `${projectSlug} cover preview`,
      aspectRatio: "4/3",
      fitMode: "cover",
      displayOrder: 0,
    };
  }

  if (parts[0] === "cover") {
    return {
      file: relPosix,
      role: "cover",
      alt: `${projectSlug} cover preview`,
      aspectRatio: "4/3",
      fitMode: "cover",
      displayOrder: 0,
    };
  }

  if (parts[0] === "showcase") {
    return {
      file: relPosix,
      role: "showcase",
      alt: `${projectSlug} — ${title}`,
      caption: title,
      aspectRatio: "phone",
      fitMode: "contain",
      displayOrder: 0,
    };
  }

  if (parts[0] === "design-system") {
    return {
      file: relPosix,
      role: "design-system",
      screenCategory: "system",
      alt: `${projectSlug} design system — ${title}`,
      caption: title,
      aspectRatio: "auto",
      fitMode: "contain",
      displayOrder: 0,
    };
  }

  if (parts[0] === "case-study") {
    const section = CASE_STUDY_FILENAME_MAP[fileBase];
    if (!section) return null;
    return {
      file: relPosix,
      role: "case-study",
      section,
      screenCategory: "diagram",
      alt: `${projectSlug} case study — ${title}`,
      caption: title,
      aspectRatio: "auto",
      fitMode: "contain",
      displayOrder: 0,
    };
  }

  return null;
}

async function runWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let nextIndex = 0;

  async function next() {
    while (nextIndex < items.length) {
      const current = nextIndex;
      nextIndex += 1;
      results[current] = await worker(items[current], current);
    }
  }

  const runners = Array.from({ length: Math.min(limit, items.length) }, () => next());
  await Promise.all(runners);
  return results;
}

async function uploadImageWithRetry(
  client: SanityClient,
  fileAbs: string,
  filename: string,
): Promise<{ _id: string; sha1hash?: string }> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const stream = fs.createReadStream(fileAbs);
      const asset = await client.assets.upload("image", stream, { filename });
      return { _id: asset._id, sha1hash: asset.sha1hash };
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) {
        const delayMs = 600 * Math.pow(2, attempt - 1);
        console.warn(`  Retry ${attempt}/${MAX_RETRIES} for ${filename} in ${delayMs}ms...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}

type DocSnapshot = {
  _id: string;
  _type: string;
  title?: string;
  slug?: { current?: string };
  coverImage?: { asset?: { _ref?: string } };
  heroImage?: { asset?: { _ref?: string } };
  showcaseImages?: { _key?: string; image?: { asset?: { _ref?: string } } }[];
  designSystemImages?: { _key?: string; image?: { asset?: { _ref?: string } } }[];
  sections?: {
    _key: string;
    sectionType?: string;
    anchorId?: string;
    title?: string;
    images?: { _key?: string; image?: { asset?: { _ref?: string } } }[];
  }[];
};

function getLifecycleLabel(publishedDoc: DocSnapshot | null, draftDoc: DocSnapshot | null): string {
  if (publishedDoc && draftDoc) return "published + pending draft edits";
  if (publishedDoc) return "published";
  if (draftDoc) return "draft only (not publicly visible)";
  return "MISSING";
}

function validateSafeRelativePath(projectDir: string, relFile: string): string | null {
  const resolved = path.resolve(projectDir, relFile);
  const root = path.resolve(projectDir) + path.sep;
  if (!resolved.startsWith(root)) return null;
  return resolved;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";
  const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2025-10-01";
  const token = process.env.SANITY_API_WRITE_TOKEN?.trim();

  if (!projectId) {
    console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID.");
    process.exit(1);
  }
  if (!options.dryRun && !token) {
    console.error("Missing SANITY_API_WRITE_TOKEN (required for uploads/patches).");
    process.exit(1);
  }

  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    token: token || undefined,
    useCdn: false,
  });

  const importsRoot = path.resolve(options.directory);
  if (!fs.existsSync(importsRoot)) {
    console.error(`Imports directory not found: ${importsRoot}`);
    process.exit(1);
  }

  const dirEntries = await fsp.readdir(importsRoot, { withFileTypes: true });
  const targetSlugs = dirEntries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name.toLowerCase())
    .filter((slug) => options.project === "all" || slug === options.project)
    .sort();

  if (targetSlugs.length === 0) {
    console.log(
      options.project === "all"
        ? `No project directories found inside ${importsRoot}.`
        : `Project directory not found: ${path.join(importsRoot, options.project)}`,
    );
    return;
  }

  console.log(
    `\n=== Sanity Bulk Image Importer (${options.dryRun ? "DRY RUN — ZERO WRITES" : "LIVE UPLOAD"}) ===`,
  );
  console.log(`Project ID: ${projectId} | Dataset: ${dataset} | Root: ${importsRoot}`);
  console.log(`Target folder(s): ${targetSlugs.join(", ")}\n`);

  const allPlans: ResolvedFilePlan[] = [];
  const unresolvedFiles: string[] = [];
  let totalErrors = 0;

  for (const slug of targetSlugs) {
    const projectDir = path.join(importsRoot, slug);
    const manifestPath = path.join(projectDir, "manifest.json");
    let manifest: ProjectManifest | null = null;

    if (fs.existsSync(manifestPath)) {
      manifest = JSON.parse(await fsp.readFile(manifestPath, "utf8")) as ProjectManifest;
    }

    const diskFiles = await listImageFilesRecursive(projectDir);
    const diskRelSet = new Set(diskFiles.map((full) => toPosixRelative(projectDir, full)));

    // Resolve target Sanity project & case-study docs (prefer published ID; report draft status clearly)
    const projectIdQuery = manifest?.projectDocumentId
      ? `*[_id == $id][0]`
      : `*[_type == "project" && slug.current == $slug && !(_id in path("drafts.**"))][0]`;
    const caseStudyIdQuery = manifest?.caseStudyDocumentId
      ? `*[_id == $id][0]`
      : `*[_type == "caseStudy" && slug.current == $slug && !(_id in path("drafts.**"))][0]`;

    const pubProject = await client.fetch<DocSnapshot | null>(projectIdQuery, {
      id: manifest?.projectDocumentId,
      slug,
    });
    const draftProject = pubProject
      ? await client.fetch<DocSnapshot | null>(`*[_id == $id][0]`, {
          id: `drafts.${pubProject._id}`,
        })
      : await client.fetch<DocSnapshot | null>(
          `*[_type == "project" && slug.current == $slug && _id in path("drafts.**")][0]`,
          { slug },
        );

    const pubCaseStudy = await client.fetch<DocSnapshot | null>(caseStudyIdQuery, {
      id: manifest?.caseStudyDocumentId,
      slug,
    });
    const draftCaseStudy = pubCaseStudy
      ? await client.fetch<DocSnapshot | null>(`*[_id == $id][0]`, {
          id: `drafts.${pubCaseStudy._id}`,
        })
      : await client.fetch<DocSnapshot | null>(
          `*[_type == "caseStudy" && slug.current == $slug && _id in path("drafts.**")][0]`,
          { slug },
        );

    const activeProjectDoc = pubProject ?? draftProject;
    const activeCaseStudyDoc = pubCaseStudy ?? draftCaseStudy;

    console.log(`--- Project: ${slug} ---`);
    console.log(
      `  Project doc: ${activeProjectDoc?._id ?? "NOT FOUND"} (${getLifecycleLabel(pubProject, draftProject)})`,
    );
    console.log(
      `  CaseStudy doc: ${activeCaseStudyDoc?._id ?? "NOT FOUND"} (${getLifecycleLabel(pubCaseStudy, draftCaseStudy)})`,
    );

    const mappedRelFiles = new Set<string>();
    const manifestEntries: ManifestAsset[] = manifest?.assets ?? [];

    // Check duplicate manifest entries
    const seenManifestFiles = new Set<string>();
    for (const entry of manifestEntries) {
      const normalized = entry.file.split(path.sep).join("/");
      if (seenManifestFiles.has(normalized)) {
        console.error(`  CONFLICT: duplicate manifest entry for ${normalized}`);
        totalErrors += 1;
        continue;
      }
      seenManifestFiles.add(normalized);
      mappedRelFiles.add(normalized);
    }

    // Infer files not listed in manifest (safe deterministic folders only)
    for (const relPosix of diskRelSet) {
      if (mappedRelFiles.has(relPosix)) continue;
      const inferred = inferManifestFromPath(slug, relPosix);
      if (inferred) {
        manifestEntries.push(inferred);
        mappedRelFiles.add(relPosix);
      } else {
        unresolvedFiles.push(`${slug}/${relPosix}`);
      }
    }

    const projectPlans: ResolvedFilePlan[] = [];

    for (const entry of manifestEntries) {
      const relPosix = entry.file.split(path.sep).join("/");
      const safeAbs = validateSafeRelativePath(projectDir, relPosix);
      if (!safeAbs || !fs.existsSync(safeAbs)) {
        totalErrors += 1;
        projectPlans.push({
          projectSlug: slug,
          fileRel: relPosix,
          fileAbs: safeAbs ?? relPosix,
          ext: path.extname(relPosix).toLowerCase(),
          bytes: 0,
          sha1: "",
          manifest: entry,
          existingAssetId: null,
          targetDocId: null,
          targetFieldLabel: entry.role,
          status: "error",
          note: "File missing or outside project folder.",
        });
        continue;
      }

      const stat = await fsp.stat(safeAbs);
      const sha1 = await computeFileSha1(safeAbs);
      const existingAsset = await client.fetch<{ _id: string } | null>(
        `*[_type == "sanity.imageAsset" && sha1hash == $sha1][0]{ _id }`,
        { sha1 },
      );

      let targetDocId: string | null = null;
      let targetFieldLabel = "";
      let isAlreadyAttached = false;
      let status: ResolvedFilePlan["status"] = existingAsset ? "ready-reuse" : "ready-upload";
      let note = existingAsset
        ? `Matches existing Sanity asset ${existingAsset._id} (SHA-1 reuse)`
        : "Will upload full original resolution";

      if (entry.role === "cover") {
        targetDocId = activeProjectDoc?._id ?? null;
        targetFieldLabel = "coverImage";
        if (!targetDocId) {
          status = "error";
          note = "Target project document not found.";
          totalErrors += 1;
        } else if (
          existingAsset &&
          activeProjectDoc?.coverImage?.asset?._ref === existingAsset._id
        ) {
          status = "already-attached";
          isAlreadyAttached = true;
          note = "Already attached as coverImage.";
        }
      } else if (entry.role === "showcase") {
        targetDocId = activeProjectDoc?._id ?? null;
        targetFieldLabel = "showcaseImages[]";
        if (!targetDocId) {
          status = "error";
          note = "Target project document not found.";
          totalErrors += 1;
        } else if (
          existingAsset &&
          activeProjectDoc?.showcaseImages?.some(
            (item) => item.image?.asset?._ref === existingAsset._id,
          )
        ) {
          status = "already-attached";
          isAlreadyAttached = true;
          note = "Already present in showcaseImages[].";
        }
      } else if (entry.role === "design-system") {
        targetDocId = activeProjectDoc?._id ?? null;
        targetFieldLabel = "designSystemImages[]";
        if (!targetDocId) {
          status = "error";
          note = "Target project document not found.";
          totalErrors += 1;
        } else if (
          existingAsset &&
          activeProjectDoc?.designSystemImages?.some(
            (item) => item.image?.asset?._ref === existingAsset._id,
          )
        ) {
          status = "already-attached";
          isAlreadyAttached = true;
          note = "Already present in designSystemImages[].";
        }
      } else if (entry.role === "case-study-hero") {
        targetDocId = activeCaseStudyDoc?._id ?? null;
        targetFieldLabel = "heroImage";
        if (!targetDocId) {
          status = "error";
          note = "Target caseStudy document not found.";
          totalErrors += 1;
        } else if (
          existingAsset &&
          activeCaseStudyDoc?.heroImage?.asset?._ref === existingAsset._id
        ) {
          status = "already-attached";
          isAlreadyAttached = true;
          note = "Already attached as caseStudy heroImage.";
        }
      } else if (entry.role === "case-study") {
        targetDocId = activeCaseStudyDoc?._id ?? null;
        const matchedSection = activeCaseStudyDoc?.sections?.find(
          (sec) => sec.anchorId === entry.section || sec.sectionType === entry.section,
        );
        if (!targetDocId || !matchedSection) {
          status = "unmapped";
          note = !targetDocId
            ? "Target caseStudy document not found."
            : `No matching case-study section for '${entry.section}'.`;
          targetFieldLabel = `sections[${entry.section ?? "?"}].images[]`;
          unresolvedFiles.push(`${slug}/${relPosix} (${note})`);
        } else {
          targetFieldLabel = `sections[_key=="${matchedSection._key}"].images[] (${matchedSection.title})`;
          if (
            existingAsset &&
            matchedSection.images?.some((item) => item.image?.asset?._ref === existingAsset._id)
          ) {
            status = "already-attached";
            isAlreadyAttached = true;
            note = `Already present in '${matchedSection.title}'.`;
          }
        }
      }

      if (!isAlreadyAttached && status === "error") {
        // already counted
      }

      projectPlans.push({
        projectSlug: slug,
        fileRel: relPosix,
        fileAbs: safeAbs,
        ext: path.extname(relPosix).toLowerCase(),
        bytes: stat.size,
        sha1,
        manifest: entry,
        existingAssetId: existingAsset?._id ?? null,
        targetDocId,
        targetFieldLabel,
        status,
        note,
      });
    }

    // Print mapping report for this project
    for (const plan of projectPlans) {
      const kb = (plan.bytes / 1024).toFixed(1);
      console.log(
        `  [${plan.status.toUpperCase()}] ${plan.fileRel} (${kb} KB) -> ${plan.targetDocId ?? "NONE"}.${plan.targetFieldLabel}`,
      );
      console.log(`      alt: "${plan.manifest.alt}" | ratio=${plan.manifest.aspectRatio ?? "auto"} | fit=${plan.manifest.fitMode ?? "contain"} | ${plan.note}`);
    }

    allPlans.push(...projectPlans);

    if (options.dryRun) continue;

    // Abort writes for this project if any manifest entry errored
    const hasErrors = projectPlans.some((p) => p.status === "error" || p.status === "unmapped");
    if (hasErrors) {
      console.error(`  ABORTING patches for ${slug}: resolve errors/unmapped files first.`);
      continue;
    }

    // Upload only files not already in Content Lake (concurrency 3, retry 3)
    const toUpload = projectPlans.filter((p) => p.status === "ready-upload");
    if (toUpload.length > 0) {
      console.log(`  Uploading ${toUpload.length} new image asset(s) (concurrency ${UPLOAD_CONCURRENCY})...`);
      await runWithConcurrency(toUpload, UPLOAD_CONCURRENCY, async (plan) => {
        const uploaded = await uploadImageWithRetry(
          client,
          plan.fileAbs,
          path.basename(plan.fileRel),
        );
        plan.existingAssetId = uploaded._id;
        console.log(`    Uploaded: ${plan.fileRel} -> ${uploaded._id}`);
      });
    }

    // Targeted non-destructive patches for Project document
    if (activeProjectDoc) {
      const coverPlan = projectPlans.find(
        (p) => p.manifest.role === "cover" && p.status !== "already-attached",
      );
      const showcasePlans = projectPlans.filter(
        (p) => p.manifest.role === "showcase" && p.status !== "already-attached",
      );
      const dsPlans = projectPlans.filter(
        (p) => p.manifest.role === "design-system" && p.status !== "already-attached",
      );

      // Sanity HTTP patches support only one `insert` operation per patch object,
      // so commit each array field as its own patch inside a single atomic transaction.
      const projectTx = client.transaction();
      let didMutateProject = false;

      if (coverPlan?.existingAssetId) {
        projectTx.patch(activeProjectDoc._id, (patch) =>
          patch.set({
            coverImage: {
              _type: "image",
              asset: { _type: "reference", _ref: coverPlan.existingAssetId! },
              alt: coverPlan.manifest.alt,
              ...(coverPlan.manifest.caption ? { caption: coverPlan.manifest.caption } : {}),
              aspectRatio: coverPlan.manifest.aspectRatio ?? "4/3",
            },
          }),
        );
        didMutateProject = true;
      }

      if (showcasePlans.length > 0) {
        const showcaseItems = showcasePlans
          .filter((plan) => Boolean(plan.existingAssetId))
          .map((plan) => ({
            _key: makeDeterministicKey(`${slug}:showcase:${plan.sha1}`),
            _type: "showcaseImage",
            image: {
              _type: "image",
              asset: { _type: "reference", _ref: plan.existingAssetId! },
            },
            alt: plan.manifest.alt,
            ...(plan.manifest.caption ? { caption: plan.manifest.caption } : {}),
            ...(plan.manifest.screenCategory
              ? { screenCategory: plan.manifest.screenCategory }
              : {}),
            aspectRatio: plan.manifest.aspectRatio ?? "phone",
            fitMode: plan.manifest.fitMode ?? "contain",
            displayOrder: plan.manifest.displayOrder ?? 0,
          }));

        if (showcaseItems.length > 0) {
          projectTx.patch(activeProjectDoc._id, (patch) =>
            patch.setIfMissing({ showcaseImages: [] }).append("showcaseImages", showcaseItems),
          );
          didMutateProject = true;
        }
      }

      if (dsPlans.length > 0) {
        const dsItems = dsPlans
          .filter((plan) => Boolean(plan.existingAssetId))
          .map((plan) => ({
            _key: makeDeterministicKey(`${slug}:design-system:${plan.sha1}`),
            _type: "showcaseImage",
            image: {
              _type: "image",
              asset: { _type: "reference", _ref: plan.existingAssetId! },
            },
            alt: plan.manifest.alt,
            ...(plan.manifest.caption ? { caption: plan.manifest.caption } : {}),
            screenCategory: plan.manifest.screenCategory ?? "system",
            aspectRatio: plan.manifest.aspectRatio ?? "auto",
            fitMode: plan.manifest.fitMode ?? "contain",
            displayOrder: plan.manifest.displayOrder ?? 0,
          }));

        if (dsItems.length > 0) {
          projectTx.patch(activeProjectDoc._id, (patch) =>
            patch
              .setIfMissing({ designSystemImages: [] })
              .append("designSystemImages", dsItems),
          );
          didMutateProject = true;
        }
      }

      if (didMutateProject) {
        await projectTx.commit({ autoGenerateArrayKeys: false });
        console.log(`  Patched ${activeProjectDoc._id} (preserved all text, Figma URL, and metadata).`);
      } else {
        console.log(`  No new patches needed for ${activeProjectDoc._id}.`);
      }
    }

    // Targeted non-destructive patches for Case Study heroImage & sections (one patch per target in a transaction)
    if (activeCaseStudyDoc) {
      const csHeroPlan = projectPlans.find(
        (p) => p.manifest.role === "case-study-hero" && p.status !== "already-attached",
      );
      const csPlans = projectPlans.filter(
        (p) => p.manifest.role === "case-study" && p.status !== "already-attached",
      );
      if (csHeroPlan?.existingAssetId || csPlans.length > 0) {
        const csTx = client.transaction();
        let didMutateCs = false;

        if (csHeroPlan?.existingAssetId) {
          csTx.patch(activeCaseStudyDoc._id, (patch) =>
            patch.set({
              heroImage: {
                _type: "image",
                asset: { _type: "reference", _ref: csHeroPlan.existingAssetId! },
                alt: csHeroPlan.manifest.alt,
                ...(csHeroPlan.manifest.caption ? { caption: csHeroPlan.manifest.caption } : {}),
              },
            }),
          );
          didMutateCs = true;
        }

        // Group items by section key so each array gets a single atomic .append()
        const groupedBySection = new Map<string, Record<string, unknown>[]>();
        for (const plan of csPlans) {
          if (!plan.existingAssetId) continue;
          const section = activeCaseStudyDoc.sections?.find(
            (sec) => sec.anchorId === plan.manifest.section || sec.sectionType === plan.manifest.section,
          );
          if (!section) continue;
          const bucket = groupedBySection.get(section._key) ?? [];
          bucket.push({
            _key: makeDeterministicKey(`${slug}:cs:${section._key}:${plan.sha1}`),
            _type: "showcaseImage",
            image: {
              _type: "image",
              asset: { _type: "reference", _ref: plan.existingAssetId },
            },
            alt: plan.manifest.alt,
            ...(plan.manifest.caption ? { caption: plan.manifest.caption } : {}),
            screenCategory: plan.manifest.screenCategory ?? "diagram",
            aspectRatio: plan.manifest.aspectRatio ?? "auto",
            fitMode: plan.manifest.fitMode ?? "contain",
            displayOrder: plan.manifest.displayOrder ?? 0,
          });
          groupedBySection.set(section._key, bucket);
        }

        for (const [sectionKey, items] of groupedBySection) {
          csTx.patch(activeCaseStudyDoc._id, (patch) =>
            patch
              .setIfMissing({ [`sections[_key=="${sectionKey}"].images`]: [] })
              .append(`sections[_key=="${sectionKey}"].images`, items),
          );
          didMutateCs = true;
        }

        if (didMutateCs) {
          await csTx.commit({ autoGenerateArrayKeys: false });
          console.log(`  Patched ${activeCaseStudyDoc._id} (preserved all narrative text).`);
        }
      }
    }
  }

  // Summary
  const counts = allPlans.reduce<Record<string, number>>((acc, p) => {
    acc[p.status] = (acc[p.status] ?? 0) + 1;
    return acc;
  }, {});

  console.log("\n=== Summary ===");
  console.log(JSON.stringify(counts, null, 2));
  if (unresolvedFiles.length > 0) {
    console.log("Unresolved / unmapped files (NOT attached):");
    for (const f of unresolvedFiles) console.log(`  - ${f}`);
  }

  if (totalErrors > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Importer failed:", err);
  process.exit(1);
});
