import { defineField, defineType } from "sanity";

/**
 * Extensible metadata reserved for a future Figma frame importer workflow.
 * Stores stable Figma identifiers so re-syncing can update existing assets
 * without duplicating uploads.
 */
export const figmaSource = defineType({
  name: "figmaSource",
  title: "Figma Source Metadata",
  type: "object",
  options: {
    collapsible: true,
    collapsed: true,
  },
  fields: [
    defineField({
      name: "fileKey",
      title: "Figma File Key",
      type: "string",
    }),
    defineField({
      name: "fileUrl",
      title: "Figma File URL",
      type: "url",
      validation: (Rule) => Rule.uri({ scheme: ["https"] }),
    }),
    defineField({
      name: "pageId",
      title: "Page ID",
      type: "string",
    }),
    defineField({
      name: "nodeId",
      title: "Frame / Node ID",
      type: "string",
    }),
    defineField({
      name: "lastSyncedAt",
      title: "Last Synced At",
      type: "datetime",
      readOnly: true,
    }),
  ],
});
