"""
Admin routes - stats, blood demand, AI insights, heatmap, alerts, search.
"""
from fastapi import APIRouter, Query
from services.admin_service import (
    get_stats, get_blood_demand, get_ai_insights,
    get_state_heatmap, get_city_churn, get_emergency_alerts, search_donors, get_faq,
)

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats")
def api_stats():
    data = get_stats()
    return {"success": True, "data": data}


@router.get("/blood-demand")
def api_blood_demand():
    data = get_blood_demand()
    return {"success": True, "data": data}


@router.get("/ai-insights")
def api_ai_insights():
    data = get_ai_insights()
    return {"success": True, "data": data}


@router.get("/state-heatmap")
def api_state_heatmap():
    data = get_state_heatmap()
    return {"success": True, "data": data}


@router.get("/city-churn")
def api_city_churn():
    data = get_city_churn()
    return {"success": True, "data": data}


@router.get("/emergency-alerts")
def api_emergency_alerts():
    data = get_emergency_alerts()
    return {"success": True, "data": data}


@router.get("/donors/search")
def api_search_donors(
    q: str = Query("", description="Search query"),
    bloodGroup: str = Query("", alias="bloodGroup"),
    city: str = Query(""),
    minScore: int = Query(0, alias="minScore"),
):
    results = search_donors(query=q, blood_group=bloodGroup, city=city, min_score=minScore)
    return {"success": True, "data": results}


@router.get("/faq")
def api_faq():
    data = get_faq()
    return {"success": True, "data": data}
