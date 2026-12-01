declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID as
  string | undefined;
const GITHUB_URL = "https://github.com/unique01082/svg-motion";
const presets = ["draw", "fade", "scale", "stagger", "pulse"];
const easings = [
  "linear",
  "ease",
  "ease-in",
  "ease-out",
  "ease-in-out",
  "cubic-bezier(0.4, 0, 0.2, 1)",
  "cubic-bezier(0.34, 1.56, 0.64, 1)",
  "cubic-bezier(0.68, -0.55, 0.27, 1.55)",
  "steps(4, end)",
];
const sourceModes = ["markup", "url", "file"];
const actions = ["play", "pause", "reverse", "restart", "finish", "cancel"];
let initialized = false;

const on = () =>
  typeof window !== "undefined" &&
  typeof window.gtag === "function" &&
  Boolean(measurementId);

// Only fixed enum values are ever sent; anything else collapses to "other".
const oneOf = (list: readonly string[], value: string | undefined) =>
  value !== undefined && list.includes(value) ? value : "other";

export function trackPageview(routePattern: string) {
  if (!on()) return;
  const page = {
    page_location: `${window.location.origin}${routePattern}`,
    page_path: routePattern,
    page_title: routePattern,
  };
  // Later events (playground_*, outbound clicks) inherit this instead of the real URL and query.
  window.gtag?.("set", page);
  window.gtag?.("event", "page_view", page);
}

export function trackEvent(name: string, params: Record<string, string> = {}) {
  if (!on()) return;
  window.gtag?.("event", name, params);
}

function attach() {
  document.addEventListener(
    "click",
    (e) => {
      if (!(e.target instanceof Element)) return;
      if (
        e.target
          .closest("a[href]")
          ?.getAttribute("href")
          ?.startsWith(GITHUB_URL)
      ) {
        trackEvent("docs_outbound_github_click");
        return;
      }
      const b = e.target.closest(".transport button");
      if (b) {
        trackEvent("playground_transport_action", {
          action: oneOf(actions, b.textContent?.trim().toLowerCase()),
        });
      }
    },
    true,
  );
  document.addEventListener(
    "change",
    (e) => {
      const t = e.target;
      if (t instanceof HTMLSelectElement) {
        const label = t.getAttribute("aria-label");
        if (label === "Preset") {
          trackEvent("playground_preset_apply", {
            control: "preset",
            value: oneOf(presets, t.value),
          });
        } else if (label === "Easing") {
          trackEvent("playground_preset_apply", {
            control: "easing",
            value: oneOf(easings, t.value),
          });
        }
      } else if (
        t instanceof HTMLInputElement &&
        t.type === "radio" &&
        t.name === "source-mode"
      ) {
        const mode = t.closest("label")?.textContent?.trim();
        if (mode !== undefined && sourceModes.includes(mode)) {
          trackEvent("playground_source_change", { source_type: mode });
        }
      }
    },
    true,
  );
}

export function initAnalytics() {
  if (initialized || typeof window === "undefined" || !measurementId) return;
  initialized = true;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag.js requires the `arguments` object, not a rest array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  // Must precede "js": the Google tag self-configures on "js" and sends its own page_view from the raw
  // URL (query included) and document.title, ignoring send_page_view on "config"; this set suppresses it.
  window.gtag("set", { send_page_view: false });
  window.gtag("js", new Date());
  window.gtag("config", measurementId, { send_page_view: false });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(s);
  attach();
}
