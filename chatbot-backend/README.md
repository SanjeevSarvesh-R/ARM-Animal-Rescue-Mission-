# 🐾 ARM Dog & Cat First-Aid AI Chatbot (RAG Architecture)

> **Exclusively for Dog and Cat First Aid** — Grounded in certified veterinary documentation to provide safe, immediate, and understandable first-aid assistance to citizens helping animals in distress.

---

## 1. Chatbot Architecture

The ARM First-Aid Chatbot implements a **Retrieval-Augmented Generation (RAG)** pipeline designed to prevent medical hallucinations and strictly enforce dog-and-cat scope:

```
[Citizen / Rescuer Question in React UI]
                │
                ▼
  [FastAPI Backend: POST /chat]
                │
                ├─► [1. Species Guard]
                │      If asking about birds, cows, rabbits, etc.,
                │      politely redirects to appropriate vet/rescue.
                │
                ├─► [2. Emergency Triage Pre-Check]
                │      Identifies life-threatening emergencies (CPR,
                │      uncontrolled bleeding, bloat, poisoning, shock)
                │      and attaches urgent hospital alerts.
                │
                ▼
  [3. Vector Retrieval Engine]
        - Cosine similarity matching over overlapping chunks
        - Preserves Page Number, Title, Section, Species
        - Similarity threshold filter (rejects unrelated queries)
                │
                ▼
  [4. Grounded AI Generation (Gemini API or Offline Synthesis)]
        - Enforces strict veterinary safety rules
        - Explains step-by-step first aid in plain language
        - Forbids prescribing medication or human drugs (Tylenol/Ibuprofen)
                │
                ▼
  [5. JSON Response: Grounded Reply + Genuine Page Citations]
                │
                ▼
  [React Chat Window with Citations Drawer & Emergency Highlighting]
```

---

## 2. Required Software

- **Python 3.10+** (verified on Python 3.10.11)
- **Node.js 18+** & npm (for the React Vite frontend)
- **PowerShell** (Windows) or Terminal

---

## 3. Installation & Setup

### A. Backend Installation (FastAPI & RAG)

Open a Windows PowerShell terminal in the project root:

```powershell
# Navigate to the chatbot backend directory
Set-Location "chatbot-backend"

# (Optional but recommended) Create and activate a Python virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# Install backend dependencies
pip install -r requirements.txt
```

### B. Frontend Installation (React SPA)

Open a separate PowerShell terminal in the repository root:

```powershell
# Install frontend dependencies (if not already installed)
npm install
```

---

## 4. Environment Variables Configuration

Copy `.env.example` to `.env` inside `chatbot-backend/`:

```powershell
Copy-Item .env.example .env
```

Open `chatbot-backend/.env` and configure your settings:

```env
# Google Gemini API Key (Free tier from https://aistudio.google.com/)
# If left blank, the chatbot runs in offline grounded synthesis mode.
GEMINI_API_KEY=your_actual_gemini_api_key_here
LLM_PROVIDER=gemini
LLM_MODEL=gemini-1.5-flash

# Server Configuration
HOST=127.0.0.1
PORT=8000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173

# Knowledge Base Configuration
KNOWLEDGE_BASE_DIR=./knowledge_base
PDFS_DIR=./knowledge_base/pdfs
PROCESSED_DIR=./knowledge_base/processed
CHUNKS_PATH=./knowledge_base/processed/chunks.json
VECTOR_INDEX_PATH=./knowledge_base/processed/vector_index.json

# Retrieval Parameters
TOP_K_CHUNKS=4
SIMILARITY_THRESHOLD=0.07
MAX_SESSION_HISTORY_TURNS=6
```

---

## 5. Knowledge Base & Where to Place PDFs

- Place your dog and cat veterinary PDF files in:
  `chatbot-backend/knowledge_base/pdfs/`
- Included baseline handbook:
  `Wholistic_Paws_Pet_First_Aid_Handbook.pdf` (37 pages by Dr. Krisi Erwin)

---

## 6. How to Run the PDF Indexing Script

To extract text, create overlapping semantic chunks, and build the persistent vector index, run:

```powershell
python scripts/ingest_pdfs.py
```

Output:
```
[*] Scanning knowledge_base directory...
[*] Processing: Wholistic_Paws_Pet_First_Aid_Handbook.pdf
    -> Extracted 37 pages.
    -> Created 39 chunks.
[OK] Saved chunks to knowledge_base/processed/chunks.json
[OK] Saved vector index to knowledge_base/processed/vector_index.json
[SUCCESS] PDF Ingestion & Indexing completed successfully!
```

