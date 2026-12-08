# ACADEMIC PROJECT SYNOPSIS

## Project Title
**PrepPulse: AI Technical Interviewer**
*(Voice-Enabled Interview Simulation & Multi-Dimensional Grading System)*

---

## 1. Project Overview & Abstract
In modern software engineering recruitment, technical interviews have transitioned from theoretical rote-memorization checks toward complex, scenario-driven evaluations involving system architecture, concurrency, real-time performance trade-offs, and failure recovery. However, candidates often lack realistic, low-pressure platforms that simulate high-stakes interviews, evaluate code and architectural intuition under timed conditions, and provide objective, senior-level feedback.

**PrepPulse AI** is a full-stack, AI-powered technical assessment platform designed to bridge this preparation gap. Built with **React 18**, **Tailwind CSS**, and **Redux Toolkit** on the frontend, paired with a **Django REST Framework (DRF)** and **SQLite/PostgreSQL** backend, the platform dynamically generates role-specific interview challenges across multiple engineering tracks (React Frontend, Django Backend, Full-Stack Architecture, System Design, and Data Structures & Algorithms). 

The system incorporates **Groq LPU acceleration (`qwen/qwen3.8-27b`)** for real-time scenario generation and deep rubric evaluation, alongside **Groq Whisper AI (`whisper-large-v3-turbo`)** combined with the HTML5 **MediaRecorder API** for speech-to-text answer dictation. Upon submission, an objective, multi-dimensional scoring rubric evaluates technical precision, architectural depth, communication clarity, and edge-case handling, offering actionable feedback alongside ideal senior-staff benchmark answers.

---

## 2. Problem Statement
1. **Lack of Tailored Technical Evaluation**: Most existing mock interview tools provide static, hardcoded question banks that fail to adapt to a candidate's specific seniority level (Junior vs. Senior) or targeted technical domain.
2. **Subjective & Delayed Feedback**: Traditional peer-to-peer or human mock interviews are expensive, difficult to schedule, and often provide inconsistent, qualitative feedback without measurable scoring rubrics.
3. **Absence of Multimodal Input**: Candidates in real interviews explain designs both orally and in writing. Purely text-based platforms fail to simulate natural verbal articulation under timed constraints.
4. **Shallow AI Tools**: Existing generic AI chatbots lack domain-specific evaluation rubrics, often giving overly agreeable praise without pinpointing missing keywords, race conditions, or omitted production trade-offs.

---

## 3. Project Objectives
* **Dynamic Scenario Synthesis**: Generate non-repeating, production-incident-based technical challenges on-demand for any engineering domain or custom role.
* **Multimodal Speech-to-Text Dictation**: Enable candidates to speak their answers using browser-native audio capture and high-accuracy Whisper AI transcription.
* **Multi-Dimensional Rubric Scoring**: Evaluate submissions across four distinct axes:
  * Technical Precision (1–10)
  * Architectural Depth (1–10)
  * Communication Clarity (1–10)
  * Edge-Case & Failure Mode Handling (1–10)
* **Keyword & Semantic Gap Analysis**: Automatically highlight industry concepts successfully mentioned versus critical architectural principles omitted.
* **Persistent Audit & Tracking**: Maintain relational records of interview sessions, individual question scores, and feedback for longitudinal tracking.
* **Professional Human-Crafted UX**: Deliver a calm, distraction-free SaaS design adhering to enterprise UI standards (inspired by Linear and Stripe Dashboard).

---

## 4. System Architecture

