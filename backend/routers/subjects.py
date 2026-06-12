from fastapi import APIRouter, HTTPException
from database import subjects_table, sessions_table, Item
from models import Subject, SubjectUpdate
from typing import List

router = APIRouter()

@router.get("/", response_model=List[dict])
def get_subjects():
    return subjects_table.all()

@router.post("/", response_model=dict)
def create_subject(subject: Subject):
    subjects_table.insert(subject.dict())
    return subject.dict()

@router.get("/{subject_id}", response_model=dict)
def get_subject(subject_id: str):
    result = subjects_table.get(Item.id == subject_id)
    if not result:
        raise HTTPException(status_code=404, detail="Subject not found")
    return result

@router.put("/{subject_id}", response_model=dict)
def update_subject(subject_id: str, update: SubjectUpdate):
    result = subjects_table.get(Item.id == subject_id)
    if not result:
        raise HTTPException(status_code=404, detail="Subject not found")
    update_data = {k: v for k, v in update.dict().items() if v is not None}
    subjects_table.update(update_data, Item.id == subject_id)
    return subjects_table.get(Item.id == subject_id)

@router.delete("/{subject_id}")
def delete_subject(subject_id: str):
    result = subjects_table.get(Item.id == subject_id)
    if not result:
        raise HTTPException(status_code=404, detail="Subject not found")
    subjects_table.remove(Item.id == subject_id)
    return {"message": "Subject deleted"}

@router.post("/{subject_id}/add-hours")
def add_study_hours(subject_id: str, hours: float):
    result = subjects_table.get(Item.id == subject_id)
    if not result:
        raise HTTPException(status_code=404, detail="Subject not found")
    new_hours = result.get("studied_hours", 0) + hours
    subjects_table.update({"studied_hours": new_hours}, Item.id == subject_id)
    return {"studied_hours": new_hours}
