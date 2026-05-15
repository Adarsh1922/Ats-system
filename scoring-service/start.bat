@echo off
echo Starting Interview Scoring Service...
echo.

REM Activate virtual environment
call venv\Scripts\activate

REM Start the FastAPI server
echo Service starting on http://localhost:8001
echo API Documentation: http://localhost:8001/docs
echo.
python main.py
