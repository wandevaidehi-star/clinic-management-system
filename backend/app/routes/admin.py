from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import date, datetime
from app.database import get_db
from app.models import User, Doctor, DoctorSchedule, Appointment, MedicalRecord
from app.schemas import (
    UserResponse, DoctorResponse, DoctorCreate, DoctorUpdate,
    DoctorScheduleCreate, DoctorScheduleResponse,
    AppointmentResponse, AppointmentStatus, AppointmentStatusUpdate,
    DashboardStats, UserRole,
)
from app.auth import get_admin_user, get_current_user

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/dashboard", response_model=DashboardStats)
def get_dashboard_stats(current_user: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    total_doctors = db.query(Doctor).count()
    total_patients = db.query(User).filter(User.role == UserRole.PATIENT).count()
    total_appointments = db.query(Appointment).count()
    todays_appointments = db.query(Appointment).filter(
        Appointment.date == date.today()
    ).count()

    return DashboardStats(
        total_doctors=total_doctors,
        total_patients=total_patients,
        total_appointments=total_appointments,
        todays_appointments=todays_appointments,
    )


# ========== DOCTOR MANAGEMENT ==========
@router.get("/doctors", response_model=List[DoctorResponse])
def get_all_doctors(current_user: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    doctors = db.query(Doctor).all()
    result = []
    for doctor in doctors:
        doctor_resp = DoctorResponse.model_validate(doctor)
        doctor_resp.user = UserResponse.model_validate(doctor.user) if doctor.user else None
        doctor_resp.schedules = [
            DoctorScheduleResponse.model_validate(s) for s in doctor.schedules
        ]
        result.append(doctor_resp)
    return result


@router.get("/doctors/{doctor_id}", response_model=DoctorResponse)
def get_doctor(doctor_id: int, current_user: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")
    doctor_resp = DoctorResponse.model_validate(doctor)
    doctor_resp.user = UserResponse.model_validate(doctor.user) if doctor.user else None
    doctor_resp.schedules = [
        DoctorScheduleResponse.model_validate(s) for s in doctor.schedules
    ]
    return doctor_resp


@router.put("/doctors/{doctor_id}", response_model=DoctorResponse)
def update_doctor(doctor_id: int, request: DoctorUpdate, current_user: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(doctor, key, value)

    db.commit()
    db.refresh(doctor)
    doctor_resp = DoctorResponse.model_validate(doctor)
    doctor_resp.user = UserResponse.model_validate(doctor.user) if doctor.user else None
    return doctor_resp


@router.delete("/doctors/{doctor_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_doctor(doctor_id: int, current_user: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.id == doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    # Delete associated user
    db.query(User).filter(User.id == doctor.user_id).delete()
    db.commit()


# ========== PATIENT MANAGEMENT ==========
@router.get("/patients", response_model=List[UserResponse])
def get_all_patients(current_user: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    patients = db.query(User).filter(User.role == UserRole.PATIENT).all()
    return [UserResponse.model_validate(p) for p in patients]


@router.get("/patients/{patient_id}", response_model=UserResponse)
def get_patient(patient_id: int, current_user: User = Depends(get_admin_user), db: Session = Depends(get_db)):
    patient = db.query(User).filter(User.id == patient_id, User.role == UserRole.PATIENT).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return UserResponse.model_validate(patient)


# ========== APPOINTMENT MANAGEMENT ==========
@router.get("/appointments", response_model=List[AppointmentResponse])
def get_all_appointments(
    status_filter: str = None,
    current_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    query = db.query(Appointment)
    if status_filter:
        query = query.filter(Appointment.status == status_filter)
    appointments = query.order_by(Appointment.date.desc()).all()

    result = []
    for apt in appointments:
        apt_resp = AppointmentResponse.model_validate(apt)
        apt_resp.patient = UserResponse.model_validate(apt.patient) if apt.patient else None
        apt_resp.doctor = UserResponse.model_validate(apt.doctor) if apt.doctor else None
        result.append(apt_resp)
    return result


@router.put("/appointments/{appointment_id}/status", response_model=AppointmentResponse)
def update_appointment_status(
    appointment_id: int,
    status_update: AppointmentStatusUpdate,
    current_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    appointment.status = status_update.status
    db.commit()
    db.refresh(appointment)

    apt_resp = AppointmentResponse.model_validate(appointment)
    apt_resp.patient = UserResponse.model_validate(appointment.patient) if appointment.patient else None
    apt_resp.doctor = UserResponse.model_validate(appointment.doctor) if appointment.doctor else None
    return apt_resp