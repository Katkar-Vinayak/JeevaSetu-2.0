"""
Seed script: Reads the BloodBridge Dataset CSV and populates all backend JSON data files.
Usage: python seed_from_csv.py
"""
import csv
import json
import os
import random
import math
from datetime import datetime, timedelta

# Paths
CSV_PATH = r"C:\Users\Nikitha\Desktop\Blend360\Dataset.csv"
DATA_DIR = os.path.join(os.path.dirname(__file__), "data")

# City approximation from lat/lon
CITY_MAP = [
    {"name": "Hyderabad", "lat": 17.385, "lon": 78.486, "state": "Telangana"},
    {"name": "Vijayawada", "lat": 16.506, "lon": 80.648, "state": "Andhra Pradesh"},
    {"name": "Visakhapatnam", "lat": 17.686, "lon": 83.218, "state": "Andhra Pradesh"},
    {"name": "Tirupati", "lat": 13.628, "lon": 79.420, "state": "Andhra Pradesh"},
    {"name": "Warangal", "lat": 17.977, "lon": 79.598, "state": "Telangana"},
    {"name": "Chennai", "lat": 13.082, "lon": 80.270, "state": "Tamil Nadu"},
    {"name": "Mumbai", "lat": 19.076, "lon": 72.877, "state": "Maharashtra"},
    {"name": "Delhi", "lat": 28.613, "lon": 77.209, "state": "Delhi"},
    {"name": "Bengaluru", "lat": 12.971, "lon": 77.594, "state": "Karnataka"},
    {"name": "Pune", "lat": 18.520, "lon": 73.856, "state": "Maharashtra"},
    {"name": "Kolkata", "lat": 22.572, "lon": 88.363, "state": "West Bengal"},
    {"name": "Ahmedabad", "lat": 23.022, "lon": 72.571, "state": "Gujarat"},
    {"name": "Jaipur", "lat": 26.912, "lon": 75.787, "state": "Rajasthan"},
    {"name": "Lucknow", "lat": 26.846, "lon": 80.946, "state": "Uttar Pradesh"},
    {"name": "Bhopal", "lat": 23.259, "lon": 77.412, "state": "Madhya Pradesh"},
    {"name": "Nagpur", "lat": 21.145, "lon": 79.088, "state": "Maharashtra"},
    {"name": "Coimbatore", "lat": 11.016, "lon": 76.955, "state": "Tamil Nadu"},
    {"name": "Kochi", "lat": 9.931, "lon": 76.267, "state": "Kerala"},
    {"name": "Surat", "lat": 21.170, "lon": 72.831, "state": "Gujarat"},
    {"name": "Patna", "lat": 25.594, "lon": 85.137, "state": "Bihar"},
]

# Indian first names by gender
MALE_FIRST_NAMES = [
    "Arjun", "Ravi", "Suresh", "Venkat", "Rajesh", "Mohan", "Kumar",
    "Prakash", "Dinesh", "Sunil", "Ramesh", "Anil", "Vijay", "Sanjay",
    "Amit", "Naveen", "Gopal", "Kiran", "Mahesh", "Srinivas",
]

FEMALE_FIRST_NAMES = [
    "Priya", "Sunita", "Anita", "Lakshmi", "Kavita", "Meena", "Renu",
    "Sarita", "Geeta", "Neelam", "Asha", "Poonam", "Rekha", "Usha",
    "Deepa", "Shobha", "Radha", "Sita", "Mala", "Divya",
]

LAST_NAMES = [
    "Reddy", "Kumar", "Sharma", "Patel", "Singh", "Rao", "Gupta",
    "Verma", "Joshi", "Nair", "Menon", "Iyer", "Desai", "Pandey",
    "Mishra", "Choudhary", "Saxena", "Nath", "Bose", "Das",
]

HOSPITALS = [
    "Nizam's Institute", "KIMS Hospital", "Apollo Hospitals",
    "Gandhi Hospital", "Yashoda Hospital", "Care Hospital",
    "Rainbow Hospital", "AIG Hospitals", "Continental Hospitals",
    "Medicover Hospitals",
]

BLOOD_GROUP_MAP = {
    "O+": "O Positive",
    "O-": "O Negative",
    "A+": "A Positive",
    "A-": "A Negative",
    "B+": "B Positive",
    "B-": "B Negative",
    "AB+": "AB Positive",
    "AB-": "AB Negative",
}


def nearest_city(lat, lon):
    """Find nearest city from coordinates."""
    if not lat or not lon:
        return "Hyderabad"
    try:
        lat, lon = float(lat), float(lon)
    except (ValueError, TypeError):
        return "Hyderabad"
    best = "Hyderabad"
    best_dist = float("inf")
    for c in CITY_MAP:
        d = math.sqrt((lat - c["lat"])**2 + (lon - c["lon"])**2)
        if d < best_dist:
            best_dist = d
            best = c["name"]
    return best


