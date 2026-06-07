"""
Donor Reliability Engine — Multi-factor scoring with time decay.

Provides a dynamic reliability score (0–100) by combining:
  1. Base Score  (10%)   – every donor starts here
  2. Donation Frequency  (25%) – more lifetime donations = higher
  3. Recency (25%) – recent activity weighted with exponential decay
  4. Response Ratio (15%) – low call-to-donation ratio = reliable
  5. Consistency (15%) – regular intervals between donations
  6. Eligibility Maintenance (10%) – keeps status eligible

All components are normalised to 0–100 and combined with the weights above.
The final score is clamped to [0, 100].
"""
from datetime import datetime, timedelta
from typing import Optional

# ── Weight configuration ──────────────────────────────────────────────
WEIGHTS = {
    "base": 0.10,
    "frequency": 0.25,
    "recency": 0.25,
    "response_ratio": 0.15,
    "consistency": 0.15,
    "eligibility": 0.10,
}

# ── Thresholds ────────────────────────────────────────────────────────
BASE_SCORE = 60                       # everyone starts here
MAX_FREQUENCY_DONATIONS = 50          # cap for frequency scoring
IDEAL_FREQUENCY_DAYS = 56             # whole-blood donation interval
RECENCY_HALF_LIFE_DAYS = 180          # 6-month half-life for recency
MAX_RESPONSE_RATIO = 5.0              # anything above is poor
ELIGIBILITY_BONUS = 20                # bonus points for staying eligible


def _days_since(last_date_str: Optional[str]) -> int:
    """Return whole days since *last_date_str* (YYYY-MM-DD), or a large number."""
    if not last_date_str:
        return 9999
    try:
        last = datetime.strptime(last_date_str.strip(), "%Y-%m-%d").date()
        return (datetime.now().date() - last).days
    except (ValueError, TypeError):
        return 9999


def _exponential_decay(days: int, half_life: int = RECENCY_HALF_LIFE_DAYS) -> float:
    """Return a multiplier in (0, 1] that decays exponentially."""
    return 2 ** (-days / half_life)


# ── Component scorers ─────────────────────────────────────────────────

def _score_frequency(donations: int) -> float:
    """Normalise lifetime donations to 0–100."""
    raw = min(donations, MAX_FREQUENCY_DONATIONS)
    return (raw / MAX_FREQUENCY_DONATIONS) * 100


def _score_recency(donations: int, last_date: Optional[str]) -> float:
    """
    Recent donors score highly.  Exponential decay if last donation
    is older than half-life.  New donors (no history) get a moderate score.
    """
    if donations == 0:
        return 50  # new donor, neutral
    days = _days_since(last_date)
    decay = _exponential_decay(days)
    raw = 100 * decay
    return max(0, raw)


def _score_response_ratio(ratio: float) -> float:
    """
    Lower call-to-donation ratio → higher score.
    0 calls = no data → neutral.
    """
    if ratio <= 0:
        return 75  # no calls yet, assume good
    capped = min(ratio, MAX_RESPONSE_RATIO)
    raw = 100 * (1 - (capped / MAX_RESPONSE_RATIO))
    return max(0, raw)


def _score_consistency(frequency_days: int, donations: int) -> float:
    """
    Donors who donate at regular, healthy intervals score higher.
    Ideal: every ~56 days (whole blood) or ~28 days (platelets).
    """
    if donations <= 1 or frequency_days <= 0:
        return 50  # not enough data
    # How far from ideal frequency?
    deviation = abs(frequency_days - IDEAL_FREQUENCY_DAYS)
    # Score from 100 down to 0 as deviation grows
    raw = 100 * max(0, 1 - (deviation / (IDEAL_FREQUENCY_DAYS * 2)))
    return raw


def _score_eligibility(status: Optional[str]) -> float:
    """Eligible donors get a bonus; others get a penalty."""
    if status and status.lower() == "eligible":
        return 100
    return 40


# ── Public API ────────────────────────────────────────────────────────

def calculate_reliability(
    donations: int,
    last_donation_date: Optional[str],
    total_calls: int,
    call_to_donation_ratio: float,
    frequency_in_days: int,
    eligibility_status: Optional[str],
) -> dict:
    """
    Compute the full reliability score and a per-component breakdown.

    Returns
    -------
    dict with keys:
        score          – final 0–100 integer
        breakdown      – list of {name, weight, raw, weighted} dicts
        explanation    – short human-readable summary
    """
    # 1. Per-component raw scores
    comps = {
        "base": BASE_SCORE,
        "frequency": _score_frequency(donations),
        "recency": _score_recency(donations, last_donation_date),
        "response_ratio": _score_response_ratio(call_to_donation_ratio),
        "consistency": _score_consistency(frequency_in_days, donations),
        "eligibility": _score_eligibility(eligibility_status),
    }

    # 2. Weighted combination
    weighted_sum = sum(comps[k] * WEIGHTS[k] for k in WEIGHTS)
    final_score = round(max(0, min(100, weighted_sum)))

    # 3. Breakdown list
    breakdown = [
        {
            "name": k.replace("_", " ").title(),
            "weight": WEIGHTS[k],
            "raw": round(comps[k], 1),
            "weighted": round(comps[k] * WEIGHTS[k], 1),
        }
        for k in WEIGHTS
    ]

    # 4. Explanation
    explanation = _generate_explanation(final_score, breakdown)

    return {
        "score": final_score,
        "breakdown": breakdown,
        "explanation": explanation,
    }


def _generate_explanation(score: int, breakdown: list) -> str:
    """Generate a context-aware explanation string."""
    if score >= 90:
        return "You are among the most reliable donors. Exceptional consistency and recency."
    elif score >= 80:
        return "Highly reliable donor. Your donation habits are consistent and recent."
    elif score >= 65:
        return "Good reliability. More frequent and recent donations will improve your score."
    elif score >= 50:
        return "Moderate reliability. Try to donate more regularly to increase your score."
    else:
        return "Low reliability. Regular donations and maintaining eligibility will help rebuild your score."


# ── Standalone helper for seeding / batch scoring ─────────────────────

def batch_calculate(users: list) -> list:
    """Apply *calculate_reliability* to a list of user dicts, returning updated copies."""
    updated = []
    for u in users:
        if u.get("role") != "donor":
            updated.append(u)
            continue
        result = calculate_reliability(
            donations=u.get("donationsTillDate", 0),
            last_donation_date=u.get("lastDonationDate"),
            total_calls=u.get("totalCalls", 0),
            call_to_donation_ratio=u.get("callToDonationRatio", 0),
            frequency_in_days=u.get("frequencyInDays", 0),
            eligibility_status=u.get("eligibilityStatus", "eligible"),
        )
        u["reliabilityScore"] = result["score"]
        u["reliabilityBreakdown"] = result["breakdown"]
        u["reliabilityExplanation"] = result["explanation"]
        updated.append(u)
    return updated
