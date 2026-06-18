from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import date, time, datetime
from app.database import get_db
from app.models import User, Doctor, DoctorSchedule, Appointment, MedicalRecord
from app.schemas import (
    DoctorResponse, DoctorScheduleCreate, DoctorScheduleResponse,
    AppointmentResponse, MedicalRecordResponse, MedicalRecordCreate,
    UserResponse, AppointmentStatus,
)
from app.auth import get_doctor_user, get_current_user

router = APIRouter(prefix="/api/doctor", tags=["Doctor"])


@router.get("/dashboard")
def get_dashboard(current_user: User = Depends(get_doctor_user), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    today = date.today()
    today_appointments = db.query(Appointment).filter(
        Appointment.doctor_id == current_user.id,
        Appointment.date == today,
    ).count()

    pending_appointments = db.query(Appointment).filter(
        Appointment.doctor_id == current_user.id,
        Appointment.status == AppointmentStatus.PENDING,
    ).count()

    completed_appointments = db.query(Appointment).filter(
        Appointment.doctor_id == current_user.id,
        Appointment.status == AppointmentStatus.COMPLETED,
    ).count()

    total_patients = db.query(Appointment).filter(
        Appointment.doctor_id == current_user.id
    ).distinct(Appointment.patient_id).count()

    return {
        "today_appointments": today_appointments,
        "pending_appointments": pending_appointments,
        "completed_appointments": completed_appointments,
        "total_patients": total_patients,
        "doctor_info": DoctorResponse.model_validate(doctor),
    }


@router.get("/appointments", response_model=List[AppointmentResponse])
def get_my_appointments(
    status_filter: str = None,
    current_user: User = Depends(get_doctor_user),
    db: Session = Depends(get_db),
):
    query = db.query(Appointment).filter(Appointment.doctor_id == current_user.id)
    if status_filter:
        query = query.filter(Appointment.status == status_filter)
    appointments = query.order_by(Appointment.date.desc()).all()

    result = []
    for apt in appointments:
        apt_resp = AppointmentResponse.model_validate(apt)
        apt_resp.patient = UserResponse.model_validate(apt.patient) if apt.patient else None
        result.append(apt_resp)
    return result


@router.put("/appointments/{appointment_id}/status", response_model=AppointmentResponse)
def update_appointment_status(
    appointment_id: int,
    new_status: AppointmentStatus,
    current_user: User = Depends(get_doctor_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id,
        Appointment.doctor_id == current_user.id,
    ).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    appointment.status = new_status
    db.commit()
    db.refresh(appointment)

    apt_resp = AppointmentResponse.model_validate(appointment)
    apt_resp.patient = UserResponse.model_validate(appointment.patient) if appointment.patient else None
    return apt_resp


# ========== SCHEDULE MANAGEMENT ==========
@router.get("/schedule", response_model=List[DoctorScheduleResponse])
def get_my_schedule(current_user: User = Depends(get_doctor_user), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    schedules = db.query(DoctorSchedule).filter(DoctorSchedule.doctor_id == doctor.id).all()
    return [DoctorScheduleResponse.model_validate(s) for s in schedules]


@router.post("/schedule", response_model=DoctorScheduleResponse)
def add_schedule_slot(
    request: DoctorScheduleCreate,
    current_user: User = Depends(get_doctor_user),
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    schedule = DoctorSchedule(
        doctor_id=doctor.id,
        day_of_week=request.day_of_week,
        start_time=datetime.strptime(request.start_time, "%H:%M").time(),
        end_time=datetime.strptime(request.end_time, "%H:%M").time(),
        is_available=request.is_available,
    )
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    return DoctorScheduleResponse.model_validate(schedule)


@router.put("/schedule/{schedule_id}", response_model=DoctorScheduleResponse)
def update_schedule_slot(
    schedule_id: int,
    request: DoctorScheduleCreate,
    current_user: User = Depends(get_doctor_user),
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    schedule = db.query(DoctorSchedule).filter(
        DoctorSchedule.id == schedule_id,
        DoctorSchedule.doctor_id == doctor.id,
    ).first()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule slot not found")

    schedule.day_of_week = request.day_of_week
    schedule.start_time = datetime.strptime(request.start_time, "%H:%M").time()
    schedule.end_time = datetime.strptime(request.end_time, "%H:%M").time()
    schedule.is_available = request.is_available
    db.commit()
    db.refresh(schedule)
    return DoctorScheduleResponse.model_validate(schedule)


@router.delete("/schedule/{schedule_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_schedule_slot(
    schedule_id: int,
    current_user: User = Depends(get_doctor_user),
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    schedule = db.query(DoctorSchedule).filter(
        DoctorSchedule.id == schedule_id,
        DoctorSchedule.doctor_id == doctor.id,
    ).first()
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule slot not found")
    db.delete(schedule)
    db.commit()


# ========== MEDICAL RECORDS ==========
@router.get("/records", response_model=List[MedicalRecordResponse])
def get_my_records(current_user: User = Depends(get_doctor_user), db: Session = Depends(get_db)):
    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")
    records = db.query(MedicalRecord).filter(MedicalRecord.doctor_id == doctor.id).all()

    result = []
    for record in records:
        rec_resp = MedicalRecordResponse.model_validate(record)
        rec_resp.patient = UserResponse.model_validate(record.patient) if record.patient else None
        result.append(rec_resp)
    return result


@router.post("/records", response_model=MedicalRecordResponse, status_code=status.HTTP_201_CREATED)
def add_medical_record(
    request: MedicalRecordCreate,
    current_user: User = Depends(get_doctor_user),
    db: Session = Depends(get_db),
):
    doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor profile not found")

    # Verify patient exists
    patient = db.query(User).filter(User.id == request.patient_id, User.role == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")

    record = MedicalRecord(
        patient_id=request.patient_id,
        doctor_id=doctor.id,
        appointment_id=request.appointment_id,
        diagnosis=request.diagnosis,
        prescription=request.prescription,
        notes=request.notes,
        tests=request.tests,
        follow_up_date=request.follow_up_date,
    )
    db.add(record)
    db.commit()
    db.refresh(record)

    rec_resp = MedicalRecordResponse.model_validate(record)
    rec_resp.patient = UserResponse.model_validate(patient)
    return rec_resp