"""
Reliability routes — get donor reliability score breakdown and ranking.
"""
from fastapi import APIRouter, HTTPException, Query
from services.reliability_engine import calculate_reliability, batch_calculate
from database.local_db import get_all_users, get_donations_by_donor

router = APIRouter(prefix="/api/reliability", tags=["reliability"])


@router.get("/{donor_id}")
def get_reliability_breakdown(donor_id: str):
    """
    Get the full reliability score breakdown for a single donor.
    """
    from database.local_db import find_user_by_id
    donor = find_user_by_id(donor_id)
    if not donor or donor.get("role") != "donor":
        raise HTTPException(status_code=404, detail="Donor not found")

    donations_list = get_donations_by_donor(donor_id)
    donations_count = len(donations_list)

    result = calculate_reliability(
        donations=donations_count or donor.get("donationsTillDate", 0),
        last_donation_date=donor.get("lastDonationDate"),
        total_calls=donor.get("totalCalls", 0),
        call_to_donation_ratio=donor.get("callToDonationRatio", 0),
        frequency_in_days=donor.get("frequencyInDays", 0),
        eligibility_status=donor.get("eligibilityStatus", "eligible"),
    )

    return {
        "success": True,
        "data": {
            "donorId": donor.get("id"),
            "donorName": donor.get("name"),
            "bloodGroup": donor.get("bloodGroup", "Unknown"),
            "city": donor.get("city", "Unknown"),
            "currentScore": donor.get("reliabilityScore", 75),
            "engineScore": result["score"],
            "breakdown": result["breakdown"],
            "explanation": result["explanation"],
        }
    }


@router.get("/compare/blood-group/{blood_group}")
def compare_by_blood_group(blood_group: str, limit: int = Query(20, ge=1, le=100)):
    """
    Compare all donors of a given blood group by their reliability engine score.
    Useful for patients who need to decide among compatible donors.
    """
    all_users = get_all_users()
    donors = [
        u for u in all_users
        if u.get("role") == "donor"
        and u.get("bloodGroup", "").lower() == blood_group.lower()
        and u.get("status", "").lower() in ("active", "eligible")
    ]

    if not donors:
        raise HTTPException(status_code=404, detail=f"No active donors found for {blood_group}")

    # Compute reliability score for each donor
    scored = []
    for d in donors:
        result = calculate_reliability(
            donations=d.get("donationsTillDate", 0),
            last_donation_date=d.get("lastDonationDate"),
            total_calls=d.get("totalCalls", 0),
            call_to_donation_ratio=d.get("callToDonationRatio", 0),
            frequency_in_days=d.get("frequencyInDays", 0),
            eligibility_status=d.get("eligibilityStatus", "eligible"),
        )
        scored.append({
            "donorId": d.get("id"),
            "donorName": d.get("name"),
            "initials": "".join(w[0].upper() for w in d.get("name", "").split()[:2]),
            "bloodGroup": d.get("bloodGroup", "Unknown"),
            "city": d.get("city", "Unknown"),
            "donations": d.get("donationsTillDate", 0),
            "engineScore": result["score"],
            "explanation": result["explanation"],
            "breakdown": result["breakdown"],
        })

    # Sort by engine score descending (highest reliability first)
    scored.sort(key=lambda s: s["engineScore"], reverse=True)

    return {
        "success": True,
        "bloodGroup": blood_group,
        "total": len(scored),
        "returned": min(limit, len(scored)),
        "donors": scored[:limit],
    }
