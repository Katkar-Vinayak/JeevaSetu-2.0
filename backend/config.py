"""
Configuration module for BloodBridge Sentinel Backend.
Supports dual mode: LOCAL (JSON file-based) and AWS (DynamoDB + S3).
"""
import os
from dotenv import load_dotenv

load_dotenv()

# --- Mode ---
# Set to "local" for development without AWS, "aws" for production
MODE = os.getenv("BB_MODE", "local")

# --- Server ---
HOST = os.getenv("BB_HOST", "0.0.0.0")
PORT = int(os.getenv("BB_PORT", "8000"))

# --- CORS ---
CORS_ORIGINS = os.getenv("BB_CORS_ORIGINS", "http://localhost:3000").split(",")

# --- AWS (only used when MODE == "aws") ---
AWS_REGION = os.getenv("AWS_REGION", "ap-south-1")
DYNAMODB_USERS_TABLE = os.getenv("DYNAMODB_USERS_TABLE", "bloodbridge-users")
DYNAMODB_DONATIONS_TABLE = os.getenv("DYNAMODB_DONATIONS_TABLE", "bloodbridge-donations")
DYNAMODB_PATIENTS_TABLE = os.getenv("DYNAMODB_PATIENTS_TABLE", "bloodbridge-patients")
DYNAMODB_ALERTS_TABLE = os.getenv("DYNAMODB_ALERTS_TABLE", "bloodbridge-alerts")
S3_BUCKET = os.getenv("S3_BUCKET", "bloodbridge-documents")
S3_REGION = os.getenv("S3_REGION", "ap-south-1")

# --- Admin ---
ADMIN_SECRET_KEY = os.getenv("BB_ADMIN_SECRET", "123")

# --- Local Storage Paths ---
LOCAL_DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
LOCAL_USERS_FILE = os.path.join(LOCAL_DATA_DIR, "users.json")
LOCAL_DONATIONS_FILE = os.path.join(LOCAL_DATA_DIR, "donations.json")
LOCAL_PATIENTS_FILE = os.path.join(LOCAL_DATA_DIR, "patients.json")
LOCAL_ALERTS_FILE = os.path.join(LOCAL_DATA_DIR, "alerts.json")
LOCAL_PANELS_FILE = os.path.join(LOCAL_DATA_DIR, "panels.json")
LOCAL_UPLOADS_DIR = os.path.join(os.path.dirname(__file__), "uploads")
