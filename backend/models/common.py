from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


# ─── Enums ───

class UserRole(str):
    DONOR = "donor"
    PATIENT = "patient"
    ADMIN = "admin"


class RiskLevel(str):
    SAFE = "Safe"
    MODERATE = "Moderate"
    RISK = "Risk"
    CRITICAL = "Critical"


class Urgency(str):
    CRITICAL = "Critical"
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"


# ─── Auth Models ───

class SignupRequest(BaseModel):
    name: str
    phone: str
    password: str
    city: str
    role: str  # "donor" | "patient" | "admin"
    age: Optional[int] = None
    bloodGroup: Optional[str] = None
    avgGapBetweenTransfusions: Optional[int] = None
    secretKey: Optional[str] = None


class LoginRequest(BaseModel):
    phone: str
    password: str


class UserResponse(BaseModel):
    id: str
    name: str
    phone: str
    city: str
    role: str
    age: Optional[int] = None
    bloodGroup: Optional[str] = None
    avgGapBetweenTransfusions: Optional[int] = None
    createdAt: str


class UpdateProfileRequest(BaseModel):
    name: Optional[str] = None
    city: Optional[str] = None
    age: Optional[int] = None
    bloodGroup: Optional[str] = None


# ─── Donor Models ───

class DonorDashboardResponse(BaseModel):
    id: str
    name: str
    phone: str
    city: str
    age: Optional[int] = None
    bloodGroup: str
    bloodGroupShort: str
    status: str
    donationsTillDate: int
    livesImpacted: int
    lastDonationDate: Optional[str] = None
    nextEligibleDate: Optional[str] = None
    reliabilityScore: int
    reliabilityExplanation: str
    donorType: str


class DonationHistoryItem(BaseModel):
    date: str
    time: str
    patientName: str
    hospital: str
    bloodGroup: str
    type: str


class LeaderboardEntry(BaseModel):
    rank: int
    initials: str
    name: str
    donations: int
    bloodGroup: str
    city: str
    score: int


class RiskAlertItem(BaseModel):
    id: int
    patientName: str
    bloodGroup: str
    hospital: str
    distance: str
    deadline: str
    urgency: str
    matchScore: int


class RewardMilestone(BaseModel):
    donations: int
    title: str
    icon: str
    unlocked: bool
    partner: Optional[str] = None
    partnerLogo: Optional[str] = None


# ─── Patient Models ───

class PatientDashboardResponse(BaseModel):
    id: str
    name: str
    phone: str
    city: str
    bloodGroup: str
    bloodGroupShort: str
    hospital: str
    lastTransfusionDate: str
    nextTransfusionDate: str
    avgGapBetweenTransfusions: str
    daysUntilNext: int
    activeDonors: int
    totalPanel: int
    riskLevel: str


class EmergencyRequest(BaseModel):
    patientId: str
    bloodGroup: str
    hospital: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None


# ─── Admin Models ───

class AdminStatsResponse(BaseModel):
    totalPatients: int
    totalDonors: int
    activeDonors: int
    eligibleDonors: int
    highRiskCount: int
    totalTransfusionsThisMonth: int
    totalPanels: int
    avgMatchTime: str


class BloodDemandItem(BaseModel):
    bloodGroup: str
    patients: int
    shortage: bool
    severity: str


class AIInsightItem(BaseModel):
    icon: str
    type: str
    text: str


class CityChurnItem(BaseModel):
    city: str
    value: int
    lat: float
    lon: float
    state: str
    alerts: int


class EmergencyAlertItem(BaseModel):
    id: str
    patient: str
    blood: str
    hospital: str
    time: str
    distance: str
    status: str


class DonorSearchParams(BaseModel):
    q: Optional[str] = ""
    bloodGroup: Optional[str] = ""
    city: Optional[str] = ""
    minScore: Optional[int] = 0


# ─── Reliability Models ───

class ReliabilityComponent(BaseModel):
    name: str
    weight: float
    raw: float
    weighted: float


class ReliabilityResponse(BaseModel):
    score: int
    breakdown: list[ReliabilityComponent]
    explanation: str
