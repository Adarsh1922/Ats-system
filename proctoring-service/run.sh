#!/bin/bash
echo "========================================"
echo "AI Proctoring Service"
echo "========================================"
echo

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

# Install dependencies if needed
echo "Checking dependencies..."
pip install -r requirements.txt -q

# Setup Supabase bucket
echo "Setting up Supabase storage..."
python setup_supabase.py

echo
echo "Starting proctoring service on port 8002..."
echo
python main.py
