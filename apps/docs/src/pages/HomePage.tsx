import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { MotionPreview } from "../components/MotionPreview";
import { specimenBySlug, specimens } from "../specimens/specimens";
import { usePageMeta } from "../hooks/usePageMeta";

const HERO_PRESETS = ["draw", "fade", "scale", "stagger", "pulse"] as const;
type HeroPreset = (typeof HERO_PRESETS)[number];
interface HeroPick {
  readonly slug: string;
  readonly preset: HeroPreset;
  readonly duration: number;
  readonly n: number;
}

function pickRandom<T>(items: readonly T[], not?: T): T {
  const pool = items.length > 1 ? items.filter((i) => i !== not) : items;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

function nextHero(prev: HeroPick): HeroPick {
  return {
    slug: pickRandom(
      specimens.map((s) => s.slug),
      prev.slug,
    ),
    preset: pickRandom(HERO_PRESETS, prev.preset),
    duration: 1200 + Math.floor(Math.random() * 12) * 100,
    n: prev.n + 1,
  };
}

const SECTION_STYLE = {
  maxWidth: "72ch",
  margin: "3rem auto",
  padding: "0 1.5rem",
} as const;

export function HomePage() {
  usePageMeta({
    title: "SVG Motion — Animate any SVG with a safe TypeScript library",
    description:
      "Animate any SVG with a safe, framework-agnostic TypeScript library.",
    canonicalPath: "/",
  });
  // Deterministic first pick keeps prerendered HTML and hydration identical.
  const [pick, setPick] = useState<HeroPick>({
    slug: "des-wand-2",
    preset: "draw",
    duration: 1700,
    n: 1,
  });
  const hero = specimenBySlug(pick.slug);
  const advance = useCallback(() => setPick(nextHero), []);
  useEffect(() => {
    advance();
  }, [advance]);
  const reduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const onHeroFinish = useCallback(() => {
    if (reduced) return;
    const t = window.setTimeout(advance, 900);
    heroTimer.current = t;
  }, [advance, reduced]);
  const heroTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (heroTimer.current !== null) window.clearTimeout(heroTimer.current);
    },
    [],
  );
  const [capSlugs, setCapSlugs] = useState<readonly string[]>([
    "cld-cloud-network-folder",
    "com-laptop-code",
    "gen-heart-rate",
  ]);
  useEffect(() => {
    const pool = specimens.map((s) => s.slug);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    setCapSlugs(pool.slice(0, 3));
  }, []);
  const capabilities = [
    {
      specimen: specimenBySlug(capSlugs[0]!),
      preset: "draw" as const,
      title: "Prepare",
      description:
        "Validate, sanitize and namespace before a source reaches the page.",
    },
    {
      specimen: specimenBySlug(capSlugs[1]!),
      preset: "stagger" as const,
      title: "Compose",
      description: "Five presets cover line work, leaves and compositions.",
    },
    {
      specimen: specimenBySlug(capSlugs[2]!),
      preset: "pulse" as const,
      title: "Control",
      description:
        "Seek, reverse, finish and restore through a typed lifecycle.",
    },
  ];
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">
            SVG INPUT / NATIVE MOTION / ZERO RUNTIME EVAL
          </p>
          <h1 aria-label="Motion, measured.">
            Motion,
            <br />
            <em>measured.</em>
          </h1>
          <p>
            Prepare arbitrary SVG sources, protect the document boundary, and
            drive native animation through one predictable controller.
          </p>
          <div className="hero-actions">
            <Link
              className="button button--primary"
              to="/docs/0.1/getting-started"
            >
              Start with 0.1
            </Link>
            <Link className="button" to="/playground">
              Open Playground
            </Link>
          </div>
          <dl className="hero-facts">
            <div>
              <dt>INPUT</dt>
              <dd>Markup · URL · File · Node</dd>
            </div>
            <div>
              <dt>ENGINE</dt>
              <dd>Web Animations API</dd>
            </div>
            <div>
              <dt>ADAPTERS</dt>
              <dd>Core · React 18+</dd>
            </div>
          </dl>
        </div>
        <div className="hero-instrument">
          <header>
            <span>SPECIMEN / {hero.label.toUpperCase()}</span>
            <strong>{pick.preset.toUpperCase()}</strong>
          </header>
          <MotionPreview
            key={pick.n}
            source={hero.source}
            label={hero.label}
            preset={pick.preset}
            duration={pick.duration}
            autoplay
            onFinish={onHeroFinish}
          />
          <footer>
            <span>{String(pick.n).padStart(2, "0")}</span>
            <span>SVGGeometryElement</span>
            <span>{pick.duration}ms</span>
          </footer>
        </div>
      </section>
      <section className="capability-strip" aria-label="Library capabilities">
        {capabilities.map(({ specimen, preset, title, description }) => (
          <article key={`${title}-${specimen.slug}`}>
            <MotionPreview
              className="capability-icon"
              source={specimen.source}
              label={`${title}: ${specimen.label}`}
              preset={preset}
              duration={1400}
              autoplay
              compact
            />
            <h2>{title}</h2>
            <p>{description}</p>
          </article>
        ))}
      </section>
      <section style={SECTION_STYLE} aria-labelledby="how">
        <h2 id="how">How it works</h2>
        <p>
          SVG Motion treats every source as untrusted. It first prepares the
          markup: the source is validated, sanitized and namespaced so ids and
          references from one file never collide with another. It then animates
          the prepared geometry through the browser's native Web Animations API,
          using one of five presets — draw, fade, scale, stagger and pulse.
          Finally a typed controller lets you seek, reverse, finish and restore
          the animation, so the page always returns to a known state. There is
          no runtime eval and no framework requirement.
        </p>
      </section>
      <section style={SECTION_STYLE} aria-labelledby="start">
        <h2 id="start">Quick start</h2>
        <p>
          Install the package, then mount any SVG string, URL, file or node into
          a container element and pick a preset.
        </p>
        <pre style={{ maxWidth: "100%", overflowX: "auto" }}>
          <code>{`pnpm add @baolq/svg-motion

import { mountSvgMotion } from "@baolq/svg-motion";

const instance = await mountSvgMotion(
  document.querySelector("#stage"),
  '<svg viewBox="0 0 120 40"><path d="M8 32C32 4 76 4 112 32"/></svg>',
  { preset: "draw", duration: 1200 },
);

instance.controller.restart();`}</code>
        </pre>
        <p>
          Read <Link to="/docs/0.1/getting-started">Getting started</Link>, the{" "}
          <Link to="/docs/0.1/core">Core API</Link> or the{" "}
          <Link to="/docs/0.1/react">React adapter</Link>. Source code lives on{" "}
          <a href="https://github.com/unique01082/svg-motion">GitHub</a>;
          releases are listed in the <Link to="/changelog">changelog</Link>.
        </p>
      </section>
      <section style={SECTION_STYLE} aria-labelledby="faq">
        <h2 id="faq">FAQ</h2>
        <details>
          <summary>Does it need eval or a build plugin?</summary>
          <p>
            No. SVG Motion runs without eval, inline scripts or build-time
            plugins; animation is delegated to the Web Animations API built into
            the browser.
          </p>
        </details>
        <details>
          <summary>Can I use it with React?</summary>
          <p>
            Yes. The optional React entry works with React 18 or newer; the core
            package has no framework dependency and React is only an optional
            peer dependency.
          </p>
        </details>
        <details>
          <summary>Is untrusted SVG safe to animate?</summary>
          <p>
            Sources are validated and sanitized before they reach the page, and
            internal references are namespaced. See the{" "}
            <Link to="/docs/0.1/guides">security and deployment guides</Link>{" "}
            for the exact guarantees.
          </p>
        </details>
        <details>
          <summary>Which browsers are supported?</summary>
          <p>
            Any current browser that implements the Web Animations API. Check
            the <Link to="/docs/0.1/reference">reference</Link> for details and
            limits.
          </p>
        </details>
      </section>
    </main>
  );
}
