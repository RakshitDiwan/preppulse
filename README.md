# PrepPulse — AI Technical Interviewer & Answer Grader

**PrepPulse** is a full-stack technical interview simulation and evaluation platform. It dynamically generates scenario-based engineering interview questions, supports both typed and voice-dictated answers, and grades responses against a multi-dimensional rubric with actionable feedback and model benchmark answers.

---

## Utility & Use Cases

* **Final-Year / Placement Preparation:** Practice realistic technical rounds tailored to specific roles (React, Django REST, Full-Stack, System Design, DSA) or custom job titles.
* **Seniority-Aware Practice:** Adjusts question depth for **Junior**, **Mid-Level**, or **Senior** expectations.
* **Voice + Text Simulation:** Answer via keyboard or speak naturally using microphone dictation transcribed by Whisper AI.
* **Objective Self-Assessment:** Receive a 0–100 score, 4-dimensional ratings, matched/missing technical keywords, and a senior-level benchmark answer for every question.
* **Session Tracking:** Review and print past interview scorecards stored in the database.

---

## UI Theme & Design Philosophy

* **Sober, Human-Crafted Aesthetic:** Built to look like a modern developer workspace (inspired by Linear, Vercel, and Stripe) rather than a flashy AI template.
* **Color Palette:** Deep neutral zinc dark mode (`#0d0f12` background, `#18181b` surfaces, `#27272a` 1px borders, `#f4f4f5` primary text) with high-contrast monochrome actions and restrained semantic indicators (amber for low timer `< 60s`, red for active mic recording).
* **Distraction-Free Studio:** Clean typography, monospace code/answer editor, pauseable countdown timer, and one-click **STAR method** & **Code Block** templates.

---

## Tech Stack

### Frontend (`frontend/`)
* **Framework:** React 18 + Vite 6
* **Styling:** Tailwind CSS v4
* **State Management:** Redux Toolkit (`@reduxjs/toolkit`, `react-redux`) + React Context API (`SpeechContext`, `ToastContext`)
* **Icons:** Lucide React
* **Voice Capture:** HTML5 `MediaRecorder` API + Groq Whisper (`whisper-large-v3-turbo`)

### Backend (`backend/`)
* **Framework:** Django 5.2 + Django REST Framework (DRF)
* **Database:** SQLite (`db.sqlite3`) via Django ORM (UUID primary keys, `InterviewSession` & `QuestionAnswer` models)
* **AI Inference:** Groq Cloud API (`qwen/qwen3.8-27b`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b` with structured JSON output)
* **HTTP & Config:** `httpx`, `django-cors-headers`, `python-dotenv`

---

## Core Architecture & Features

### Frontend
1. **Setup View (`SetupView.jsx`):** Select preset engineering tracks or enter a custom role, pick seniority level, focus topic, question count (1–5), and time per question (2–10 mins).
2. **Interview Studio (`InterviewStudio.jsx`):** Question stepper, countdown timer with pause/resume, optional hints, STAR/code scaffolding buttons, live word/character counter, and voice dictation.
3. **Grading Overlay (`GradingOverlay.jsx`):** Step-by-step evaluation progress screen while answers are scored.
4. **Scorecard Report (`ReportView.jsx`):** Overall score (0–100), verdict badge, 4 metric bars (**Technical Precision**, **Architectural Depth**, **Communication & Clarity**, **Edge-Case Handling**), expandable per-question feedback, matched/missing keywords, and print/PDF export.
5. **History Drawer (`HistoryDrawer.jsx`):** Slide-over panel to revisit or delete past assessments.

### Backend
* `POST /api/interview/generate/` — Generates tailored interview questions via Groq AI and creates an `InterviewSession` + `QuestionAnswer` records.
* `POST /api/interview/evaluate/` — Evaluates candidate answers via Groq AI, updates database scores/feedback, and returns the full scorecard.
* `GET /api/interview/history/` — Returns completed interview sessions ordered by most recent.
* `GET / DELETE /api/interview/sessions/<uuid:id>/` — Retrieves or deletes a specific session.

*(Note: `frontend/src/services/aiService.js` routes to the Django backend first and falls back to direct Groq API calls if the backend server is offline.)*

---

## Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/RakshitDiwan/preppulse.git
cd preppulse
```

### 2. Run the Backend (Django)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
# Add your GROQ_API_KEY and SECRET_KEY in backend/.env
python manage.py migrate
python manage.py runserver
```
* Runs on `http://127.0.0.1:8000/`

### 3. Run the Frontend (React + Vite)
Open a second terminal:
```powershell
cd frontend
npm install
copy .env.example .env
# Add your VITE_GROQ_API_KEY in frontend/.env
npm run dev
```
* Open `http://localhost:5173/` in your browser.
