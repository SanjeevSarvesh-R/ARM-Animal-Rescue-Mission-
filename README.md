# 🐾 ARM – Animal Rescue Mission

> **Tagline**: *Report. Respond. Rescue.*  
> A unified, real-time emergency animal coordination platform and **AI-powered Dog & Cat First-Aid RAG Assistant** connecting Citizens, Rescue Volunteers, Veterinarians / NGOs, and Administrators.

---

## 🌟 Overview

**ARM (Animal Rescue Mission)** is designed to drastically shorten emergency response times for injured, abandoned, and distressed animals. The platform bridges the gap between citizens reporting incidents on the street and qualified rescue teams through real-time geospatial dispatching, proximity matching, verified reporter contact coordination, and an embedded **Retrieval-Augmented Generation (RAG) First-Aid Chatbot**.

---

## 🏗️ Technology Stack

| Layer | Technologies | Purpose |
| :--- | :--- | :--- |
| **Frontend SPA** | **React 18**, **Vite 5**, **Tailwind CSS 3** | Responsive interface with fast HMR and emergency styling |
| **Routing** | **React Router DOM v6** | Client-side routing with role-based route guards (`RoleProtectedRoute`) |
| **Mapping & GIS** | **Leaflet**, **React-Leaflet**, **OpenStreetMap** | Interactive incident map, draggable pins, and severity markers |
| **Geocoding & GPS** | **Browser Geolocation API** + **OSM Nominatim API** | Device GPS lock & reverse geocoding to street addresses |
| **Data Visualizations** | **Recharts** | Interactive pie, bar, and area charts on Admin Hub |
| **Cloud Database & Auth** | **Firebase** (Auth & Cloud Firestore) | User authentication, role management, and real-time NoSQL store |
| **Media Storage** | **Supabase Storage** | Fast cloud uploads (`animal-images` bucket) with public CDN URLs |
| **Offline Sandbox** | **LocalStorage + Custom PubSub Event Bus** | Full offline resilience if cloud credentials are not supplied |
| **AI / RAG Backend** | **Python 3.10+**, **FastAPI**, **Uvicorn** | High-performance async microservice for the First-Aid Chatbot |
| **LLM & Embeddings** | **Google Gemini API** (`gemini-1.5-flash`) / TF-IDF Vector Index | Grounded veterinary answers and semantic similarity search |
| **PDF Extraction** | **PyMuPDF (`fitz`)** / Semantic Chunker | Automatic page, heading, and species metadata extraction |

---

## 🚀 Key Modules & Features

### 1. 📱 Citizen Incident Reporting with Direct Contact Details
- **Photo Evidence:** Live device camera capture or photo gallery upload with automatic client-side canvas compression (<150KB).
- **Interactive GPS Pinning:** One-tap *"Use My Current Location"* GPS detection with draggable Leaflet marker to pinpoint exact spots (under bridges, alleyways).
- **Reporter Contact Details (New):**
  - Citizens provide their **Name**, **Phone Number**, and optional **Email**.
  - Contact information is prominently linked with one-tap `tel:` call buttons for active volunteers and clinics, eliminating lost time searching for animals.
- **Duplicate Report Detection:**
  - Automatically compares incoming reports against active cases within 1 km reported in the past 48 hours for the same animal species to avoid duplicate trips.

---

### 2. 🗺️ Interactive Community Rescue Map
- Real-time community overview of all animal distress cases.
- Dynamic color-coded markers based on severity:
  - 🔴 **Critical:** Pulsing Red marker for severe trauma / road accidents
  - 🟠 **High:** Orange
  - 🟡 **Medium:** Amber
  - 🔵 **Low:** Blue
  - 🟢 **Rescued / In Recovery:** Emerald Green
- Rescuer location indicator with live radar accuracy circle (`<Circle />`).
- Instant filtering by **Animal Species** (Dog, Cat, Cow, Bird, Other) and **Severity**.

---

### 3. 🚑 Volunteer Dispatch Center & Proximity Radar
- **Proximity Matching:** Calculates distance using the Haversine formula from the volunteer's current GPS position to open cases.
- **Adjustable Service Radius:** Responders set their coverage radius (5 km, 15 km, 30 km).
- **One-Tap Responder Call:** Volunteers can directly call the citizen reporter (`tel:${reporterPhone}`) to obtain landmark guidance or gate codes.
- **Rescue State Advancement:** Step-by-step mission progression:
  $$\text{REPORTED} \longrightarrow \text{VOLUNTEER\_ACCEPTED} \longrightarrow \text{EN\_ROUTE} \longrightarrow \text{RESCUED}$$

