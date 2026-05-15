#!/bin/bash
echo "Starting Interview Scoring Service..."
echo ""

# Activate virtual environment
source venv/bin/activate

# Start the FastAPI server
echo "Service starting on http://localhost:8001"
echo "API Documentation: http://localhost:8001/docs"
echo ""
python main.py
