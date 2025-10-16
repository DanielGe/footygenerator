# Implementation Notes

## Recommended Next Enhancements
- **Persistence:** Wire Supabase auth + storage so asset uploads and template saves persist per team, replacing the in-memory mocks.
- **Advanced Editing:** Introduce grouping, smart alignment guides, adjustable snap grids, and per-layer colour palettes, plus richer effect stacks (blur, duotone, LUTs).
- **Animation Timeline:** Extend GSAP integration to support multi-layer keyframes, timeline scrubbing, and export presets that map to FFmpeg.wasm commands.
- **Data Integrations:** Build CSV/Excel ingestion with schema validation and auto-mapping into standings/match tables.
- **Template Marketplace:** Add filtering, preview thumbnails (rendered from Fabric JSON), and the ability to favourite or clone templates.
- **Background Removal Service:** Host rembg (FastAPI) with caching and retry logic, surface progress indicators, and provide WASM fallback in-browser.
- **Template Library Expansion:** Seeds now include 4-3-3 and 4-4-2 lineups, winner-highlighted scorecards, countdown cards (story + feed), goal alerts, signing announcements, story sponsor bumpers, highlights promos, and cutout showcases; all can be synced to Supabase via `pnpm seed:templates`.

## Testing & Tooling
- **Unit Tests:** Add Vitest suites for `CanvasStore`, colour utilities, and FFmpeg helpers; mock Fabric.js interactions with deterministic fixtures.
- **Storybook Coverage:** Document toolbar, sidebars, and panels with interactive stories; integrate visual regression (Chromatic or Loki).
- **E2E Tests:** Author Playwright scenarios covering load-template → tweak → export flows, including background removal success/failure states.
- **CI Pipeline:** GitHub Actions running `pnpm lint`, `pnpm test`, and `pnpm build` across Node 20 and 22 with caching for wasm binaries.
- **Type Safety:** Generate Supabase types via the CLI (`supabase gen types typescript --project-id <id> > lib/types/supabase.ts`) and replace ad-hoc records.
