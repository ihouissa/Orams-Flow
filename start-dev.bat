@echo off
title Orams Flow (Dev)

echo ============================================
echo  Orams Flow - Dev Mode
echo  Backend:  http://localhost:8000
echo  Frontend: http://localhost:5173
echo  API Docs: http://localhost:8000/docs
echo ============================================

:: Seed DB if not present
cd backend
if not exist "orams_flow.db" (
    echo Seeding database...
    python scripts\seed.py
)

:: Start backend in background
start "Orams Flow Backend" cmd /k "python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

:: Start frontend dev server
cd ..\frontend
start "Orams Flow Frontend" cmd /k "npm run dev"

echo.
echo Both servers started in separate windows.
echo Backend: http://localhost:8000/docs
echo Frontend: http://localhost:5173
