"""
Donor routes - dashboard, history, leaderboard, risk alerts, rewards.
"""
from fastapi import APIRouter, HTTPException
from services.donor_service import (
    get_dashboard, get_donation_history, get_leaderboard,
    get_risk_alerts, get_rewards, record_donation, get_certificate_text,
)

router = APIRouter(prefix="/api/donor", tags=["donor"])


@router.get("/dashboard/{donor_id}")
def api_donor_dashboard(donor_id: str):
    try:
        data = get_dashboard(donor_id)
        return {"success": True, "data": data}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/history/{donor_id}")
def api_donor_history(donor_id: str):
    try:
        history = get_donation_history(donor_id)
        return {"success": True, "data": history}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/leaderboard")
def api_leaderboard():
    data = get_leaderboard()
    return {"success": True, "data": data}


@router.get("/risk-alerts")
def api_risk_alerts():
    data = get_risk_alerts()
    return {"success": True, "data": data}


@router.get("/rewards/{donor_id}")
def api_rewards(donor_id: str):
    try:
        data = get_rewards(donor_id)
        return {"success": True, "data": data}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/certificate/{donation_count}")
def api_certificate(donation_count: int):
    text = get_certificate_text(donation_count)
    return {"success": True, "data": {"text": text, "donationCount": donation_count}}


@router.post("/donate/{donor_id}")
def api_record_donation(donor_id: str, patient_name: str = None, hospital: str = None):
    try:
        donation = record_donation(donor_id, patient_name, hospital)
        return {"success": True, "data": donation}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