def generate_phone(index):
    """Generate a consistent phone number from an index."""
    prefixes = ["98765", "87654", "76543", "99887", "91234", "88990", "77665", "99880"]
    p = prefixes[index % len(prefixes)]
    return f"+91 {p} {str(index).zfill(5)}"


def generate_name(gender, index):
    """Generate a name based on gender and index."""
    first_names = FEMALE_FIRST_NAMES if gender and gender.lower() == "female" else MALE_FIRST_NAMES
    first = first_names[index % len(first_names)]
    last = LAST_NAMES[(index * 7 + 3) % len(LAST_NAMES)]
    return f"{first} {last}"


def shorten_bg(blood_group):
    """Convert expanded blood group to short form."""
    reverse = {v: k for k, v in BLOOD_GROUP_MAP.items()}
    return reverse.get(blood_group, "O+")


def calculate_reliability(donations, total_calls, ratio):
    """Calculate reliability score from available data."""
    try:
        donations = int(donations) if donations else 0
        total_calls = int(total_calls) if total_calls else 0
        ratio = float(ratio) if ratio else 1.0
    except (ValueError, TypeError):
        donations = 0
        total_calls = 0
        ratio = 1.0
    
    base = 75
    donation_bonus = min(15, donations * 2)
    call_penalty = max(0, min(15, (ratio - 1) * 5))
    score = base + donation_bonus - call_penalty
    return max(40, min(100, score))


