"""
Donor Churn Prediction Service
================================
Uses a Random Forest classifier trained on real donor data to predict
churn risk. Features include donation history, frequency, reliability,
call-to-donation ratio, and demographics.

Train/retrain by calling retrain_model(). Predictions are cached and
returned as per-donor churn probabilities with risk levels.
"""
import os
import json
import pickle
import numpy as np
from datetime import datetime, date
from typing import Optional
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    roc_auc_score, confusion_matrix,
)

# ─── Helpers ──────────────────────────────────────────────────────────

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "models_cache")
MODEL_PATH = os.path.join(MODEL_DIR, "churn_model.pkl")
ENCODERS_PATH = os.path.join(MODEL_DIR, "churn_encoders.pkl")

os.makedirs(MODEL_DIR, exist_ok=True)


def _load_json(path: str) -> list:
    try:
        with open(path, "r") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def _parse_date(d: Optional[str]) -> Optional[date]:
    if not d or d == "Not recorded":
        return None
    try:
        return datetime.fromisoformat(d).date()
    except (ValueError, TypeError):
        return None


def _days_since(d: Optional[date]) -> int:
    if d is None:
        return 999  # never donated → high churn signal
    delta = (date.today() - d).days
    return max(0, delta)


# ─── Feature Engineering ──────────────────────────────────────────────

def extract_donor_features(donor: dict) -> dict:
    """Extract numeric/categorical features from a raw donor record."""
    last_donation = _parse_date(donor.get("lastDonationDate"))
    days_since_last = _days_since(last_donation)

    donations = donor.get("donationsTillDate", 0)
    total_calls = donor.get("totalCalls", 0)
    call_ratio = donor.get("callToDonationRatio", 0.0)
    if call_ratio is None:
        call_ratio = 0.0

    return {
        "donor_id": donor.get("id", ""),
        "donationsTillDate": donations,
        "daysSinceLastDonation": days_since_last,
        "reliabilityScore": donor.get("reliabilityScore", 75),
        "totalCalls": total_calls,
        "callToDonationRatio": call_ratio,
        "frequencyInDays": donor.get("frequencyInDays", 0) or 0,
        "age": donor.get("age", 30) or 30,
        "bloodGroup": donor.get("bloodGroup", "O Positive") or "O Positive",
        "donorType": donor.get("donorType", "New Donor") or "New Donor",
        "city": donor.get("city", "Unknown") or "Unknown",
        "target": 1 if donor.get("status", "").lower() == "inactive" else 0,
    }


def build_feature_matrix(donors: list) -> (np.ndarray, np.ndarray, list, object, object):
    """
    Build (X, y, donor_ids, label_encoders, scaler) from a list of donor records.
    """
    rows = [extract_donor_features(d) for d in donors]

    donor_ids = [r["donor_id"] for r in rows]

    numerical_features = [
        "donationsTillDate", "daysSinceLastDonation", "reliabilityScore",
        "totalCalls", "callToDonationRatio", "frequencyInDays", "age",
    ]
    categorical_features = ["bloodGroup", "donorType", "city"]

    # Encode categoricals
    label_encoders = {}
    for col in categorical_features:
        le = LabelEncoder()
        le.fit([r[col] for r in rows])
        label_encoders[col] = le

    X_list = []
    for r in rows:
        row = []
        for col in numerical_features:
            row.append(r[col])
        for col in categorical_features:
            le = label_encoders[col]
            val = r[col]
            try:
                encoded = le.transform([val])[0]
            except ValueError:
                encoded = -1  # unseen category
            row.append(encoded)
        X_list.append(row)

    X = np.array(X_list, dtype=np.float64)
    y = np.array([r["target"] for r in rows], dtype=np.int32)

    # Scale numerical features
    scaler = StandardScaler()
    X = scaler.fit_transform(X)

    return X, y, donor_ids, label_encoders, scaler


# ─── Model Training ───────────────────────────────────────────────────

def train_model(donors: list) -> dict:
    """
    Train a Random Forest classifier on donor data.
    Returns training metrics.
    """
    X, y, donor_ids, label_encoders, scaler = build_feature_matrix(donors)

    # Handle class imbalance
    n_inactive = int(y.sum())
    n_active = len(y) - n_inactive

    # Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y,
    )

    # Compute class weight
    class_weight = {0: 1.0, 1: max(1.0, n_active / max(n_inactive, 1) * 0.5)}

    # Train Random Forest
    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=12,
        min_samples_leaf=5,
        class_weight=class_weight,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]

    metrics = {
        "accuracy": float(accuracy_score(y_test, y_pred)),
        "precision": float(precision_score(y_test, y_pred, zero_division=0)),
        "recall": float(recall_score(y_test, y_pred, zero_division=0)),
        "f1_score": float(f1_score(y_test, y_pred, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_test, y_proba)),
        "total_donors": len(donors),
        "active_donors": int((y == 0).sum()),
        "inactive_donors": int((y == 1).sum()),
        "trained_at": datetime.now().isoformat(),
    }

    # Compute confusion matrix
    tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()
    metrics["true_negatives"] = int(tn)
    metrics["false_positives"] = int(fp)
    metrics["false_negatives"] = int(fn)
    metrics["true_positives"] = int(tp)

    # Save model + encoders
    with open(MODEL_PATH, "wb") as f:
        pickle.dump(model, f)
    with open(ENCODERS_PATH, "wb") as f:
        pickle.dump({"label_encoders": label_encoders, "scaler": scaler, "numerical_features": [
            "donationsTillDate", "daysSinceLastDonation", "reliabilityScore",
            "totalCalls", "callToDonationRatio", "frequencyInDays", "age",
        ], "categorical_features": ["bloodGroup", "donorType", "city"]}, f)

    return metrics


