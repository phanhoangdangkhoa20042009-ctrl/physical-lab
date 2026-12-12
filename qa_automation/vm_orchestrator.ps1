<#
.SYNOPSIS
    Antigravity VM Orchestrator
    Use this script on the HOST machine to manage the testing sandbox.

.DESCRIPTION
    1. Stops the Guest VM.
    2. Reverts to a "Clean" snapshot.
    3. Starts the VM.
    4. Copies the latest build and test scripts.
    5. Triggers the Antigravity Agent remotely.

.REQUIREMENTS
    - Hyper-V Module or similar (VirtualBox/VMware CLI)
    - PowerShell Remoting enabled on the Guest VM
#>

param (
    [string]$VmName = "QA_Sandbox_Win11",
    [string]$SnapshotName = "Clean_Base_State",
    [string]$BuildPath = "D:\Builds\ScreenCapApp_Latest.exe",
    [string]$AgentScriptPath = "C:\QA_Scripts\antigravity_crawler.py"
)

$ErrorActionPreference = "Stop"

function Write-Log { param($msg); Write-Host "[HOST-CONTROLLER] $msg" -ForegroundColor Cyan }

try {
    # 1. STOP VM
    if (Get-VM -Name $VmName -ErrorAction SilentlyContinue | Where-Object { $_.State -eq 'Running' }) {
        Write-Log "Stopping VM: $VmName..."
        Stop-VM -Name $VmName -Force -Confirm:$false
    }

    # 2. REVERT SNAPSHOT
    Write-Log "Reverting to snapshot: $SnapshotName..."
    Restore-VMSnapshot -VMName $VmName -Name $SnapshotName -Confirm:$false

    # 3. START VM
    Write-Log "Starting VM..."
    Start-VM -Name $VmName
    
    # Wait for IP / Heartbeat
    Write-Log "Waiting for VM network..."
    # (Simple retry loop for connectivity)
    $MaxRetries = 30
    while ($MaxRetries -gt 0) {
        if (Test-Connection -ComputerName $VmName -Count 1 -Quiet) { break }
        Start-Sleep -Seconds 2
        $MaxRetries--
    }

    # 4. INJECT ASSETS
    Write-Log "Copying build artifacts to Guest..."
    $Session = New-PSSession -ComputerName $VmName -Credential (Get-Credential)
    
    Copy-Item -Path $BuildPath -Destination "C:\Temp\Install.exe" -ToSession $Session
    Copy-Item -Path $AgentScriptPath -Destination "C:\Temp\agent.py" -ToSession $Session

    # 5. EXECUTE TEST
    Write-Log "Triggering Antigravity Agent..."
    Invoke-Command -Session $Session -ScriptBlock {
        # --- INSIDE GUEST VM ---
        Write-Host "Installing Application..."
        Start-Process "C:\Temp\Install.exe" -ArgumentList "/S" -Wait
        
        Write-Host "Running Crawler..."
        python C:\Temp\agent.py
        
        # Check for flag file indicating crash
        if (Test-Path "C:\QA_Logs\CRITICAL_FAILURE.flag") {
            exit 1
        }
    }

    Write-Log "Test Run Completed Successfully."

}
catch {
    Write-Host "FATAL ERROR: $_" -ForegroundColor Red
    exit 1
}
finally {
    if ($Session) { Remove-PSSession $Session }
}
