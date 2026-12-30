# Changelog

All notable changes to this project are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-30

### Added

- `reducedMotion: "respect" | "ignore"` option for `animateSvg`, `mountSvgMotion`, and the React hook/component.

### Changed

- **BREAKING (behavior):** animations now respect `prefers-reduced-motion: reduce` by default (zero duration/delay/stagger, one iteration; final state shown immediately). Pass `reducedMotion: "ignore"` to keep the previous always-animate behavior.
- Package `engines.node` lowered from `>=22` to `>=18` (still ESM-only; Node 22 stays the development toolchain).
- Package identity is `@baolq/svg-motion`; repository, bugs and homepage URLs point to `unique01082/svg-motion`. The cross-instance id sequence key is now `Symbol.for("@baolq/svg-motion.instance-sequence")`, so instances loaded from the old `@baole-space` package no longer share a counter with this one.
- Bump `dompurify` to `^3.5.2` (GHSA-mrv2-3pqr-j5jr).

### Fixed

- Sanitization no longer throws a `TypeError` when DOMPurify returns no fragment; it reports `SANITIZATION_FAILED` instead.

### Internal

- Docs site (`apps/docs`) with playground, specimens, SEO, GA4, gzip and security headers, and a `/release.json` endpoint; none of it ships in the npm tarball.
- Tarball (`npm pack`): 72.7 kB packed / 281 kB unpacked, 9 files. Sourcemaps are 199 kB of the unpacked size and are kept on purpose (packed size without them: 26.2 kB).

## [0.1.0] - 2026-08-15

### Added

- Framework-agnostic `prepareSvg`, `animateSvg`, and `mountSvgMotion` APIs for SVG markup, URL, `File`, `Blob`, and `SVGSVGElement` sources.
- Draw, fade, scale, stagger, and pulse presets backed by the browser Web Animations API.
- Playback controllers with play, pause, reverse, restart, finish, cancel, seek, destroy, state, diagnostics, and observable completion.
- Optional React component and hook entry at `@baolq/svg-motion/react`, including lifecycle callbacks, typed status, source cancellation, SSR-safe imports, and accessible SVG defaults.
- DOMPurify-based sanitization with SVG-specific CSS and resource hardening, safe bitmap support, internal ID namespacing, byte limits, typed errors, and code/count-only diagnostics.
- Strict TypeScript declarations and ESM packaging for Node.js 22 and evergreen browsers.
- Unit, security, package, and native integration coverage across Chromium, Firefox, and WebKit, plus packed Vanilla and React consumer tests.

[Unreleased]: https://github.com/unique01082/svg-motion/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/unique01082/svg-motion/compare/npm-baolq-v0.1.0...v0.2.0
[0.1.0]: https://github.com/unique01082/svg-motion/releases/tag/npm-baolq-v0.1.0
