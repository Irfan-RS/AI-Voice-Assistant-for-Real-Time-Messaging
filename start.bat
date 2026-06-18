@echo off
title Smart Chat Launcher
echo =========================================================
echo 🌌 Smart Chat - Concurrent Launcher (FastAPI + React)
echo =========================================================
echo.

echo 🐍 Setting up Python Virtual Environment...
cd backend
if not exist venv (
    echo [INFO] Creating Python virtual environment...
    python -m venv venv
)
echo [INFO] Activating virtual environment and installing requirements...
call venv\Scripts\activate
pip install -r requirements.txt

echo.
echo [INFO] Launching FastAPI Backend Server on Port 8001...
start "Smart Chat - FastAPI Server" cmd /k "venv\Scripts\activate && uvicorn main:app --reload --port 8001"

cd ..
echo.
echo [INFO] Launching Vite React Client on Port 8080...
echo.
npm run dev
