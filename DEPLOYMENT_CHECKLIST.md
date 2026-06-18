# Deployment Checklist — Clinic Appointment System

> Use this checklist before and after every deployment to ensure nothing is missed.

---

## 1. Before GitHub Push

| # | Item | Status | Notes |
|---|------|--------|-------|
| 1 | `.env` files are **NOT** committed | ⬜ | Check `frontend/.env` and `backend/.env` are in `.gitignore`. They contain secrets. |
| 2 | `.env.example` files are committed | ⬜ | `frontend/.env.example` and `backend/.env.example` must be in Git. |
| 3 | `backend/requirements.txt` is correct | ⬜ | Run `pip install -r requirements.txt` in a clean environment to verify. |
| 4 | `npm run build` succeeds | ⬜ | Run `cd frontend && npm run build`. Must exit with code 0 and produce `dist/`. |
| 5 | Backend starts locally | ⬜ | Run `cd backend && uvicorn app.main:app --reload --port 8000` and visit `http://localhost:8000/health`. |
| 6 | Frontend starts locally | ⬜ | Run `cd frontend && npm run dev` and visit `http://localhost:5173`. |

---

## 2. Render Backend Deployment

| # | Item | Value / Instructions | Status |
|---|------|---------------------|--------|
| 1 | **Create PostgreSQL database** | Render Dashboard → New + → PostgreSQL → Name: `clinic-db` → Region: Oregon → Free plan | ⬜ |
| 2 | **Copy Internal Database URL** | Starts with `postgres://...`. Save for env vars. | ⬜ |
| 3 | **Create Web Service** | Render Dashboard → New + → Web Service → Connect your repo | ⬜ |
| 4 | **Root directory** | (leave blank — the `render.yaml` is inside `backend/`, but the web service should point to the repo root) | ⬜ |
| 5 | **Build command** | `pip install -r requirements.txt` | ⬜ |
| 6 | **Start command** | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` | ⬜ |
| 7 | **Environment variable: `DATABASE_URL`** | Your Render PostgreSQL Internal Database URL | ⬜ |
| 8 | **Environment variable: `SECRET_KEY`** | Generate: `openssl rand -hex 32` or use a password manager | ⬜ |
| 9 | **Environment variable: `ALGORITHM`** | `HS256` | ⬜ |
| 10 | **Environment variable: `ACCESS_TOKEN_EXPIRE_MINUTES`** | `60` | ⬜ |
| 11 | **Environment variable: `FRONTEND_URL`** | Your Netlify URL (e.g., `https://your-site.netlify.app`). Can be set after frontend deploys. | ⬜ |
| 12 | **Click "Create Web Service"** | Wait for green "Live" badge | ⬜ |
| 13 | **Run seed script** | Render Dashboard → Shell → `cd /opt/render/project/src && python seed.py` | ⬜ |
| 14 | **Verify backend health** | `GET https://your-app.onrender.com/health` → `{"status": "healthy"}` | ⬜ |

---

## 3. Netlify Frontend Deployment

| # | Item | Value / Instructions | Status |
|---|------|---------------------|--------|
| 1 | **Connect repository** | Netlify → Add new site → Import from Git | ⬜ |
| 2 | **Base directory** | `frontend` | ⬜ |
| 3 | **Build command** | `npm run build` | ⬜ |
| 4 | **Publish directory** | `frontend/dist` | ⬜ |
| 5 | **Environment variable: `VITE_API_BASE_URL`** | `https://your-app.onrender.com` (Render backend URL, **without** `/api` suffix) | ⬜ |
| 6 | **Click "Deploy site"** | Wait for green checkmark | ⬜ |
| 7 | **Update `FRONTEND_URL` on Render** | Set to `https://your-site.netlify.app` → trigger a manual redeploy on Render | ⬜ |

---

## 4. After Deployment Tests

