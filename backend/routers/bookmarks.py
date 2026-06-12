from fastapi import APIRouter, HTTPException
from database import bookmarks_table, Item
from models import Bookmark, BookmarkUpdate
from typing import List, Optional
import httpx

router = APIRouter()

@router.get("/", response_model=List[dict])
def get_bookmarks(subject_id: Optional[str] = None, tag: Optional[str] = None):
    all_bookmarks = bookmarks_table.all()
    if subject_id:
        all_bookmarks = [b for b in all_bookmarks if b.get("subject_id") == subject_id]
    if tag:
        all_bookmarks = [b for b in all_bookmarks if tag in b.get("tags", [])]
    return all_bookmarks

@router.post("/", response_model=dict)
async def create_bookmark(bookmark: Bookmark):
    # Try to fetch favicon
    try:
        from urllib.parse import urlparse
        parsed = urlparse(bookmark.url)
        bookmark.favicon = f"{parsed.scheme}://{parsed.netloc}/favicon.ico"
    except:
        pass
    bookmarks_table.insert(bookmark.dict())
    return bookmark.dict()

@router.put("/{bookmark_id}", response_model=dict)
def update_bookmark(bookmark_id: str, update: BookmarkUpdate):
    result = bookmarks_table.get(Item.id == bookmark_id)
    if not result:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    update_data = {k: v for k, v in update.dict().items() if v is not None}
    bookmarks_table.update(update_data, Item.id == bookmark_id)
    return bookmarks_table.get(Item.id == bookmark_id)

@router.delete("/{bookmark_id}")
def delete_bookmark(bookmark_id: str):
    result = bookmarks_table.get(Item.id == bookmark_id)
    if not result:
        raise HTTPException(status_code=404, detail="Bookmark not found")
    bookmarks_table.remove(Item.id == bookmark_id)
    return {"message": "Bookmark deleted"}

@router.get("/tags/all")
def get_all_tags():
    all_bookmarks = bookmarks_table.all()
    tags = set()
    for b in all_bookmarks:
        for tag in b.get("tags", []):
            tags.add(tag)
    return list(tags)
