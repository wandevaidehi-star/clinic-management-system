from pydantic import BaseModel, EmailStr, field_serializer
from typing import Optional, List, Any, Union
from datetime import date, time, datetime
from enum import Enum


class UserRole(str, Enum):
    ADMIN = "admin"
    DOCTOR = "doctor"
    PATIENT = "patient"


class AppointmentStatus(str, Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


# ========== AUTH SCHEMAS ==========
class Token(BaseModel):
    access_token: str
    token_type: str
    user: "UserResponse"


class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: UserRole


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole = UserRole.PATIENT


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole
    phone: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


# ========== DOCTOR SCHEMAS ==========
class DoctorScheduleCreate(BaseModel):
    day_of_week: int
    start_time: str
    end_time: str
    is_available: bool = True


class DoctorScheduleResponse(BaseModel):
    id: int
    doctor_id: int
    day_of_week: int
    start_time: Union[str, time]
    end_time: Union[str, time]
    is_available: bool

    class Config:
        from_attributes = True

    @field_serializer("start_time", "end_time")
    def serialize_time(self, value: Union[str, time]) -> str:
        if isinstance(value, time):
            return value.strftime("%H:%M")
        return str(value)


class DoctorCreate(BaseModel):
    user_id: int
    specialty: str
    experience: Optional[str] = None
    education: Optional[str] = None
    consultation_fee: float = 0.0


class DoctorUpdate(BaseModel):
    specialty: Optional[str] = None
    experience: Optional[str] = None
    education: Optional[str] = None
    consultation_fee: Optional[float] = None
    is_available: Optional[bool] = None


class DoctorResponse(BaseModel):
    id: int
    user_id: int
    specialty: str
    experience: Optional[str] = None
    education: Optional[str] = None
    consultation_fee: float
    rating: float
    patients_count: int
    is_available: bool
    user: Optional[UserResponse] = None
    schedules: List[DoctorScheduleResponse] = []

    class Config:
        from_attributes = True


# ========== APPOINTMENT SCHEMAS ==========
class AppointmentCreate(BaseModel):
    doctor_id: int
    date: date
    time: str
    type: str
    notes: Optional[str] = None


class AppointmentUpdate(BaseModel):
    status: Optional[AppointmentStatus] = None
    notes: Optional[str] = None


class AppointmentResponse(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    date: date
    time: Union[str, time]
    type: str
    status: AppointmentStatus
    notes: Optional[str] = None
    created_at: datetime
    patient: Optional[UserResponse] = None
    doctor: Optional[UserResponse] = None

    class Config:
        from_attributes = True

    @field_serializer("time")
    def serialize_time(self, value: Union[str, time]) -> str:
        if isinstance(value, time):
            return value.strftime("%H:%M")
        return str(value)


class AppointmentStatusUpdate(BaseModel):
    status: AppointmentStatus


# ========== MEDICAL RECORD SCHEMAS ==========
class MedicalRecordCreate(BaseModel):
    patient_id: int
    appointment_id: Optional[int] = None
    diagnosis: str
    prescription: Optional[str] = None
    notes: Optional[str] = None
    tests: Optional[str] = None
    follow_up_date: Optional[date] = None


class MedicalRecordUpdate(BaseModel):
    diagnosis: Optional[str] = None
    prescription: Optional[str] = None
    notes: Optional[str] = None
    tests: Optional[str] = None
    follow_up_date: Optional[date] = None


class MedicalRecordResponse(BaseModel):
    id: int
    patient_id: int
    doctor_id: int
    appointment_id: Optional[int] = None
    diagnosis: str
    prescription: Optional[str] = None
    notes: Optional[str] = None
    tests: Optional[str] = None
    follow_up_date: Optional[date] = None
    created_at: datetime
    patient: Optional[UserResponse] = None
    doctor: Optional[DoctorResponse] = None

    class Config:
        from_attributes = True


# ========== ADMIN SCHEMAS ==========
class DashboardStats(BaseModel):
    total_doctors: int
    total_patients: int
    total_appointments: int
    todays_appointments: int