---

### 4. 🏥 Veterinary Clinic & NGO Dashboard
- **Clinical Intake:** Handover acceptance from volunteers.
- **Medical Records:** Log clinical treatment notes, medications administered, and rehabilitation updates.
- **Adoption Showcase Publisher:** Transition recovered animals to permanent adoptive homes via the public Adoption Gallery.

---

### 5. 🛡️ Admin Hub & Analytics
- **Verification Management:** Review and verify volunteer credentials and animal NGO certifications.
- **Visual Analytics (Recharts):** Breakdown by animal species, severity distribution, rescue success rates, and average response times (~18 min).

---

### 6. 🤖 Dog & Cat First-Aid AI Chatbot (RAG Engine)
- **Target Audience:** Citizens encountering injured, bleeding, poisoned, or distressed pets before veterinary arrival.
- **Strict Dog & Cat Scope:** Intercepts questions regarding birds, cows, horses, rabbits, etc., politely explaining scope limitations and referring users to avian/exotic/livestock specialists.
- **Veterinary Grounded Knowledge Base:**
  - Built from the 37-page *Basic Pet First Aid and Disaster Preparedness Handbook* (by Dr. Krisi Erwin, DVM, CVA).
  - Contains verified protocols for CPR, external/internal hemorrhage, bloat (GDV), choking, fractures, burns, poisoning, heatstroke, and bandaging.
- **Verified Source Citations:** Every answer displays document title and exact page numbers (e.g., *Page 8: Bleeding & Hemorrhage Control*).
- **Deterministic Emergency Safeguard:** Immediate triage warnings for life-threatening situations (uncontrolled bleeding, seizures, collapse, poison ingestion).
- **Conversational Context:** In-memory session tracking allows natural follow-up questions (*"What if it continues to bleed?"*).

---

