# PowerShell script to set up a custom truststore with the Maven Central certificate

$ErrorActionPreference = "Stop"

$certFile = "$PSScriptRoot\maven-central.cer"
$keystoreFile = "$PSScriptRoot\maven-truststore.jks"
$storePass = "changeit"

Write-Host "1. Fetching Maven Central SSL Certificate..." -ForegroundColor Cyan
$webRequest = [System.Net.WebRequest]::Create("https://repo.maven.apache.org")
try {
    $response = $webRequest.GetResponse()
    $response.Close()
} catch {
    # Ignore protocol errors, we just need the handshake to complete to fetch the certificate
}

$cert = $webRequest.ServicePoint.Certificate
if ($null -eq $cert) {
    Write-Error "Could not retrieve SSL certificate from https://repo.maven.apache.org"
}

$bytes = $cert.Export([System.Security.Cryptography.X509Certificates.X509ContentType]::Cert)
[System.IO.File]::WriteAllBytes($certFile, $bytes)
Write-Host "Saved certificate to: $certFile" -ForegroundColor Green

Write-Host "2. Locating keytool.exe..." -ForegroundColor Cyan
$keytoolPath = ""

# Try locating via JAVA_HOME
if ($env:JAVA_HOME -and (Test-Path "$env:JAVA_HOME\bin\keytool.exe")) {
    $keytoolPath = "$env:JAVA_HOME\bin\keytool.exe"
}

# Try locating via common JRE/JDK installation paths
if (-not $keytoolPath) {
    $commonPaths = @(
        "C:\Program Files\Java\jre1.8.0_51\bin\keytool.exe",
        "C:\Program Files\Java\jdk1.8.0_51\bin\keytool.exe",
        "C:\Program Files\Java\jre8\bin\keytool.exe",
        "C:\Program Files\Java\jdk1.8.0_*\bin\keytool.exe",
        "C:\Program Files (x86)\Java\jre1.8.0_*\bin\keytool.exe"
    )
    
    foreach ($pathPattern in $commonPaths) {
        $matchedPaths = Resolve-Path $pathPattern -ErrorAction SilentlyContinue
        if ($matchedPaths) {
            $keytoolPath = $matchedPaths[0].Path
            break
        }
    }
}

# Try locating via searching the system
if (-not $keytoolPath) {
    Write-Host "Searching C:\Program Files\Java for keytool.exe..." -ForegroundColor Yellow
    $found = Get-ChildItem -Path "C:\Program Files\Java" -Filter "keytool.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found) {
        $keytoolPath = $found.FullName
    }
}

if (-not $keytoolPath) {
    # Fallback to just running "keytool" if it's on PATH
    try {
        $null = Get-Command keytool -ErrorAction SilentlyContinue
        $keytoolPath = "keytool"
    } catch {
        Write-Error "keytool.exe could not be located. Please set JAVA_HOME or add Java's bin folder to your PATH."
    }
}

Write-Host "Using keytool at: $keytoolPath" -ForegroundColor Green

# Remove existing keystore if it exists to prevent duplicate alias errors
if (Test-Path $keystoreFile) {
    Remove-Item $keystoreFile
}

Write-Host "3. Creating truststore and importing Maven Central certificate..." -ForegroundColor Cyan
# Run keytool to import the cert
$keytoolArgs = @(
    "-importcert",
    "-alias", "mavencentral",
    "-file", "`"$certFile`"",
    "-keystore", "`"$keystoreFile`"",
    "-storepass", $storePass,
    "-noprompt"
)

# Start process
$pinfo = New-Object System.Diagnostics.ProcessStartInfo
$pinfo.FileName = $keytoolPath
$pinfo.Arguments = $keytoolArgs -join " "
$pinfo.UseShellExecute = $false
$pinfo.RedirectStandardOutput = $true
$pinfo.RedirectStandardError = $true

$process = New-Object System.Diagnostics.Process
$process.StartInfo = $pinfo
$null = $process.Start()
$stdout = $process.StandardOutput.ReadToEnd()
$stderr = $process.StandardError.ReadToEnd()
$process.WaitForExit()

if ($process.ExitCode -ne 0) {
    Write-Host "Keytool output: $stdout"
    Write-Host "Keytool error: $stderr" -ForegroundColor Red
    Write-Error "Failed to import certificate into truststore."
} else {
    Write-Host "Successfully imported certificate into truststore at: $keystoreFile" -ForegroundColor Green
}
