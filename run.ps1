# PowerShell script to run the Spring Boot Blog Application

$ErrorActionPreference = "Stop"

Write-Host "=============================================" -ForegroundColor Cyan
Write-Host "   Starting Aether Spring Boot Blog Server   " -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan

# 1. Check if global Maven exists
$mvnCmd = "mvn"
$hasGlobalMvn = $false

try {
    $null = Get-Command mvn -ErrorAction SilentlyContinue
    if ($LASTEXITCODE -eq 0 -or $true) {
        # Check if we can run it
        $mvnVer = & mvn -v 2>&1
        if ($mvnVer -match "Apache Maven") {
            $hasGlobalMvn = $true
            Write-Host "[Info] Found global Apache Maven installation." -ForegroundColor Green
        }
    }
} catch {
    # Maven not in PATH
}

# 2. Check or set up local portable Maven if global is missing
$localMvnDir = "$PSScriptRoot\.maven"
$mvnExe = "$localMvnDir\apache-maven-3.8.8\bin\mvn.cmd"

if (-not $hasGlobalMvn) {
    if (-not (Test-Path $mvnExe)) {
        Write-Host "[Info] Global Maven not found. Initializing portable Apache Maven setup..." -ForegroundColor Yellow
        
        # Create directory
        if (-not (Test-Path $localMvnDir)) {
            $null = New-Item -ItemType Directory -Path $localMvnDir
        }
        
        $zipPath = "$localMvnDir\maven.zip"
        $mavenDownloadUrl = "https://archive.apache.org/dist/maven/maven-3/3.8.8/binaries/apache-maven-3.8.8-bin.zip"
        
        Write-Host "[Info] Downloading portable Maven 3.8.8..." -ForegroundColor Yellow
        Write-Host "URL: $mavenDownloadUrl" -ForegroundColor Gray
        
        # Download
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        Invoke-WebRequest -Uri $mavenDownloadUrl -OutFile $zipPath -UserAgent "Mozilla/5.0"
        
        Write-Host "[Info] Extracting Maven zip archive..." -ForegroundColor Yellow
        # Extract
        Expand-Archive -Path $zipPath -DestinationPath $localMvnDir -Force
        
        # Cleanup zip
        Remove-Item $zipPath
        Write-Host "[Info] Portable Maven setup completed successfully." -ForegroundColor Green
    } else {
        Write-Host "[Info] Using portable Maven found at: $mvnExe" -ForegroundColor Green
    }
    $mvnCmd = $mvnExe
}

# 3. Launch the Spring Boot Web application
Write-Host "[Info] Launching Spring Boot App via: $mvnCmd spring-boot:run" -ForegroundColor Green
Write-Host "Press Ctrl+C to terminate the application." -ForegroundColor Gray
Write-Host "---------------------------------------------" -ForegroundColor Cyan

# Set MAVEN_OPTS to use our custom truststore
$env:MAVEN_OPTS = "-Djavax.net.ssl.trustStore=""$PSScriptRoot\maven-truststore.jks"" -Djavax.net.ssl.trustStorePassword=changeit"

& $mvnCmd spring-boot:run
