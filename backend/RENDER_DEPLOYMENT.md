# Render Deployment Guide

## Prerequisites

- A [Render](https://render.com) account
- Your backend code pushed to a GitHub/GitLab/Bitbucket repository

---

## Step 1: Create a PostgreSQL Database on Render

1. In the Render Dashboard, click **New +** → **PostgreSQL**
2. Configure:
   - **Name**: `clinic-db` (or any name)
   - **Region**: Choose the closest to your users (e.g., `Oregon`)
   - **Plan**: Free (or Starter/Professional for production)
3. Click **Create Database**
4. Wait for the database to be provisioned (takes 1–2 minutes)
5. Copy the **Internal Database URL** (starts with `postgres://...`)

> **Note**: The free plan databases expire after 90 days. For production, use a paid plan.

---

## Step 2: Create the Web Service on Render

### Option A: Manual Setup (Recommended)

1. In the Render Dashboard, click **New +** → **Web Service**
2. Connect your GitHub/GitLab repository
3. Configure:

   | Setting | Value |
   |---------|-------|
   | **Name** | `clinic-appointment-api` |
   | **Runtime** | `Python 3` |
   | **Region** | Same as your database |
   | **Branch** | `main` (or your deployment branch) |
   | **Build Command** | `pip install -r requirements.txt` |
   | **Start Command** | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
   | **Plan** | Free |

4. Add the following **Environment Variables**:

   | Key | Value |
   |-----|-------|
   | `DATABASE_URL` | Your Render PostgreSQL **Internal Database URL** |
   | `SECRET_KEY` | Generate a long random string (e.g., use `openssl rand -hex 32`) |
   | `ALGORITHM` | `HS256` |
   | `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` |
   | `FRONTEND_URL` | `https://your-frontend.netlify.app` (Netlify URL) |
   | `PYTHON_VERSION` | `3.11.11` |

5. Click **Create Web Service**

### Option B: Blueprint (render.yaml)

If your repository includes `backend/render.yaml`, you can use **Blueprint**:

1. In the Render Dashboard, click **New +** → **Blueprint**
2. Connect your repository
3. Render will automatically create both the web service and database

> ⚠️ Before using Blueprint, update `FRONTEND_URL` in `render.yaml` to your actual Netlify URL.

---

## Step 3: Run Database Migrations / Seed Data

After deployment, you need to seed the database. Use Render's **Shell** feature:

1. Go to your web service dashboard
2. Click **Shell** (top-right)
3. Run:

```bash
python seed.py
```

This will create all demo users, doctors, patients, appointments, and medical records.

---

## Step 4: Verify Deployment

Once the service is live (green "Live" badge), test the API:

### Health Check

```
GET https://your-app-name.onrender.com/health
```

Expected response:
```json
{"status": "healthy"}
```

### API Documentation (Swagger)

```
https://your-app-name.onrender.com/docs
```

### Test Auth Endpoint

```bash
curl -X POST https://your-app-name.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@cliniccare.com","password":"Admin@123","role":"admin"}'
```

Expected response: A JSON object with `access_token` and `user`.

---

## Environment Variables Reference

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `DATABASE_URL` | Yes | PostgreSQL connection string (Render provides this) | `sqlite:///./clinic.db` |
| `SECRET_KEY` | Yes | JWT signing secret — use a long random string | None |
| `ALGORITHM` | No | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | No | JWT token expiry in minutes | `30` |
| `FRONTEND_URL` | Yes (production) | Frontend URL for CORS (e.g., Netlify URL) | `""` (empty) |

---

## How PostgreSQL Connection Works

The application automatically:
1. Reads `DATABASE_URL` from environment variables
2. If the URL starts with `postgres://`, converts it to `postgresql://` (SQLAlchemy requirement)
3. Falls back to SQLite (`sqlite:///./clinic.db`) when `DATABASE_URL` is not set
4. Creates all database tables at startup via `Base.metadata.create_all(bind=engine)`

---

## Demo Credentials

After running `seed.py`, you can log in with:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cliniccare.com | Admin@123 |
| Doctor (Cardiology) | doctor1@cliniccare.com | Doctor@123 |
| Doctor (Pediatrics) | doctor2@cliniccare.com | Doctor@123 |
| Doctor (Dermatology) | doctor3@cliniccare.com | Doctor@123 |
| Patient | patient1@cliniccare.com | Patient@123 |
| Patient | patient2@cliniccare.com | Patient@123 |
| Patient | patient3@cliniccare.com | Patient@123 |
| Patient | patient4@cliniccare.com | Patient@123 |
| Patient | patient5@cliniccare.com | Patient@123 |

---

## Troubleshooting

**502 Bad Gateway**
- Check the **Logs** tab in Render dashboard
- Ensure `DATABASE_URL` is set correctly
- Verify `PYTHON_VERSION` is set to `3.11.11`

**Tables not created**
- Render generates the database name — the `DATABASE_URL` from Render includes it
- Tables are auto-created on startup — no manual migration needed

**CORS errors from frontend**
- Make sure `FRONTEND_URL` in Render env vars matches your exact Netlify URL (no trailing slash)
- Both `http://localhost:5173` and `http://localhost:5174` are always allowed for local development

**Seed script fails**
- Open the **Shell** in your Render web service
- Run `python seed.py` and check the error output
- Ensure the database URL is correct (check env vars)