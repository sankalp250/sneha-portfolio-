import { defineArrayMember, defineField, defineType } from "sanity";

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  groups: [
    { name: "overview", title: "Overview", default: true },
    { name: "media", title: "Showcase & Media" },
    { name: "system", title: "Design System" },
    { name: "publishing", title: "Publishing & Links" },
  ],
  fields: [
    defineField({
      name: "title",
      title: "Project Title",
      type: "string",
      group: "overview",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "overview",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      group: "overview",
      description: "Example: Productivity · Task Management · Mobile App",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "shortDescription",
      title: "Short Description",
      type: "text",
      rows: 2,
      group: "overview",
      description: "Concise summary for compact listings and SEO fallback.",
      validation: (Rule) => Rule.required().max(220),
    }),
    defineField({
      name: "fullDescription",
      title: "Full Description",
      type: "text",
      rows: 5,
      group: "overview",
      description: "Verified project description displayed on the homepage and showcase page.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "year",
      title: "Year",
      type: "string",
      group: "overview",
      description: "Optional year or label (e.g. '2025' or 'Concept').",
    }),
    defineField({
      name: "roleLabel",
      title: "Role",
      type: "string",
      group: "overview",
      initialValue: "UI/UX Design",
    }),
    defineField({
      name: "platformLabel",
      title: "Platform",
      type: "string",
      group: "overview",
      initialValue: "Mobile App",
    }),
    defineField({
      name: "formatLabel",
      title: "Format / Type",
      type: "string",
      group: "overview",
      initialValue: "Mobile App",
    }),
    defineField({
      name: "accentTone",
      title: "Cover Frame Tone",
      type: "string",
      group: "overview",
      initialValue: "light",
      options: {
        list: [
          { title: "Light neutral frame", value: "light" },
          { title: "Dark obsidian frame", value: "dark" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "showcaseHighlights",
      title: "Showcase Highlights",
      type: "array",
      group: "overview",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "heading",
              title: "Heading",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "text",
              rows: 3,
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: { title: "heading", subtitle: "description" },
          },
        }),
      ],
    }),
    defineField({
      name: "coverImage",
      title: "Project Cover Image",
      type: "image",
      group: "media",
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
        defineField({
          name: "aspectRatio",
          title: "Aspect Ratio",
          type: "string",
          initialValue: "16/10",
          options: {
            list: [
              { title: "16:10 (Editorial cover)", value: "16/10" },
              { title: "16:9 (Widescreen)", value: "16/9" },
              { title: "4:3", value: "4/3" },
              { title: "3:4 (Portrait)", value: "3/4" },
              { title: "Auto", value: "auto" },
            ],
          },
        }),
      ],
    }),
    defineField({
      name: "showcaseGalleryLayout",
      title: "Showcase Gallery Layout",
      type: "string",
      group: "media",
      initialValue: "gallery-phone",
      description: "Choose 'Mobile phone screen gallery' to prevent cropping tall mobile UI frames.",
      options: {
        list: [
          { title: "Mobile phone screen gallery", value: "gallery-phone" },
          { title: "Two-column grid", value: "grid-2" },
          { title: "Stacked editorial frames", value: "stack" },
          { title: "Full-width diagrams / sheets", value: "diagram" },
        ],
      },
    }),
    defineField({
      name: "showcaseImages",
      title: "Showcase Images",
      description: "Drag and drop multiple UI screenshots at once. Reorder freely.",
      type: "array",
      group: "media",
      of: [defineArrayMember({ type: "showcaseImage" })],
      options: {
        layout: "grid",
      },
    }),
    defineField({
      name: "designSystemImages",
      title: "Design System Images",
      description: "Upload color, typography, spacing, and component sheets.",
      type: "array",
      group: "system",
      of: [defineArrayMember({ type: "showcaseImage" })],
      options: {
        layout: "grid",
      },
    }),
    defineField({
      name: "designSystemTokens",
      title: "Design System Notes",
      type: "array",
      group: "system",
      of: [defineArrayMember({ type: "designSystemToken" })],
    }),
    defineField({
      name: "figmaDesignUrl",
      title: "Figma Design URL",
      type: "url",
      group: "publishing",
      description: "Verified link to the Figma Design file (do not label as an interactive prototype unless separate).",
      validation: (Rule) => Rule.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "caseStudy",
      title: "Associated Case Study",
      type: "reference",
      group: "publishing",
      to: [{ type: "caseStudy" }],
    }),
    defineField({
      name: "featured",
      title: "Featured on Homepage",
      type: "boolean",
      group: "publishing",
      initialValue: false,
    }),
    defineField({
      name: "displayOrder",
      title: "Display Order",
      type: "number",
      group: "publishing",
      initialValue: 1,
      description: "Lower numbers appear first on the homepage and /projects page.",
      validation: (Rule) => Rule.required().min(0),
    }),
    defineField({
      name: "publicationStatus",
      title: "Visibility Override",
      type: "string",
      group: "publishing",
      initialValue: "published",
      description:
        "Sanity's native Publish/Unpublish buttons control live visibility automatically. Only switch this to 'Hidden from public site' if you want a published document temporarily unlisted.",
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
  orderings: [
    {
      title: "Display Order",
      name: "displayOrderAsc",
      by: [{ field: "displayOrder", direction: "asc" }],
    },
    {
      title: "Title A–Z",
      name: "titleAsc",
      by: [{ field: "title", direction: "asc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      category: "category",
      media: "coverImage",
      featured: "featured",
      status: "publicationStatus",
      order: "displayOrder",
    },
    prepare({ title, category, media, featured, status, order }) {
      const badges = [
        typeof order === "number" ? `#${order}` : null,
        featured ? "Featured" : null,
        status === "draft" ? "Hidden Draft" : "Live",
      ]
        .filter(Boolean)
        .join(" · ");
      return {
        title: title || "Untitled Project",
        subtitle: `${badges} — ${category || "Uncategorized"}`,
        media,
      };
    },
  },
});