| # | Test | How to Verify | Status |
|---|------|---------------|--------|
| 1 | **Open Render `/docs`** | Visit `https://your-app.onrender.com/docs` — Swagger UI loads | ⬜ |
| 2 | **Register patient** | POST `/api/auth/register` with name, email, password, role=`patient` → returns 201 + token | ⬜ |
| 3 | **Login as patient** | POST `/api/auth/login` with email/password/role=`patient` → returns 200 + token | ⬜ |
| 4 | **Login as doctor** | POST `/api/auth/login` with `doctor1@cliniccare.com` / `Doctor@123` / role=`doctor` → returns 200 | ⬜ |
| 5 | **Login as admin** | POST `/api/auth/login` with `admin@cliniccare.com` / `Admin@123` / role=`admin` → returns 200 | ⬜ |
| 6 | **Book appointment** | Patient logs in → visits frontend → books appointment → appointment appears in "My Appointments" | ⬜ |
| 7 | **Update appointment status** | Doctor logs in → confirms appointment → status changes to "confirmed" | ⬜ |
| 8 | **Add medical record** | Doctor logs in → adds medical record for a patient → record visible to patient | ⬜ |
| 9 | **Logout works** | Click Logout → redirected to home/login → `/me` returns 401 | ⬜ |
| 10 | **Refresh protected pages** | Navigate to `/patient`, refresh browser → still logged in, dashboard loads | ⬜ |

---

## 5. Common Errors and Fixes

| Error | Symptom | Cause | Fix |
|-------|---------|-------|-----|
| **CORS error** | Browser console: `Blocked by CORS policy` | `FRONTEND_URL` on Render doesn't match the actual frontend URL | Update `FRONTEND_URL` on Render and redeploy |
| **Netlify 404 on refresh** | Navigating directly to `/login` or `/patient` shows 404 | Missing SPA redirect rule | Ensure `netlify.toml` exists in `frontend/` with `[[redirects]]` from `/*` to `/index.html` status 200 |
| **Render app failed to start** | Render logs show `Error: ...` | Missing environment variable or dependency issue | Check `DATABASE_URL` is set, `requirements.txt` includes all packages, `PYTHON_VERSION` env var is set to `3.11.11` |
| **Database connection error** | Render logs: `could not connect to server` | Wrong `DATABASE_URL` or database not provisioned | Verify the Internal Database URL from Render PostgreSQL dashboard. If it starts with `postgres://`, the app auto-converts to `postgresql://` |
| **JWT 401 unauthorized** | API returns 401 on every request | Token expired, missing, or `SECRET_KEY` changed | Log out and log in again. If `SECRET_KEY` changed on Render, all existing tokens are invalid |
| **Vite env variable not updating** | Frontend still uses old API URL after setting `VITE_API_BASE_URL` | Vite bakes env vars at build time — redeploy doesn't pick up changed env vars unless rebuild triggers | On Netlify: trigger a new deploy (no code change needed — use "Clear cache and deploy site"). The env var is read during `npm run build` |
| **Blank page after deploy** | Netlify deploy succeeds but page is white | JavaScript runtime error, or backend unreachable | Open browser DevTools → Console. Fix the JS error. Also verify `VITE_API_BASE_URL` points to a running Render backend |
| **Seed script fails on Render** | `python seed.py` errors | Database not yet ready, or wrong working directory | Run from `/opt/render/project/src`. Ensure `DATABASE_URL` env var is set. Check Render logs for the error |

---

## Reference Files

| File | Purpose |
|------|---------|
| `backend/render.yaml` | Render Blueprint for automated service + database creation |
| `backend/RENDER_DEPLOYMENT.md` | Detailed Render deployment instructions |
| `backend/.env.example` | Backend environment variable template |
| `frontend/netlify.toml` | Netlify build settings + SPA redirect |
| `frontend/NETLIFY_DEPLOYMENT.md` | Detailed Netlify deployment instructions |
| `frontend/.env.example` | Frontend environment variable template |
| `backend/seed.py` | Database seed script (run once after production database is created) |
| `TESTING_CHECKLIST.md` | Integration test results from local audit |