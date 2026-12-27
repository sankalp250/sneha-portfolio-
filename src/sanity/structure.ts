import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Portfolio Studio")
    .items([
      S.listItem()
        .title("Projects")
        .schemaType("project")
        .child(
          S.documentTypeList("project")
            .title("Projects")
            .defaultOrdering([{ field: "displayOrder", direction: "asc" }]),
        ),
      S.listItem()
        .title("Case Studies")
        .schemaType("caseStudy")
        .child(
          S.documentTypeList("caseStudy")
            .title("Case Studies")
            .defaultOrdering([{ field: "title", direction: "asc" }]),
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !["project", "caseStudy"].includes(listItem.getId() ?? ""),
      ),
    ]);