def seed():
    """Main seed function."""
    print(f"Reading dataset from: {CSV_PATH}")
    print(f"Writing data to: {DATA_DIR}")
    os.makedirs(DATA_DIR, exist_ok=True)

    users = []
    donations = []
    patients = []
    alerts = []
    city_churn = {}

    # Initialize city churn tracking
    for c in CITY_MAP:
        city_churn[c["name"]] = {"value": 0, "total": 0, "alerts": 0}

    with open(CSV_PATH, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        row_index = 0

        for row in reader:
            row_index += 1
            user_id = row.get("user_id", f"BB-{row_index:05d}")
            role_raw = row.get("role", "Guest")
            blood_group_raw = row.get("blood_group", "O+").strip()
            gender = row.get("gender", "").strip()
            lat = row.get("latitude", "")
            lon = row.get("longitude", "")
            donated_earlier_val = row.get("donated_earlier", "").strip().lower()
            donations_till_date_str = row.get("donations_till_date", "0").strip()
            donor_type = row.get("donor_type", "Other").strip()
            eligibility = row.get("eligibility_status", "eligible").strip()
            total_calls = row.get("total_calls", "0").strip()
            frequency = row.get("frequency_in_days", "0").strip()
            ratio = row.get("calls_to_donations_ratio", "0").strip()
            registration_date = row.get("registration_date", "").strip()
            last_donation = row.get("last_donation_date", "").strip()
            next_eligible = row.get("next_eligible_date", "").strip()
            last_transfusion = row.get("last_transfusion_date", "").strip()
            next_transfusion = row.get("expected_next_transfusion_date", "").strip()
            bridge_status = row.get("status_of_bridge", "false").strip().lower()
            active_status = row.get("user_donation_active_status", "active").strip()
            bridge_blood = row.get("bridge_blood_group", "").strip()
            quantity = row.get("quantity_required", "0").strip()

            # Normalize blood group
            blood_group = BLOOD_GROUP_MAP.get(blood_group_raw, blood_group_raw)
            if blood_group not in BLOOD_GROUP_MAP.values():
                blood_group = "O Positive"

            # Determine city from lat/lon
            city = nearest_city(lat, lon)

            # Generate name and phone
            name = generate_name(gender, row_index)
            phone = generate_phone(row_index)

            # Parse donations count
            try:
                donations_count = int(donations_till_date_str) if donations_till_date_str else 0
            except ValueError:
                donations_count = 0

            lives_impacted = max(0, donations_count // 2)
            reliability = calculate_reliability(donations_count, total_calls, ratio)

            # Map role
            if role_raw.lower() == "patient":
                app_role = "patient"
            else:
                app_role = "donor"

            # City churn tracking
            if city in city_churn:
                city_churn[city]["total"] += 1
                if reliability < 60:
                    city_churn[city]["value"] += 1
                if bridge_status == "true":
                    city_churn[city]["alerts"] += 1

            # Create user record
            user = {
                "id": user_id,
                "name": name,
                "phone": phone,
                "password": "bloodbridge2026",
                "city": city,
                "role": app_role,
                "age": random.randint(18, 55),
                "bloodGroup": blood_group,
                "gender": gender if gender else "Not specified",
                "status": active_status,
                "donationsTillDate": donations_count,
                "livesImpacted": lives_impacted,
                "lastDonationDate": last_donation if last_donation else None,
                "nextEligibleDate": next_eligible if next_eligible else None,
                "reliabilityScore": reliability,
                "donorType": donor_type,
                "totalCalls": int(total_calls) if total_calls and total_calls.isdigit() else 0,
                "frequencyInDays": int(frequency) if frequency and frequency.isdigit() else 0,
                "callToDonationRatio": float(ratio) if ratio else 0,
                "eligibilityStatus": eligibility,
                "govtDoc": None,
                "createdAt": registration_date if registration_date else datetime.now().isoformat(),
            }

            # Add patient-specific fields
            if app_role == "patient":
                user["hospital"] = random.choice(HOSPITALS)
                user["lastTransfusionDate"] = last_transfusion if last_transfusion else None
                user["nextTransfusionDate"] = next_transfusion if next_transfusion else None
                user["avgGapBetweenTransfusions"] = random.choice([21, 28, 30, 35, 45])
                user["totalPanel"] = 10
                
                # Create patient record
                patients.append({
                    "id": user_id,
                    "name": name,
                    "initials": "".join(w[0] for w in name.split()[:2]),
                    "phone": phone,
                    "city": city,
                    "bloodGroup": blood_group,
                    "bloodGroupShort": shorten_bg(blood_group),
                    "hospital": user["hospital"],
                    "lastTransfusionDate": last_transfusion or "Not recorded",
                    "nextTransfusionDate": next_transfusion or "Not scheduled",
                    "avgGapBetweenTransfusions": f"{user['avgGapBetweenTransfusions']} days",
                    "daysUntilNext": random.randint(1, 30),
                    "activeDonors": random.randint(2, 8),
                    "totalPanel": 10,
                    "riskLevel": random.choice(["Safe", "Moderate", "Risk", "Critical"]),
                })

            users.append(user)

            # Create donation record if donor has donations
            if donations_count > 0:
                for d in range(min(donations_count, 5)):  # Max 5 donations per donor for manageability
                    donation_date = last_donation if last_donation else (
                        datetime.now() - timedelta(days=random.randint(30, 365))
                    ).strftime("%Y-%m-%d")
                    
                    donations.append({
                        "donorId": user_id,
                        "date": donation_date,
                        "time": f"{random.randint(8, 16):02d}:{random.randint(0, 3) * 15:02d} AM" if random.randint(0, 1) else f"{random.randint(8, 16):02d}:{random.randint(0, 3) * 15:02d} PM",
                        "patientName": generate_name(random.choice(["Male", "Female"]), row_index + d),
                        "hospital": random.choice(HOSPITALS),
                        "bloodGroup": blood_group,
                        "type": random.choice(["Whole Blood", "Platelet", "Double Red Cell", "Single Donor Plasma"]),
                    })

            # Create risk alerts based on bridge status
            if bridge_status == "true":
                alerts.append({
                    "id": f"EA-{user_id}",
                    "patient": generate_name(random.choice(["Male", "Female"]), row_index),
                    "patientId": f"PT-{random.randint(1000, 9999)}",
                    "blood": blood_group,
                    "hospital": random.choice(HOSPITALS) + ", " + city,
                    "time": f"{random.randint(1, 59)} mins ago",
                    "distance": f"{random.uniform(1, 10):.1f} km",
                    "status": random.choice(["active", "resolved"]),
                    "createdAt": datetime.now().isoformat(),
                })

            if row_index % 1000 == 0:
                print(f"  Processed {row_index} rows...")

    # Sort users by role for consistency
    users.sort(key=lambda u: (u["role"], u["id"]))

    # Write all JSON files
    def write_json(filename, data):
        path = os.path.join(DATA_DIR, filename)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        print(f"  Wrote {len(data)} records to {filename}")

    write_json("users.json", users)
    write_json("donations.json", donations)
    write_json("patients.json", patients)
    write_json("alerts.json", alerts)

    # Summary
    donor_count = sum(1 for u in users if u["role"] == "donor")
    patient_count = sum(1 for u in users if u["role"] == "patient")
    print(f"\n✅ Seed complete!")
    print(f"  Total users: {len(users)}")
    print(f"  Donors: {donor_count}")
    print(f"  Patients: {patient_count}")
    print(f"  Donation records: {len(donations)}")
    print(f"  Patient records: {len(patients)}")
    print(f"  Alert records: {len(alerts)}")
    print(f"\nAdmin login: phone=9999999999, password=123")
    print(f"Default user password for all seeded users: bloodbridge2026")


if __name__ == "__main__":
    seed()
