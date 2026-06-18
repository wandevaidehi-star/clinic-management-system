from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import date, datetime
from app.database import get_db
from app.models import User, Appointment, MedicalRecord
from app.schemas import (
    AppointmentResponse, AppointmentCreate, AppointmentUpdate,
    AppointmentStatus, UserResponse,
)
from app.auth import get_current_user

router = APIRouter(prefix="/api/appointments", tags=["Appointments"])


@router.get("", response_model=List[AppointmentResponse])
def get_all_appointments(
    status_filter: str = None,
    date_from: str = None,
    date_to: str = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get appointments with optional filters. Access depends on user role."""
    query = db.query(Appointment)

    # Role-based filtering
    if current_user.role == "patient":
        query = query.filter(Appointment.patient_id == current_user.id)
    elif current_user.role == "doctor":
        query = query.filter(Appointment.doctor_id == current_user.id)

    if status_filter:
        query = query.filter(Appointment.status == status_filter)
    if date_from:
        query = query.filter(Appointment.date >= datetime.strptime(date_from, "%Y-%m-%d").date())
    if date_to:
        query = query.filter(Appointment.date <= datetime.strptime(date_to, "%Y-%m-%d").date())

    appointments = query.order_by(Appointment.date.desc(), Appointment.time).all()

    result = []
    for apt in appointments:
        apt_resp = AppointmentResponse.model_validate(apt)
        apt_resp.patient = UserResponse.model_validate(apt.patient) if apt.patient else None
        apt_resp.doctor = UserResponse.model_validate(apt.doctor) if apt.doctor else None
        result.append(apt_resp)
    return result


@router.get("/{appointment_id}", response_model=AppointmentResponse)
def get_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    apt_resp = AppointmentResponse.model_validate(appointment)
    apt_resp.patient = UserResponse.model_validate(appointment.patient) if appointment.patient else None
    apt_resp.doctor = UserResponse.model_validate(appointment.doctor) if appointment.doctor else None
    return apt_resp


@router.put("/{appointment_id}", response_model=AppointmentResponse)
def update_appointment(
    appointment_id: int,
    request: AppointmentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(appointment, key, value)

    db.commit()
    db.refresh(appointment)

    apt_resp = AppointmentResponse.model_validate(appointment)
    apt_resp.patient = UserResponse.model_validate(appointment.patient) if appointment.patient else None
    apt_resp.doctor = UserResponse.model_validate(appointment.doctor) if appointment.doctor else None
    return apt_resp


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_appointment(
    appointment_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    db.delete(appointment)
    db.commit()


@router.get("/today", response_model=List[AppointmentResponse])
def get_todays_appointments(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    today = date.today()
    query = db.query(Appointment).filter(Appointment.date == today)

    if current_user.role == "patient":
        query = query.filter(Appointment.patient_id == current_user.id)
    elif current_user.role == "doctor":
        query = query.filter(Appointment.doctor_id == current_user.id)

    appointments = query.order_by(Appointment.time).all()

    result = []
    for apt in appointments:
        apt_resp = AppointmentResponse.model_validate(apt)
        apt_resp.patient = UserResponse.model_validate(apt.patient) if apt.patient else None
        apt_resp.doctor = UserResponse.model_validate(apt.doctor) if apt.doctor else None
        result.append(apt_resp)
    return result