```
+-----------------------------------------------------------------------------------+
|                              CLIENT LAYER (Browser)                               |
|                                                                                   |
|  +--------------------+   +---------------------+   +--------------------------+  |
|  |     Setup View     |   |  Interview Studio   |   |   Scorecard & Report     |  |
|  | (Track & Level)    |   | (Timer, Voice, STAR)|   | (Rubric, Keywords, Diff) |  |
|  +--------------------+   +---------------------+   +--------------------------+  |
|            |                         |                           |                |
|  +-----------------------------------------------------------------------------+  |
|  |                     Redux Toolkit Store & React Context                     |  |
|  |        (interviewSlice: stage, config, questions, answers, evaluation)      |  |
|  |        (SpeechContext: MediaRecorder & Audio Chunks Pipeline)               |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
                                         │
                                   HTTP / REST (JSON)
                                   CORS Enabled
                                         ▼
+-----------------------------------------------------------------------------------+
|                           BACKEND LAYER (Django REST)                             |
|                                                                                   |
|  +---------------------+   +-----------------------+   +-----------------------+  |
|  | /api/interview/     |   | /api/interview/       |   | /api/interview/       |  |
|  | generate/           |   | evaluate/             |   | history/              |  |
|  +---------------------+   +-----------------------+   +-----------------------+  |
|            |                           |                           |              |
|  +---------------------+   +-----------------------+   +-----------------------+  |
|  | Groq Service Client |   | DRF Model Serializers |   |  Django ORM Engine    |  |
|  | (HTTPX Async/Sync)  |   | (Session & Questions) |   | (Relational Mapping)  |  |
|  +---------------------+   +-----------------------+   +-----------------------+  |
+-----------------------------------------------------------------------------------+
             │                                                       │
             ▼                                                       ▼
+-------------------------+                             +---------------------------+
|  AI INFERENCE ENGINE    |                             |     DATABASE LAYER        |
|  (Groq Cloud LPU)       |                             |     (SQLite / PostgreSQL) |
|                         |                             |                           |
|  • qwen/qwen3.8-27b     |                             |  • InterviewSession       |
|    (JSON Structured)    |                             |  • QuestionAnswer         |
|  • whisper-large-v3     |                             |    (1-to-Many Cascade)    |
|    (Audio STT)          |                             +---------------------------+
+-------------------------+
```

---

## 5. Project Directory & File Structure

### 5.1 Frontend Architecture (`frontend/`)
The frontend is built as a single-page application (SPA) using React 18, Vite, Tailwind CSS, and Redux Toolkit. It follows a modular component-driven architecture separating global state, contexts, services, and visual presentation:

```
frontend/
├── .env                                  # Client environment variables (VITE_GROQ_API_KEY)
├── .gitignore                            # Git exclusion rules
├── index.html                            # Application HTML5 entry document
├── package.json                          # Dependencies & build scripts (Vite, React, Redux, Lucide)
├── vite.config.js                        # Vite bundler configuration with Tailwind CSS plugin
├── public/                               # Static public assets
│   ├── favicon.svg                       # Browser tab icon
│   └── icons.svg                         # SVG icon sprites
└── src/
    ├── main.jsx                          # React root entry, mounts Redux Provider & Context Providers
    ├── App.jsx                           # Master view switcher (Setup -> Interview -> Report)
    ├── App.css                           # Application base CSS styles
    ├── index.css                         # Tailwind CSS configuration and dark neutral zinc theme
    ├── assets/                           # Bundled media and image assets
    ├── components/                       # Modular UI components
    │   ├── Header.jsx                    # Top navigation bar, session indicators, history trigger
    │   ├── SetupView.jsx                 # Track selector, seniority levels, parameters & launch CTA
    │   ├── InterviewStudio.jsx           # Live question workspace, timer, STAR format, mic dictation
    │   ├── GradingOverlay.jsx            # Multi-stage asynchronous evaluation progress overlay
    │   ├── ReportView.jsx                # Rubric scorecard, metrics, and per-question accordion review
    │   └── HistoryDrawer.jsx             # Slide-over drawer reviewing past sessions from DB
    ├── context/                          # React Context providers for device APIs
    │   ├── SpeechContext.jsx             # Audio capture (MediaRecorder) & Groq Whisper transcription
    │   └── ToastContext.jsx              # Non-intrusive notification toasts
    ├── data/                             # Domain datasets & configuration
    │   └── roles.js                      # Preset engineering tracks (React, DRF, Fullstack, System Design, DSA)
    ├── services/                         # API communication & service layers
    │   └── aiService.js                  # Dual-mode AI client (routes to Django API with Groq fallback)
    └── store/                            # Redux Toolkit global state management
        ├── index.js                      # Redux store configuration
        └── interviewSlice.js             # Slice managing active session, answers, timer, and scorecards
```

