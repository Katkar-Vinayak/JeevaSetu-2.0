"""
Matching routes - trigger and view automated donor-patient match results.
"""
from fastapi import APIRouter, Query
from services.matching_service import (
    run_match_for_blood_group,
    run_match_all,
    get_match_results,
)

router = APIRouter(prefix="/api/matching", tags=["matching"])


@router.post("/run")
def api_run_match(
    bloodGroup: str = Query("", alias="bloodGroup", description="Specific blood group to match (e.g. 'O Positive'). Empty = all groups."),
    maxDonors: int = Query(8, alias="maxDonors", ge=1, le=20, description="Max donors per patient panel"),
):
    """
    Run the automated donor-patient matching algorithm.
    
    - Sorts patients by urgency (fewest days until transfusion first)
    - Assigns up to maxDonors compatible donors per patient
    - Skips patients with daysUntilNext <= 0
    - Each donor is assigned to at most one patient
    """
    if bloodGroup:
        result = run_match_for_blood_group(bloodGroup, max_donors_per_patient=maxDonors)
    else:
        result = run_match_all(max_donors_per_patient=maxDonors)
    return result


@router.get("/results")
def api_match_results(
    bloodGroup: str = Query("", alias="bloodGroup", description="Filter by blood group (optional)"),
):
    """Get all match result panels, optionally filtered by blood group."""
    data = get_match_results(blood_group=bloodGroup if bloodGroup else None)
    return data
