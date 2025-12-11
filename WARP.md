# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project Overview

This project is a Xiaohongshu (小红书) image downloader / watermark-removal helper, now structured as a **Vue + Vite frontend** talking to a **Cloudflare Workers API backend**. The backend currently returns demo data; real parsing/downloading logic must be implemented in a compliant way.

Key goals from `README.md`:

- Paste a Xiaohongshu share link or text
- (Backend) Extract image URLs from the shared post (currently stubbed)
- Preview images in the browser
- Offer image download capability while staying within Xiaohongshu terms and applicable law
- Deploy with front–back-end separation using Cloudflare Pages (frontend) and Workers (backend)

## How to Run / Develop

### Frontend (Vue + Vite)

- Location: `frontend/`
- Dev server:
  - From `frontend/`: `npm install`
  - Then: `npm run dev`
  - Default URL: `http://localhost:5173`
- The frontend calls the backend via `VITE_API_BASE`:
  - Local dev default: `http://127.0.0.1:8787`
  - Override by creating `.env.local` in `frontend/`:
    - `VITE_API_BASE=http://127.0.0.1:8787` (for local Worker)
    - or production Worker URL when deployed.

### Backend (Cloudflare Worker API)

- Location: `worker/`
- Config: `worker/wrangler.toml` (entrypoint `src/worker.js`)
- Scripts (via `worker/package.json`):
  - Install deps: `npm install`
  - Local dev: `npm run dev` (uses `wrangler dev`)
  - Deploy: `npm run deploy`
- API contract:
  - `POST /api/parse`
  - Request body JSON: `{ "shareText": "..." }`
  - Response JSON:
    - On success: `{ success: true, images: [{ url, filename }...], message: "" }`
    - On failure: `{ success: false, images: [], message: "错误原因" }`
- The Worker currently returns placeholder `demoImages`; real Xiaohongshu parsing logic should replace this in `src/worker.js` under the `TODO` block.

## High-Level Architecture

### Frontend (`frontend/`)

- `frontend/index.html`
  - Vite entry HTML, mounting Vue app into `#app` and loading `/src/main.js`.
- `frontend/src/main.js`
  - Creates and mounts the Vue app with `App.vue`.
- `frontend/src/App.vue`
  - Single-page UI containing:
    - Textarea for Xiaohongshu share text.
    - Primary action button to trigger parsing.
    - Legal/ToS warning copy.
    - Error message area.
    - Responsive image grid rendering the `images` returned from the Worker, each with an `<img>` preview and a `<a download>` link.
  - Business flow:
    - Validate non-empty input.
    - `fetch` to `${API_BASE}/api/parse` with JSON `{ shareText }`.
    - On `success: true`, bind returned `images` into the grid; otherwise show `errorMessage`.

### Backend (`worker/`)

- `worker/wrangler.toml`
  - Defines the Worker name, entry (`src/worker.js`), and compatibility date.
- `worker/src/worker.js`
  - Exports a default object with `fetch` handler.
  - Routes `POST /api/parse`:
    - Parses JSON body.
    - Validates `shareText`.
    - Returns demo `images` array in the expected format.
  - Handles CORS and preflight (`OPTIONS`) with permissive `Access-Control-Allow-*` headers.
- `worker/package.json`
  - Provides `npm run dev` and `npm run deploy` wrappers for `wrangler`.

## Notes for Future Warp Agents

- Treat `VITE_API_BASE` as the single source of truth for the backend URL; prefer configuring it via environment variables instead of hardcoding.
- When replacing the demo parsing logic with real Xiaohongshu handling, keep all platform-specific logic inside the Worker (or another backend service) and keep the frontend purely as an API consumer.
- If additional tooling (tests, linting, type checking) is introduced, extend this file and `README.md` with the exact commands (including how to run a single test).
