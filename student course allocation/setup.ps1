# Setup script for the Course Allocation project (Windows PowerShell)
# Usage: run in project root after installing Python
# .\setup.ps1

Write-Host "Checking for Python..."
$py = Get-Command python -ErrorAction SilentlyContinue
if (-not $py) {
    Write-Host "Python executable not found in PATH." -ForegroundColor Red
    Write-Host "Please install Python 3.8+ from https://www.python.org/ or via winget, and ensure 'Add Python to PATH' is selected."
    Write-Host "If you installed from the Microsoft Store, open Settings -> Apps -> App execution aliases and disable the python.exe/python3.exe store aliases."
    exit 1
}

Write-Host "Found Python: $(python --version)"

# Create venv
if (-not (Test-Path -Path .\.venv)) {
    Write-Host "Creating virtual environment .venv..."
    python -m venv .venv
} else {
    Write-Host "Virtual environment .venv already exists."
}

# Activate venv
Write-Host "Activating virtual environment..."
. .\.venv\Scripts\Activate.ps1

Write-Host "Upgrading pip and installing requirements..."
python -m pip install -U pip
pip install -r .\requirements.txt

Write-Host "Setup complete. Run the demo with: python .\demo.py" -ForegroundColor Green
Write-Host "Or start the web app with: python .\app.py" -ForegroundColor Green
Write-Host "Run tests: python -m pytest -q" -ForegroundColor Green