---

### 5.2 Backend Architecture (`backend/`)
The backend is organized as a decoupled Django 5.2 and Django REST Framework application, following the Model-View-Serializer (MVS) architectural pattern with a dedicated services layer for AI inference:

```
backend/
├── .env                                  # Server environment secrets (GROQ_API_KEY, SECRET_KEY, DEBUG)
├── db.sqlite3                            # Relational SQLite database instance
├── manage.py                             # Django CLI management utility script
├── core/                                 # Project orchestration package
│   ├── __init__.py                       # Package initializer
│   ├── asgi.py                           # ASGI asynchronous deployment configuration
│   ├── wsgi.py                           # WSGI production server gateway
│   ├── urls.py                           # Root URL routing, maps `/admin/` and `/api/interview/`
│   └── settings.py                       # Global settings (CORS headers, DRF configuration, DB, Apps)
└── interview/                            # Dedicated interview domain application
    ├── __init__.py                       # Package initializer
    ├── admin.py                          # Django Admin model registrations for sessions & questions
    ├── apps.py                           # Application configuration metadata
    ├── models.py                         # Relational models (InterviewSession & QuestionAnswer)
    ├── serializers.py                    # DRF ModelSerializers for JSON schema serialization
    ├── views.py                          # API endpoint controllers (Generate, Evaluate, History, Detail)
    ├── urls.py                           # App-level URL routes (`generate/`, `evaluate/`, `history/`)
    ├── migrations/                       # Database schema versioning & migration scripts
    │   ├── 0001_initial.py               # Initial schema creating InterviewSession & QuestionAnswer
    │   └── __init__.py                   # Migrations package initializer
    └── services/                         # External integrations and business logic
        └── groq_service.py               # Groq Cloud inference client (qwen/qwen3.8-27b & prompt engineering)
```

---

## 6. Technology Stack

### 6.1 Frontend (User Interface & Client State)
* **Framework**: React 18 (Vite build engine for lightning-fast HMR and tree-shaking).
* **Styling**: Tailwind CSS (Utility-first, customized with a sober neutral zinc palette).
* **State Management**: Redux Toolkit (RTK) with `createSlice` and `createAsyncThunk` managing interview lifecycles (`setup` → `interview` → `grading` → `report`).
* **Icons**: Lucide React.
* **Audio Capture**: HTML5 `MediaRecorder` API with WebM/WAV streaming.

### 6.2 Backend (API & Business Logic)
* **Framework**: Django 5.2 & Django REST Framework (DRF).
* **Architecture**: RESTful Service-Oriented Architecture (SOA).
* **HTTP Client**: `httpx` (High-performance connection-pooled requests to Groq).
* **CORS Management**: `django-cors-headers` for secure cross-origin requests from the React client.
* **Environment Configuration**: `python-dotenv` for secure server-side credential isolation.

### 6.3 Database
* **Engine**: SQLite 3 (Default, self-contained development) / PostgreSQL (Production ready).
* **ORM**: Django Object-Relational Mapper with relational cascading and UUID primary keys.

### 6.4 Artificial Intelligence & LLM Infrastructure
* **LLM Model**: `qwen/qwen3.8-27b` via Groq LPU (Sub-second inference with JSON Schema constraints).
* **Speech-to-Text Model**: `whisper-large-v3-turbo` via Groq Audio API (Multi-language phonetic transcription).

---

## 7. Detailed Module Description

### Module 1: Track & Seniority Configuration
* **Track Selection**: Provides presets (React & Frontend, Django REST Framework, Full-Stack Web Architect, System Design, Data Structures & Algorithms) or user-specified custom roles (e.g. *DevOps Cloud Engineer*).
* **Seniority Parameterization**: Junior (Fundamentals/Syntax), Mid-Level (Optimization/Modular Architecture), Senior (Distributed Scale/Failure Modes).
* **Assessment Controls**: Adjustable question quotas (1–5 questions) and per-question time limits (2–10 minutes).

