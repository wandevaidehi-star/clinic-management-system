from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes.auth import router as auth_router
from app.routes.admin import router as admin_router
from app.routes.doctor import router as doctor_router
from app.routes.patient import router as patient_router
from app.routes.appointments import router as appointments_router
from app.routes.medical_records import router as medical_records_router
from app.config import get_settings

# Create database tables
Base.metadata.create_all(bind=engine)

settings = get_settings()

app = FastAPI(
    title="Clinic Appointment System API",
    description="Backend API for managing clinic appointments, doctors, patients, and medical records",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "https://clinicappointment1.netlify.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(doctor_router)
app.include_router(patient_router)
app.include_router(appointments_router)
app.include_router(medical_records_router)


@app.get("/")
def root():
    return {
        "message": "Clinic Appointment System API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}