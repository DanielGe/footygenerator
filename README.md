# Sports Content Generator

A Canva-style editor tailored for football clubs, leagues, and media teams. Built with Next.js 15, React 19, and Fabric.js, the application delivers high-tempo sports workflows, animation-ready templates, and export tooling for every social platform.

## Getting Started

1. Install dependencies (recommended: `pnpm install`).
2. Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_USE_SUPABASE=false` if you want to run purely offline; otherwise fill in your Supabase credentials (URL, anon key, service role key). When using Supabase Storage, create an `assets` bucket (or set `SUPABASE_ASSETS_BUCKET`) and enable public access for downloads.
3. Run the development server with `pnpm dev` and open `http://localhost:3000`.
4. Launch Storybook with `pnpm storybook` to iterate on isolated UI components.
5. When Supabase credentials are configured, run `pnpm seed:templates` to sync the locked template library into your project database.

> ⚠️ The React 19 + Next.js 15 stack requires the latest canary releases. Pin versions carefully and prefer pnpm for workspace performance.

## Key Features

- **Live Fabric.js Canvas:** Add text, shapes, and club or sponsor assets, manage layers, undo/redo, and export PNG snapshots instantly.
- **MobX Editor Core:** A reactive `CanvasStore` syncs Fabric objects with the UI and tracks history for undo/redo and layer state.
- **Template System:** Prebuilt matchday, sponsor, and marketing layouts (Fabric JSON) load from Supabase or bundled seed data, can be deep-linked via `/editor?template=<id>`, and the current canvas can be saved back into the library.
- **Asset Library:** Drag-and-drop ready logos, overlays, and gradients fetched via API routes. Upload your own imagery or extend via Supabase Storage (automatically stored in the configured bucket when Supabase credentials are present).
- **Data Panels:** Fetch league standings, push formatted tables onto the canvas, and sync match metadata into headline text.
- **Effects & Cutouts:** Adjust opacity, rotation, and glow, and trigger background removal via the `/api/background` endpoint (falls back to the original image when no service URL is set).
- **GSAP Animations:** Animate the selected layer with slide presets to prototype social-ready motion before exporting.
- **Snap + Hotkeys:** Toggle snap-to-grid overlays, and drive the editor with familiar shortcuts for undo/redo and layer deletion.
- **Instant Uploads:** Drop images straight into the asset drawer—files appear instantly, are tagged as "New", and land on the canvas automatically.

## Infrastructure & API

- **Supabase Ready:** API routes invoke Supabase tables (`templates`, `assets`, `matches`, `standings`) when credentials are present. Without them, in-memory mock data powers the experience.
- **Background Removal:** Point `REM_BGF_SERVICE_URL` at a rembg microservice (or keep empty to return the untouched asset).
- **Export Helpers:** `lib/utils/exporter.ts` lays the groundwork for FFmpeg.wasm animated exports (MP4/GIF/WebM).

## Project Structure

```text
app/            # App Router routes, server actions, API handlers
components/     # Reusable UI + editor widgets (toolbar, sidebars, panels)
lib/            # Supabase client, Fabric/MobX stores, utilities
public/         # Static assets, starter templates and overlays
storybook/      # Component stories and design system docs (coming soon)
```

## Current Roadmap

- [ ] Persist user templates and assets to Supabase with auth-aware server actions
- [ ] Expand GSAP timelines to support keyframes, easing presets, and FFmpeg exports
- [ ] Add drag handles for alignment guides, snap-to-grid, and grouping tools
- [ ] Build out Storybook coverage for toolbar, sidebars, panels, and layer cards
- [ ] Ship Vitest suites for MobX store logic and utility layers
- [ ] Integrate CSV/Excel ingestion for standings & fixture imports
# shopify
