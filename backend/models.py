from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid

def gen_id():
    return str(uuid.uuid4())

class Subject(BaseModel):
    id: str = Field(default_factory=gen_id)
    name: str
    color: str = "#8B5CF6"
    icon: str = "📚"
    target_hours: float = 10.0
    studied_hours: float = 0.0
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    deadline: Optional[str] = None
    notes: Optional[str] = None

class SubjectUpdate(BaseModel):
    name: Optional[str] = None
    color: Optional[str] = None
    icon: Optional[str] = None
    target_hours: Optional[float] = None
    studied_hours: Optional[float] = None
    deadline: Optional[str] = None
    notes: Optional[str] = None

class Bookmark(BaseModel):
    id: str = Field(default_factory=gen_id)
    title: str
    url: str
    subject_id: Optional[str] = None
    tags: List[str] = []
    description: Optional[str] = None
    favicon: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class BookmarkUpdate(BaseModel):
    title: Optional[str] = None
    url: Optional[str] = None
    subject_id: Optional[str] = None
    tags: Optional[List[str]] = None
    description: Optional[str] = None

class StudySession(BaseModel):
    id: str = Field(default_factory=gen_id)
    subject_id: str
    duration_minutes: int
    session_type: str = "pomodoro"  # pomodoro | short_break | long_break | free
    completed: bool = True
    notes: Optional[str] = None
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class StudyFile(BaseModel):
    id: str = Field(default_factory=gen_id)
    filename: str
    original_name: str
    subject_id: Optional[str] = None
    file_type: str
    file_size: int
    path: str
    created_at: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
