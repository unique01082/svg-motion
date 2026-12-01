import { describe, expect, it } from "vitest";
import manifest from "./manifest.json";
import { displayLabels, specimenBySlug, specimens } from "./specimens";

describe("Pixellove specimens", () => {
  it("exposes all licensed icons with stable English labels", () => {
    expect(specimens).toHaveLength(50);
    expect(specimens.map(({ slug }) => slug)).toEqual(
      manifest.specimens.map(({ slug }) => slug),
    );
    expect(
      specimens.every(
        ({ label, source }) => label && source.startsWith("/specimens/"),
      ),
    ).toBe(true);
  });

  it("resolves a slug and falls back to the first specimen", () => {
    expect(specimenBySlug("des-wand-2").originalName).toBe("Des Wand 2");
    expect(specimenBySlug("des-wand-2").label).toBe("Wand 2");
    expect(specimenBySlug("db-copy").label).toBe("Copy");
    expect(specimenBySlug("missing")).toBe(specimens[0]);
  });

  it("drops the category code only when the shorter name stays unique", () => {
    expect(
      displayLabels(["Con Protractor", "Des Protractor", "Des Wand 2", "Db"]),
    ).toEqual(["Con Protractor", "Des Protractor", "Wand 2", "Db"]);
    const labels = specimens.map(({ label }) => label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});
