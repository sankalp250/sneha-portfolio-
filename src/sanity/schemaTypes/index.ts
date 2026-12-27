import type { SchemaTypeDefinition } from "sanity";
import { project } from "./documents/project";
import { caseStudy } from "./documents/caseStudy";
import { caseStudySection } from "./objects/caseStudySection";
import { designSystemToken } from "./objects/designSystemToken";
import { figmaSource } from "./objects/figmaSource";
import { portableText } from "./objects/portableText";
import { showcaseImage } from "./objects/showcaseImage";

export const schemaTypes: SchemaTypeDefinition[] = [
  // Documents
  project,
  caseStudy,
  // Reusable objects
  showcaseImage,
  designSystemToken,
  caseStudySection,
  portableText,
  figmaSource,
];
