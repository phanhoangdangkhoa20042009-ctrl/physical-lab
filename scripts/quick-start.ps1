# quick-start.ps1
Write-Host "Starting Physical Lab Server..."

# 1. Kill old process on Port 3000
$port = 3000
$tcp = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($tcp) {
    Try {
        $pidToKill = $tcp.OwningProcess
        Stop-Process -Id $pidToKill -Force -ErrorAction SilentlyContinue
        Write-Host "Killed old process $pidToKill on port $port"
    }
    Catch {
        Write-Host "Could not kill process on port $port. It might be already dead."
    }
}

# 2. Start Server in Background
Write-Host "Launching npm run dev..."
# On Windows, npm is npm.cmd
$npmCmd = "npm.cmd" 
if ($IsMacOS -or $IsLinux) { $npmCmd = "npm" }

try {
    $process = Start-Process -FilePath $npmCmd -ArgumentList "run", "dev" -PassThru -NoNewWindow
    Write-Host "Server process launch confirmed (PID: $($process.Id))"
}
catch {
    Write-Host "Failed to launch npm. Trying 'npm' directly..."
    $process = Start-Process -FilePath "npm" -ArgumentList "run", "dev" -PassThru -NoNewWindow
}

# 3. Wait for Health Check
$attempts = 60
Write-Host "Waiting for server to be ready..."

for ($i = 0; $i -lt $attempts; $i++) {
    node scripts/sanity-check.cjs
    if ($LASTEXITCODE -eq 0) {
        Write-Host "SERVER ONLINE AND READY at http://localhost:3000"
        exit 0
    }
    Start-Sleep -Seconds 1
}

Write-Host "Server failed to start within $attempts seconds."
try { Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue } catch {}
exit 1
