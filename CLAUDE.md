# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"Spaced" is a browser extension built with [WXT](https://wxt.dev/) (a modern browser extension framework) and React. Use **pnpm** as the package manager.

## Commands

```bash
pnpm dev              # Dev server for Chrome (hot reload)
pnpm dev:firefox      # Dev server for Firefox
pnpm build            # Production build for Chrome
pnpm build:firefox    # Production build for Firefox
pnpm zip              # Package for Chrome distribution
pnpm zip:firefox      # Package for Firefox distribution
pnpm compile          # TypeScript type checking (tsc --noEmit)
```

No test or lint scripts are configured.

## Architecture

The extension uses WXT's multi-entrypoint model. Each file under `entrypoints/` becomes a separate bundle:

- **`entrypoints/background.ts`** — Background service worker; runs persistently, handles extension lifecycle and cross-component messaging via `browser.runtime.sendMessage()`
- **`entrypoints/content.ts`** — Content script injected into `*://*.google.com/*`; can access/modify page DOM
- **`entrypoints/popup/`** — Browser action popup (React app); entry via `main.tsx` → `App.tsx`

WXT auto-generates `.wxt/` (type definitions, tsconfig base) on install/prepare — do not edit these files.

## Key Config

- **`wxt.config.ts`** — WXT config; currently only enables the React module
- **`tsconfig.json`** — Extends `.wxt/tsconfig.json`; sets `jsx: react-jsx`
- Popup HTML declares `<meta name="manifest.type" content="browser_action" />` to control manifest generation

## WXT Conventions

- Entrypoint metadata (match patterns, run_at, etc.) is declared via `defineContentScript()` / `defineBackground()` helpers and HTML `<meta>` tags — not in a separate manifest file
- Build output lands in `.output/` (gitignored); intermediate build artifacts in `.wxt/` (gitignored)
- Browser-specific builds are selected at build time via `pnpm build:firefox` etc.; use `import.meta.env.BROWSER` to branch at runtime
