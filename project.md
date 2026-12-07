# Project Context & Handoff (`project.md`)

> **Purpose:** Single source of truth for **PROMPTSHIELD** so any AI tool (Antigravity, Claude Code, Cursor, Codex, Windsurf, Gemini CLI, etc.) can immediately understand the project state and continue work seamlessly.

---

## 1. Workspace Boundary Rule (Important for AI Tools)
- **Root folder:** `C:\Users\shrin\.gemini\antigravity\scratch\promptshield`
- **Strict scope:** All file creations, additions, edits, and deletions **must happen inside this folder only**. Do not create or modify project files outside this directory.
- **Keep this file updated:** Whenever major files are added/removed, architecture changes, or a milestone finishes, update the sections below before ending a session or switching tools.

---

## 2. Project Overview
- **Name:** `PROMPTSHIELD` – A Security Firewall for LLM Applications
- **Tagline:** "Think Before AI Responds. Detect. Defend. Protect."
- **Status:** Complete & Verified (Ready for User GitHub Push)
- **GitHub Rules:** Public repo, `< 10 MB` total size, **single branch (`main`) only**, `README.md` mandatory.

---

## 3. Tech Stack & Run Commands
- **Backend:** Python 3.12, FastAPI, Pydantic, Pytest (`backend/venv`)
  - Run API: `cd backend; .\venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000`
  - Run Tests: `cd backend; .\venv\Scripts\python.exe -m pytest -v`
- **Frontend:** React 18, Vite 6, Tailwind CSS v4, Recharts, Lucide Icons
  - Run UI: `cd frontend; npm.cmd run dev`
  - Build UI: `cd frontend; npm.cmd run build`

---

## 4. Progress & Measured Results
- **Pytest Suite:** 13/13 tests passed (`test_security_engine.py` + `test_api.py`).
- **Frontend Build:** `vite build` succeeded cleanly.
- **Red-Team Benchmark (40 cases):** Binary Accuracy `97.5%`, Precision `100.0%`, Recall `96.67%`, F1 Score `98.31%`, FPR `0.0%`, FNR `3.33%` (`TP=29, FP=0, TN=10, FN=1`).
- **Next Step:** User sets Git identity (if needed), creates public GitHub repo, adds remote, and pushes `main` branch.
