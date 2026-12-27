import { defineArrayMember, defineField, defineType } from "sanity";

export const CASE_STUDY_SECTION_TYPES = [
  { title: "Problem & Opportunity", value: "problem" },
  { title: "Research", value: "research" },
  { title: "Competitive Analysis", value: "competitive-analysis" },
  { title: "Persona", value: "personas" },
  { title: "Ideation", value: "ideation" },
  { title: "User Flows", value: "user-flows" },
  { title: "Wireframes", value: "wireframes" },
  { title: "Design Decisions", value: "design-decisions" },
  { title: "High-Fidelity Designs", value: "high-fidelity-designs" },
  { title: "Learnings", value: "learnings" },
  { title: "Custom Section", value: "custom" },
] as const;

/**
 * Reusable structured content block for Case Study narratives.
 * Allows adding, reordering, or omitting sections in Sanity Studio without
 * writing custom React pages for new case studies.
 */
export const caseStudySection = defineType({
  name: "caseStudySection",
  title: "Case Study Section",
  type: "object",
  fields: [
    defineField({
      name: "sectionType",
      title: "Section Type",
      type: "string",
      options: {
        list: [...CASE_STUDY_SECTION_TYPES],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "title",
      title: "Section Heading",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "anchorId",
      title: "Anchor ID",
      type: "string",
      description: "URL-safe identifier used by the sticky chapter menu (e.g. 'user-flows').",
      validation: (Rule) =>
        Rule.required().regex(/^[a-z0-9-]+$/, {
          name: "lowercase alphanumeric with hyphens",
        }),
    }),
    defineField({
      name: "framingNote",
      title: "Framing Callout",
      type: "text",
      rows: 2,
      description: "Optional short highlight introducing what this chapter covers.",
    }),
    defineField({
      name: "body",
      title: "Content (Rich Text & Inline Diagrams)",
      type: "portableText",
    }),
    defineField({
      name: "layoutVariant",
      title: "Media Layout",
      type: "string",
      initialValue: "stack",
      options: {
        list: [
          { title: "Stacked editorial frames", value: "stack" },
          { title: "Two-column grid", value: "grid-2" },
          { title: "Mobile phone screen gallery", value: "gallery-phone" },
          { title: "Full-width diagram", value: "diagram" },
        ],
      },
    }),
    defineField({
      name: "images",
      title: "Images / Galleries / Diagrams",
      description: "Drag and drop multiple screenshots, wireframes, or diagrams at once.",
      type: "array",
      of: [defineArrayMember({ type: "showcaseImage" })],
      options: {
        layout: "grid",
      },
    }),
    defineField({
      name: "figmaSource",
      title: "Figma Source",
      type: "figmaSource",
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "sectionType",
      images: "images",
    },
    prepare({ title, subtitle, images }) {
      const count = Array.isArray(images) ? images.length : 0;
      const typeLabel =
        CASE_STUDY_SECTION_TYPES.find((item) => item.value === subtitle)?.title ?? subtitle;
      return {
        title: title || "Untitled section",
        subtitle: `${typeLabel}${count > 0 ? ` · ${count} image${count === 1 ? "" : "s"}` : ""}`,
      };
    },
  },
});
