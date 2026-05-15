#!/bin/bash
echo "Starting Interview Question Generation Service..."
echo ""

# Activate virtual environment
source venv/bin/activate

# Start the FastAPI server
echo "Service starting on http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo ""
python main.py
