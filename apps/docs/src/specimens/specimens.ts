import type { Specimen } from "../contracts";
import manifest from "./manifest.json";

// Pixellove names start with a category code ("Des Wand 2", "Cld Cloud Phone").
// Display labels drop it; slug, file and originalName keep the source name.
const CATEGORY_PREFIX = /^(?:Cel|Cha|Cld|Cle|Clo|Com|Con|Db|Des|Gen) (?=\S)/;

// Drops the category code only where the shorter name stays unique in the
// list ("Con Protractor" and "Des Protractor" keep their codes).
export function displayLabels(labels: readonly string[]): string[] {
  const stripped = labels.map((label) => label.replace(CATEGORY_PREFIX, ""));
  const counts = new Map<string, number>();
  for (const name of stripped) counts.set(name, (counts.get(name) ?? 0) + 1);
  return labels.map((label, index) =>
    counts.get(stripped[index]!) === 1 ? stripped[index]! : label,
  );
}

const labels = displayLabels(manifest.specimens.map(({ label }) => label));

export const specimens: readonly Specimen[] = manifest.specimens.map(
  (specimen, index) => ({
    ...specimen,
    label: labels[index]!,
    source: `/specimens/${specimen.file}`,
  }),
);

export function specimenBySlug(slug: string): Specimen {
  return specimens.find((specimen) => specimen.slug === slug) ?? specimens[0]!;
}
