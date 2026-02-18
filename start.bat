@echo off
title Orams Flow

echo ============================================
echo  Orams Flow - Marine Yard Operations
echo ============================================

:: Step 1: Build the frontend (only if dist doesn't exist or /build flag passed)
if not exist "frontend\dist" (
    echo Building frontend...
    cd frontend
    call npm install --legacy-peer-deps
    call npm run build
    cd ..
    echo Frontend built.
)

:: Step 2: Seed the database if it doesn't exist
cd backend
if not exist "orams_flow.db" (
    echo Seeding database with initial data...
    python scripts\seed.py
    echo Database ready.
)

:: Step 3: Start the server
echo.
echo Starting Orams Flow server...
echo Open your browser at: http://localhost:8000
echo Press Ctrl+C to stop.
echo.

python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