### Module 2: Live Interview Studio & Response Capture
* **Progress Tracking**: Step indicator tracking answered vs. active questions.
* **Dynamic Countdown Timer**: Monitored in real time with pause/resume functionality and visual warnings when under 60 seconds.
* **Answer Scaffolding**: One-click insertion of the **STAR methodology template** (Situation, Task, Action, Result) or formatted code snippet blocks.
* **Live Word & Depth Metrics**: Word-count calculator providing real-time feedback on response depth.

### Module 3: Audio Capture & Speech-to-Text Pipeline
* **Microphone Streaming**: Uses `navigator.mediaDevices.getUserMedia` to capture raw PCM audio chunks into a `MediaRecorder` stream.
* **Whisper Transcription**: Upon stopping recording, audio chunks are compiled into a Blob and dispatched as multipart form data to Groq's Whisper API.
* **Auto-Insertion**: Transcribed sentences are seamlessly appended to the candidate's answer textarea.

### Module 4: Intelligent Grading & Evaluation Engine
* **Semantic Analysis**: Compares candidate answers against benchmark engineering standards.
* **Rubric Calculation**: Generates an overall score (0–100) and scores 4 dimensions (Technical Precision, Architectural Depth, Communication, Edge Cases).
* **Keyword Detection**: Employs lexical and semantic matching to identify matched vs. omitted domain concepts.
* **Constructive Feedback**: Produces granular strengths, actionable growth areas, and an AI-generated senior-staff ideal answer.

### Module 5: Performance Scorecard & Longitudinal History
* **Executive Scorecard**: Clean, editorial-style presentation of score, status verdict, and dimensional progress bars.
* **Per-Question Accordion**: Interactive deep dive displaying candidate response, strengths, growth areas, keywords, and reference answers.
* **Exporting**: Browser-native print stylesheet for PDF scorecard generation.
* **Audit History Drawer**: Slide-over panel pulling past interview records from the database with delete and review features.

---

## 8. Database Design & Data Dictionary

### 8.1 Entity Relationship (ER) Diagram
```
+----------------------------------------+
|           InterviewSession             |
+----------------------------------------+
| PK  id                  UUID           |
|     role                VARCHAR(255)   |
|     experience_level    VARCHAR(100)   |
|     topic_focus         VARCHAR(255)   |
|     overall_score       INTEGER        |
|     verdict             VARCHAR(255)   |
|     summary_verdict     TEXT           |
|     technical_accuracy  INTEGER        |
|     architectural_depth INTEGER        |
|     communication_score INTEGER        |
|     edge_cases_score    INTEGER        |
|     created_at          DATETIME       |
+----------------------------------------+
                   |
                   | 1 : N (CASCADE)
                   ▼
+----------------------------------------+
|            QuestionAnswer              |
+----------------------------------------+
| PK  id                  UUID           |
| FK  session_id          UUID           |
|     question_id_str     VARCHAR(100)   |
|     title               VARCHAR(255)   |
|     prompt              TEXT           |
|     category            VARCHAR(255)   |
|     difficulty          VARCHAR(100)   |
|     hint                TEXT           |
|     expected_keywords   JSON           |
|     ideal_answer        TEXT           |
|     candidate_answer    TEXT           |
|     score               INTEGER        |
|     strengths           JSON           |
|     improvements        JSON           |
|     matched_keywords    JSON           |
|     missing_keywords    JSON           |
+----------------------------------------+
```

### 8.2 Data Dictionary Tables

#### Table: `InterviewSession`
| Field Name | Data Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY | Unique session identifier |
| `role` | VARCHAR(255) | NOT NULL | Engineering domain or job title |
| `experience_level` | VARCHAR(100) | NOT NULL | Seniority level (Junior, Mid, Senior) |
| `topic_focus` | VARCHAR(255) | NOT NULL | Primary architectural focus area |
| `overall_score` | INTEGER | DEFAULT 0 | Aggregated score (0–100) |
| `verdict` | VARCHAR(255) | NULLABLE | Overall outcome classification |
| `summary_verdict` | TEXT | NULLABLE | 2–3 sentence executive review |
| `technical_accuracy`| INTEGER | DEFAULT 0 | Accuracy dimension score (1–10) |
| `architectural_depth`| INTEGER | DEFAULT 0 | Depth dimension score (1–10) |
| `communication_score`| INTEGER | DEFAULT 0 | Communication dimension score (1–10) |
| `edge_cases_score` | INTEGER | DEFAULT 0 | Edge-case handling score (1–10) |
| `created_at` | DATETIME | AUTO_NOW_ADD | Timestamp of creation |

