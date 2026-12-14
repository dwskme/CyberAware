# CyberAware — 2D Cybersecurity Learning Game

**See it. Find it. Decide.**
A 2D university cybersecurity learning game built with a **100vh 2D Game World + 16:9 Interactive Case Console** architecture (React + TypeScript + Vite + Framer Motion + React Flow + `canvas-confetti` + FastAPI + SQLite).

## Highlights

- **100vh 2D Campus World Map** — Click illustrated buildings (**Dorm & Campus Hub**, **Campus Café**, and locked previews for **SOC Ops Tower** & **AI Security Dome**) to open mission boards and track stars.
- **All 5 Level 1 Cases + Level 2 MITM Showcase:**
  - *Case 1.1:* Urgent Account Closure (Phishing sender, urgency, hoverable HTTP link)
  - *Case 1.2:* Scholarship Attachment Trap (`Reply-To`, `SPF: FAIL`, `.pdf.exe`)
  - *Case 1.3:* Dorm Desk Password Audit & Live Passphrase Forge
  - *Case 1.4:* Midnight Login Prompt (MFA Push-Bombing & fake IT SMS)
  - *Case 1.5:* Level 1 Checkpoint — Finals Week Crunch
  - *Case 2.1 (Showcase):* Free Café Wi-Fi Intercept (Interactive React Flow 2D MITM network + ARP/HTTP logs + Client Brief responsible testing)
- **Tactile Game Feel:** RPG typewriter dialogue, Red-Flag Pin & Inspect Loupe toolbelt, floating `+10` / `-3` score popups, shield-shake feedback, `canvas-confetti` celebrations, and subtle muteable Web Audio SFX.
- **Per-Level 5-Shield Pool & Recovery Drill:** Losing all 5 shields triggers a 3-question concept-targeted Recovery Drill to restore 3 shields.
- **University Learning Evaluation:** Identical 5-question Pre/Post Level 1 tests (with Before vs. After delta), 30s Feedback Survey, and anonymized CSV export (`/api/export/evaluation.csv?key=cyberaware-eval`).
- **Presenter Demo Mode:** Toggle on the title screen or open `http://localhost:5173/?demo=1` to unlock all v1 cases immediately.

## Quick Start

### 1. Backend (FastAPI + SQLite)

```bash
cd backend
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + TypeScript + Vite)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** (or **http://localhost:5173/?demo=1** for Presenter Demo Mode).
