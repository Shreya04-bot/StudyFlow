from fastapi import APIRouter
from database import subjects_table, sessions_table, bookmarks_table, files_table, Item
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/overview")
def get_overview():
    subjects = subjects_table.all()
    sessions = sessions_table.all()
    bookmarks = bookmarks_table.all()
    files = files_table.all()
    
    total_studied = sum(s.get("studied_hours", 0) for s in subjects)
    total_target = sum(s.get("target_hours", 0) for s in subjects)
    
    today = datetime.utcnow().date().isoformat()
    today_sessions = [s for s in sessions if s.get("created_at", "").startswith(today)]
    today_minutes = sum(s.get("duration_minutes", 0) for s in today_sessions)
    
    now = datetime.utcnow()
    week_ago = (now - timedelta(days=7)).isoformat()
    weekly_sessions = [s for s in sessions if s.get("created_at", "") >= week_ago]
    weekly_minutes = sum(s.get("duration_minutes", 0) for s in weekly_sessions)
    
    # Streak calculation
    streak = 0
    check_date = datetime.utcnow().date()
    for _ in range(365):
        day_str = check_date.isoformat()
        day_sessions = [s for s in sessions if s.get("created_at", "").startswith(day_str)]
        if day_sessions:
            streak += 1
            check_date -= timedelta(days=1)
        else:
            break
    
    return {
        "total_subjects": len(subjects),
        "total_sessions": len(sessions),
        "total_bookmarks": len(bookmarks),
        "total_files": len(files),
        "total_studied_hours": round(total_studied, 2),
        "total_target_hours": round(total_target, 2),
        "overall_progress": round((total_studied / total_target * 100) if total_target > 0 else 0, 1),
        "today_minutes": today_minutes,
        "weekly_minutes": weekly_minutes,
        "study_streak_days": streak,
    }

@router.get("/subject-breakdown")
def get_subject_breakdown():
    subjects = subjects_table.all()
    sessions = sessions_table.all()
    
    breakdown = []
    for subject in subjects:
        subject_sessions = [s for s in sessions if s.get("subject_id") == subject["id"]]
        breakdown.append({
            "id": subject["id"],
            "name": subject["name"],
            "color": subject.get("color", "#8B5CF6"),
            "icon": subject.get("icon", "📚"),
            "studied_hours": subject.get("studied_hours", 0),
            "target_hours": subject.get("target_hours", 10),
            "sessions_count": len(subject_sessions),
            "progress": round(
                (subject.get("studied_hours", 0) / subject.get("target_hours", 10)) * 100
                if subject.get("target_hours", 0) > 0 else 0, 1
            )
        })
    return breakdown
