from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import date, datetime
from app.database import get_db
from app.models import User, Doctor, Appointment, MedicalRecord
from app.schemas import (
    MedicalRecordResponse, MedicalRecordCreate, MedicalRecordUpdate,
    UserResponse, DoctorResponse,
)
from app.auth import get_current_user

router = APIRouter(prefix="/api/medical-records", tags=["Medical Records"])


@router.get("", response_model=List[MedicalRecordResponse])
def get_records(
    patient_id: int = None,
    doctor_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get medical records. Role-based access control applied."""
    query = db.query(MedicalRecord)

    if current_user.role == "patient":
        query = query.filter(MedicalRecord.patient_id == current_user.id)
    elif current_user.role == "doctor":
        doctor = db.query(Doctor).filter(Doctor.user_id == current_user.id).first()
        if doctor:
            query = query.filter(MedicalRecord.doctor_id == doctor.id)

    if patient_id and current_user.role == "admin":
        query = query.filter(MedicalRecord.patient_id == patient_id)
    if doctor_id and current_user.role == "admin":
        query = query.filter(MedicalRecord.doctor_id == doctor_id)

    records = query.order_by(MedicalRecord.created_at.desc()).all()

    result = []
    for record in records:
        rec_resp = MedicalRecordResponse.model_validate(record)
        rec_resp.patient = UserResponse.model_validate(record.patient) if record.patient else None
        if record.doctor:
            rec_resp.doctor = DoctorResponse.model_validate(record.doctor)
        result.append(rec_resp)
    return result


@router.get("/{record_id}", response_model=MedicalRecordResponse)
def get_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.query(MedicalRecord).filter(MedicalRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Medical record not found")

    rec_resp = MedicalRecordResponse.model_validate(record)
    rec_resp.patient = UserResponse.model_validate(record.patient) if record.patient else None
    if record.doctor:
        rec_resp.doctor = DoctorResponse.model_validate(record.doctor)
    return rec_resp


@router.put("/{record_id}", response_model=MedicalRecordResponse)
def update_record(
    record_id: int,
    request: MedicalRecordUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.query(MedicalRecord).filter(MedicalRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Medical record not found")

    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(record, key, value)

    db.commit()
    db.refresh(record)

    rec_resp = MedicalRecordResponse.model_validate(record)
    rec_resp.patient = UserResponse.model_validate(record.patient) if record.patient else None
    if record.doctor:
        rec_resp.doctor = DoctorResponse.model_validate(record.doctor)
    return rec_resp


@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_record(
    record_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    record = db.query(MedicalRecord).filter(MedicalRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Medical record not found")

    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can delete medical records",
        )

    db.delete(record)
    db.commit()


@router.get("/patient/{patient_id}", response_model=List[MedicalRecordResponse])
def get_patient_records(
    patient_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get all medical records for a specific patient."""
    if current_user.role == "patient" and current_user.id != patient_id:
        raise HTTPException(status_code=403, detail="Access denied")

    records = db.query(MedicalRecord).filter(
        MedicalRecord.patient_id == patient_id
    ).order_by(MedicalRecord.created_at.desc()).all()

    result = []
    for record in records:
        rec_resp = MedicalRecordResponse.model_validate(record)
        if record.doctor:
            rec_resp.doctor = DoctorResponse.model_validate(record.doctor)
        result.append(rec_resp)
    return result