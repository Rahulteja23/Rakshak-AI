"""Rakshak AI – Dashboard Routes"""
from fastapi import APIRouter
from db import memory_store

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("/stats")
async def get_stats():
    return memory_store.get_dashboard_stats()


@router.get("/heatmap")
async def get_heatmap():
    return memory_store.get_heatmap()


@router.get("/alerts")
async def get_alerts(limit: int = 15):
    alerts = memory_store.get_alerts(limit)
    return [
        {**a, "timestamp": a["timestamp"].isoformat()}
        for a in alerts
    ]


@router.get("/trends")
async def get_trends():
    return memory_store.get_trend_data()
