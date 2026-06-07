"""
Authentication service handling signup, login, profile, and document upload.
"""
import uuid
from datetime import datetime
from config import ADMIN_SECRET_KEY
from database.local_db import (
    find_user_by_phone_and_role, find_user_by_id,
    create_user, update_user, save_upload,
)


def signup(name: str, phone: str, password: str, city: str, role: str,
           age=None, blood_group=None, avg_gap=None, secret_key=None):
    """Register a new user."""
    existing = find_user_by_phone_and_role(phone, role)
    if existing:
        raise ValueError(f"User already exists with phone {phone} as {role}")

    if role == "admin" and secret_key != ADMIN_SECRET_KEY:
        raise ValueError("Invalid Admin Secret Key")

    user_id = f"{role}-{uuid.uuid4().hex[:8]}"
    user = {
        "id": user_id,
        "name": name,
        "phone": phone,
        "password": password,
        "city": city,
        "role": role,
        "age": age,
        "bloodGroup": blood_group,
        "avgGapBetweenTransfusions": avg_gap,
        "govtDoc": None,
        "donationsTillDate": 0,
        "livesImpacted": 0,
        "lastDonationDate": None,
        "reliabilityScore": 75,
        "status": "Active",
        "createdAt": datetime.now().isoformat(),
    }
    create_user(user)
    return _sanitize_user(user)


def login(phone: str, password: str):
    """Authenticate a user."""
    from database.local_db import get_all_users
    users = get_all_users()
    for u in users:
        if u["phone"] == phone and u["password"] == password:
            return _sanitize_user(u)
    raise ValueError("Invalid phone number or password")


def get_profile(user_id: str):
    """Get user profile by ID."""
    user = find_user_by_id(user_id)
    if not user:
        raise ValueError("User not found")
    return _sanitize_user(user)


def update_profile(user_id: str, updates: dict):
    """Update user profile fields."""
    user = update_user(user_id, updates)
    if not user:
        raise ValueError("User not found")
    return _sanitize_user(user)


def upload_document(user_id: str, file_bytes: bytes, filename: str):
    """Save uploaded government document."""
    path = save_upload(file_bytes, filename)
    update_user(user_id, {"govtDoc": filename})
    return {"path": path, "filename": filename}


def _sanitize_user(user):
    """Remove password from user dict before returning."""
    return {k: v for k, v in user.items() if k != "password"}
