import { defineField, defineType } from "sanity";

export const designSystemToken = defineType({
  name: "designSystemToken",
  title: "Design System Note",
  type: "object",
  fields: [
    defineField({
      name: "group",
      title: "Category",
      type: "string",
      options: {
        list: [
          { title: "Color", value: "Color" },
          { title: "Typography", value: "Typography" },
          { title: "Spacing", value: "Spacing" },
          { title: "Elevation", value: "Elevation" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "name",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "valueNote",
      title: "Description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "name", subtitle: "group" },
  },
});
