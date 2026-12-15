# Pale Blue Code: frontend

React 19 + TypeScript + Vite. The learning pages (solar system, N-body gravity,
black hole, exoplanets, data, signal, and the debris page around Earth) and the
hunt surfaces (survey results, repeated-transit hunt, frontier hub, single-transit
hunt) are in this folder. For the project overview and the hunt results, see the root
[`README.md`](../README.md).

## Run

```bash
npm ci
npm run dev          # http://localhost:5173
```

The survey results (`/hunt/results`) and the debris page (`/debris`) read
committed JSON and need no server. Backend features (planets, light curves, BLS,
vetting, the hunt) need the FastAPI server on `localhost:8000`: run
`python -m uvicorn main:app --port 8000` from `../backend`. With `VITE_API_BASE_URL`
unset, the app targets it automatically. Copy `.env.example` to `.env` for the NASA APOD key.

## Check

```bash
npm run lint         # eslint (a CI gate)
npx vitest run       # unit tests for the wording helpers and pure logic
npm run build        # tsc -b + vite build (CI builds on Windows on purpose)
```

## Layout

| Path | What |
|---|---|
| `src/pages/` | one page per route (`router.tsx`) |
| `src/components/<area>/` | per-area components; `*Copy.ts` files hold the pure, tested wording |
| `src/components/layout/` | app shell, two-tier nav (배우기 · 사냥하기), backend status banner |
| `src/lib/api/` | backend clients; `apiConfig.ts` reports an error if a production build points at localhost |
| `src/lib/physics/` | N-body integrators (RK4, energy) |
| `src/lib/debris/` | where each rocket body goes, orbital elements to positions, and the maths of the 3D view |
| `src/components/debris/` | the debris page; `DebrisView` loads the 3D scene only there, and leaves it out without WebGL |
| `src/data/` | static data; `survey.json` and `debris.json` are written by `scripts/` |
| `src/shaders/` | GLSL for the black-hole lensing |
| `src/store/` | Zustand stores |

Deploying: set `VITE_API_BASE_URL` to the bare backend origin (no `/api`, no
trailing `/`). See [`docs/deploy.md`](../docs/deploy.md).
