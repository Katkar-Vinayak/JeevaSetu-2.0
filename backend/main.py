"""
BloodBridge Sentinel Backend - FastAPI Application
"""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from config import CORS_ORIGINS, HOST, PORT, LOCAL_UPLOADS_DIR

from routes.auth import router as auth_router
from routes.donor import router as donor_router
from routes.patient import router as patient_router
from routes.admin import router as admin_router
from routes.matching import router as matching_router
from routes.reliability import router as reliability_router
from config import ADMIN_SECRET_KEY

app = FastAPI(
    title="BloodBridge Sentinel API",
    description="Backend API for the BloodBridge Sentinel blood donation management platform",
    version="1.0.0",
)


@app.on_event("startup")
def seed_admin():
    """Seed the default admin user on first startup."""
    from database.local_db import get_all_users, create_user
    users = get_all_users()
    if not any(u.get("role") == "admin" for u in users):
        create_user({
            "id": "admin-001",
            "name": "Admin",
            "phone": "9999999999",
            "password": ADMIN_SECRET_KEY,
            "city": "Hyderabad",
            "role": "admin",
            "status": "Active",
            "bloodGroup": "O Positive",
            "donationsTillDate": 0,
            "livesImpacted": 0,
            "reliabilityScore": 100,
            "createdAt": "2026-01-01T00:00:00",
        })

# CORS - allow frontend to access the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded files
os.makedirs(LOCAL_UPLOADS_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=LOCAL_UPLOADS_DIR), name="uploads")

# Register routers
app.include_router(auth_router)
app.include_router(donor_router)
app.include_router(patient_router)
app.include_router(admin_router)
app.include_router(matching_router)
app.include_router(reliability_router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "BloodBridge Sentinel API is running"}


@app.get("/")
def root():
    return {
        "app": "BloodBridge Sentinel API",
        "version": "1.0.0",
        "docs": "/docs",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=HOST, port=PORT, reload=True)
