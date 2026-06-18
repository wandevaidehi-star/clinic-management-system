"""
Seed script to populate the database with demo data.
Safe to run multiple times — skips existing records.

Usage:
    cd backend
    python seed.py
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))

from datetime import date, time, timedelta
from app.database import SessionLocal, engine, Base
from app.models import User, Doctor, DoctorSchedule, Appointment, MedicalRecord
from app.auth import get_password_hash
from app.schemas import UserRole, AppointmentStatus

print("Creating database tables (if not exist)...")
Base.metadata.create_all(bind=engine)
print(f"Using database: {engine.url}")

db = SessionLocal()

try:
    # ========== CREATE ADMIN ==========
    admin_email = "admin@cliniccare.com"
    admin = db.query(User).filter(User.email == admin_email).first()
    if not admin:
        admin = User(
            name="Admin User",
            email=admin_email,
            hashed_password=get_password_hash("Admin@123"),
            role=UserRole.ADMIN,
            phone="+1-555-0001",
            is_active=True,
        )
        db.add(admin)
        db.flush()
        print(f"  ✓ Admin created: {admin_email}")
    else:
        print(f"  - Admin already exists: {admin_email}")

    # ========== CREATE DOCTORS ==========
    doctors_data = [
        {
            "name": "Dr. Sarah Johnson",
            "email": "doctor1@cliniccare.com",
            "password": "Doctor@123",
            "specialty": "Cardiology",
            "experience": "15 years",
            "education": "MD, Harvard Medical School",
            "fee": 200.0,
            "rating": 4.8,
            "patients": 150,
        },
        {
            "name": "Dr. Michael Chen",
            "email": "doctor2@cliniccare.com",
            "password": "Doctor@123",
            "specialty": "Pediatrics",
            "experience": "10 years",
            "education": "MD, Stanford Medical School",
            "fee": 150.0,
            "rating": 4.6,
            "patients": 200,
        },
        {
            "name": "Dr. Emily Williams",
            "email": "doctor3@cliniccare.com",
            "password": "Doctor@123",
            "specialty": "Dermatology",
            "experience": "8 years",
            "education": "MD, Johns Hopkins University",
            "fee": 175.0,
            "rating": 4.7,
            "patients": 120,
        },
    ]

    doctor_users = []
    for d in doctors_data:
        user = db.query(User).filter(User.email == d["email"]).first()
        if not user:
            user = User(
                name=d["name"],
                email=d["email"],
                hashed_password=get_password_hash(d["password"]),
                role=UserRole.DOCTOR,
                phone="+1-555-1001",
                is_active=True,
            )
            db.add(user)
            db.flush()
            print(f"  ✓ Doctor created: {d['email']}")
        else:
            print(f"  - Doctor already exists: {d['email']}")

        # Check if doctor profile exists
        doctor = db.query(Doctor).filter(Doctor.user_id == user.id).first()
        if not doctor:
            doctor = Doctor(
                user_id=user.id,
                specialty=d["specialty"],
                experience=d["experience"],
                education=d["education"],
                consultation_fee=d["fee"],
                rating=d["rating"],
                patients_count=d["patients"],
                is_available=True,
            )
            db.add(doctor)
            db.flush()
            print(f"  ✓ Doctor profile created for: {d['email']}")
        else:
            print(f"  - Doctor profile already exists for: {d['email']}")

        doctor_users.append((user, doctor))

    # ========== CREATE PATIENTS ==========
    patients_data = [
        {"name": "John Doe", "email": "patient1@cliniccare.com", "password": "Patient@123", "phone": "+1-555-2001"},
        {"name": "Jane Smith", "email": "patient2@cliniccare.com", "password": "Patient@123", "phone": "+1-555-2002"},
        {"name": "Robert Brown", "email": "patient3@cliniccare.com", "password": "Patient@123", "phone": "+1-555-2003"},
        {"name": "Lisa Davis", "email": "patient4@cliniccare.com", "password": "Patient@123", "phone": "+1-555-2004"},
        {"name": "David Wilson", "email": "patient5@cliniccare.com", "password": "Patient@123", "phone": "+1-555-2005"},
    ]

    patient_users = []
    for p in patients_data:
        user = db.query(User).filter(User.email == p["email"]).first()
        if not user:
            user = User(
                name=p["name"],
                email=p["email"],
                hashed_password=get_password_hash(p["password"]),
                role=UserRole.PATIENT,
                phone=p["phone"],
                is_active=True,
            )
            db.add(user)
            db.flush()
            print(f"  ✓ Patient created: {p['email']}")
        else:
            print(f"  - Patient already exists: {p['email']}")
        patient_users.append(user)

    # ========== CREATE DOCTOR SCHEDULES ==========
    schedule_configs = [
        # (doctor_index, days_of_week, start_hour, end_hour)
        (0, list(range(5)), 9, 17),   # Doctor 1 - Mon to Fri 9-5
        (1, list(range(6)), 10, 18),  # Doctor 2 - Mon to Sat 10-6
        (2, [0, 2, 4], 8, 16),        # Doctor 3 - Mon, Wed, Fri 8-4
    ]

    for doc_idx, days, start_h, end_h in schedule_configs:
        _, doctor = doctor_users[doc_idx]
        for day in days:
            existing = db.query(DoctorSchedule).filter(
                DoctorSchedule.doctor_id == doctor.id,
                DoctorSchedule.day_of_week == day,
            ).first()
            if not existing:
                db.add(DoctorSchedule(
                    doctor_id=doctor.id,
                    day_of_week=day,
                    start_time=time(start_h, 0),
                    end_time=time(end_h, 0),
                    is_available=True,
                ))
        print(f"  ✓ Schedule slots created for doctor {doc_idx + 1}")

    # ========== CREATE APPOINTMENTS ==========
    today = date.today()
    tomorrow = today + timedelta(days=1)
    next_week = today + timedelta(days=7)

    appointments_config = [
        {
            "patient": patient_users[0], "doctor_user": doctor_users[0][0],
            "date": today, "time": time(9, 0), "type": "Check-up",
            "status": AppointmentStatus.CONFIRMED, "notes": "Annual checkup",
        },
        {
            "patient": patient_users[1], "doctor_user": doctor_users[0][0],
            "date": today, "time": time(10, 0), "type": "Consultation",
            "status": AppointmentStatus.PENDING, "notes": "Chest pain",
        },
        {
            "patient": patient_users[2], "doctor_user": doctor_users[1][0],
            "date": today, "time": time(11, 0), "type": "Follow-up",
            "status": AppointmentStatus.COMPLETED, "notes": "Allergy follow-up",
        },
        {
            "patient": patient_users[0], "doctor_user": doctor_users[1][0],
            "date": tomorrow, "time": time(14, 0), "type": "Check-up",
            "status": AppointmentStatus.CONFIRMED, "notes": "Child vaccination",
        },
        {
            "patient": patient_users[3], "doctor_user": doctor_users[2][0],
            "date": tomorrow, "time": time(15, 0), "type": "Consultation",
            "status": AppointmentStatus.PENDING, "notes": "Skin rash",
        },
        {
            "patient": patient_users[4], "doctor_user": doctor_users[2][0],
            "date": next_week, "time": time(9, 30), "type": "Follow-up",
            "status": AppointmentStatus.CONFIRMED, "notes": "Mole check",
        },
    ]

    created_appointments = []
    for apt_cfg in appointments_config:
        existing_apt = db.query(Appointment).filter(
            Appointment.patient_id == apt_cfg["patient"].id,
            Appointment.doctor_id == apt_cfg["doctor_user"].id,
            Appointment.date == apt_cfg["date"],
            Appointment.time == apt_cfg["time"],
        ).first()
        if not existing_apt:
            apt = Appointment(
                patient_id=apt_cfg["patient"].id,
                doctor_id=apt_cfg["doctor_user"].id,
                date=apt_cfg["date"],
                time=apt_cfg["time"],
                type=apt_cfg["type"],
                status=apt_cfg["status"],
                notes=apt_cfg["notes"],
            )
            db.add(apt)
            db.flush()
            created_appointments.append(apt)
        else:
            created_appointments.append(existing_apt)

    print(f"  ✓ Appointments created/verified")

    # ========== CREATE MEDICAL RECORDS ==========
    records_config = [
        {
            "patient": patient_users[0],
            "doctor": doctor_users[0][1],
            "appointment_idx": 0,
            "diagnosis": "Normal sinus rhythm",
            "prescription": "No medication prescribed",
            "notes": "Patient is in good health. Continue regular exercise.",
            "tests": "ECG, Blood Pressure",
            "follow_up": today + timedelta(days=365),
        },
        {
            "patient": patient_users[2],
            "doctor": doctor_users[1][1],
            "appointment_idx": 2,
            "diagnosis": "Seasonal allergies",
            "prescription": "Cetirizine 10mg daily",
            "notes": "Allergic rhinitis. Prescribed antihistamines.",
            "tests": "Allergy panel",
            "follow_up": today + timedelta(days=30),
        },
        {
            "patient": patient_users[3],
            "doctor": doctor_users[2][1],
            "appointment_idx": 4,
            "diagnosis": "Contact dermatitis",
            "prescription": "Hydrocortisone cream 1% twice daily",
            "notes": "Skin irritation from new lotion. Advised to discontinue use.",
            "tests": "Patch test",
            "follow_up": today + timedelta(days=14),
        },
    ]

    for rec_cfg in records_config:
        existing_rec = db.query(MedicalRecord).filter(
            MedicalRecord.patient_id == rec_cfg["patient"].id,
            MedicalRecord.doctor_id == rec_cfg["doctor"].id,
            MedicalRecord.diagnosis == rec_cfg["diagnosis"],
        ).first()
        if not existing_rec:
            apt = created_appointments[rec_cfg["appointment_idx"]]
            record = MedicalRecord(
                patient_id=rec_cfg["patient"].id,
                doctor_id=rec_cfg["doctor"].id,
                appointment_id=apt.id,
                diagnosis=rec_cfg["diagnosis"],
                prescription=rec_cfg["prescription"],
                notes=rec_cfg["notes"],
                tests=rec_cfg["tests"],
                follow_up_date=rec_cfg["follow_up"],
            )
            db.add(record)

    print(f"  ✓ Medical records created/verified")

    db.commit()

    # Print credentials
    print()
    print("=" * 60)
    print("  Database seeded successfully!")
    print("=" * 60)
    print()
    print("  Demo Login Credentials:")
    print("  " + "-" * 40)
    print()
    print("  Admin:")
    print("    Email:    admin@cliniccare.com")
    print("    Password: Admin@123")
    print()
    print("  Doctors:")
    print("    Dr. Sarah Johnson  — doctor1@cliniccare.com / Doctor@123  (Cardiology)")
    print("    Dr. Michael Chen   — doctor2@cliniccare.com / Doctor@123  (Pediatrics)")
    print("    Dr. Emily Williams — doctor3@cliniccare.com / Doctor@123  (Dermatology)")
    print()
    print("  Patients:")
    print("    John Doe      — patient1@cliniccare.com / Patient@123")
    print("    Jane Smith    — patient2@cliniccare.com / Patient@123")
    print("    Robert Brown  — patient3@cliniccare.com / Patient@123")
    print("    Lisa Davis    — patient4@cliniccare.com / Patient@123")
    print("    David Wilson  — patient5@cliniccare.com / Patient@123")
    print()
    print("=" * 60)

except Exception as e:
    print(f"Error seeding database: {e}")
    db.rollback()
    raise
finally:
    db.close()