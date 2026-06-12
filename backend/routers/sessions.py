from fastapi import APIRouter, HTTPException
from database import sessions_table, subjects_table, Item
from models import StudySession
from typing import List, Optional
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/", response_model=List[dict])
def get_sessions(subject_id: Optional[str] = None, limit: int = 50):
    all_sessions = sessions_table.all()
    if subject_id:
        all_sessions = [s for s in all_sessions if s.get("subject_id") == subject_id]
    all_sessions.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return all_sessions[:limit]

@router.post("/", response_model=dict)
def create_session(session: StudySession):
    sessions_table.insert(session.dict())
    # Update subject studied hours
    hours = session.duration_minutes / 60
    subject = subjects_table.get(Item.id == session.subject_id)
    if subject:
        new_hours = subject.get("studied_hours", 0) + hours
        subjects_table.update({"studied_hours": new_hours}, Item.id == session.subject_id)
    return session.dict()

@router.get("/today")
def get_today_sessions():
    today = datetime.utcnow().date().isoformat()
    all_sessions = sessions_table.all()
    today_sessions = [s for s in all_sessions if s.get("created_at", "").startswith(today)]
    total_minutes = sum(s.get("duration_minutes", 0) for s in today_sessions)
    return {
        "sessions": today_sessions,
        "total_minutes": total_minutes,
        "total_hours": round(total_minutes / 60, 2),
        "count": len(today_sessions)
    }

@router.get("/weekly")
def get_weekly_stats():
    now = datetime.utcnow()
    week_ago = (now - timedelta(days=7)).isoformat()
    all_sessions = sessions_table.all()
    weekly = [s for s in all_sessions if s.get("created_at", "") >= week_ago]
    
    daily_data = {}
    for i in range(7):
        day = (now - timedelta(days=i)).date().isoformat()
        daily_data[day] = 0
    
    for s in weekly:
        day = s.get("created_at", "")[:10]
        if day in daily_data:
            daily_data[day] += s.get("duration_minutes", 0)
    
    return {"daily_minutes": daily_data, "weekly_total_minutes": sum(daily_data.values())}

@router.delete("/{session_id}")
def delete_session(session_id: str):
    sessions_table.remove(Item.id == session_id)
    return {"message": "Session deleted"}
