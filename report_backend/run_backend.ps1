$ErrorActionPreference = "Stop"

$jarPath = "target/report-backend-1.0.0.jar"
$unpackedDir = "target/unpacked"

if (-not (Test-Path $jarPath)) {
    Write-Error "Package jar not found. Please run maven build or ensure STS has built the project."
    exit 1
}

# If unpacked folder doesn't exist or is older than the jar, unpack it
if (-not (Test-Path $unpackedDir) -or (Get-Item $jarPath).LastWriteTime -gt (Get-Item $unpackedDir).LastWriteTime) {
    Write-Host "Unpacking fat Jar..."
    if (Test-Path $unpackedDir) {
        Remove-Item -Recurse -Force $unpackedDir
    }
    New-Item -ItemType Directory -Force -Path $unpackedDir | Out-Null
    
    # Unpack using python (highly cross-platform and fast)
    python -c "import zipfile; zipfile.ZipFile('$jarPath').extractall('$unpackedDir')"
}

Write-Host "Starting Spring Boot backend on http://localhost:8000"
java -cp "$unpackedDir/BOOT-INF/classes;$unpackedDir/BOOT-INF/lib/*" com.evaluation.springboot.SpringbootApplication
