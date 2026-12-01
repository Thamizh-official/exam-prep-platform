# PowerShell Auto-Launcher for AuraPrep Platform
$frontendDir = "$PSScriptRoot\frontend"
$port = 5178
$url = "http://localhost:5178/"

# Add Node.js to PATH
$env:PATH = "C:\Program Files\nodejs;$env:PATH"

# Function to check if port is open
function Test-PortListening {
    $conn = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    return ($null -ne $conn)
}

# If server is not listening, start it
if (-not (Test-PortListening)) {
    Write-Host "[1/3] Starting AuraPrep Vite Server..." -ForegroundColor Cyan
    
    # Launch Vite in background process
    Start-Process -FilePath "cmd.exe" -ArgumentList "/c cd /d `"$frontendDir`" && npm run dev" -WindowStyle Hidden
    
    # Wait until port 5178 is listening (up to 15 seconds)
    Write-Host "[2/3] Waiting for server to initialize..." -ForegroundColor Yellow
    $retries = 0
    while (-not (Test-PortListening) -and $retries -lt 30) {
        Start-Sleep -Milliseconds 500
        $retries++
    }
} else {
    Write-Host "[INFO] Server is already running!" -ForegroundColor Green
}

# Open Browser
Write-Host "[3/3] Opening AuraPrep in Web Browser..." -ForegroundColor Green
Start-Process $url

Write-Host "`n[SUCCESS] AuraPrep Platform is live at $url" -ForegroundColor Green
Start-Sleep -Seconds 2
