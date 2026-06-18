# Clinic Appointment System - Backend

## Setup

```bash
cd backend
pip install -r requirements.txt
```

## Configuration

Copy the example environment file and adjust as needed:

```bash
cp .env.example .env
```

## Seed Demo Data

Populate the database with demo users, doctors, patients, appointments, and medical records:

```bash
cd backend
python seed.py
```

The seed script is safe to run multiple times — it skips any records that already exist.

### Demo Credentials

| Role   | Email                  | Password    |
|--------|------------------------|-------------|
| Admin  | admin@cliniccare.com   | Admin@123   |
| Doctor | doctor1@cliniccare.com | Doctor@123  |
| Doctor | doctor2@cliniccare.com | Doctor@123  |
| Doctor | doctor3@cliniccare.com | Doctor@123  |
| Patient| patient1@cliniccare.com| Patient@123 |
| Patient| patient2@cliniccare.com| Patient@123 |
| Patient| patient3@cliniccare.com| Patient@123 |
| Patient| patient4@cliniccare.com| Patient@123 |
| Patient| patient5@cliniccare.com| Patient@123 |

## Run the Server

```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

API docs are available at http://localhost:8000/docs