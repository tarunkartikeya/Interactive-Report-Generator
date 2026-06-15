$ErrorActionPreference = "Stop"

$hostName = "127.0.0.1"
$port = 8765

Write-Host "Starting FastAPI on http://$hostName`:$port"
Write-Host "Docs: http://$hostName`:$port/docs"
Write-Host "Health: http://$hostName`:$port/health"

python -m uvicorn app:app --host $hostName --port $port --reload
