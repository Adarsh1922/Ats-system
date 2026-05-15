@echo off
echo ========================================
echo AI Proctoring Service
echo ========================================
echo.

REM Check if virtual environment exists
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate

REM Install dependencies if needed
echo Checking dependencies...
pip install -r requirements.txt -q

REM Setup Supabase bucket
echo Setting up Supabase storage...
python setup_supabase.py

echo.
echo Starting proctoring service on port 8002...
echo.
python main.py
