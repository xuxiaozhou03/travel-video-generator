# Engineering baseline

## Current architecture
- Static site: HTML + CSS + browser JavaScript.
- Content: `site/data/trip.json`.
- Motion: GSAP core, ScrollTrigger and MotionPathPlugin loaded from jsDelivr.
- Hosting: GitHub Pages; publish `site/` directly.
- No bundler or runtime server is required.

## Quality strategy
1. Playwright smoke tests validate page rendering, core navigation, trip data loading and map controls.
2. GitHub Actions runs tests on pushes to `main` and pull requests.
3. The Pages workflow remains responsible only for publishing the static `site/` artifact.
4. Add visual regression, accessibility automation or HTML validation when they provide meaningful coverage; avoid adding tooling without a clear maintenance benefit.

## Dependency policy
Use mature packages with active maintenance and clear documentation. Keep test-only dependencies in `devDependencies`. Avoid adding a framework or build pipeline until the product actually needs one.

## Animation policy
Use the official GreenSock AI skills in `.agents/skills/` as the implementation reference. Prefer timelines for choreography, ScrollTrigger for scroll-bound scenes, `gsap.matchMedia()` for responsive/reduced-motion conditions, and transform/opacity for performance. Every animated experience must have a functional non-animated fallback.