def load_model():
    """Load trained model and encoders from cache."""
    if not os.path.exists(MODEL_PATH) or not os.path.exists(ENCODERS_PATH):
        return None, None
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    with open(ENCODERS_PATH, "rb") as f:
        meta = pickle.load(f)
    return model, meta


# ─── Prediction ───────────────────────────────────────────────────────

def predict_churn_for_all_donors() -> dict:
    """
    Predict churn probability for EVERY donor using the trained model.
    If no model exists, trains one first.
    Returns list of predictions sorted by churn probability descending.
    """
    from database.local_db import get_all_users

    donors = [u for u in get_all_users() if u.get("role") == "donor"]

    if not donors:
        return {"donors": [], "total": 0, "message": "No donors found"}

    model, meta = load_model()
    if model is None:
        # Train on first call
        metrics = train_model(donors)
        model, meta = load_model()

    label_encoders = meta["label_encoders"]
    scaler = meta["scaler"]
    numerical_features = meta["numerical_features"]
    categorical_features = meta["categorical_features"]

    # Build feature matrix for all donors
    predictions = []
    for donor in donors:
        feat = extract_donor_features(donor)

        row = []
        for col in numerical_features:
            row.append(feat[col])
        for col in categorical_features:
            le = label_encoders.get(col)
            val = feat[col]
            try:
                encoded = le.transform([val])[0] if le else 0
            except (ValueError, AttributeError):
                encoded = -1
            row.append(encoded)

        X_row = scaler.transform([np.array(row, dtype=np.float64)])
        proba = float(model.predict_proba(X_row)[0, 1])
        pred_class = int(model.predict(X_row)[0])

        risk_level = "HIGH" if proba >= 0.7 else ("MEDIUM" if proba >= 0.4 else "LOW")

        # Determine top churn factors
        churn_factors = get_churn_factors(donor)

        predictions.append({
            "donorId": donor.get("id"),
            "donorName": donor.get("name", "Unknown"),
            "bloodGroup": donor.get("bloodGroup", "Unknown"),
            "city": donor.get("city", "Unknown"),
            "status": donor.get("status", "Active"),
            "donationsTillDate": donor.get("donationsTillDate", 0),
            "daysSinceLastDonation": feat["daysSinceLastDonation"],
            "reliabilityScore": donor.get("reliabilityScore", 75),
            "churnProbability": round(proba, 4),
            "churnRiskLevel": risk_level,
            "predictedChurn": bool(pred_class),
            "churnFactors": churn_factors,
        })

    # Sort by churn probability descending
    predictions.sort(key=lambda p: p["churnProbability"], reverse=True)

    # Count risk levels
    high_count = sum(1 for p in predictions if p["churnRiskLevel"] == "HIGH")
    medium_count = sum(1 for p in predictions if p["churnRiskLevel"] == "MEDIUM")
    low_count = sum(1 for p in predictions if p["churnRiskLevel"] == "LOW")

    return {
        "donors": predictions,
        "total": len(predictions),
        "highRiskCount": high_count,
        "mediumRiskCount": medium_count,
        "lowRiskCount": low_count,
        "trainedAt": model.__getattribute__("trained_at", None) if hasattr(model, "trained_at") else None,
    }


def predict_churn_for_donor(donor_id: str) -> dict:
    """Predict churn for a single donor."""
    from database.local_db import find_user_by_id

    donor = find_user_by_id(donor_id)
    if not donor:
        return {"error": "Donor not found"}

    all_result = predict_churn_for_all_donors()
    for d in all_result.get("donors", []):
        if d["donorId"] == donor_id:
            return d
    return {"error": "Prediction not available"}


