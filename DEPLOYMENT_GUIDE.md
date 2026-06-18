# Clinic Appointment System - Deployment Guide

## Architecture

- **Backend**: FastAPI + SQLAlchemy + PostgreSQL (deployed on Render)
- **Frontend**: React + Vite + React Router (deployed on Netlify)

---

## 1. Backend Deployment (Render)

### Step 1: Create a PostgreSQL Database

You can use any of these free PostgreSQL providers:

- **Render PostgreSQL** (recommended): https://render.com
- **Neon**: https://neon.tech
- **Railway**: https://railway.app

After creating the database, copy the `DATABASE_URL` connection string.

> **Note**: If your `DATABASE_URL` starts with `postgres://` (not `postgresql://`), the backend will automatically convert it. No action needed.

### Step 2: Deploy Backend on Render

1. Go to https://dashboard.render.com
2. Click **New +** → **Web Service**
3. Connect your Git repository
4. Fill in the details:

   | Field | Value |
   |-------|-------|
   | **Name** | `clinic-api` |
   | **Runtime** | `Python 3` |
   | **Build Command** | `pip install -r requirements.txt` |
   | **Start Command** | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
   | **Plan** | Free |

5. Add these **Environment Variables**:

   | Variable | Value |
   |----------|-------|
   | `DATABASE_URL` | Your PostgreSQL connection string from Step 1 |
   | `SECRET_KEY` | Generate a strong random key (run: `openssl rand -hex 32`) |
   | `ALGORITHM` | `HS256` |
   | `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` |
   | `FRONTEND_URL` | `https://your-frontend.netlify.app` (add after Step 3) |

6. Click **Create Web Service**

7. Wait for deployment to complete. You'll get a URL like:
   `https://clinic-api.onrender.com`

### Step 3: Seed Production Database

After deployment is complete, seed the database using Render's Shell:

1. Go to your Render dashboard → **Shell** tab
2. Run:

```bash
cd /opt/render/project/src
python seed.py
```

3. Note the test credentials printed to the console.

Alternatively, seed locally by setting `DATABASE_URL` to your production URL:

```bash
cd backend
DATABASE_URL="postgresql://user:password@host:5432/dbname" python seed.py
```

### Step 4: Test Backend

Visit `https://clinic-api.onrender.com/docs` to open Swagger UI.

Test the login endpoint:
- Email: `admin@clinic.com`
- Password: `admin123`
- Role: `admin`

---

## 2. Frontend Deployment (Netlify)

### Step 1: Prepare Environment

Create `frontend/.env` (already exists for local dev):
```env
VITE_API_BASE_URL=http://localhost:8000
```

### Step 2: Deploy on Netlify

1. Go to https://app.netlify.com
2. Click **Add new site** → **Import an existing project**
3. Connect your Git repository
4. Configure build settings:

   | Field | Value |
   |-------|-------|
   | **Base directory** | `frontend` |
   | **Build command** | `npm run build` |
   | **Publish directory** | `frontend/dist` |

5. Add **Environment Variable**:

   | Variable | Value |
   |----------|-------|
   | `VITE_API_BASE_URL` | `https://clinic-api.onrender.com` (your Render backend URL) |

6. Click **Deploy site**

7. Wait for deployment. You'll get a URL like:
   `https://your-site.netlify.app`

### Step 3: Update Backend CORS

Go back to Render backend settings and update `FRONTEND_URL`:

```
FRONTEND_URL=https://your-site.netlify.app
```

Then manually trigger a redeploy from the Render dashboard.

---

## 3. Post-Deployment Verification

### Test Full Flow

1. Visit `https://your-site.netlify.app`
2. Click **Register** and create a patient account (or use seed data)
3. Log in with admin credentials and verify:
   - Admin dashboard loads
   - Manage Doctors shows doctors
   - Manage Patients shows patients
   - Appointments are visible
4. Log in as a doctor and verify:
   - Doctor dashboard loads
   - Schedule management works
   - Appointments are visible
   - Medical records can be added
