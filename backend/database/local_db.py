"""
Local JSON-file based database for development without AWS.
Each collection is a JSON file in the data/ directory.
"""
import json
import os
import threading
from config import (
    LOCAL_USERS_FILE, LOCAL_DONATIONS_FILE,
    LOCAL_PATIENTS_FILE, LOCAL_ALERTS_FILE, LOCAL_PANELS_FILE,
    LOCAL_UPLOADS_DIR,
)

_lock = threading.Lock()


def _read_json(path, default=None):
    if not os.path.exists(path):
        return default or []
    with _lock:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)


def _write_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with _lock:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)


# ─── Users ───

def get_all_users():
    return _read_json(LOCAL_USERS_FILE, [])


def find_user_by_id(user_id):
    users = get_all_users()
    for u in users:
        if u["id"] == user_id:
            return u
    return None


def find_user_by_phone(phone):
    users = get_all_users()
    for u in users:
        if u["phone"] == phone:
            return u
    return None


def find_user_by_phone_and_role(phone, role):
    users = get_all_users()
    for u in users:
        if u["phone"] == phone and u.get("role") == role:
            return u
    return None


def create_user(user_data):
    users = get_all_users()
    users.append(user_data)
    _write_json(LOCAL_USERS_FILE, users)
    return user_data


def update_user(user_id, updates):
    users = get_all_users()
    for i, u in enumerate(users):
        if u["id"] == user_id:
            users[i].update(updates)
            _write_json(LOCAL_USERS_FILE, users)
            return users[i]
    return None


def delete_user(user_id):
    users = get_all_users()
    users = [u for u in users if u["id"] != user_id]
    _write_json(LOCAL_USERS_FILE, users)


# ─── Donations ───

def get_all_donations():
    return _read_json(LOCAL_DONATIONS_FILE, [])


def get_donations_by_donor(donor_id):
    return [d for d in get_all_donations() if d.get("donorId") == donor_id]


def create_donation(donation_data):
    donations = get_all_donations()
    donations.append(donation_data)
    _write_json(LOCAL_DONATIONS_FILE, donations)
    return donation_data


# ─── Patients ───

def get_all_patients():
    return _read_json(LOCAL_PATIENTS_FILE, [])


def get_patient_by_id(patient_id):
    for p in get_all_patients():
        if p["id"] == patient_id:
            return p
    return None


def create_patient(patient_data):
    patients = get_all_patients()
    patients.append(patient_data)
    _write_json(LOCAL_PATIENTS_FILE, patients)
    return patient_data


# ─── Alerts ───

def get_all_alerts():
    return _read_json(LOCAL_ALERTS_FILE, [])


def create_alert(alert_data):
    alerts = get_all_alerts()
    alerts.append(alert_data)
    _write_json(LOCAL_ALERTS_FILE, alerts)
    return alert_data


def resolve_alert(alert_id):
    alerts = get_all_alerts()
    for a in alerts:
        if a["id"] == alert_id:
            a["status"] = "resolved"
            _write_json(LOCAL_ALERTS_FILE, alerts)
            return a
    return None


# ─── Panels ───

def get_all_panels():
    return _read_json(LOCAL_PANELS_FILE, [])


def create_panel(panel_data):
    panels = get_all_panels()
    panels.append(panel_data)
    _write_json(LOCAL_PANELS_FILE, panels)
    return panel_data


def get_panels_by_patient(patient_id):
    return [p for p in get_all_panels() if p.get("patientId") == patient_id]


def update_panel(panel_id, updates):
    panels = get_all_panels()
    for i, p in enumerate(panels):
        if p["id"] == panel_id:
            panels[i].update(updates)
            _write_json(LOCAL_PANELS_FILE, panels)
            return panels[i]
    return None


def resolve_panel(panel_id):
    """Mark a panel as resolved, freeing its donors for future match runs."""
    panels = get_all_panels()
    for i, p in enumerate(panels):
        if p["id"] == panel_id:
            panels[i]["status"] = "resolved"
            panels[i]["resolvedAt"] = __import__("datetime").datetime.now().isoformat()
            _write_json(LOCAL_PANELS_FILE, panels)
            return panels[i]
    return None


def resolve_all_active_panels():
    """Resolve all active panels, freeing their donors for future match runs.
    Returns (resolved_count, freed_donor_count).
    """
    panels = get_all_panels()
    now = __import__("datetime").datetime.now().isoformat()
    resolved_count = 0
    freed_donors = 0
    for p in panels:
        if p.get("status") == "active":
            p["status"] = "resolved"
            p["resolvedAt"] = now
            resolved_count += 1
            freed_donors += p.get("donorCount", 0)
    _write_json(LOCAL_PANELS_FILE, panels)
    return resolved_count, freed_donors


# ─── File Uploads (local) ───

def save_upload(file_bytes, filename):
    os.makedirs(LOCAL_UPLOADS_DIR, exist_ok=True)
    path = os.path.join(LOCAL_UPLOADS_DIR, filename)
    with open(path, "wb") as f:
        f.write(file_bytes)
    return path