## 💻 Quick Start Guide (Windows PowerShell)

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ and `npm`
- [Python](https://www.python.org/) 3.10+

---

### Step 1: Clone and Setup Frontend

```powershell
# Open terminal in the repository root
npm install

# Start the Vite React development server
npm run dev
```

The React application will be available at: **[http://localhost:3000](http://localhost:3000)**

---

### Step 2: Setup and Run the FastAPI Chatbot Backend

Open a **second PowerShell terminal**:

```powershell
# Navigate into the chatbot-backend directory
Set-Location "chatbot-backend"

# (Recommended) Create and activate a Python virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install backend dependencies
pip install -r requirements.txt

# Run the PDF ingestion & vector indexing pipeline
python scripts/ingest_pdfs.py

# Launch the FastAPI backend with Uvicorn
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- **Chatbot API Health Endpoint:** [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- **Interactive Swagger Documentation:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **Direct Web Chatbot Page:** [http://localhost:3000/first-aid](http://localhost:3000/first-aid)

---

## ⚙️ Configuration & Environment Variables

### 1. Frontend Configuration (`.env`)
```env
# Optional Live Firebase Keys (App defaults to resilient sandbox if blank)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_APP_ID=

# Supabase Storage Configuration (bucket: animal-images)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Chatbot Backend URL
VITE_CHATBOT_API_URL=http://127.0.0.1:8000
```

### 2. Backend Configuration (`chatbot-backend/.env`)
```env
# Google Gemini API Key (Get a free key from https://aistudio.google.com/)
# If left blank, the chatbot operates in grounded offline synthesis mode.
GEMINI_API_KEY=your_gemini_api_key_here
LLM_PROVIDER=gemini
LLM_MODEL=gemini-1.5-flash

HOST=127.0.0.1
PORT=8000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173

# RAG & Knowledge Base Paths
KNOWLEDGE_BASE_DIR=./knowledge_base
PDFS_DIR=./knowledge_base/pdfs
PROCESSED_DIR=./knowledge_base/processed
CHUNKS_PATH=./knowledge_base/processed/chunks.json
VECTOR_INDEX_PATH=./knowledge_base/processed/vector_index.json

TOP_K_CHUNKS=4
SIMILARITY_THRESHOLD=0.07
MAX_SESSION_HISTORY_TURNS=6
```

---

## 🧪 Testing

### Run Backend Unit Tests
```powershell
Set-Location "chatbot-backend"
python tests/test_chatbot.py
```

**Test Coverage:**
- ✅ Species restriction (Blocks non-dog/cat questions cleanly).
- ✅ Emergency triage detection (Bleeding, CPR, bloat, poisoning, seizures, shock).
- ✅ Vector similarity retrieval & page citation verification.
- ✅ Grounded response generation without hallucinated medications.
- ✅ Multi-turn session continuity.

### Run Frontend Production Build
```powershell
npm run build
```
Build output completes in `dist/` with 0 bundle errors.

---

## 📂 Project Directory Structure

```text
arm-animal-rescue/
├── chatbot-backend/                    # Python / FastAPI RAG Microservice
│   ├── app/
│   │   ├── config.py                   # Environment & settings loader
│   │   ├── emergency_rules.py          # Species filter & emergency rules
│   │   ├── llm_service.py              # Gemini LLM caller & offline synthesis
│   │   ├── main.py                     # FastAPI app, CORS, /chat, /health
│   │   ├── rag_engine.py               # Vector similarity & chunk retrieval
│   │   ├── schemas.py                  # Pydantic request/response models
│   │   └── session_manager.py          # Multi-turn in-memory session store
│   ├── knowledge_base/
│   │   ├── pdfs/                       # Source veterinary PDF documents
│   │   └── processed/                  # chunks.json & vector_index.json
│   ├── scripts/
│   │   ├── generate_pdf_file.py        # PDF generator utility
│   │   ├── ingest_pdfs.py              # Reusable PDF indexing pipeline
│   │   └── setup_knowledge_base.py     # Initial handbook loader
│   ├── tests/
│   │   └── test_chatbot.py             # Automated test suite
│   ├── .env.example
│   ├── requirements.txt
│   └── README.md
├── src/
│   ├── components/
│   │   ├── common/                     # Badges, CameraCaptureModal, SafetyBanner
│   │   ├── layout/                     # Navbar with First-Aid AI, Footer
│   │   ├── maps/                       # LeafletRescueMap, LocationPicker
│   │   └── rescue/                     # DuplicateAlertModal, RescueTimeline
│   ├── context/
│   │   ├── AuthContext.jsx             # Role-based auth & profile caching
│   │   └── NotificationContext.jsx     # In-app notification drawer
│   ├── pages/
│   │   ├── CaseDetailsPage.jsx         # Case timeline & Reporter Contact card
│   │   ├── FirstAidChatbotPage.jsx     # RAG Chatbot with source citations
│   │   ├── LandingPage.jsx             # Hero with First-Aid AI action
│   │   ├── MyReportsPage.jsx           # Citizen case management
│   │   ├── NgoDashboardPage.jsx        # Veterinary handover & rehab notes
│   │   ├── ReportAnimalPage.jsx        # Report form with Contact Details inputs
│   │   ├── RescueMapPage.jsx           # Full-screen community incident map
│   │   └── VolunteerDashboardPage.jsx  # Nearby missions & 1-tap Call Reporter
│   ├── services/
│   │   ├── firebase/                   # authService, reportService, firebase config
│   │   ├── location/                   # geoService (GPS & OSM reverse geocoding)
│   │   ├── mock/                       # Local sandbox store & seedData
│   │   ├── rescue/                     # duplicateService, rescueWorkflowService
│   │   ├── supabase/                   # supabaseStorage (animal-images)
│   │   └── volunteers/                 # matchingService (radius filter)
│   └── utils/
│       ├── distance.js                 # Haversine distance calculator
│       ├── formatters.js               # Relative timeAgo & datetime helpers
│       └── imageCompressor.js          # Client-side canvas image downscaler
├── firestore.rules                     # Cloud Firestore security rules
├── storage.rules                       # Storage security rules
├── tailwind.config.js                  # Tailwind design system configuration
└── vite.config.js                      # Vite build configuration
```

---

## 👥 User Roles & Access Matrix

| Role | Accessible Views | Permissions |
| :--- | :--- | :--- |
| **Public / Citizen** | Home, Rescue Map, First-Aid AI, Adoption | Submit distress reports with contact details, track own reports, consult chatbot |
| **Volunteer** | Volunteer Dispatch Center, Rescue Map, First-Aid AI | Set service radius, lock live GPS, claim missions, call reporters directly, advance rescue states |
| **Vet / NGO** | Clinic Dashboard, Rescue Map, Adoption | Receive animal handovers, record medical treatment notes, publish adoption listings |
| **Admin** | Admin Hub, All Views | Moderate all rescue cases, approve/verify volunteer and clinic credentials, view analytics |

---

## 📄 License & Veterinary Disclaimer

The ARM platform and First-Aid AI are released for community welfare.  
**Disclaimer:** ARM First-Aid AI is an informational emergency triage aid and does **not** substitute for hands-on veterinary medical diagnosis or care. In all critical emergencies, transport the animal to a licensed veterinary facility immediately.