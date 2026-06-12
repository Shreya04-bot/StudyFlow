# StudyFlow 🚀

> **An immersive, cosmic-themed study productivity app** with Pomodoro timer, smart bookmarks, subject timeline tracker, material uploader, and rich analytics — built with React + Python FastAPI.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🍅 **Pomodoro Timer** | Visual ring timer with Focus / Short Break / Long Break modes. Auto-switches mode, saves sessions, tracks count |
| 📚 **Subject Tracker** | Add subjects with icons, colors, target hours & deadlines. Visual timeline progress bar |
| 🔖 **Smart Bookmarks** | Save URLs with tags, subject links, favicons, full-text search, and tag filtering |
| 📁 **Material Uploader** | Drag & drop files (PDF, images, Word, PPT, Excel). Subject-linked, downloadable |
| 📊 **Analytics** | Weekly bar chart, subject radar, session pie chart, streak tracker, KPI cards |
| 🌌 **Glowing UI** | Deep cosmic purple theme with glass morphism, floating orbs, particle stars, micro-animations |

---

## 🖥️ Tech Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS (custom cosmic design tokens)
- Framer Motion (page transitions, micro-animations)
- Zustand (global state)
- Recharts (analytics charts)
- React Dropzone (file uploads)
- React Hot Toast (notifications)
- Lucide React (icons)

**Backend**
- Python 3.10+
- FastAPI (REST API)
- TinyDB (file-based JSON database — no MongoDB setup needed!)
- Uvicorn (ASGI server)
- Pydantic (data validation)

---

## ⚙️ Prerequisites

Make sure you have:

- **Node.js** ≥ 18.0 → [nodejs.org](https://nodejs.org/)
- **Python** ≥ 3.10 → [python.org](https://www.python.org/)
- **npm** (bundled with Node.js)
- **pip** (bundled with Python)

---

## 🚀 Installation & Setup

### Step 1 — Clone / Download

```bash
# If using git
git clone https://github.com/Shreya04-bot/StudyFlow.git
cd StudyFlow

# Or just unzip the downloaded folder and cd into it
cd studyflow
```

---

### Step 2 — Backend Setup (Python FastAPI)

```bash
# Navigate to backend folder
cd backend

# (Recommended) Create a virtual environment
python -m venv venv

# Activate it:
# On Windows:
venv\Scripts\activate
# On macOS / Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the backend server
python main.py
```

✅ Backend runs at: **http://localhost:8000**
📖 API docs: **http://localhost:8000/docs** (Swagger UI)

---

### Step 3 — Frontend Setup (React + Vite)

Open a **new terminal window**, keep the backend running:

```bash
# Navigate to frontend folder
cd frontend

# Install npm packages
npm install

# Start the development server
npm run dev
```

✅ App runs at: **http://localhost:5173**

---

## 📁 Project Structure

```
studyflow/
├── backend/
│   ├── main.py              # FastAPI app entry point
│   ├── database.py          # TinyDB setup
│   ├── models.py            # Pydantic models
│   ├── requirements.txt     # Python dependencies
│   ├── routers/
│   │   ├── subjects.py      # Subject CRUD
│   │   ├── bookmarks.py     # Bookmark CRUD
│   │   ├── sessions.py      # Study session tracking
│   │   ├── files.py         # File upload/download
│   │   └── stats.py         # Analytics data
│   └── uploads/             # Uploaded files (auto-created)
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Root layout + routing
│   │   ├── main.jsx         # React entry
│   │   ├── components/
│   │   │   └── UI/
│   │   │       ├── Sidebar.jsx
│   │   │       ├── Header.jsx
│   │   │       └── StarField.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── TimerPage.jsx
│   │   │   ├── SubjectsPage.jsx
│   │   │   ├── BookmarksPage.jsx
│   │   │   ├── FilesPage.jsx
│   │   │   └── AnalyticsPage.jsx
│   │   ├── store/
│   │   │   └── index.js     # Zustand global store
│   │   ├── utils/
│   │   │   └── api.js       # Axios API helpers
│   │   └── styles/
│   │       └── globals.css  # Tailwind + custom CSS
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## 🎮 How to Use

### Dashboard
- See today's study hours, streak count, subject progress, and weekly activity chart
- Quick overview of all your learning stats

### Pomodoro Timer
1. Select a **mode**: Focus (25 min) / Short Break (5 min) / Long Break (15 min)
2. Choose which **subject** you're studying for
3. Hit the big **Play button** to start
4. Timer automatically saves your session to the database when completed
5. After every 4 pomodoros, a long break is suggested automatically

### Subjects
1. Click **New Subject** to add a subject
2. Choose an emoji icon and color
3. Set target hours (e.g. 40h for a semester course)
4. Optionally add a deadline
5. Track your progress on the timeline visualization

### Bookmarks
1. Click **Add Bookmark** and paste a URL + title
2. Link it to a subject and add tags
3. Use the **search bar** to find bookmarks
4. Filter by subject or tag

### Materials (File Uploader)
1. Select a subject from the dropdown (optional)
2. **Drag & drop** files OR click the upload zone to browse
3. Supported: PDF, images, Word, Excel, PowerPoint
4. Download files anytime via the download button

### Analytics
- View your 7-day study chart, subject radar, session distribution pie chart
- Track your study streak and overall goal completion

---

## 🔧 Configuration

### Change Pomodoro durations
Edit `frontend/src/pages/TimerPage.jsx`, find the `MODES` object:

```js
const MODES = {
  focus:      { label: 'Focus',       duration: 25 * 60, ... },
  shortBreak: { label: 'Short Break', duration: 5 * 60,  ... },
  longBreak:  { label: 'Long Break',  duration: 15 * 60, ... },
}
```

### Change database location
Set the `DB_PATH` environment variable before starting backend:
```bash
DB_PATH=./mydata.json python main.py
```

### Production build
```bash
# In frontend/
npm run build
# Outputs to frontend/dist/
```

---

## 🐛 Troubleshooting

| Problem | Solution |
|---|---|
| `npm install` fails | Make sure Node.js ≥ 18 is installed |
| `pip install` fails | Activate the virtual environment first |
| Backend connection error | Make sure backend is running on port 8000 |
| Port 5173 already in use | Change port in `vite.config.js` |
| File upload fails | Check `backend/uploads/` folder exists (auto-created) |
| CORS error | Backend must be running before frontend |

---

## 📝 License

MIT — Free to use and modify.

---

*Built with 💜 — StudyFlow | 2025*
