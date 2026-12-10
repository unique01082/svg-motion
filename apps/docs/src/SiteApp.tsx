import { useEffect } from "react";
import { matchPath, Route, Routes, useLocation } from "react-router-dom";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { HomePage } from "./pages/HomePage";
import { DocsPage } from "./pages/DocsPage";
import { PlaygroundPage } from "./pages/PlaygroundPage";
import { ChangelogPage } from "./pages/ChangelogPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { RouteErrorBoundary } from "./components/SiteErrorBoundary";
import { trackPageview } from "./lib/analytics";

const routePatterns = [
  "/",
  "/docs/:version/:slug",
  "/playground",
  "/changelog",
];

function RouteAnalytics() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Send the route pattern, never the real path (no slugs/IDs in GA4).
    trackPageview(
      routePatterns.find((p) => matchPath({ path: p, end: true }, pathname)) ??
        "*",
    );
  }, [pathname]);
  return null;
}

export function SiteRoutes() {
  return (
    <div className="site-shell">
      <RouteAnalytics />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <div id="main-content">
        <RouteErrorBoundary>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/docs/:version/:slug" element={<DocsPage />} />
            <Route path="/playground" element={<PlaygroundPage />} />
            <Route path="/changelog" element={<ChangelogPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </RouteErrorBoundary>
      </div>
      <SiteFooter />
    </div>
  );
}
