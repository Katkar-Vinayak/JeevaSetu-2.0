"""
Authentication routes - signup, login, profile, document upload.
"""
from fastapi import APIRouter, HTTPException, UploadFile, File
from models.common import SignupRequest, LoginRequest, UpdateProfileRequest
from services.auth_service import signup, login, get_profile, update_profile, upload_document

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/signup")
def api_signup(req: SignupRequest):
    try:
        user = signup(
            name=req.name,
            phone=req.phone,
            password=req.password,
            city=req.city,
            role=req.role,
            age=req.age,
            blood_group=req.bloodGroup,
            avg_gap=req.avgGapBetweenTransfusions,
            secret_key=req.secretKey,
        )
        return {"success": True, "user": user}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
def api_login(req: LoginRequest):
    try:
        user = login(phone=req.phone, password=req.password)
        return {"success": True, "user": user}
    except ValueError as e:
        raise HTTPException(status_code=401, detail=str(e))


@router.get("/profile/{user_id}")
def api_profile(user_id: str):
    try:
        user = get_profile(user_id)
        return {"success": True, "user": user}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.put("/profile/{user_id}")
def api_update_profile(user_id: str, req: UpdateProfileRequest):
    try:
        updates = {k: v for k, v in req.model_dump().items() if v is not None}
        user = update_profile(user_id, updates)
        return {"success": True, "user": user}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.post("/upload/{user_id}")
async def api_upload(user_id: str, file: UploadFile = File(...)):
    contents = await file.read()
    result = upload_document(user_id, contents, file.filename)
    return {"success": True, **result}
