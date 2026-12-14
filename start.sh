#!/usr/bin/env bash
set -euo pipefail

# ==========================================================
# CyberAware — One-Step Local Setup & Launcher (macOS/Linux)
# Usage:
#   ./start.sh          (normal mode)
#   ./start.sh --demo   (unlocks all v1 cases for demos)
# ==========================================================

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$ROOT_DIR/backend"
FRONTEND_DIR="$ROOT_DIR/frontend"
DEMO_FLAG=""

if [[ "${1:-}" == "--demo" ]]; then
  DEMO_FLAG="/?demo=1"
fi

echo ""
echo "=================================================="
echo "  CyberAware — Local Setup & Dev Launcher"
echo "=================================================="
echo ""

# 1. Check Node.js & npm
if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
  echo "[!] Node.js is not installed yet."
  echo "    Please download and install the LTS version from:"
  echo "    https://nodejs.org/"
  echo "    Then close and reopen your terminal and run ./start.sh again."
  exit 1
fi
echo "[OK] Node.js found: $(node -v)"

# 2. Find a compatible Python 3 (prefer 3.12 / 3.11 / 3.13, fallback to python3)
PYTHON_BIN=""
for candidate in python3.12 python3.11 python3.13 python3; do
  if command -v "$candidate" >/dev/null 2>&1; then
    PYTHON_BIN="$(command -v "$candidate")"
    break
  fi
done

if [[ -z "$PYTHON_BIN" ]]; then
  echo "[!] Python 3 is not installed yet."
  echo "    Please download and install Python 3.12 from:"
  echo "    https://www.python.org/downloads/"
  echo "    Then close and reopen your terminal and run ./start.sh again."
  exit 1
fi
echo "[OK] Python found: $($PYTHON_BIN --version)"

# 3. Setup backend virtual environment & packages if needed
if [[ ! -d "$BACKEND_DIR/.venv" ]]; then
  echo ""
  echo "[1/3] Creating Python environment for the backend (first-time setup)..."
  "$PYTHON_BIN" -m venv "$BACKEND_DIR/.venv"
fi

if [[ ! -f "$BACKEND_DIR/.venv/bin/uvicorn" ]]; then
  echo "[1/3] Installing backend packages (FastAPI + SQLite)..."
  "$BACKEND_DIR/.venv/bin/pip" install --quiet -r "$BACKEND_DIR/requirements.txt"
else
  echo "[OK] Backend packages already installed."
fi

# 4. Setup frontend npm packages if needed
if [[ ! -d "$FRONTEND_DIR/node_modules" ]]; then
  echo ""
  echo "[2/3] Installing frontend game packages (first-time setup, ~15 seconds)..."
  npm --prefix "$FRONTEND_DIR" install
else
  echo "[OK] Frontend packages already installed."
fi

# 5. Start both servers & clean up automatically on Ctrl+C
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  echo ""
  echo "Stopping CyberAware servers..."
  [[ -n "$FRONTEND_PID" ]] && kill "$FRONTEND_PID" 2>/dev/null || true
  [[ -n "$BACKEND_PID" ]] && kill "$BACKEND_PID" 2>/dev/null || true
  wait 2>/dev/null || true
  echo "Done. Goodbye!"
}
trap cleanup EXIT INT TERM

echo ""
echo "[3/3] Starting CyberAware..."
(
  cd "$BACKEND_DIR"
  "$BACKEND_DIR/.venv/bin/uvicorn" app.main:app --host 127.0.0.1 --port 8000 --log-level warning
) &
BACKEND_PID=$!

(
  cd "$FRONTEND_DIR"
  npm run dev -- --host 127.0.0.1 --port 5173
) &
FRONTEND_PID=$!

# Wait briefly then open browser automatically
URL="http://localhost:5173${DEMO_FLAG}"
sleep 3

echo ""
echo "=================================================="
echo "  CyberAware is running!"
echo "  Game URL: $URL"
echo "  Press Ctrl+C in this window to stop the game."
echo "=================================================="
echo ""

if command -v open >/dev/null 2>&1; then
  open "$URL" >/dev/null 2>&1 || true
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1 || true
fi

wait "$BACKEND_PID" "$FRONTEND_PID"
