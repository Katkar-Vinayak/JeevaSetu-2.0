"""
Donor service - dashboard data, donation history, leaderboard, risk alerts, rewards.
"""
from datetime import datetime, timedelta
from database.local_db import find_user_by_id, get_donations_by_donor
from services.reliability_engine import calculate_reliability

BLOOD_GROUPS = [
    "O Positive", "O Negative", "A Positive", "A Negative",
    "B Positive", "B Negative", "AB Positive", "AB Negative",
]

SHORT_BG = {
    "O Positive": "O+", "O Negative": "O-",
    "A Positive": "A+", "A Negative": "A-",
    "B Positive": "B+", "B Negative": "B-",
    "AB Positive": "AB+", "AB Negative": "AB-",
}


def get_dashboard(donor_id: str):
    """Return donor dashboard with profile, scores, cooldown info."""
    donor = find_user_by_id(donor_id)
    if not donor:
        raise ValueError("Donor not found")

    donations = donor.get("donationsTillDate", 0)
    last_date = donor.get("lastDonationDate")
    if last_date:
        last = datetime.fromisoformat(last_date)
        next_eligible = last + timedelta(days=30)
        days_left = max(0, (next_eligible - datetime.now()).days)
        next_eligible_str = next_eligible.strftime("%Y-%m-%d")
    else:
        days_left = 0
        next_eligible_str = datetime.now().strftime("%Y-%m-%d")

    # Use the reliability engine for a more accurate, dynamic score
    engine_result = calculate_reliability(
        donations=donations,
        last_donation_date=donor.get("lastDonationDate"),
        total_calls=donor.get("totalCalls", 0),
        call_to_donation_ratio=donor.get("callToDonationRatio", 0),
        frequency_in_days=donor.get("frequencyInDays", 0),
        eligibility_status=donor.get("eligibilityStatus", "eligible"),
    )

    return {
        "id": donor.get("id"),
        "name": donor.get("name"),
        "initials": "".join(w[0].upper() for w in donor.get("name", "").split()[:2]),
        "phone": donor.get("phone"),
        "city": donor.get("city"),
        "age": donor.get("age"),
        "bloodGroup": donor.get("bloodGroup", "O Positive"),
        "bloodGroupShort": SHORT_BG.get(donor.get("bloodGroup", "O Positive"), "O+"),
        "status": donor.get("status", "Active"),
        "donationsTillDate": donations,
        "livesImpacted": max(1, donations // 2),
        "lastDonationDate": last_date,
        "nextEligibleDate": next_eligible_str,
        "daysUntilEligible": days_left,
        "reliabilityScore": engine_result["score"],
        "reliabilityBreakdown": engine_result["breakdown"],
        "reliabilityExplanation": engine_result["explanation"],
        "donorType": get_donor_type(donations),
        "registrationDate": donor.get("createdAt", "")[:10],
        "govtDoc": donor.get("govtDoc"),
    }


def get_donation_history(donor_id: str):
    """Return donation history for a donor."""
    donations = get_donations_by_donor(donor_id)
    if donations:
        return sorted(donations, key=lambda d: d["date"], reverse=True)
    return []


def get_leaderboard():
    """Return top donors sorted by donation count from real data."""
    from database.local_db import get_all_users
    all_donors = [u for u in get_all_users() if u.get("role") == "donor"]
    # Compute engine scores for each donor
    for d in all_donors:
        engine = calculate_reliability(
            donations=d.get("donationsTillDate", 0),
            last_donation_date=d.get("lastDonationDate"),
            total_calls=d.get("totalCalls", 0),
            call_to_donation_ratio=d.get("callToDonationRatio", 0),
            frequency_in_days=d.get("frequencyInDays", 0),
            eligibility_status=d.get("eligibilityStatus", "eligible"),
        )
        d["_engineScore"] = engine["score"]
    all_donors.sort(key=lambda d: d.get("donationsTillDate", 0), reverse=True)
    result = []
    for i, d in enumerate(all_donors[:50]):  # Return top 50
        initials = "".join(w[0].upper() for w in d.get("name", "").split()[:2])
        result.append({
            "rank": i + 1,
            "initials": initials,
            "name": d.get("name"),
            "donations": d.get("donationsTillDate", 0),
            "bloodGroup": d.get("bloodGroup", "O+"),
            "city": d.get("city", "Unknown"),
            "score": d.get("_engineScore", 75),
        })
    return result


def get_risk_alerts():
    """Return active risk alerts from the alerts database."""
    from database.local_db import get_all_alerts
    alerts = get_all_alerts()
    active = [a for a in alerts if a.get("status") == "active"]
    if active:
        return [
            {
                "id": i + 1,
                "patientName": a.get("patient", "Patient"),
                "bloodGroup": a.get("blood", "O+"),
                "hospital": a.get("hospital", "Hospital"),
                "distance": a.get("distance", "5 km"),
                "deadline": f"{3 + (i % 5)} days",
                "urgency": "High" if i < 3 else "Medium",
                "matchScore": 110 - (i * 5),
            }
            for i, a in enumerate(active[:10])
        ]
    return [
        {"id": 1, "patientName": "Pending Alert", "bloodGroup": "O+",
         "hospital": "Blood Bank", "distance": "5 km",
         "deadline": "3 days", "urgency": "Medium", "matchScore": 100},
    ]


def get_rewards(donor_id: str):
    """Return milestone rewards for a donor."""
    donor = find_user_by_id(donor_id)
    donations = donor.get("donationsTillDate", 0) if donor else 0
    milestones = [
        {"donations": 1, "title": "First Donation Certificate", "icon": "📜",
         "unlocked": donations >= 1, "partner": None, "partnerLogo": None},
        {"donations": 3, "title": "Bronze Life Saver", "icon": "🥉",
         "unlocked": donations >= 3, "partner": "Swiggy - ₹100 voucher", "partnerLogo": "🍕"},
        {"donations": 5, "title": "Silver Champion", "icon": "🥈",
         "unlocked": donations >= 5, "partner": "Amazon Pay - ₹250 voucher", "partnerLogo": "🛒"},
        {"donations": 10, "title": "Gold Hero", "icon": "🥇",
         "unlocked": donations >= 10, "partner": "Flipkart - ₹500 voucher", "partnerLogo": "🛍️"},
        {"donations": 15, "title": "Platinum Legend", "icon": "💎",
         "unlocked": donations >= 15, "partner": "Taj Hotel - Weekend stay", "partnerLogo": "🏨"},
        {"donations": 25, "title": "Diamond Guardian", "icon": "👑",
         "unlocked": donations >= 25, "partner": "Vistara - Free flight voucher", "partnerLogo": "✈️"},
    ]
    return {
        "donations": donations,
        "nextMilestone": next((m for m in milestones if not m["unlocked"]), milestones[-1]),
        "milestones": milestones,
    }


def get_certificate_text(donation_count: int) -> str:
    texts = {
        1: "Certificate of Life Saving\nfor your first blood donation\n\"You gave the gift of life.\"",
        3: "Bronze Life Saver Award\nFor completing 3 successful transfusions\n\"Every drop counts.\"",
        5: "Silver Champion Award\nFor completing 5 successful transfusions\n\"Your consistent generosity saves lives.\"",
        10: "Gold Hero Award\nFor completing 10 successful transfusions\n\"You are a true hero in our community.\"",
    }
    return texts.get(donation_count, f"Certificate of Appreciation\nfor {donation_count} donations\n\"Thank you for saving lives.\"")


def record_donation(donor_id: str, patient_name: str = None, hospital: str = None):
    """Record a new donation and update donor stats."""
    donor = find_user_by_id(donor_id)
    if not donor:
        raise ValueError("Donor not found")

    now = datetime.now()
    donation = {
        "donorId": donor_id,
        "date": now.strftime("%Y-%m-%d"),
        "time": now.strftime("%I:%M %p"),
        "patientName": patient_name or "Pending Assignment",
        "hospital": hospital or "Blood Bank",
        "bloodGroup": donor.get("bloodGroup", "O+"),
        "type": "Whole Blood",
    }
    from database.local_db import create_donation
    create_donation(donation)

    new_count = donor.get("donationsTillDate", 0) + 1
    update_data = {
        "donationsTillDate": new_count,
        "livesImpacted": max(1, new_count // 2),
        "lastDonationDate": now.strftime("%Y-%m-%d"),
        "reliabilityScore": min(100, 75 + new_count * 2),
    }
    from database.local_db import update_user
    update_user(donor_id, update_data)
    return donation


def get_reliability_explanation(city: str, score: int):
    if score >= 90:
        return f"You are among the top 5% most reliable donors in {city}."
    elif score >= 80:
        return f"You are a highly reliable donor in {city}. Keep it up!"
    elif score >= 65:
        return f"Good reliability in {city}. Regular donations will improve your score."
    return f"Start donating regularly in {city} to build your reliability score."


def get_donor_type(donations):
    if donations >= 10:
        return "Champion Donor"
    elif donations >= 5:
        return "Regular Donor"
    elif donations >= 1:
        return "Active Donor"
    return "New Donor"



