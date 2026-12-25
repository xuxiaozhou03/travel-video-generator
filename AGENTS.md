# Repository working agreement

## Project
A static, Chinese-language Hangzhou West Lake travel journal deployed to GitHub Pages from `site/`. Keep the current no-build architecture unless a concrete need justifies changing it.

## Default workflow
- The owner explicitly prefers direct development on `main`; make focused, reversible commits directly to `main`.
- Inspect the current implementation and relevant data/assets before editing. Preserve the editorial design and existing content model unless asked to redesign.
- Prefer established, maintained libraries and official skills over custom abstractions. Do not add dependencies for problems already solved by the platform or current stack.
- Keep dependencies minimal. Pin versions where practical; explain any new runtime dependency.
- After changes, run the relevant automated checks and inspect the resulting GitHub Actions run. Never claim visual/browser verification unless it actually ran.

## Frontend conventions
- Vanilla HTML, CSS, and JavaScript; no framework or bundler by default.
- Keep trip content in `site/data/trip.json`; keep presentation in `site/index.html`, `site/styles.css`, and `site/app.js`.
- Use semantic HTML, meaningful image alt text, keyboard-accessible controls, visible focus states, and responsive layouts.
- Treat `prefers-reduced-motion` as a first-class requirement. Content must remain usable if GSAP or an external CDN fails.
- Escape untrusted content before inserting it into HTML. Prefer DOM APIs over inline event handlers.
- Avoid layout-thrashing animations; prefer transforms and opacity. Register GSAP plugins before use and clean up scoped animations/ScrollTriggers.

## GSAP skills
Before writing or reviewing animation code, read the relevant official vendored skill(s) under `.agents/skills/`:
- `gsap-core`: tweens, easing, matchMedia and reduced motion
- `gsap-timeline`: sequencing and timeline composition
- `gsap-scrolltrigger`: scroll-linked motion, pinning, refresh and cleanup
- `gsap-plugins`: plugin selection and registration
- `gsap-performance`: rendering performance and cleanup

These are copied from the official [GreenSock GSAP Skills](https://github.com/greensock/gsap-skills) repository under its MIT license. Keep attribution and refresh from upstream when updating them.

## Quality gates
- Run `npm test` before considering a change complete.
- Keep Playwright smoke tests representative of real user journeys.
- Check GitHub Actions after each push to `main`; fix regressions rather than ignoring failures.
- For visual changes, verify desktop and mobile layouts in a real browser when browser tooling is available.
- Keep the production site build-free: GitHub Pages publishes the `site/` directory directly.
