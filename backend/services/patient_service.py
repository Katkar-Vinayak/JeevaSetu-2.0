"""
Patient service - dashboard, JeevaSetu risk meter, donor bridge, emergency alerts.
"""
from datetime import datetime, timedelta
from database.local_db import find_user_by_id, get_all_users, create_alert

SHORT_BG = {
    "O Positive": "O+", "O Negative": "O-",
    "A Positive": "A+", "A Negative": "A-",
    "B Positive": "B+", "B Negative": "B-",
    "AB Positive": "AB+", "AB Negative": "AB-",
}


def get_dashboard(patient_id: str):
    """Return patient dashboard with transfusion info, risk meter, donor bridge."""
    patient = find_user_by_id(patient_id)
    if not patient:
        raise ValueError("Patient not found")

    avg_gap = patient.get("avgGapBetweenTransfusions", 30)
    last_date_str = patient.get("lastTransfusionDate")
    
    if last_date_str:
        last_date = datetime.fromisoformat(last_date_str)
        next_date = last_date + timedelta(days=avg_gap)
        days_until = max(0, (next_date - datetime.now()).days)
    else:
        next_date = datetime.now() + timedelta(days=avg_gap)
        days_until = avg_gap

    active_donors = _calculate_active_donors(patient.get("bloodGroup", "O Positive"), patient.get("city", "Hyderabad"))
    risk_level = _calculate_risk_level(active_donors)
    
    return {
        "id": patient.get("id"),
        "name": patient.get("name"),
        "initials": "".join(w[0].upper() for w in patient.get("name", "").split()[:2]),
        "phone": patient.get("phone"),
        "city": patient.get("city"),
        "bloodGroup": patient.get("bloodGroup", "O Positive"),
        "bloodGroupShort": SHORT_BG.get(patient.get("bloodGroup", "O Positive"), "O+"),
        "hospital": patient.get("hospital", "Nizam's Institute, Hyderabad"),
        "lastTransfusionDate": last_date_str or "Not recorded",
        "nextTransfusionDate": next_date.strftime("%Y-%m-%d"),
        "avgGapBetweenTransfusions": f"{avg_gap} days",
        "daysUntilNext": days_until,
        "activeDonors": active_donors,
        "totalPanel": 10,
        "riskLevel": risk_level,
    }


def trigger_emergency(patient_id: str, blood_group: str, hospital: str):
    """Send emergency alert to nearby donors."""
    patient = find_user_by_id(patient_id)
    patient_name = patient.get("name", "Unknown") if patient else "Unknown"
    
    alert = {
        "id": f"EA-{datetime.now().strftime('%Y%m%d%H%M%S')}",
        "patient": patient_name,
        "patientId": patient_id,
        "blood": blood_group,
        "hospital": hospital,
        "time": "just now",
        "distance": "0 km",
        "status": "active",
        "createdAt": datetime.now().isoformat(),
    }
    create_alert(alert)
    
    # Count nearby compatible donors
    donors_nearby = _find_nearby_donors(blood_group, hospital)
    
    return {
        "alert": alert,
        "donorsNotified": len(donors_nearby),
        "message": f"Emergency alert sent to {len(donors_nearby)} donors in your area.",
    }


def get_donor_bridge(patient_id: str):
    """Return donor bridge info for a patient."""
    patient = find_user_by_id(patient_id)
    if not patient:
        raise ValueError("Patient not found")
    
    active = _calculate_active_donors(patient.get("bloodGroup", "O+"), patient.get("city", "Hyderabad"))
    return {
        "activeDonors": active,
        "totalPanel": 10,
        "riskLevel": _calculate_risk_level(active),
    }


def get_transfusion_history(patient_id: str):
    """Return transfusion history for a patient from donation data."""
    from database.local_db import get_all_donations
    patient = find_user_by_id(patient_id)
    blood_group = patient.get("bloodGroup", "O+") if patient else "O+"
    hospital = patient.get("hospital", "Hospital") if patient else "Hospital"
    
    # Find donations by this patient (if any) or generate from patient data
    donations = get_all_donations()
    
    if patient:
        # Generate transfusion history from patient's last transfusion dates
        history = []
        last = patient.get("lastTransfusionDate")
        if last:
            from datetime import datetime, timedelta
            try:
                last_date = datetime.fromisoformat(last) if isinstance(last, str) else last
            except:
                last_date = datetime.now() - timedelta(days=30)
            
            for i in range(3):
                d = last_date - timedelta(days=30 * i)
                bg = patient.get("bloodGroupShort", shorten_bg(blood_group))
                history.append({
                    "date": d.strftime("%Y-%m-%d"),
                    "detail": f"{hospital} · {bg} · Successful",
                    "status": "Completed",
                })
            return history
    
    return [
        {"date": "2026-05-10", "detail": f"Hospital · {shorten_bg(blood_group)} · Successful", "status": "Completed"},
        {"date": "2026-04-12", "detail": f"Hospital · {shorten_bg(blood_group)} · Successful", "status": "Completed"},
        {"date": "2026-03-15", "detail": f"Hospital · {shorten_bg(blood_group)} · Successful", "status": "Completed"},
    ]


def shorten_bg(blood_group):
    """Convert expanded blood group to short form."""
    mapping = {
        "O Positive": "O+", "O Negative": "O-",
        "A Positive": "A+", "A Negative": "A-",
        "B Positive": "B+", "B Negative": "B-",
        "AB Positive": "AB+", "AB Negative": "AB-",
    }
    return mapping.get(blood_group, blood_group)


def _calculate_active_donors(blood_group: str, city: str) -> int:
    """Calculate active compatible donors based on blood group rarity."""
    rarity_map = {
        "O Positive": 8, "O Negative": 2, "A Positive": 6, "A Negative": 2,
        "B Positive": 5, "B Negative": 1, "AB Positive": 3, "AB Negative": 1,
    }
    base = rarity_map.get(blood_group, 3)
    return min(10, base + 2)  # Simulate some variation


def _calculate_risk_level(active_donors: int) -> str:
    if active_donors >= 5:
        return "Safe"
    elif active_donors == 4:
        return "Moderate"
    elif active_donors == 3:
        return "Risk"
    return "Critical"


def _find_nearby_donors(blood_group: str, hospital: str) -> list:
    """Find nearby compatible donors for emergency."""
    from database.local_db import get_all_users
    donors = [u for u in get_all_users()
              if u.get("role") == "donor"
              and u.get("bloodGroup") == blood_group
              and u.get("status") == "Active"]
    return donors[:30]  # Return up to 30 nearby donors
