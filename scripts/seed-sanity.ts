/**
 * One-shot idempotent migration script to seed the verified Taskly & Auren
 * project and case-study documents into your Sanity dataset.
 *
 * Usage (after setting .env.local or environment variables):
 *   node --env-file=.env.local --experimental-strip-types scripts/seed-sanity.ts
 *
 * Security:
 * - Uses server/CLI-only SANITY_API_WRITE_TOKEN. Never commit tokens or prefix with NEXT_PUBLIC_.
 * - Does not invent research findings, metrics, quotes, or image assets.
 */
import { createClient, type IdentifiedSanityDocumentStub } from "@sanity/client";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_WRITE_TOKEN;
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-10-01";

if (!projectId || !token) {
  console.error(
    "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN. Set both before running seed.",
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

function blockText(key: string, text: string) {
  return {
    _key: key,
    _type: "block",
    style: "normal",
    markDefs: [],
    children: [{ _key: `${key}-span`, _type: "span", marks: [], text }],
  };
}

function buildCaseStudySections(projectTitle: string, sections: { key: string; type: string; title: string; anchor: string; note: string; body: string; layout: string }[]) {
  return sections.map((section) => ({
    _key: section.key,
    _type: "caseStudySection",
    sectionType: section.type,
    title: section.title,
    anchorId: section.anchor,
    framingNote: section.note,
    layoutVariant: section.layout,
    body: [blockText(`${section.key}-p1`, section.body.replaceAll("{title}", projectTitle))],
    images: [],
  }));
}

async function seed() {
  const documents: IdentifiedSanityDocumentStub[] = [
    // 1. Taskly Case Study
    {
      _id: "caseStudy-taskly",
      _type: "caseStudy",
      title: "Taskly Case Study",
      slug: { _type: "slug", current: "taskly" },
      project: { _type: "reference", _ref: "project-taskly" },
      introduction:
        "Design process narrative for Taskly — Productivity, Task Management & Mobile App. Upload verified boards, diagrams, and write-ups directly in Sanity Studio.",
      metadata: [
        { _key: "m1", label: "Project", value: "Taskly" },
        { _key: "m2", label: "Focus", value: "Productivity & Task Management" },
        { _key: "m3", label: "Platform", value: "Mobile App" },
        { _key: "m4", label: "Format", value: "UX Case Study" },
      ],
      publicationStatus: "published",
      figmaSource: {
        _type: "figmaSource",
        fileKey: "Fp3zppzospHPOUx7ufOkxi",
        fileUrl:
          "https://www.figma.com/design/Fp3zppzospHPOUx7ufOkxi/TASKLY?node-id=0-1&t=d7Jw8xQaeADCZF8i-1",
        pageId: "611:311",
      },
      sections: buildCaseStudySections("Taskly", [
        { key: "problem", type: "problem", title: "Problem & Opportunity", anchor: "problem", note: "Context and core needs that motivated the Taskly mobile app.", body: "Add verified problem framing for {title} in Sanity Studio.", layout: "stack" },
        { key: "research", type: "research", title: "Research", anchor: "research", note: "Discovery methods and actual observations gathered.", body: "Upload research artifacts and notes for {title} in Sanity Studio.", layout: "diagram" },
        { key: "ideation", type: "ideation", title: "Ideation", anchor: "ideation", note: "Early concept explorations and directions.", body: "Add ideation sketches and explorations for {title}.", layout: "grid-2" },
        { key: "flows", type: "user-flows", title: "User Flows", anchor: "user-flows", note: "Core task sequences and navigation architecture.", body: "Upload user flow diagrams for {title}.", layout: "diagram" },
        { key: "wireframes", type: "wireframes", title: "Wireframes", anchor: "wireframes", note: "Low- and mid-fidelity layout iterations.", body: "Add wireframe frames for {title}.", layout: "grid-2" },
        { key: "decisions", type: "design-decisions", title: "Design Decisions", anchor: "design-decisions", note: "Key UI, state, and usability tradeoffs.", body: "Document core design decisions for {title}.", layout: "stack" },
        { key: "hifi", type: "high-fidelity-designs", title: "High-Fidelity Designs", anchor: "high-fidelity-designs", note: "Final mobile UI screens including loading, empty, and error states.", body: "Drag and drop final {title} mobile screens here.", layout: "gallery-phone" },
        { key: "learnings", type: "learnings", title: "Learnings", anchor: "learnings", note: "Honest reflections and next areas to explore.", body: "Document key takeaways from {title}.", layout: "stack" },
      ]),
    },
    // 2. Taskly Project
    {
      _id: "project-taskly",
      _type: "project",
      title: "Taskly",
      slug: { _type: "slug", current: "taskly" },
      category: "Productivity · Task Management · Mobile App",
      shortDescription:
        "Productivity and task-management mobile application designed to organize daily responsibilities and stay focused.",
      fullDescription:
        "Taskly is a productivity and task-management app designed to help users organize their daily responsibilities and stay focused. It provides a clean, intuitive interface that helps users prioritize tasks, track progress, and manage their schedules efficiently, making everyday productivity simpler and more manageable.",
      year: "Mobile App",
      roleLabel: "UI/UX Design",
      platformLabel: "Mobile App",
      formatLabel: "Mobile App",
      accentTone: "light",
      featured: true,
      displayOrder: 1,
      publicationStatus: "published",
      showcaseGalleryLayout: "gallery-phone",
      figmaDesignUrl:
        "https://www.figma.com/design/Fp3zppzospHPOUx7ufOkxi/TASKLY?node-id=0-1&t=d7Jw8xQaeADCZF8i-1",
      caseStudy: { _type: "reference", _ref: "caseStudy-taskly" },
      figmaSource: {
        _type: "figmaSource",
        fileKey: "Fp3zppzospHPOUx7ufOkxi",
        fileUrl:
          "https://www.figma.com/design/Fp3zppzospHPOUx7ufOkxi/TASKLY?node-id=0-1&t=d7Jw8xQaeADCZF8i-1",
        pageId: "0:1",
      },
      showcaseHighlights: [
        {
          _key: "h1",
          heading: "Interface Architecture",
          description:
            "Structured around organizing daily responsibilities, prioritizing tasks, and tracking progress through clear mobile views.",
        },
        {
          _key: "h2",
          heading: "Visual Direction",
          description:
            "Focused on a clean, intuitive interface with balanced spacing, legible typography, and calm visual hierarchy.",
        },
        {
          _key: "h3",
          heading: "Component Consistency",
          description:
            "Organized in Figma with reusable task rows, controls, navigation elements, and supporting screen states.",
        },
      ],
      designSystemTokens: [
        {
          _key: "t1",
          group: "Color",
          name: "Palette & Semantic Roles",
          valueNote: "Surface, text, accent, and status color swatches documented inside the Taskly Figma file.",
        },
        {
          _key: "t2",
          group: "Typography",
          name: "Type Scale & Hierarchy",
          valueNote: "Display, heading, body, and label styles tuned for mobile readability.",
        },
        {
          _key: "t3",
          group: "Spacing",
          name: "Layout Grid & Rhythm",
          valueNote: "Consistent mobile margins, section spacing, and touch-target sizing rules.",
        },
        {
          _key: "t4",
          group: "Elevation",
          name: "Radius & Surface Layers",
          valueNote: "Corner radius scale and surface layering conventions across cards and sheets.",
        },
      ],
      showcaseImages: [],
      designSystemImages: [],
    },
    // 3. Auren Case Study
    {
      _id: "caseStudy-auren",
      _type: "caseStudy",
      title: "Auren Case Study",
      slug: { _type: "slug", current: "auren" },
      project: { _type: "reference", _ref: "project-auren" },
      introduction:
        "Design process narrative for Auren — Personalized Fashion E-Commerce. Upload verified research, competitive analysis, persona, wireframes, and notes directly in Sanity Studio.",
      metadata: [
        { _key: "m1", label: "Project", value: "Auren" },
        { _key: "m2", label: "Focus", value: "Personalized Fashion E-Commerce" },
        { _key: "m3", label: "Platform", value: "Mobile App" },
        { _key: "m4", label: "Format", value: "UX Case Study" },
      ],
      publicationStatus: "published",
      figmaSource: {
        _type: "figmaSource",
        fileKey: "XYYJlPyGJOsARKWCssmnyi",
        fileUrl:
          "https://www.figma.com/design/XYYJlPyGJOsARKWCssmnyi/AUREN?node-id=0-1&t=K3twp1nTYUVTNwN7-1",
        pageId: "5:2",
      },
      sections: buildCaseStudySections("Auren", [
        { key: "problem", type: "problem", title: "Problem & Opportunity", anchor: "problem", note: "Shopping confidence and personalization opportunities for Auren.", body: "Add verified problem and opportunity narrative for {title}.", layout: "stack" },
        { key: "research", type: "research", title: "Research & Findings", anchor: "research", note: "Research questionnaire and verified observations.", body: "Upload questionnaire visuals and research findings for {title}.", layout: "diagram" },
        { key: "competitive", type: "competitive-analysis", title: "Competitive Analysis", anchor: "competitive-analysis", note: "Review of adjacent fashion e-commerce patterns.", body: "Upload competitive analysis boards for {title}.", layout: "diagram" },
        { key: "personas", type: "personas", title: "Persona", anchor: "personas", note: "Audience motivations and shopping context.", body: "Upload persona sheet for {title}.", layout: "diagram" },
        { key: "ideation", type: "ideation", title: "Ideation", anchor: "ideation", note: "Early concept explorations for personalized discovery.", body: "Add ideation artifacts for {title}.", layout: "grid-2" },
        { key: "flows", type: "user-flows", title: "User Flow", anchor: "user-flows", note: "Discovery, Style Me, and checkout flows.", body: "Upload user flow diagrams for {title}.", layout: "diagram" },
        { key: "wireframes", type: "wireframes", title: "Low-Fidelity Wireframes", anchor: "wireframes", note: "Early layout structure prior to visual design.", body: "Add low-fidelity wireframes for {title}.", layout: "grid-2" },
        { key: "decisions", type: "design-decisions", title: "Typography & Design Direction", anchor: "design-decisions", note: "Visual language, colour, and typography decisions.", body: "Upload typography and visual direction boards for {title}.", layout: "diagram" },
        { key: "hifi", type: "high-fidelity-designs", title: "High-Fidelity Designs", anchor: "high-fidelity-designs", note: "Final Auren shopping and Style Me screens.", body: "Drag and drop final {title} mobile screens here.", layout: "gallery-phone" },
        { key: "learnings", type: "learnings", title: "Learnings", anchor: "learnings", note: "Reflections and future iteration ideas.", body: "Document key takeaways from {title}.", layout: "stack" },
      ]),
    },
    // 4. Auren Project
    {
      _id: "project-auren",
      _type: "project",
      title: "Auren",
      slug: { _type: "slug", current: "auren" },
      category: "Fashion · E-commerce · Personalized Discovery",
      shortDescription:
        "Personalized fashion e-commerce app built around body structure, height, and skin tone style recommendations.",
      fullDescription:
        "Auren is a personalized fashion e-commerce app designed to make online shopping more comfortable and confidence-driven. It helps users discover clothing that complements their individual body types through personalized style recommendations. By considering factors such as body structure, height, and skin tone, Auren aims to make finding the right outfits easier, more personal, and enjoyable.",
      year: "E-Commerce App",
      roleLabel: "UI/UX Design",
      platformLabel: "Mobile App",
      formatLabel: "E-Commerce App",
      accentTone: "dark",
      featured: true,
      displayOrder: 2,
      publicationStatus: "published",
      showcaseGalleryLayout: "gallery-phone",
      figmaDesignUrl:
        "https://www.figma.com/design/XYYJlPyGJOsARKWCssmnyi/AUREN?node-id=0-1&t=K3twp1nTYUVTNwN7-1",
      caseStudy: { _type: "reference", _ref: "caseStudy-auren" },
      figmaSource: {
        _type: "figmaSource",
        fileKey: "XYYJlPyGJOsARKWCssmnyi",
        fileUrl:
          "https://www.figma.com/design/XYYJlPyGJOsARKWCssmnyi/AUREN?node-id=0-1&t=K3twp1nTYUVTNwN7-1",
        pageId: "0:1",
      },
      showcaseHighlights: [
        {
          _key: "h1",
          heading: "Editorial Discovery",
          description:
            "Balances fashion imagery and structured browsing so discovering clothing feels comfortable and enjoyable.",
        },
        {
          _key: "h2",
          heading: "Personalized Recommendations",
          description:
            "Incorporates factors such as body structure, height, and skin tone to guide confidence-driven outfit choices.",
        },
        {
          _key: "h3",
          heading: "System Consistency",
          description:
            "Cohesive typography, grid rhythm, product cards, and checkout views designed in Figma.",
        },
      ],
      designSystemTokens: [
        {
          _key: "t1",
          group: "Color",
          name: "Brand & Neutral Palette",
          valueNote: "Neutral surfaces and restrained accent pairings documented inside the Auren Figma file.",
        },
        {
          _key: "t2",
          group: "Typography",
          name: "Editorial Type Scale",
          valueNote: "Display, product title, pricing, and metadata scales structured for clarity.",
        },
        {
          _key: "t3",
          group: "Spacing",
          name: "Grid & Visual Breathing Room",
          valueNote: "Generous layout margins and consistent card gutter rhythm.",
        },
        {
          _key: "t4",
          group: "Elevation",
          name: "Framing & Radius Tokens",
          valueNote: "Surface borders, image aspect rules, and subtle overlay conventions.",
        },
      ],
      showcaseImages: [],
      designSystemImages: [],
    },
  ];

  // Check existing IDs so re-running never overwrites edits made in Sanity Studio.
  const existingIds = new Set<string>(
    await client.fetch<string[]>(`*[_id in $ids]._id`, {
      ids: documents.map((doc) => doc._id),
    }),
  );

  const tx = client.transaction();
  let createdCount = 0;

  for (const doc of documents) {
    tx.createIfNotExists(doc);
    if (existingIds.has(doc._id)) {
      console.log(`Skipped (already exists): ${doc._id}`);
    } else {
      createdCount += 1;
      console.log(`Queued for creation: ${doc._id}`);
    }
  }

  if (createdCount === 0) {
    console.log("All seed documents already exist. No changes written.");
    return;
  }

  await tx.commit();
  console.log(`Done. Created ${createdCount} document(s); preserved ${existingIds.size} existing document(s).`);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
