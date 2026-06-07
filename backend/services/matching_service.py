"""
Matching service - Automated blood donor-patient matching system.

Algorithm:
1. For a given blood group, find all patients needing transfusion
2. Sort patients by daysUntilNext (ascending — most urgent first)
3. Get all active compatible donors, sorted by reliability engine score (descending)
4. For each patient, assign up to 8 donors (removing them from pool)
5. Create panel records for each patient-donor assignment
6. Move to next patient

The reliability engine score is computed dynamically using the
Donor Reliability Engine, factoring in recency, frequency,
response ratio, consistency, and eligibility.
"""
from datetime import datetime
from database.local_db import (
    get_all_users, get_all_patients, create_panel, create_alert,
    get_all_panels,
)
from services.reliability_engine import calculate_reliability

# Compatibility for short codes (e.g. O+, A-)
SHORT_COMPAT = {
    "O+": ["O+", "O-"],
    "O-": ["O-"],
    "A+": ["A+", "A-", "O+", "O-"],
    "A-": ["A-", "O-"],
    "B+": ["B+", "B-", "O+", "O-"],
    "B-": ["B-", "O-"],
    "AB+": ["AB+", "AB-", "A+", "A-", "B+", "B-", "O+", "O-"],
    "AB-": ["AB-", "A-", "B-", "O-"],
}

# Blood group full-to-short mapping
SHORT_BG = {
    "O Positive": "O+", "O Negative": "O-",
    "A Positive": "A+", "A Negative": "A-",
    "B Positive": "B+", "B Negative": "B-",
    "AB Positive": "AB+", "AB Negative": "AB-",
}


def _normalize_bg(bg: str) -> str:
    """Normalize blood group to short form for compatibility lookups."""
    if not bg:
        return "O+"
    # If already short (like "O+"), return as-is
    if "+" in bg or "-" in bg:
        return bg.strip()
    # Try full name lookup
    return SHORT_BG.get(bg.strip(), "O+")


def _get_compatible_donor_bgs(patient_bg: str) -> list:
    """Return list of compatible donor blood groups for a patient."""
    short = _normalize_bg(patient_bg)
    return SHORT_COMPAT.get(short, [short])


def _get_already_assigned_donor_ids() -> set:
    """
    Scan all active panels and collect donor IDs already assigned.
    Prevents cross-run double-booking.
    """
    panels = get_all_panels()
    assigned = set()
    for panel in panels:
        if panel.get("status") in ("active", "completed"):
            for donor in panel.get("donors", []):
                did = donor.get("donorId")
                if did:
                    assigned.add(did)
    return assigned