5. Log in as a patient and verify:
   - Patient dashboard loads
   - Browse doctors works
   - Book appointment works
   - View appointments works
   - View medical records works

---

## 4. Environment Variables Reference

### Backend (.env)

```env
# Database URL (SQLite for local, PostgreSQL for production)
DATABASE_URL=sqlite:///./clinic.db
# For production:
# DATABASE_URL=postgresql://user:password@host:5432/dbname

# Security
SECRET_KEY=your-secret-key-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Frontend URL for CORS (required for production)
FRONTEND_URL=http://localhost:5173
# For production:
# FRONTEND_URL=https://your-site.netlify.app
```

### Frontend (.env)

```env
# Backend API URL
VITE_API_BASE_URL=http://localhost:8000
# For production:
# VITE_API_BASE_URL=https://clinic-api.onrender.com
```

---

## 5. Common Issues & Fixes

### CORS Error (Blocked by CORS policy)

**Cause**: Backend `FRONTEND_URL` doesn't match the frontend's actual URL.

**Fix**: Update the `FRONTEND_URL` environment variable on Render and redeploy.

### 404 on Page Refresh (Netlify)

**Cause**: Netlify doesn't know how to handle React Router paths.

**Fix**: The `netlify.toml` file already handles this:
```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Database Connection Error (psycopg2)

**Cause**: `postgres://` prefix not recognized by SQLAlchemy.

**Fix**: The backend automatically converts `postgres://` to `postgresql://` in `config.py`.

### Appointments Don't Book

**Cause**: Time format mismatch. Frontend sends `09:00 AM` but backend expects it.

**Fix**: The backend parser already handles `%I:%M %p` format (e.g., `09:00 AM`, `02:00 PM`).

### Medical Records Fail to Save

**Cause**: Empty string for `follow_up_date` fails date validation.

**Fix**: The frontend now converts all empty strings to `null` before sending.

---

## 6. Local Development

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Seed Database

```bash
cd backend
python seed.py
```

### Test Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@clinic.com | admin123 |
| Doctor | sarah@clinic.com | doctor123 |
| Doctor | michael@clinic.com | doctor123 |
| Doctor | emily@clinic.com | doctor123 |
| Patient | john@example.com | patient123 |
| Patient | jane@example.com | patient123 |
| Patient | robert@example.com | patient123 |
| Patient | lisa@example.com | patient123 |
| Patient | david@example.com | patient123 |

---

## 7. Files Changed Summary

| File | Change |
|------|--------|
| `backend/app/config.py` | Added `database_url` property for `postgres://` conversion. Added `FRONTEND_URL` env var. Dynamic CORS origins. |
| `backend/app/database.py` | Uses `settings.database_url` (with prefix fix) instead of `settings.DATABASE_URL` |
| `backend/app/routes/admin.py` | Added missing `AppointmentStatusUpdate` import. Fixed status update to use schema body. |
| `backend/app/routes/doctor.py` | Added doctor not found check in `get_my_records()`. |
| `backend/requirements.txt` | Added `email-validator` |
| `backend/seed.py` | Complete seed script with users, doctors, schedules, appointments, records. |
| `backend/.env.example` | Updated with production PostgreSQL docs and FRONTEND_URL |
| `frontend/src/pages/doctor/AddMedicalRecord.jsx` | Empty strings → null before POST |
| `frontend/src/pages/doctor/DoctorAppointments.jsx` | Status update uses query param |
| `frontend/src/pages/doctor/DoctorSchedule.jsx` | Fixed end_time for slot creation |
| `frontend/src/pages/patient/BookAppointment.jsx` | Empty strings → null before POST |
| `frontend/src/pages/patient/MyAppointments.jsx` | New page for patient appointments + cancel |
| `frontend/src/App.jsx` | Added MyAppointments route |
| `frontend/src/services/api.js` | Already correct (JWT interceptor, VITE_API_BASE_URL) |
| `frontend/.env.example` | Updated with production docs |
| `frontend/netlify.toml` | New - SPA routing redirect for Netlify |
| `DEPLOYMENT_GUIDE.md` | New - This file |