#### Table: `QuestionAnswer`
| Field Name | Data Type | Constraint | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY | Unique question identifier |
| `session_id` | UUID | FOREIGN KEY | References `InterviewSession.id` |
| `title` | VARCHAR(255) | NOT NULL | Problem title |
| `prompt` | TEXT | NOT NULL | Detailed real-world scenario prompt |
| `expected_keywords`| JSON | DEFAULT `[]` | Crucial technical keywords expected |
| `ideal_answer` | TEXT | NULLABLE | Senior-staff reference benchmark |
| `candidate_answer` | TEXT | NULLABLE | Recorded answer submitted by user |
| `score` | INTEGER | DEFAULT 0 | Question score (0–100) |
| `strengths` | JSON | DEFAULT `[]` | Identified answer strengths |
| `improvements` | JSON | DEFAULT `[]` | Actionable recommendations |
| `matched_keywords` | JSON | DEFAULT `[]` | Keywords candidate successfully mentioned |
| `missing_keywords` | JSON | DEFAULT `[]` | Keywords omitted from candidate answer |

---

## 9. REST API Specifications

### 9.1 Question Generation
* **Endpoint**: `POST /api/interview/generate/`
* **Request Body**:
  ```json
  {
    "rolePreset": "react-dev",
    "isCustomRole": false,
    "customRoleTitle": "",
    "experienceLevel": "Senior Level",
    "topicFocus": "Performance & Optimization",
    "questionCount": 3
  }
  ```
* **Response (200 OK)**:
  ```json
  [
    {
      "id": "e4b2d35e-8419-4a92-95f2-984bb3ef4d12",
      "sessionId": "b1a3e87d-8152-4fc3-a5a6-981bc832fe56",
      "title": "Concurrent Mode & Fiber Reconciliation Under High-Frequency Updates",
      "prompt": "In a real-time trading dashboard receiving 50 ticks/sec, charts cause UI stutter...",
      "category": "Performance & Optimization",
      "difficulty": "Senior",
      "hint": "Differentiate urgent updates from non-urgent transitions.",
      "expectedKeywords": ["useTransition", "Fiber Tree", "Time-slicing", "Batching"],
      "idealAnswer": "In React 18+, updates wrapped in startTransition yield back to the main thread..."
    }
  ]
  ```

### 9.2 Answer Evaluation
* **Endpoint**: `POST /api/interview/evaluate/`
* **Request Body**:
  ```json
  {
    "config": { "rolePreset": "react-dev", "experienceLevel": "Senior Level" },
    "questions": [ ... ],
    "answers": {
      "e4b2d35e-8419-4a92-95f2-984bb3ef4d12": {
        "text": "I would use startTransition to de-prioritize chart re-rendering...",
        "timeSpentSeconds": 185
      }
    }
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "id": "b1a3e87d-8152-4fc3-a5a6-981bc832fe56",
    "overallScore": 86,
    "verdict": "Strong Hire (Advanced)",
    "summaryVerdict": "Excellent understanding of React scheduling priorities and time-slicing.",
    "metrics": {
      "technicalAccuracy": 9,
      "depth": 8,
      "communication": 9,
      "edgeCases": 8
    },
    "feedbackList": [
      {
        "questionId": "e4b2d35e-8419-4a92-95f2-984bb3ef4d12",
        "score": 88,
        "strengths": ["Effectively applied startTransition for concurrent scheduling"],
        "improvements": ["Mention queue throttling with requestAnimationFrame"],
        "matchedKeywords": ["startTransition", "Time-slicing"],
        "missingKeywords": ["Fiber Tree"],
        "idealAnswer": "..."
      }
    ]
  }
  ```

