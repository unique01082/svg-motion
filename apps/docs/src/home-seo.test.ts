import { describe, expect, it } from "vitest";
import { withSiteName } from "./hooks/usePageMeta";
import { routeMeta } from "./entry-server";

describe("home page SEO title", () => {
  it("does not repeat the site name", () => {
    const { title } = routeMeta("/");
    expect(title.length).toBeLessThanOrEqual(60);
    expect(withSiteName(title)).toBe(title);
    expect(withSiteName(title).match(/SVG Motion/g)).toHaveLength(1);
  });

  it("still appends the site name to inner pages", () => {
    expect(withSiteName("Playground")).toBe("Playground · SVG Motion");
    expect(withSiteName(routeMeta("/changelog").title)).toBe(
      "Changelog · SVG Motion",
    );
  });
});
