import type { Specimen } from "../contracts";
import manifest from "./manifest.json";

// Pixellove names start with a category code ("Des Wand 2", "Cld Cloud Phone").
// Display labels drop it; slug, file and originalName keep the source name.
const CATEGORY_PREFIX = /^(?:Cel|Cha|Cld|Cle|Clo|Com|Con|Db|Des|Gen) (?=\S)/;

export const specimens: readonly Specimen[] = manifest.specimens.map(
  (specimen) => ({
    ...specimen,
    label: specimen.label.replace(CATEGORY_PREFIX, ""),
    source: `/specimens/${specimen.file}`,
  }),
);

export function specimenBySlug(slug: string): Specimen {
  return specimens.find((specimen) => specimen.slug === slug) ?? specimens[0]!;
}
