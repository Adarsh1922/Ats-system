@echo off
echo Starting Interview Question Generation Service...
echo.

REM Activate virtual environment
call venv\Scripts\activate

REM Start the FastAPI server
echo Service starting on http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.
python main.py
