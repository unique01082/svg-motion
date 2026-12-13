import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distRoot = resolve(appRoot, "dist");
const template = readFileSync(resolve(distRoot, "index.html"), "utf8");
const server = await import(
  pathToFileURL(resolve(appRoot, "dist-ssr/entry-server.js"))
);
const origin = "https://svg-motion.baole.space";

function escapeAttribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
}

// Keep in sync with withSiteName() in src/hooks/usePageMeta.ts: the site name
// is appended once, and never to titles that already start with it.
function withSiteName(title) {
  return title.startsWith("SVG Motion") ? title : `${title} · SVG Motion`;
}

// Prettier wraps long <meta> tags over several lines, so match any whitespace between the attributes,
// and fail the build when a tag is missing instead of shipping the homepage text on every page.
function replaceMeta(html, key, value, route) {
  const tag = new RegExp(`(<meta\\s+${key}\\s+content=")[^"]*("\\s*\\/>)`);
  if (!tag.test(html))
    throw new Error(`Route ${route}: <meta ${key}> not found in index.html.`);
  return html.replace(
    tag,
    (_, open, close) => open + escapeAttribute(value) + close,
  );
}

for (const route of server.knownRoutes) {
  const meta = server.routeMeta(route);
  const canonical = `${origin}${meta.canonicalPath}`;
  let html = template
    .replace("<!--app-html-->", server.render(route))
    .replace(
      '<div id="root">',
      `<div id="root" data-prerendered-route="${route}">`,
    )
    .replace(
      /<title>.*?<\/title>/,
      `<title>${escapeAttribute(withSiteName(meta.title))}</title>`,
    )
    .replace(/(<link rel="canonical" href=")[^"]*(" \/>)/, `$1${canonical}$2`)
    .replace(
      "<!--head-tags-->",
      `<meta name="generator" content="SVG Motion static renderer" />`,
    );
  html = replaceMeta(html, 'name="description"', meta.description, route);
  html = replaceMeta(html, 'property="og:title"', meta.title, route);
  html = replaceMeta(
    html,
    'property="og:description"',
    meta.description,
    route,
  );
  html = replaceMeta(html, 'property="og:url"', canonical, route);
  html = replaceMeta(html, 'name="twitter:title"', meta.title, route);
  html = replaceMeta(
    html,
    'name="twitter:description"',
    meta.description,
    route,
  );
  const output =
    route === "/"
      ? resolve(distRoot, "index.html")
      : resolve(distRoot, `.${route}/index.html`);
  mkdirSync(dirname(output), { recursive: true });
  writeFileSync(output, html);
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${server.knownRoutes.map((route) => `  <url><loc>${origin}${route}</loc></url>`).join("\n")}\n</urlset>\n`;
writeFileSync(resolve(distRoot, "sitemap.xml"), sitemap);
writeFileSync(
  resolve(distRoot, "robots.txt"),
  `User-Agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
);

for (const route of server.knownRoutes) {
  const output =
    route === "/"
      ? resolve(distRoot, "index.html")
      : resolve(distRoot, `.${route}/index.html`);
  const html = readFileSync(output, "utf8");
  if (!html.includes("data-reactroot") && !html.includes("site-shell"))
    throw new Error(`Route ${route} was not rendered.`);
  if (!html.includes(`${origin}${route === "/" ? "/" : route}`))
    throw new Error(`Route ${route} is missing its canonical URL.`);
}