### 9.3 Session History
* **Endpoint**: `GET /api/interview/history/`
* **Response (200 OK)**: Returns array of completed sessions with metadata for the slide-over history drawer.

---

## 10. Hardware & Software Requirements

### 10.1 Software Requirements
* **Operating System**: Windows 10/11, macOS (12+), or Linux (Ubuntu 20.04+).
* **Node.js**: v18.0.0 or higher (v24 LTS recommended).
* **Python**: v3.10 or higher (v3.11 recommended).
* **Web Browser**: Google Chrome, Mozilla Firefox, Microsoft Edge, or Apple Safari (MediaRecorder & microphone access enabled).

### 10.2 Hardware Requirements
* **Processor**: Intel Core i3 / AMD Ryzen 3 or higher.
* **RAM**: 4 GB minimum (8 GB recommended).
* **Storage**: 500 MB free disk space for dependencies and virtual environment.
* **Peripherals**: Standard microphone or headset for voice dictation.
* **Network**: Active broadband connection for Groq Cloud API calls.

---

## 11. Key Highlights & Project Novelty
1. **Zero Static Question Overhead**: Employs pure dynamic LLM prompt generation rather than relying on stale, static question banks.
2. **Dual-Tier Resilience**: If the Django server is temporarily offline, the frontend's intelligent service layer seamlessly falls back to direct client-side generation without crashing.
3. **Multi-Model Groq Acceleration**: Combines fast text inference (`qwen/qwen3.8-27b`) with sub-second phonetic voice transcription (`whisper-large-v3-turbo`).
4. **Sober, Human-Centric UI**: Avoids cartoonish AI gradients and neon aesthetics in favor of a clean, minimalist typography-focused developer interface.

---

## 12. Potential Viva Questions & Model Answers

### Q1: Why did you choose Django REST Framework over Flask or FastAPI?
> **Answer**: Django REST Framework provides an out-of-the-box ORM, migration system, built-in admin panel, and robust serializer architecture. For an application that requires structured relational storage (linking questions, candidate answers, and rubrics to interview sessions) and strict schema validation, DRF offers an enterprise-grade foundation with minimal boilerplate.

### Q2: How does the application handle state across multi-step interview sessions?
> **Answer**: State management is handled through Redux Toolkit (`interviewSlice`), which manages state transitions (`setup` → `interview` → `grading` → `report`). In-flight answers, current question index, and countdown timers are synchronized immutably, while long-term session records are persisted in the Django database via REST endpoints.

### Q3: How is speech-to-text implemented, and why not rely solely on `webkitSpeechRecognition`?
> **Answer**: The native Web Speech API (`webkitSpeechRecognition`) has inconsistent browser support (blocked in Firefox and Brave) and causes duplicate text loops during continuous streaming. Our implementation uses the W3C `MediaRecorder` API to capture standard audio chunks directly from the microphone and streams them to Groq's `whisper-large-v3-turbo` model, ensuring 99%+ transcription accuracy across all modern browsers.

### Q4: How is CORS handled between React and Django?
> **Answer**: In development, React runs on `localhost:5173` while Django runs on `localhost:8000`. We configured `django-cors-headers` middleware at the top of Django's middleware pipeline and whitelisted the React origin in `CORS_ALLOWED_ORIGINS`, allowing secure cross-origin HTTP POST and GET requests.

---

## 13. Conclusion & Future Scope
PrepPulse AI presents a modern, scalable, full-stack solution to technical interview readiness. By combining high-speed LLM inference, voice dictation, structured rubrics, and relational persistence, the platform provides candidates with a realistic assessment experience.

### Future Scope:
* **Live In-Browser Code Execution**: Integrating WebAssembly (Pyodide / WebContainer) to execute and test candidate code solutions against unit tests.
* **Video & Body Pose Analysis**: Integrating OpenCV / MediaPipe for eye-contact and posture feedback during mock behavioral rounds.
* **Resume Tailoring**: Allowing candidates to upload their PDF resume to generate questions focused on their exact past projects and listed tech stack.

