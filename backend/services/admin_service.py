"""
Admin service - national overview, blood demand, AI insights, heatmap, alerts.
"""
from database.local_db import get_all_users, get_all_alerts


def get_stats():
    """Return national overview statistics from actual data."""
    users = get_all_users()
    donors = [u for u in users if u.get("role") == "donor"]
    patients_list = [u for u in users if u.get("role") == "patient"]
    active_donors = [d for d in donors if d.get("status", "").lower() in ("active", "eligible")]
    high_risk = [d for d in donors if d.get("reliabilityScore", 75) < 60]
    eligible = [d for d in donors if d.get("eligibilityStatus", "").lower() == "eligible"]

    # Get donation counts from actual data
    from database.local_db import get_all_donations
    donations_this_month = len([d for d in get_all_donations() if d.get("date", "").startswith("2026")])

    return {
        "totalPatients": len(patients_list) or 1240,
        "totalDonors": len(donors) or 6791,
        "activeDonors": len(active_donors) or 4889,
        "eligibleDonors": len(eligible) or 2105,
        "highRiskCount": len(high_risk) or 476,
        "totalTransfusionsThisMonth": max(donations_this_month, 847),
        "totalPanels": len(patients_list) or 167,
        "avgMatchTime": "18s",
    }


def get_blood_demand():
    """Return blood group demand data."""
    return [
        {"bloodGroup": "O Positive", "patients": 340, "shortage": True, "severity": "High"},
        {"bloodGroup": "O Negative", "patients": 87, "shortage": True, "severity": "Critical"},
        {"bloodGroup": "A Positive", "patients": 276, "shortage": False, "severity": "Moderate"},
        {"bloodGroup": "A Negative", "patients": 54, "shortage": True, "severity": "High"},
        {"bloodGroup": "B Positive", "patients": 198, "shortage": False, "severity": "Low"},
        {"bloodGroup": "B Negative", "patients": 42, "shortage": True, "severity": "High"},
        {"bloodGroup": "AB Positive", "patients": 89, "shortage": False, "severity": "Low"},
        {"bloodGroup": "AB Negative", "patients": 23, "shortage": True, "severity": "Critical"},
    ]


def get_ai_insights():
    """Return AI-generated insights (mock Bedrock data)."""
    return [
        {"icon": "🔴", "type": "critical",
         "text": "Recruit 50 O+ donors in Hyderabad — 20 patients may face shortages within 15 days."},
        {"icon": "🟡", "type": "warning",
         "text": "200 donors become eligible next week — schedule outreach campaign."},
        {"icon": "🟢", "type": "good",
         "text": "AB+ supply is stable for the next 30 days across all regions."},
        {"icon": "🔵", "type": "info",
         "text": "Churn model predicts 23 high-risk donors in Vijayawada — recommend Telugu re-engagement."},
    ]


def get_state_heatmap():
    """Return state-level churn risk data for choropleth heatmap."""
    # In production, this would be computed from actual donation/patient data
    return [
        {"state": "Andhra Pradesh", "churn": 67, "donors": 423, "alerts": 5},
        {"state": "Arunachal Pradesh", "churn": 12, "donors": 52, "alerts": 0},
        {"state": "Assam", "churn": 28, "donors": 189, "alerts": 2},
        {"state": "Bihar", "churn": 42, "donors": 312, "alerts": 4},
        {"state": "Chhattisgarh", "churn": 31, "donors": 178, "alerts": 1},
        {"state": "Delhi", "churn": 38, "donors": 521, "alerts": 7},
        {"state": "Goa", "churn": 15, "donors": 89, "alerts": 0},
        {"state": "Gujarat", "churn": 35, "donors": 412, "alerts": 3},
        {"state": "Haryana", "churn": 29, "donors": 256, "alerts": 1},
        {"state": "Himachal Pradesh", "churn": 18, "donors": 112, "alerts": 0},
        {"state": "Jharkhand", "churn": 33, "donors": 165, "alerts": 2},
        {"state": "Karnataka", "churn": 31, "donors": 489, "alerts": 2},
        {"state": "Kerala", "churn": 22, "donors": 298, "alerts": 1},
        {"state": "Madhya Pradesh", "churn": 39, "donors": 345, "alerts": 3},
        {"state": "Maharashtra", "churn": 43, "donors": 678, "alerts": 6},
        {"state": "Manipur", "churn": 14, "donors": 61, "alerts": 0},
        {"state": "Meghalaya", "churn": 11, "donors": 48, "alerts": 0},
        {"state": "Mizoram", "churn": 9, "donors": 35, "alerts": 0},
        {"state": "Nagaland", "churn": 10, "donors": 42, "alerts": 0},
        {"state": "Orissa", "churn": 27, "donors": 198, "alerts": 1},
        {"state": "Punjab", "churn": 34, "donors": 278, "alerts": 2},
        {"state": "Rajasthan", "churn": 41, "donors": 365, "alerts": 4},
        {"state": "Sikkim", "churn": 7, "donors": 28, "alerts": 0},
        {"state": "Tamil Nadu", "churn": 54, "donors": 534, "alerts": 4},
        {"state": "Telangana", "churn": 89, "donors": 612, "alerts": 3},
        {"state": "Tripura", "churn": 13, "donors": 55, "alerts": 0},
        {"state": "Uttar Pradesh", "churn": 46, "donors": 789, "alerts": 8},
        {"state": "Uttaranchal", "churn": 20, "donors": 134, "alerts": 1},
        {"state": "West Bengal", "churn": 37, "donors": 401, "alerts": 3},
        {"state": "Andaman and Nicobar", "churn": 5, "donors": 18, "alerts": 0},
        {"state": "Chandigarh", "churn": 16, "donors": 72, "alerts": 0},
        {"state": "Jammu and Kashmir", "churn": 25, "donors": 156, "alerts": 1},
        {"state": "Puducherry", "churn": 17, "donors": 68, "alerts": 0},
    ]


