from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import FileResponse
from database import files_table, Item
from models import StudyFile
from typing import List, Optional
import os
import uuid
import shutil

router = APIRouter()

UPLOAD_DIR = "./uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

ALLOWED_TYPES = {
    "application/pdf": "pdf",
    "image/png": "image",
    "image/jpeg": "image",
    "image/gif": "image",
    "text/plain": "text",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "doc",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": "ppt",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "excel",
}

@router.post("/upload", response_model=dict)
async def upload_file(
    file: UploadFile = File(...),
    subject_id: Optional[str] = Form(None)
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(status_code=400, detail=f"File type not allowed: {file.content_type}")
    
    file_id = str(uuid.uuid4())
    ext = file.filename.split(".")[-1] if "." in file.filename else "bin"
    saved_name = f"{file_id}.{ext}"
    file_path = os.path.join(UPLOAD_DIR, saved_name)
    
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    
    file_size = os.path.getsize(file_path)
    
    study_file = StudyFile(
        id=file_id,
        filename=saved_name,
        original_name=file.filename,
        subject_id=subject_id,
        file_type=ALLOWED_TYPES[file.content_type],
        file_size=file_size,
        path=file_path
    )
    files_table.insert(study_file.dict())
    return study_file.dict()

@router.get("/", response_model=List[dict])
def get_files(subject_id: Optional[str] = None):
    all_files = files_table.all()
    if subject_id:
        all_files = [f for f in all_files if f.get("subject_id") == subject_id]
    return all_files

@router.get("/download/{file_id}")
def download_file(file_id: str):
    file_record = files_table.get(Item.id == file_id)
    if not file_record:
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(
        file_record["path"],
        filename=file_record["original_name"]
    )

@router.delete("/{file_id}")
def delete_file(file_id: str):
    file_record = files_table.get(Item.id == file_id)
    if not file_record:
        raise HTTPException(status_code=404, detail="File not found")
    if os.path.exists(file_record["path"]):
        os.remove(file_record["path"])
    files_table.remove(Item.id == file_id)
    return {"message": "File deleted"}
