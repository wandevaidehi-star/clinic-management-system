from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import date, datetime
from app.database import get_db
from app.models import User, Doctor, DoctorSchedule, Appointment, MedicalRecord
from app.schemas import (
    DoctorResponse, AppointmentResponse, AppointmentCreate,
    MedicalRecordResponse, UserResponse, AppointmentStatus,
    DoctorScheduleResponse,
)
from app.auth import get_patient_user, get_current_user

router = APIRouter(prefix="/api/patient", tags=["Patient"])


@router.get("/dashboard")
def get_dashboard(current_user: User = Depends(get_patient_user), db: Session = Depends(get_db)):
    today = date.today()

    upcoming_appointments = db.query(Appointment).filter(
        Appointment.patient_id == current_user.id,
        Appointment.date >= today,
        Appointment.status != AppointmentStatus.CANCELLED,
    ).count()

    confirmed_appointments = db.query(Appointment).filter(
        Appointment.patient_id == current_user.id,
        Appointment.status == AppointmentStatus.CONFIRMED,
    ).count()

    pending_appointments = db.query(Appointment).filter(
        Appointment.patient_id == current_user.id,
        Appointment.status == AppointmentStatus.PENDING,
    ).count()

    total_doctors = db.query(Doctor).count()

    return {
        "upcoming_appointments": upcoming_appointments,
        "confirmed_appointments": confirmed_appointments,
        "pending_appointments": pending_appointments,
        "total_doctors": total_doctors,
    }


@router.get("/appointments", response_model=List[AppointmentResponse])
def get_my_appointments(
    status_filter: str = None,
    current_user: User = Depends(get_patient_user),
    db: Session = Depends(get_db),
):
    query = db.query(Appointment).filter(Appointment.patient_id == current_user.id)
    if status_filter:
        query = query.filter(Appointment.status == status_filter)
    appointments = query.order_by(Appointment.date.desc()).all()

    result = []
    for apt in appointments:
        apt_resp = AppointmentResponse.model_validate(apt)
        apt_resp.doctor = UserResponse.model_validate(apt.doctor) if apt.doctor else None
        result.append(apt_resp)
    return result


@router.get("/appointments/upcoming", response_model=List[AppointmentResponse])
def get_upcoming_appointments(current_user: User = Depends(get_patient_user), db: Session = Depends(get_db)):
    today = date.today()
    appointments = db.query(Appointment).filter(
        Appointment.patient_id == current_user.id,
        Appointment.date >= today,
        Appointment.status != AppointmentStatus.CANCELLED,
    ).order_by(Appointment.date, Appointment.time).all()

    result = []
    for apt in appointments:
        apt_resp = AppointmentResponse.model_validate(apt)
        apt_resp.doctor = UserResponse.model_validate(apt.doctor) if apt.doctor else None
        result.append(apt_resp)
    return result


@router.post("/appointments", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
def book_appointment(
    request: AppointmentCreate,
    current_user: User = Depends(get_patient_user),
    db: Session = Depends(get_db),
):
    # Verify doctor exists — query Doctor table by Doctor.id (not User.id)
    doctor = db.query(Doctor).filter(Doctor.id == request.doctor_id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found")

    # Check if doctor is available
    if not doctor.is_available:
        raise HTTPException(status_code=400, detail="Doctor is currently inactive")

    doctor_user = doctor.user
    if not doctor_user or not doctor_user.is_active:
        raise HTTPException(status_code=400, detail="Doctor is inactive")

    # Convert Doctor.id to User.id for appointment storage
    doctor_user_id = doctor.user_id

    # Check for conflicting appointments
    existing = db.query(Appointment).filter(
        Appointment.doctor_id == doctor_user_id,
        Appointment.date == request.date,
        Appointment.time == datetime.strptime(request.time, "%I:%M %p").time(),
        Appointment.status != AppointmentStatus.CANCELLED,
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Appointment slot is already booked",
        )

    appointment = Appointment(
        patient_id=current_user.id,
        doctor_id=doctor_user_id,
        date=request.date,
        time=datetime.strptime(request.time, "%I:%M %p").time(),
        type=request.type,
        notes=request.notes,
        status=AppointmentStatus.PENDING,
    )
    db.add(appointment)
    db.commit()
    db.refresh(appointment)

    apt_resp = AppointmentResponse.model_validate(appointment)
    apt_resp.doctor = UserResponse.model_validate(doctor_user)
    return apt_resp


@router.put("/appointments/{appointment_id}/cancel", response_model=AppointmentResponse)
def cancel_appointment(
    appointment_id: int,
    current_user: User = Depends(get_patient_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id,
        Appointment.patient_id == current_user.id,
    ).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if appointment.status == AppointmentStatus.COMPLETED:
        raise HTTPException(status_code=400, detail="Cannot cancel completed appointment")

    appointment.status = AppointmentStatus.CANCELLED
    db.commit()
    db.refresh(appointment)

    apt_resp = AppointmentResponse.model_validate(appointment)
    apt_resp.doctor = UserResponse.model_validate(appointment.doctor) if appointment.doctor else None
    return apt_resp


@router.get("/doctors", response_model=List[DoctorResponse])
def get_doctors(
    specialty: str = None,
    current_user: User = Depends(get_patient_user),
    db: Session = Depends(get_db),
):
    query = db.query(Doctor)
    if specialty:
        query = query.filter(Doctor.specialty.ilike(f"%{specialty}%"))
    doctors = query.all()

    result = []
    for doctor in doctors:
        doctor_resp = DoctorResponse.model_validate(doctor)
        doctor_resp.user = UserResponse.model_validate(doctor.user) if doctor.user else None
        doctor_resp.schedules = [
            DoctorScheduleResponse.model_validate(s) for s in doctor.schedules
        ]
        result.append(doctor_resp)
    return result


@router.get("/records", response_model=List[MedicalRecordResponse])
def get_my_records(current_user: User = Depends(get_patient_user), db: Session = Depends(get_db)):
    records = db.query(MedicalRecord).filter(
        MedicalRecord.patient_id == current_user.id
    ).order_by(MedicalRecord.created_at.desc()).all()

    result = []
    for record in records:
        rec_resp = MedicalRecordResponse.model_validate(record)
        if record.doctor:
            rec_resp.doctor = DoctorResponse.model_validate(record.doctor)
        result.append(rec_resp)
    return result