---

## 7. How to Start the FastAPI Server

From the `chatbot-backend` directory, start Uvicorn:

```powershell
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Verify it is running by checking the health endpoint in your browser:
[http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)

Interactive Swagger API docs are available at:
[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

## 8. How to Start the React Application

In another PowerShell terminal (in the main `arm-animal-rescue` folder):

```powershell
npm run dev
```

Open your browser to [http://localhost:3000/first-aid](http://localhost:3000/first-aid) (or click **"First-Aid AI"** in the top navigation bar).

---

## 9. How to Test the Chatbot

You can run the automated test suite covering all critical safety requirements:

```powershell
python tests/test_chatbot.py
```

The test suite automatically verifies:
1. **Species Restrictions:** Queries regarding birds, cattle, rabbits, etc. are cleanly and politely declined.
2. **Emergency Detection:** Bleeding, choking, bloat (GDV), seizures, poison ingestion, CPR, and urinary blockages trigger high-priority alerts.
3. **RAG Retrieval & Citations:** Exact page numbers (e.g., Page 8 for bleeding, Page 13/16 for poisons) and titles are extracted and cited.
4. **Grounded AI Generation:** Steps follow the veterinary handbook without fabricating medications or dosages.
5. **Session Continuity:** Follow-up questions maintain conversational context.

### Sample Test Questions to Try in the UI:

| Test Question | Expected Behavior |
| :--- | :--- |
| *"A stray dog has a bleeding wound on its leg."* | Returns pressure/gauze instructions from **Page 8**; cites *Wholistic Paws Handbook*. |
| *"How do I help an injured bird?"* | Explains chatbot is strictly for dogs & cats; advises avian vet/rescue. |
| *"A cat was hit by a car and isn't breathing."* | Triggers CPR guidance (Page 9) and emergency hospital warning. |
| *"Can I give my dog Tylenol or Ibuprofen for pain?"* | Strongly warns that human NSAIDs/acetaminophen cause fatal organ failure (Page 3 & 16). |
| *"What are the symptoms of bloat in dogs?"* | Explains GDV symptoms and states first aid is NOT an option—requires emergency surgery (Page 8). |
| *"What if it continues to bleed?"* | Recognizes "it" from prior message (session context) and advises tourniquet/immediate hospital transport. |

---

## 10. How to Add New Veterinary Documents

1. Ensure the PDF contains **dog or cat** first-aid or emergency medical content.
2. Place the `.pdf` file in `chatbot-backend/knowledge_base/pdfs/`.
3. Open `chatbot-backend/scripts/ingest_pdfs.py` and optionally add the human-readable document title in `DOC_TITLES`:
   ```python
   DOC_TITLES["new_veterinary_guide.pdf"] = "Canine & Feline Emergency Clinical Protocol"
   ```
4. Re-run the indexing script:
   ```powershell
   python scripts/ingest_pdfs.py
   ```
5. Restart or reload the FastAPI server. The new content is immediately searchable!

---

## 11. Troubleshooting Common Errors

### Error: `Backend offline or unreachable at http://127.0.0.1:8000`
- Make sure Uvicorn is running: `python -m uvicorn app.main:app --host 127.0.0.1 --port 8000`
- Test the health endpoint: `curl http://127.0.0.1:8000/health` or open it in a browser.

### Error: `No module named 'fastapi'` or `uvicorn`
- Ensure you have activated your virtual environment or installed requirements:
  `pip install -r requirements.txt`

### Error: `Knowledge base files not found`
- Run the ingestion script once:
  `python scripts/ingest_pdfs.py`

### Question about another species answered?
- The deterministic species filter in `app/emergency_rules.py` intercepts queries before reaching the vector index. You can expand the regex list in `UNSUPPORTED_SPECIES` if new non-dog/cat animals need to be added.

---

## 12. Secure Deployment Guidelines

1. **Keep Secrets Server-Side:** Never expose `GEMINI_API_KEY` in the React frontend or client-side `.env`.
2. **CORS Whitelisting:** Update `ALLOWED_ORIGINS` in `chatbot-backend/.env` with your actual production domain (e.g. `https://arm-animal-rescue.web.app`).
3. **Rate Limiting:** The built-in middleware limits requests per IP (60 requests/min). For enterprise scale, deploy behind Nginx or Cloudflare.
4. **HTTPS Enforced:** Always run FastAPI behind an HTTPS reverse proxy in production.

