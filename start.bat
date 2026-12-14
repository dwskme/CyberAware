@echo off
setlocal enabledelayedexpansion

REM ==========================================================
REM CyberAware — One-Click Local Setup & Launcher (Windows)
REM Double-click this file, or run: start.bat --demo
REM ==========================================================

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "FRONTEND_DIR=%ROOT_DIR%frontend"
set "DEMO_FLAG="
if /i "%~1"=="--demo" set "DEMO_FLAG=/?demo=1"

echo.
echo ==================================================
echo   CyberAware - Local Setup ^& Dev Launcher
echo ==================================================
echo.

REM 1. Check Node.js
where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js is not installed yet.
  echo     Download and install the LTS version from: https://nodejs.org/
  echo     Then reopen this window and run start.bat again.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo [OK] Node.js found: %%v

REM 2. Check Python 3
set "PY_CMD="
where py >nul 2>nul && set "PY_CMD=py -3"
if "%PY_CMD%"=="" (
  where python >nul 2>nul && set "PY_CMD=python"
)
if "%PY_CMD%"=="" (
  echo [!] Python 3 is not installed yet.
  echo     Download Python 3.12 from: https://www.python.org/downloads/
  echo     ^(Check "Add Python to PATH" during installation.^)
  pause
  exit /b 1
)
for /f "delims=" %%v in ('%PY_CMD% --version') do echo [OK] Python found: %%v

REM 3. Setup backend virtual environment
if not exist "%BACKEND_DIR%\.venv\Scripts\python.exe" (
  echo.
  echo [1/3] Creating Python environment for backend ^(first-time setup^)...
  %PY_CMD% -m venv "%BACKEND_DIR%\.venv"
)

if not exist "%BACKEND_DIR%\.venv\Scripts\uvicorn.exe" (
  echo [1/3] Installing backend packages ^(FastAPI + SQLite^)...
  "%BACKEND_DIR%\.venv\Scripts\pip.exe" install --quiet -r "%BACKEND_DIR%\requirements.txt"
) else (
  echo [OK] Backend packages already installed.
)

REM 4. Setup frontend npm packages
if not exist "%FRONTEND_DIR%\node_modules" (
  echo.
  echo [2/3] Installing frontend game packages ^(first-time setup^)...
  pushd "%FRONTEND_DIR%"
  call npm install
  popd
) else (
  echo [OK] Frontend packages already installed.
)

REM 5. Launch both servers in dedicated windows and open the browser
echo.
echo [3/3] Starting CyberAware backend and frontend...
start "CyberAware Backend (Port 8000)" cmd /k "cd /d "%BACKEND_DIR%" && .venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000"
start "CyberAware Frontend (Port 5173)" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev -- --host 127.0.0.1 --port 5173"

timeout /t 4 /nobreak >nul
start "" "http://localhost:5173%DEMO_FLAG%"

echo.
echo ==================================================
echo   CyberAware is running at http://localhost:5173%DEMO_FLAG%
echo   Close the two server windows when you are finished playing.
echo ==================================================
echo.
pause