def run_match_for_blood_group(
    blood_group: str,
    max_donors_per_patient: int = 8,
    already_assigned_donor_ids: set = None,
):
    """
    Run the matching algorithm for a specific blood group.
    
    1. Get all patients with this blood group
    2. Sort by daysUntilNext ascending (urgent first)
    3. Get all eligible donors with compatible blood groups
    4. Exclude donors already assigned (from prev groups or prev runs)
    5. Assign up to max_donors_per_patient donors to each patient
    6. Update the shared already_assigned_donor_ids set in-place
    
    Returns a dict with match results.
    """
    if already_assigned_donor_ids is None:
        already_assigned_donor_ids = _get_already_assigned_donor_ids()

    compatible_donor_bgs = _get_compatible_donor_bgs(blood_group)
    
    # Get all patients needing transfusion
    all_patients = get_all_patients()
    target_patients = [
        p for p in all_patients
        if _normalize_bg(p.get("bloodGroup", "")) == _normalize_bg(blood_group)
        and p.get("daysUntilNext", 999) > 0
    ]
    
    if not target_patients:
        return {
            "success": True,
            "bloodGroup": blood_group,
            "message": f"No patients found needing {blood_group}",
            "panelsCreated": 0,
            "donorsAssigned": 0,
            "patientsProcessed": 0,
            "excludedAlreadyAssigned": len(already_assigned_donor_ids),
        }
    
    # Sort patients by urgency (fewest days first)
    target_patients.sort(key=lambda p: p.get("daysUntilNext", 999))
    
    # Get all active donors with compatible blood groups
    all_users = get_all_users()
    all_donors = [
        u for u in all_users
        if u.get("role") == "donor"
        and u.get("status", "").lower() in ("active", "eligible")
        and _normalize_bg(u.get("bloodGroup", "")) in compatible_donor_bgs
    ]
    
    # Compute reliability engine scores for each donor dynamically
    for d in all_donors:
        er = calculate_reliability(
            donations=d.get("donationsTillDate", 0),
            last_donation_date=d.get("lastDonationDate"),
            total_calls=d.get("totalCalls", 0),
            call_to_donation_ratio=d.get("callToDonationRatio", 0),
            frequency_in_days=d.get("frequencyInDays", 0),
            eligibility_status=d.get("eligibilityStatus", "eligible"),
        )
        d["_engineScore"] = er["score"]

    # Sort by engine score descending (most reliable first)
    all_donors.sort(key=lambda d: d.get("_engineScore", 0), reverse=True)
    
    # Exclude donors already assigned in prev runs or prev groups
    excluded_count = len([d for d in all_donors if d.get("id") in already_assigned_donor_ids])
    all_donors = [d for d in all_donors if d.get("id") not in already_assigned_donor_ids]
    
    panels_created = []
    donors_assigned_count = 0
    
    timestamp = datetime.now()
    
    for idx, patient in enumerate(target_patients, start=1):
        # Find donors not yet assigned in this run
        available_donors = [
            d for d in all_donors
            if d.get("id") not in already_assigned_donor_ids
        ]
        
        if not available_donors:
            break  # No more donors available
        
        # Take up to max_donors_per_patient
        assigned = available_donors[:max_donors_per_patient]
        
        for donor in assigned:
            already_assigned_donor_ids.add(donor.get("id"))  # shared set, persists for caller
        
        donors_assigned_count += len(assigned)
        
        # Create panel record
        panel = {
            "id": f"PANEL-{timestamp.strftime('%Y%m%d%H%M%S')}-{idx}",
            "patientId": patient.get("id"),
            "patientName": patient.get("name", "Unknown"),
            "bloodGroup": patient.get("bloodGroup", blood_group),
            "bloodGroupShort": _normalize_bg(patient.get("bloodGroup", blood_group)),
            "hospital": patient.get("hospital", "Unknown"),
            "city": patient.get("city", "Unknown"),
            "daysUntilNext": patient.get("daysUntilNext", 0),
            "urgency": _get_urgency_label(patient.get("daysUntilNext", 0)),
            "donors": [
                {
                    "donorId": d.get("id"),
                    "donorName": d.get("name", "Unknown"),
                    "bloodGroup": d.get("bloodGroup", "Unknown"),
                    "bloodGroupShort": _normalize_bg(d.get("bloodGroup", "")),
                    "score": d.get("_engineScore", d.get("reliabilityScore", 75)),
                    "city": d.get("city", "Unknown"),
                    "phone": d.get("phone", ""),
                }
                for d in assigned
            ],
            "donorCount": len(assigned),
            "status": "active",
            "createdAt": timestamp.isoformat(),
        }
        
        # Save panel to database
        create_panel(panel)
        panels_created.append(panel)
        
        # Create an alert for the patient
        if assigned:
            alert = {
                "id": f"MATCH-{timestamp.strftime('%Y%m%d%H%M%S')}-{idx}",
                "patient": patient.get("name", "Unknown"),
                "patientId": patient.get("id"),
                "blood": _normalize_bg(patient.get("bloodGroup", blood_group)),
                "hospital": patient.get("hospital", "Unknown"),
                "time": "just now",
                "distance": "0 km",
                "status": "active",
                "type": "automated_match",
                "donorsAssigned": len(assigned),
                "createdAt": timestamp.isoformat(),
            }
            create_alert(alert)
    
    return {
        "success": True,
        "bloodGroup": blood_group,
        "compatibleDonorBGs": compatible_donor_bgs,
        "totalPatientsNeeding": len(target_patients),
        "patientsProcessed": len(panels_created),
        "donorsAssigned": donors_assigned_count,
        "panelsCreated": len(panels_created),
        "donorsAvailable": len(all_donors),
        "donorsRemaining": len(all_donors),
        "excludedAlreadyAssigned": len(already_assigned_donor_ids),
        "panels": [
            {
                "id": p["id"],
                "patientName": p["patientName"],
                "hospital": p["hospital"],
                "daysUntilNext": p["daysUntilNext"],
                "urgency": p["urgency"],
                "donorCount": p["donorCount"],
            }
            for p in panels_created
        ],
        "message": (
            f"Matched {donors_assigned_count} donors to {len(panels_created)} patients "
            f"needing {blood_group}. "
            f"{len(all_donors)} donors remaining in pool."
        ),
    }


def run_match_all(max_donors_per_patient: int = 8):
    """
    Run matching for all blood groups.
    Shares a single assigned-donor set across all groups to prevent
    cross-group double-booking (e.g. O- donor matched to O+ then A+).
    Also checks existing panels to prevent cross-run double-booking.
    """
    blood_groups = [
        "O Positive", "O Negative", "A Positive", "A Negative",
        "B Positive", "B Negative", "AB Positive", "AB Negative",
    ]
    
    # Collect already-assigned donors from previous runs (cross-run protection)
    already_assigned = _get_already_assigned_donor_ids()
    
    results = []
    total_patients_processed = 0
    total_donors_assigned = 0
    total_panels = 0
    total_excluded = len(already_assigned)
    
    for bg in blood_groups:
        # Pass the same shared set across all groups so O- donors don't get double-booked
        result = run_match_for_blood_group(
            bg,
            max_donors_per_patient,
            already_assigned_donor_ids=already_assigned,
        )
        results.append(result)
        total_patients_processed += result.get("patientsProcessed", 0)
        total_donors_assigned += result.get("donorsAssigned", 0)
        total_panels += result.get("panelsCreated", 0)
    
    return {
        "success": True,
        "totalPatientsProcessed": total_patients_processed,
        "totalDonorsAssigned": total_donors_assigned,
        "totalPanelsCreated": total_panels,
        "excludedAlreadyAssigned": total_excluded,
        "results": results,
        "message": (
            f"Match complete: {total_donors_assigned} donors assigned to "
            f"{total_patients_processed} patients across all blood groups. "
            f"{total_panels} panels created. "
            f"{total_excluded} donors excluded (already assigned in previous matches)."
        ),
    }


def get_match_results(blood_group: str = None):
    """Get all match results (panels) optionally filtered by blood group."""
    panels = get_all_panels()
    if blood_group:
        bg_norm = _normalize_bg(blood_group)
        panels = [p for p in panels if _normalize_bg(p.get("bloodGroup", "")) == bg_norm]
    
    # Sort by created time descending (newest first)
    panels.sort(key=lambda p: p.get("createdAt", ""), reverse=True)
    
    return {
        "success": True,
        "total": len(panels),
        "panels": panels,
    }


def _get_urgency_label(days: int) -> str:
    """Convert days until transfusion to urgency label."""
    if days <= 3:
        return "Critical"
    elif days <= 7:
        return "High"
    elif days <= 14:
        return "Medium"
    else:
        return "Low"
