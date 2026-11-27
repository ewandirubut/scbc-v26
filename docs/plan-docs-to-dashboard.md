# Plan: "Documents to Dashboard" home section

1. Baseline: `npm run build` before any change → `docs/build-before.txt` (first-load JS per route).
2. Deps: `three gsap lenis`, dev `@types/three`. Imported only in `src/components/home/DocsToDashboard.tsx`.
3. `page.tsx` is a Server Component → add `src/components/home/DocsToDashboardLazy.tsx` (client, `next/dynamic` with `ssr:false`, poster as loading fallback). page.tsx gets one import + one element. layout.tsx and other routes untouched.
4. Scene (three, tree-shaken named imports): ~8 paper sheets float in, stack, then morph (positions along ring) into a ring matching PortalPreview's Compliance Score ring (track = `--border`, arc = `--success`/`--warning`/`--error` by score, round caps, starts at 12 o'clock). Scroll-driven via GSAP ScrollTrigger (scrub, pinned section). Lenis instance created only while this section is mounted, wired to ScrollTrigger and destroyed on unmount.
5. Fallback poster (static SVG/markup, same ring) for: prefers-reduced-motion, no WebGL, hardwareConcurrency<=4, deviceMemory<=4, saveData. Also used as SSR/loading fallback.
6. Theme: read CSS vars via getComputedStyle at runtime; MutationObserver on `<html data-theme>` + matchMedia(prefers-color-scheme) to recolor.
7. Cleanup: cancel RAF, kill ScrollTriggers/timeline, lenis.destroy(), dispose geometries/materials/renderer, remove listeners/observers.
8. Copy: numbers labelled "Preview" (sample only, no business facts). CTA "Request Access" → `/contact?service=business-solutions#quote`; verify preselect in ContactForm.
9. Verify: `npm test`, `npm run build`; gzip size of 3D chunk(s); compare first-load JS of all routes; zip to /workspace/projects/scbc-v4.zip (excl. node_modules, .next, out).
