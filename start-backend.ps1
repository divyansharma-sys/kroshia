# Starts the Kroshia Python FastAPI backend accessible to Expo Go on your Wi-Fi
Set-Location "$PSScriptRoot\backend"
.\.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
