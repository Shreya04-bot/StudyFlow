from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import subjects, bookmarks, sessions, files, stats
import uvicorn

app = FastAPI(
    title="StudyFlow API",
    description="Backend for StudyFlow - AI-powered study productivity app",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(subjects.router, prefix="/api/subjects", tags=["Subjects"])
app.include_router(bookmarks.router, prefix="/api/bookmarks", tags=["Bookmarks"])
app.include_router(sessions.router, prefix="/api/sessions", tags=["Sessions"])
app.include_router(files.router, prefix="/api/files", tags=["Files"])
app.include_router(stats.router, prefix="/api/stats", tags=["Stats"])

@app.get("/")
def root():
    return {"message": "StudyFlow API is running 🚀", "status": "ok"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