def get_churn_factors(donor: dict) -> list:
    """
    Return top 3 factors contributing to churn risk for a donor.
    Simple rule-based explanation for interpretability.
    """
    factors = []
    donations = donor.get("donationsTillDate", 0)
    last_date = donor.get("lastDonationDate")
    total_calls = donor.get("totalCalls", 0)
    call_ratio = donor.get("callToDonationRatio", 0)

    if donations == 0:
        factors.append("Never donated — no engagement history")
    elif last_date:
        from datetime import datetime
        try:
            last = datetime.fromisoformat(last_date).date()
            days = (date.today() - last).days
            if days > 365:
                factors.append(f"No donation in {days} days — long inactivity")
            elif days > 180:
                factors.append(f"No donation in {days} days — extended gap")
        except (ValueError, TypeError):
            pass

    if total_calls > 5 and donations <= 1:
        factors.append(f"High call volume ({total_calls} calls) but only {donations} donations — low conversion")

    if call_ratio and call_ratio > 3:
        factors.append(f"High call-to-donation ratio ({call_ratio:.1f}) — needs persuasion")

    if donor.get("status", "").lower() == "inactive":
        factors.append("Marked inactive in system")

    if not factors:
        factors.append("Active donor with regular donations")

    return factors[:3]


def get_churn_insights() -> dict:
    """
    Generate overall churn insights/statistics from the dataset.
    """
    from database.local_db import get_all_users

    donors = [u for u in get_all_users() if u.get("role") == "donor"]

    total = len(donors)
    if total == 0:
        return {"totalDonors": 0}

    active = sum(1 for d in donors if d.get("status", "").lower() == "active")
    inactive = sum(1 for d in donors if d.get("status", "").lower() == "inactive")
    never_donated = sum(1 for d in donors if d.get("donationsTillDate", 0) == 0)
    donated_once = sum(1 for d in donors if d.get("donationsTillDate", 0) == 1)
    regular = sum(1 for d in donors if d.get("donationsTillDate", 0) >= 3)

    # Churn by blood group
    bg_churn = {}
    for d in donors:
        bg = d.get("bloodGroup", "Unknown")
        if bg not in bg_churn:
            bg_churn[bg] = {"total": 0, "inactive": 0}
        bg_churn[bg]["total"] += 1
        if d.get("status", "").lower() == "inactive":
            bg_churn[bg]["inactive"] += 1

    bg_churn_list = [
        {
            "bloodGroup": bg,
            "total": stats["total"],
            "inactive": stats["inactive"],
            "churnRate": round(stats["inactive"] / max(stats["total"], 1) * 100, 1),
        }
        for bg, stats in sorted(bg_churn.items(), key=lambda x: x[1]["inactive"] / max(x[1]["total"], 1), reverse=True)
    ]

    # Average days since last donation for churned vs active
    churned_days = []
    active_days = []
    for d in donors:
        last = _parse_date(d.get("lastDonationDate"))
        days = _days_since(last)
        if d.get("status", "").lower() == "inactive":
            churned_days.append(days if days < 2000 else None)
        else:
            active_days.append(days if days < 2000 else None)
    churned_days = [d for d in churned_days if d is not None]
    active_days = [d for d in active_days if d is not None]

    avg_churned = round(sum(churned_days) / max(len(churned_days), 1), 1)
    avg_active = round(sum(active_days) / max(len(active_days), 1), 1)

    # City-level churn
    city_churn = {}
    for d in donors:
        city = d.get("city", "Unknown")
        if city not in city_churn:
            city_churn[city] = {"total": 0, "inactive": 0}
        city_churn[city]["total"] += 1
        if d.get("status", "").lower() == "inactive":
            city_churn[city]["inactive"] += 1

    top_cities = sorted(
        [{"city": c, "total": s["total"], "inactive": s["inactive"],
          "churnRate": round(s["inactive"] / max(s["total"], 1) * 100, 1)}
         for c, s in city_churn.items() if s["total"] >= 5],
        key=lambda x: x["churnRate"], reverse=True,
    )[:10]

    return {
        "totalDonors": total,
        "activeDonors": active,
        "inactiveDonors": inactive,
        "churnRate": round(inactive / max(total, 1) * 100, 2),
        "neverDonated": never_donated,
        "donatedOnce": donated_once,
        "regularDonors": regular,
        "avgDaysSinceLastDonationChurned": avg_churned,
        "avgDaysSinceLastDonationActive": avg_active,
        "churnByBloodGroup": bg_churn_list,
        "topChurnCities": top_cities,
    }


def retrain_model() -> dict:
    """Force retrain the model on all current donor data."""
    from database.local_db import get_all_users
    donors = [u for u in get_all_users() if u.get("role") == "donor"]
    metrics = train_model(donors)
    # Re-predict to warm cache
    return metrics


# ─── Train on import (first load) ─────────────────────────────────────

# Auto-train if no model exists yet
if not os.path.exists(MODEL_PATH):
    try:
        from database.local_db import get_all_users
        donors = [u for u in get_all_users() if u.get("role") == "donor"]
        if donors:
            train_model(donors)
    except Exception:
        pass  # Silently fail — will train on first request
