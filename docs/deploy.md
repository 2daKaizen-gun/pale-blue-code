# Deploy: Pale Blue Code

The app has two parts, and the frontend has to know where the backend is:

- **Frontend**: static Vite/React build on Vercel (`pale-blue-code.vercel.app`).
- **Backend**: FastAPI (astroquery / astropy) on Railway.

The frontend has no server of its own. Every NASA-data feature (planets, light curves,
BLS, vetting, the hunt) calls the backend. Only the survey results and the debris page
read committed JSON instead. A deploy works when the frontend build has the backend's URL.

---

## `VITE_API_BASE_URL`

Vite inlines `VITE_*` vars at build time. `frontend/src/lib/api/base.ts` reads
`VITE_API_BASE_URL` and falls back to `http://localhost:8000` when it is unset.

- **Local dev**: leave it unset. The fallback points at your local `uvicorn`.
- **Production**: it must be set to the public backend origin. If it is unset
  (or points at localhost), the deployed bundle fetches `localhost:8000` on the
  visitor's own machine, so nothing loads.

> We once left this unset on Vercel, and the hosted site's backend features were broken
> for a long time without any error. Now a production build that resolves to a localhost
> backend logs a `console.error` and shows a banner on the page
> (`resolveApiConfig` in `apiConfig.ts`).

### Set it on Vercel

1. Vercel → the project → **Settings → Environment Variables**.
2. Add `VITE_API_BASE_URL` = the Railway backend URL
   (e.g. `https://<name>.up.railway.app`, **no trailing slash**), scope **Production**
   (and Preview if you use preview deploys).
3. **Redeploy.** Env changes only take effect on a new build: Deployments → ⋯ →
   Redeploy, or push a commit.
4. Verify: open the site and check DevTools → Network. Requests should go to the Railway
   origin and return 200, with no backend banner.

---

## Backend (Railway) checklist

The backend must be running, reachable, and allow the frontend origin in CORS.

- **Running**: `curl https://<backend>/api/health` returns `{"status":"ok"}`.
- **CORS**: `backend/main.py` allow_origins must include the frontend origin
  (`https://pale-blue-code.vercel.app`). Add any new domain there, or the browser
  blocks the calls even when the URL is correct.
- **Start command**: `uvicorn main:app --host 0.0.0.0 --port $PORT` (Railway sets
  `$PORT`).

---

## Symptoms and causes

| Symptom | Likely cause |
|---|---|
| Site loads, every data page empty, red "설정 오류" banner | `VITE_API_BASE_URL` unset/localhost in the prod build → set it, redeploy |
| Calm "지금은 서버가 꺼져 있습니다" notice (hosted site) | Backend off, which is expected outside a demo. If Railway is on: wrong URL or CORS blocking → check `/api/health` + allow_origins |
| Red "연결할 수 없어요" banner (local dev only) | The local backend is not running → start `uvicorn` |
| Amber "오류를 응답" banner | Backend reachable but non-2xx. Usually `VITE_API_BASE_URL` has a trailing `/api` or `/`, so requests double up to `/api/api/…` → 404. The value must be the bare origin |
| Works locally, broken only when deployed | Almost always the env var. It is build-time, so a local `.env` never reaches Vercel |

---

## Operating the live site (first deployed 2026-07-23)

Notes from the first deploy:

- **Backend URL:** `https://pale-blue-code-production.up.railway.app`
  (Railway service under GitHub account `2daKaizen-gun`).
- **Railway build settings:** the repo is a monorepo, so the
  service needs **Root Directory = `backend`** and a **Custom Start Command**
  `uvicorn main:app --host 0.0.0.0 --port $PORT` (Railpack won't infer the uvicorn
  entrypoint). With those, the Python app builds from `backend/requirements.txt`.
- **The `VITE_API_BASE_URL` value is the bare origin**: no `/api`, no trailing `/`.
  A trailing `/api` gives the amber "오류를 응답" banner (404 via `/api/api/…`).

### Cost model: local by default, Railway on demand

Railway does not sleep on idle. It runs 24/7, bills compute, and has no
free tier (Trial ~$5 credit, then Hobby ~$5/mo). So we run it like this:

- **Everyday development:** run everything locally with `uvicorn main:app
  --reload` (backend) and `npm run dev` (frontend). The local frontend has no
  `VITE_API_BASE_URL`, so it targets `localhost:8000` on its own. $0.
- **Demo where someone opens the public link:** turn Railway on for the demo only.
  - **On:** Railway → service → Deployments → ⋯ → **Redeploy** (~1 min with cache).
  - **Off:** Railway → active deployment → ⋯ → **Remove** (stops compute billing).
- While Railway is off, the public Vercel site says so in a calm notice ("지금은 서버가
  꺼져 있습니다") and links to `/hunt/results`, which needs no backend (nor does `/debris`).
  The frontend stays up for free; only the backend is turned on and off. Pages that never call the
  backend show no notice. The list is `SERVER_FREE_PATHS` in
  `frontend/src/components/system/backendStatus.ts`.
- **Auto-redeploy:** a push to `main` (including a `frontier-refresh` run that finds
  a new TESS sector; since v1.1 that Action only runs by hand) starts Railway again. To keep it off for good,
  disconnect GitHub auto-deploy on the service; then only a manual Redeploy runs it.
