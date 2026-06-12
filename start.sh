#!/bin/bash
# StudyFlow startup script for macOS / Linux

echo "🚀 Starting StudyFlow..."

# Start backend
echo "📡 Starting Python backend..."
cd backend
python -m venv venv 2>/dev/null
source venv/bin/activate
pip install -r requirements.txt -q
python main.py &
BACKEND_PID=$!
echo "✅ Backend started (PID $BACKEND_PID)"

# Wait a moment
sleep 2

# Start frontend
echo "⚡ Starting React frontend..."
cd ../frontend
npm install --silent
npm run dev &
FRONTEND_PID=$!
echo "✅ Frontend started (PID $FRONTEND_PID)"

echo ""
echo "======================================"
echo "  StudyFlow is running!"
echo "  App:    http://localhost:5173"
echo "  API:    http://localhost:8000"
echo "  Docs:   http://localhost:8000/docs"
echo "======================================"
echo ""
echo "Press Ctrl+C to stop all servers"

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID; exit" INT
wait
