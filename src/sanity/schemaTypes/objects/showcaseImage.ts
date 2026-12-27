import { defineField, defineType } from "sanity";

/**
 * Reusable image object supporting multi-upload galleries, mobile portrait UI screens
 * (via object-contain fitMode and "phone" aspectRatio), captions, ordering, and future
 * Figma importer references.
 */
export const showcaseImage = defineType({
  name: "showcaseImage",
  title: "Showcase Image",
  type: "object",
  fields: [
    defineField({
      name: "image",
      title: "Image Asset",
      type: "image",
      options: {
        hotspot: true,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Alt Text",
      type: "string",
      description: "Concise description for accessibility and SEO.",
      validation: (Rule) => Rule.required().max(180),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
    }),
    defineField({
      name: "screenCategory",
      title: "Screen Category",
      type: "string",
      options: {
        list: [
          { title: "Overview / Cover", value: "overview" },
          { title: "Onboarding / Login", value: "onboarding" },
          { title: "Core Workspace / Home", value: "core" },
          { title: "Discovery / Browse", value: "discovery" },
          { title: "Detail View", value: "detail" },
          { title: "Feature Flow", value: "flow" },
          { title: "UI States (Loading / Empty / Error)", value: "states" },
          { title: "Checkout / Completion", value: "checkout" },
          { title: "Design System / Components", value: "system" },
          { title: "Research / Diagram", value: "diagram" },
          { title: "Other", value: "other" },
        ],
      },
    }),
    defineField({
      name: "aspectRatio",
      title: "Aspect Ratio",
      type: "string",
      initialValue: "16/10",
      options: {
        list: [
          { title: "Auto (original image ratio)", value: "auto" },
          { title: "16:10 (Editorial showcase)", value: "16/10" },
          { title: "16:9 (Widescreen / Diagram)", value: "16/9" },
          { title: "4:3 (Standard frame)", value: "4/3" },
          { title: "3:4 (Portrait card)", value: "3/4" },
          { title: "Mobile Phone (~9:19.5)", value: "phone" },
          { title: "1:1 (Square)", value: "1/1" },
        ],
      },
    }),
    defineField({
      name: "fitMode",
      title: "Image Fit",
      type: "string",
      initialValue: "cover",
      description: "Use 'Contain' for tall mobile UI screens and diagrams so nothing gets cropped.",
      options: {
        list: [
          { title: "Cover (fill frame)", value: "cover" },
          { title: "Contain (show full screen, no crop)", value: "contain" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "displayOrder",
      title: "Display Order",
      type: "number",
      initialValue: 0,
    }),
    defineField({
      name: "figmaSource",
      title: "Figma Source",
      type: "figmaSource",
    }),
  ],
  preview: {
    select: {
      title: "caption",
      subtitle: "screenCategory",
      alt: "alt",
      media: "image",
      order: "displayOrder",
    },
    prepare({ title, subtitle, alt, media, order }) {
      return {
        title: title || alt || "Untitled image",
        subtitle: [subtitle, typeof order === "number" ? `Order: ${order}` : null]
          .filter(Boolean)
          .join(" · "),
        media,
      };
    },
  },
});
