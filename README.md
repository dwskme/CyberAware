# CyberAware — Learn Cybersecurity by Playing

> **See it. Find it. Decide.**  
> Most people learn cybersecurity as a boring list of rules—and still get caught off guard by real scams. **CyberAware** is an interactive 2D campus game that lets you practise spotting real-looking threats in a safe, relaxed environment.

---

## What Is CyberAware?

CyberAware puts you in the shoes of a university student moving from everyday campus life to hands-on security work:

1. **Explore the 2D Campus Map:** Click illustrated campus buildings—starting at the **Dorm & Campus Hub** and unlocking the **Campus Café**—to open bite-sized security cases.
2. **Investigate Realistic Clues:** Every case takes ~4 minutes and follows four simple steps:
   - **Brief & Rules:** Meet a classmate with a security problem and read 2–3 quick field tips.
   - **Spot It:** Inspect a simulated email inbox, dorm desk, phone screen, or café Wi-Fi map at your own pace (no stressful countdown timers!) and flag the suspicious clues.
   - **Decide:** Pick the safest real-world response and immediately see what happens and why.
   - **Check:** Answer two quick wrap-up questions to earn **1–3 Stars** and unlock the next case.
3. **5 Shields Per Level (with Recovery Drills):** Every level gives you **5 Shields**. Wrong guesses cost a shield; if you ever run out, a quick 3-question **Recovery Drill** reviews what you missed and restores 3 shields so you never get stuck.
4. **Measure Real Learning:** A 5-question check before and after Level 1 shows your personal **Before vs. After** improvement, paired with a 30-second feedback survey for university evaluation.

### What's Playable Today (v1)

- **Zone 1 — Dorm & Campus Hub (Level 1 · Beginner, Fully Playable)**
  - *Case 1.1:* Urgent Account Closure (fake sender domains, urgency traps, hover-to-check links)
  - *Case 1.2:* Scholarship Attachment Trap (email security headers, `Reply-To` spoofing, `.pdf.exe` attachments)
  - *Case 1.3:* Dorm Desk Password Audit & Passphrase Forge (reused passwords vs. strong multi-word passphrases)
  - *Case 1.4:* Midnight Login Prompt (stopping MFA push-bombing & fake IT texts)
  - *Case 1.5:* Level 1 Checkpoint — Finals Week Crunch
- **Zone 2 — Campus Café (Level 2 Showcase, Playable)**
  - *Case 2.1:* Free Café Wi-Fi Intercept (interactive 2D Man-in-the-Middle traffic map, ARP/TLS logs, and a responsible client-testing brief)
- **Zones 3 & 4 — Security Ops Internship & AI Security Lab (Preview)**
  - Visible on the campus map and ready for future expansion chapters (Log Analysis, Incident Response, AI/LLM Security, and Threat Modelling).

---

## How to Run & Test Locally (1-Step Setup)

You do **not** need to know how to code to test CyberAware locally. Make sure you have **Node.js** ([nodejs.org](https://nodejs.org/)) and **Python 3** ([python.org/downloads](https://www.python.org/downloads/)) installed, then use our one-step launcher:

### On Mac or Linux
1. Open the **Terminal** app inside the `cyberaware` folder.
2. Run:
   ```bash
   ./start.sh
   ```
   *(Want to unlock every playable case immediately for a presentation or demo? Run `./start.sh --demo` instead!)*

### On Windows
1. Open the `cyberaware` folder in File Explorer.
2. **Double-click `start.bat`** (or run `start.bat --demo` in Command Prompt for Presenter Demo Mode).

The script automatically checks Node & Python, installs everything needed on the first run, starts the game, and opens **http://localhost:5173** in your browser. Press `Ctrl+C` (Mac/Linux) or close the two launcher windows (Windows) when you're finished.

> **Tip for Presenters & Graders:** You can also enable **Presenter Demo Mode** directly on the game's title screen, or visit `http://localhost:5173/?demo=1`. Once players finish Level 1, click **Eval CSV** in the top bar and enter the export key to download a spreadsheet of Before/After test scores and survey results. The key is printed in the **CyberAware Backend** window when it starts (or set your own fixed key with the `CYBERAWARE_EXPORT_KEY` environment variable). Players never see the key.

---

## For Developers (Tech Stack & Architecture)

<details>
<summary><strong>Click to expand technical architecture, project layout, and manual dev commands</strong></summary>

### Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Zustand, Zod, Framer Motion, React Flow (`@xyflow/react`), `canvas-confetti`, Lucide Icons, Web Audio API SFX
- **Backend:** FastAPI (Python 3.12), SQLModel, SQLite
- **Content Engine:** Data-driven, Zod-validated JSON lesson specs powering 4 reusable 16:9 interactive 2D stage templates (`InboxDeviceStage`, `AuthVaultStage`, `NetworkFlowStage`, `DecisionBriefStage`)

### Project Structure
```text
cyberaware/
├── start.sh                 # One-step setup & launcher (macOS / Linux)
├── start.bat                # One-click setup & launcher (Windows)
├── frontend/
│   └── src/
│       ├── content/         # Zod schema.ts + Level 1 & Level 2 JSON cases + Recovery bank
│       ├── components/
│       │   ├── shell/       # WelcomeScreen, LevelMap, GameHUD, FieldGuideDrawer, RecoveryDrillModal
│       │   ├── runner/      # LessonRunner, PrePostTestView, SurveyView
│       │   ├── stages/      # InboxDeviceStage, AuthVaultStage, NetworkFlowStage, DecisionBriefStage
│       │   └── art/         # Flat-2D SVG character portraits & scene badges
│       ├── store/           # Zustand game state & backend sync
│       └── api/             # Typed REST client with offline fallback
└── backend/
    └── app/
        ├── main.py          # FastAPI entry point & CORS
        ├── models.py        # SQLModel tables (users, progress, attempts, drills, tests, surveys)
        └── routes/          # auth.py, progress.py, telemetry.py (CSV export)
```

### Manual Dev Commands
```bash
# Terminal 1 — FastAPI + SQLite backend (port 8000)
cd backend
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --reload --port 8000

# Terminal 2 — React + Vite frontend (port 5173)
cd frontend
npm install
npm run dev
```

### Evaluation Export Endpoint
- `GET http://127.0.0.1:8000/api/export/evaluation.csv` with header `X-Export-Key: <key>`  
  If `CYBERAWARE_EXPORT_KEY` is not set, the backend generates a random key on each start and prints it to its console. Set `CYBERAWARE_SECRET_KEY` to override the token-signing secret.

</details>
