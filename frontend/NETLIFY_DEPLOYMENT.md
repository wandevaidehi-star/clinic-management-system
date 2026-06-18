# Netlify Deployment Guide

## Prerequisites

- A [Netlify](https://netlify.com) account
- Your frontend code pushed to a GitHub/GitLab/Bitbucket repository
- Your backend deployed on Render (see `backend/RENDER_DEPLOYMENT.md`)

---

## Step 1: Connect Repository to Netlify

1. Log in to [Netlify](https://app.netlify.com)
2. Click **Add new site** → **Import an existing project**
3. Connect your Git provider and select the repository
4. Configure the build settings:

   | Setting | Value |
   |---------|-------|
   | **Base directory** | `frontend` |
   | **Build command** | `npm run build` |
   | **Publish directory** | `frontend/dist` |

5. Add the **Environment Variable**:

   | Key | Value |
   |-----|-------|
   | `VITE_API_BASE_URL` | `https://your-render-backend-url.onrender.com` |

   > Replace `https://your-render-backend-url.onrender.com` with your actual Render backend URL (e.g., `https://clinic-appointment-api.onrender.com`).

   > **Important**: Do not append `/api` to the URL here. The frontend service files already include `/api` in their paths (e.g., `/api/auth/login`). The correct value is just the base URL of your Render backend.

6. Click **Deploy site**

---

## Step 2: Verify Deployment

1. Wait for the build to complete (green checkmark)
2. Netlify will assign a random URL like `https://random-words-123456.netlify.app`
3. Test the following routes to ensure React Router works after refresh:

   - `https://your-site.netlify.app/` — Home page
   - `https://your-site.netlify.app/login` — Login page
   - `https://your-site.netlify.app/register` — Register page
   - `https://your-site.netlify.app/admin` — Admin dashboard (requires login)
   - `https://your-site.netlify.app/doctor` — Doctor dashboard (requires login)
   - `https://your-site.netlify.app/patient` — Patient dashboard (requires login)
   - `https://your-site.netlify.app/patient/doctors` — Find doctors
   - `https://your-site.netlify.app/patient/book-appointment` — Book appointment
   - `https://your-site.netlify.app/patient/my-appointments` — My appointments
   - `https://your-site.netlify.app/patient/medical-records` — Medical records
   - `https://your-site.netlify.app/doctor/schedule` — Doctor schedule
   - `https://your-site.netlify.app/doctor/appointments` — Doctor appointments
   - `https://your-site.netlify.app/doctor/records` — Doctor medical records
   - `https://your-site.netlify.app/admin/doctors` — Manage doctors
   - `https://your-site.netlify.app/admin/patients` — Manage patients
   - `https://your-site.netlify.app/admin/appointments` — Manage appointments

4. If you get a 404 on any route, the `netlify.toml` redirects should handle it (see troubleshooting below)

---

## Step 3: Connect to Render Backend

1. Go back to your **Render backend** dashboard
2. Add/update the environment variable:

   | Key | Value |
   |-----|-------|
   | `FRONTEND_URL` | `https://your-site.netlify.app` |

   This enables CORS so the frontend can communicate with the API.

3. Render will automatically redeploy the backend

---

## Step 4: Set a Custom Domain (Optional)

1. In Netlify, go to **Site settings** → **Domain management**
2. Click **Add custom domain**
3. Follow the DNS configuration instructions

---

## How the Frontend Connects to the Backend

1. The file `src/services/api.js` reads `VITE_API_BASE_URL` from environment variables:

   ```js
   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
   ```

2. During local development, it defaults to `http://localhost:8000`
3. On Netlify, the `VITE_API_BASE_URL` env var points to your Render backend URL
4. All API calls go through the `api` Axios instance, which:
   - Automatically attaches the JWT token from `localStorage` to the `Authorization` header
   - Redirects to `/login` on 401 responses

---

## Fixing 404 on Page Refresh

The file `frontend/netlify.toml` handles this:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

This tells Netlify to serve `index.html` for all routes, allowing React Router to handle the client-side routing. All routes listed in Step 2 will work after refresh.

If you still see 404 errors:
1. Confirm `netlify.toml` is in the `frontend/` directory (not the root)
2. Confirm the base directory in Netlify settings is set to `frontend`
3. Check **Deploy logs** in Netlify for any build errors

---

## Environment Variables Summary

| Variable | Where to Set | Value |
|----------|-------------|-------|
| `VITE_API_BASE_URL` | Netlify → Site settings → Environment variables | `https://your-render-backend-url.onrender.com` |
| `FRONTEND_URL` | Render → Backend → Environment variables | `https://your-site.netlify.app` |

---

## Troubleshooting

**Build fails with "Command not found: npm"**
- Make sure **Base directory** is set to `frontend`
- Netlify auto-detects Node.js — no configuration needed

**CORS errors in browser console**
- Verify `FRONTEND_URL` on Render matches your exact Netlify URL (no trailing slash)
- Both `http://localhost:5173` and `http://localhost:5174` are always allowed for local development

**API returns 404**
- Ensure `VITE_API_BASE_URL` does NOT include `/api` at the end
- Example correct: `https://clinic-appointment-api.onrender.com`
- Example wrong: `https://clinic-appointment-api.onrender.com/api`

**Login returns 401**
- The backend must be running and accessible
- Check the Render logs for the backend service
- Ensure the Render database is seeded (run `python seed.py` in Render Shell)

**Blank page after deployment**
- Check the browser console for JavaScript errors
- Verify the backend is accessible from the frontend (no CORS or network errors)
- Check Netlify deploy logs for build warnings