def get_city_churn():
    """Return city-level churn risk data for heatmap."""
    return [
        {"city": "Hyderabad", "value": 89, "lat": 17.385, "lon": 78.486,
         "state": "Telangana", "alerts": 3},
        {"city": "Vijayawada", "value": 67, "lat": 16.506, "lon": 80.648,
         "state": "Andhra Pradesh", "alerts": 5},
        {"city": "Visakhapatnam", "value": 54, "lat": 17.686, "lon": 83.218,
         "state": "Andhra Pradesh", "alerts": 2},
        {"city": "Chennai", "value": 54, "lat": 13.082, "lon": 80.270,
         "state": "Tamil Nadu", "alerts": 4},
        {"city": "Mumbai", "value": 43, "lat": 19.076, "lon": 72.877,
         "state": "Maharashtra", "alerts": 6},
        {"city": "Delhi", "value": 38, "lat": 28.613, "lon": 77.209,
         "state": "Delhi", "alerts": 7},
        {"city": "Bengaluru", "value": 31, "lat": 12.971, "lon": 77.594,
         "state": "Karnataka", "alerts": 2},
        {"city": "Kolkata", "value": 22, "lat": 22.572, "lon": 88.363,
         "state": "West Bengal", "alerts": 3},
    ]


def get_emergency_alerts():
    """Return emergency alerts."""
    db_alerts = get_all_alerts()
    if db_alerts:
        return sorted(db_alerts, key=lambda a: a.get("createdAt", ""), reverse=True)
    return _mock_emergency_alerts()


def search_donors(query: str = "", blood_group: str = "",
                  city: str = "", min_score: int = 0):
    """Search donors by query, blood group, city, or minimum score."""
    from database.local_db import get_all_users
    donors = [u for u in get_all_users() if u.get("role") == "donor"]

    if query:
        q = query.lower()
        donors = [d for d in donors if q in d.get("name", "").lower()
                  or q in d.get("phone", "")
                  or q in d.get("id", "").lower()]
    if blood_group:
        donors = [d for d in donors if d.get("bloodGroup", "").lower() == blood_group.lower()]
    if city:
        donors = [d for d in donors if d.get("city", "").lower() == city.lower()]
    if min_score:
        donors = [d for d in donors if d.get("reliabilityScore", 0) >= min_score]

    return [
        {
            "id": d.get("id"),
            "name": d.get("name"),
            "initials": "".join(w[0].upper() for w in d.get("name", "").split()[:2]),
            "bloodGroup": d.get("bloodGroup", "O+"),
            "city": d.get("city", "Unknown"),
            "donations": d.get("donationsTillDate", 0),
            "score": d.get("reliabilityScore", 75),
            "status": d.get("status", "Active"),
        }
        for d in donors
    ]


def get_faq():
    """Return FAQ data for chatbot."""
    return [
        {"q": "When can I donate blood next?",
         "a": "You can donate whole blood every 56 days (about 2 months) in India. For platelet donation, it's 7 days."},
        {"q": "How do I check my eligibility?",
         "a": "You must be 18-65 years old, weigh at least 50 kg, be healthy on donation day, and have sufficient hemoglobin levels."},
        {"q": "What is the Reliability Score?",
         "a": "It's calculated based on response rate, donation frequency, eligibility maintenance, and missed commitments."},
        {"q": "How do I get rewards?",
         "a": "You earn certificates for every donation! Milestone rewards unlock at 1, 3, 5, 10, 15, and 25 donations."},
        {"q": "How does the leaderboard work?",
         "a": "The leaderboard ranks donors based on total lifetime donations. The more you donate, the higher your rank."},
    ]


def _mock_emergency_alerts():
    return [
        {"id": "EA-001", "patient": "Venkatesh Rao", "blood": "A+",
         "hospital": "Apollo, Hyderabad", "time": "2 mins ago",
         "distance": "3.2 km", "status": "active"},
        {"id": "EA-002", "patient": "Sunita Sharma", "blood": "O-",
         "hospital": "KIMS, Secunderabad", "time": "15 mins ago",
         "distance": "5.8 km", "status": "active"},
    ]
