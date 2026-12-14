import { useEffect } from "react";

export interface PageMeta {
  readonly title: string;
  readonly description: string;
  readonly canonicalPath: string;
}

/** Append the site name unless the title already starts with it. */
export function withSiteName(title: string): string {
  return title.startsWith("SVG Motion") ? title : `${title} · SVG Motion`;
}

export function usePageMeta(meta: PageMeta) {
  useEffect(() => {
    const url = `https://svg-motion.baole.space${meta.canonicalPath}`;
    const set = (selector: string, attribute: string, value: string) =>
      document.querySelector(selector)?.setAttribute(attribute, value);
    document.title = withSiteName(meta.title);
    set('meta[name="description"]', "content", meta.description);
    set('link[rel="canonical"]', "href", url);
    set('meta[property="og:title"]', "content", meta.title);
    set('meta[property="og:description"]', "content", meta.description);
    set('meta[property="og:url"]', "content", url);
    set('meta[name="twitter:title"]', "content", meta.title);
    set('meta[name="twitter:description"]', "content", meta.description);
  }, [meta.canonicalPath, meta.description, meta.title]);
}
