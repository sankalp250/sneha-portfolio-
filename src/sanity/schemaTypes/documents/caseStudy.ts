import { defineArrayMember, defineField, defineType } from "sanity";

export const DEFAULT_CASE_STUDY_SECTIONS = [
  { _key: "problem", _type: "caseStudySection", sectionType: "problem", title: "Problem & Opportunity", anchorId: "problem", layoutVariant: "stack", images: [] },
  { _key: "research", _type: "caseStudySection", sectionType: "research", title: "Research", anchorId: "research", layoutVariant: "stack", images: [] },
  { _key: "competitive", _type: "caseStudySection", sectionType: "competitive-analysis", title: "Competitive Analysis", anchorId: "competitive-analysis", layoutVariant: "diagram", images: [] },
  { _key: "personas", _type: "caseStudySection", sectionType: "personas", title: "Persona", anchorId: "personas", layoutVariant: "diagram", images: [] },
  { _key: "ideation", _type: "caseStudySection", sectionType: "ideation", title: "Ideation", anchorId: "ideation", layoutVariant: "grid-2", images: [] },
  { _key: "flows", _type: "caseStudySection", sectionType: "user-flows", title: "User Flows", anchorId: "user-flows", layoutVariant: "diagram", images: [] },
  { _key: "wireframes", _type: "caseStudySection", sectionType: "wireframes", title: "Wireframes", anchorId: "wireframes", layoutVariant: "grid-2", images: [] },
  { _key: "decisions", _type: "caseStudySection", sectionType: "design-decisions", title: "Design Decisions", anchorId: "design-decisions", layoutVariant: "stack", images: [] },
  { _key: "hifi", _type: "caseStudySection", sectionType: "high-fidelity-designs", title: "High-Fidelity Designs", anchorId: "high-fidelity-designs", layoutVariant: "gallery-phone", images: [] },
  { _key: "learnings", _type: "caseStudySection", sectionType: "learnings", title: "Learnings", anchorId: "learnings", layoutVariant: "stack", images: [] },
];

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case Study",
  type: "document",
  groups: [
    { name: "overview", title: "Overview", default: true },
    { name: "narrative", title: "Narrative Sections" },
    { name: "publishing", title: "Publishing & Links" },
  ],
  initialValue: {
    publicationStatus: "published",
    sections: DEFAULT_CASE_STUDY_SECTIONS,
  },
  fields: [
    defineField({
      name: "title",
      title: "Case Study Title",
      type: "string",
      group: "overview",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "overview",
      description: "Match the associated project slug for clean routing (e.g. 'taskly').",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "project",
      title: "Associated Project",
      type: "reference",
      group: "overview",
      to: [{ type: "project" }],
    }),
    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 4,
      group: "overview",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "metadata",
      title: "Metadata Strip",
      type: "array",
      group: "overview",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "value",
              title: "Value",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: "label", subtitle: "value" },
          },
        }),
      ],
    }),
    defineField({
      name: "heroImage",
      title: "Hero Visual / Process Cover",
      type: "image",
      group: "overview",
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: "alt",
          title: "Alt Text",
          type: "string",
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: "caption",
          title: "Caption",
          type: "string",
        }),
      ],
    }),
    defineField({
      name: "sections",
      title: "Case Study Sections",
      description:
        "Add, reorder, or remove structured chapters (Problem & Opportunity, Research, Competitive Analysis, Persona, Ideation, User Flows, Wireframes, Design Decisions, High-Fidelity Designs, Learnings).",
      type: "array",
      group: "narrative",
      of: [defineArrayMember({ type: "caseStudySection" })],
    }),
    defineField({
      name: "publicationStatus",
      title: "Visibility Override",
      type: "string",
      group: "publishing",
      initialValue: "published",
      description:
        "Sanity's native Publish/Unpublish buttons control live visibility automatically. Only switch this to 'Hidden from public site' if you want a published case study temporarily unlisted.",
      options: {
        list: [
          { title: "Visible when published", value: "published" },
          { title: "Hidden from public site", value: "draft" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "figmaSource",
      title: "Figma Source Metadata (Importer Ready)",
      type: "figmaSource",
      group: "publishing",
    }),
  ],
  preview: {
    select: {
      title: "title",
      projectTitle: "project.title",
      media: "heroImage",
      status: "publicationStatus",
      sections: "sections",
    },
    prepare({ title, projectTitle, media, status, sections }) {
      const count = Array.isArray(sections) ? sections.length : 0;
      return {
        title: title || "Untitled Case Study",
        subtitle: [
          status === "draft" ? "Hidden Draft" : "Live",
          projectTitle ? `Project: ${projectTitle}` : null,
          `${count} section${count === 1 ? "" : "s"}`,
        ]
          .filter(Boolean)
          .join(" · "),
        media,
      };
    },
  },
});
