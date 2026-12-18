# JARVIS Command Center — experimental offline PWA

**Status:** experimental prototype, not the production JARVIS control plane.  
**Architecture:** static, offline-first browser application with no backend API calls.  
**Deployment source:** `docs/` (generated from `src/`).

## Purpose

This repository contains an isolated browser console experiment for exploring a local JARVIS HUD: watch panels, browser telemetry, a static module registry, stream presentation and an in-browser self-test.

It is not the canonical JARVIS implementation and does not execute commands, control devices, authenticate an operator or mutate production state.

## Architecture

```
src/ ── scripts/build.py ──> docs/ ──> GitHub Pages / browser
                              └──────> version.json
```

- `src/index.html`, `src/style.css`, `src/app.js` — application source.
- `src/manifest.webmanifest`, `src/sw.js`, `src/icon.svg` — installability and offline shell.
- `scripts/build.py` — builds the publishable `docs/` directory.
- `docs/ARCHITECTURE.md` — implementation and verification notes.
- `tests/test_pwa.py` — structural and behavior checks.
- `qa/` — captured responsive QA screenshots.

## Build and test

From the repository root:

```bash
python3 scripts/build.py
python3 -m unittest discover -s tests -q
```

The build output in `docs/` is generated. Make source changes in `src/`, then rebuild and verify the generated artifact. Do not edit generated output as the only source of a change.

## Security and boundaries

- No backend credentials or user tokens are required by the static prototype.
- Browser telemetry is local to the page; it is not device or server telemetry from JARVIS.
- No production API, device-control interface, admin permission or privileged action is implemented here.
- Do not add secrets or embed authenticated API access in the frontend.

## Relationship to JARVIS

The primary JARVIS project is `glebulllek/jarvis`. This repository is a design/UX prototype that may be selectively integrated only after feature comparison, provenance review and regression testing. It must not be treated as a second source of truth.
