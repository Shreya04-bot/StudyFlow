@echo off
echo 🚀 Starting StudyFlow...

echo 📡 Starting Python backend...
cd backend
if not exist venv (
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -r requirements.txt -q
start "StudyFlow Backend" python main.py
echo ✅ Backend started

timeout /t 3 >nul

echo ⚡ Starting React frontend...
cd ..\frontend
call npm install --silent
start "StudyFlow Frontend" npm run dev

echo.
echo ======================================
echo   StudyFlow is running!
echo   App:    http://localhost:5173
echo   API:    http://localhost:8000
echo   Docs:   http://localhost:8000/docs
echo ======================================
echo.
echo Two windows opened for backend and frontend.
pause
