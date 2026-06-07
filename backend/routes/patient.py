"""
Patient routes - dashboard, emergency alerts, donor bridge.
"""
from fastapi import APIRouter, HTTPException
from models.common import EmergencyRequest
from services.patient_service import (
    get_dashboard, trigger_emergency, get_donor_bridge,
    get_transfusion_history,
)

router = APIRouter(prefix="/api/patient", tags=["patient"])


@router.get("/dashboard/{patient_id}")
def api_patient_dashboard(patient_id: str):
    try:
        data = get_dashboard(patient_id)
        return {"success": True, "data": data}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/bridge/{patient_id}")
def api_donor_bridge(patient_id: str):
    try:
        data = get_donor_bridge(patient_id)
        return {"success": True, "data": data}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/history/{patient_id}")
def api_transfusion_history(patient_id: str):
    try:
        data = get_transfusion_history(patient_id)
        return {"success": True, "data": data}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/emergency")
def api_emergency(req: EmergencyRequest):
    try:
        result = trigger_emergency(
            patient_id=req.patientId,
            blood_group=req.bloodGroup,
            hospital=req.hospital,
        )
        return {"success": True, "data": result}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
