# Antigravity QA Automation Suite

This directory contains the "Scorched Earth" automated testing workflow for the Screen Capture Application.

## Contents

- **`antigravity_crawler.py`**: The core Python agent that runs *inside* the Guest VM. It performs recursive GUI crawling, OCR validation, and chaos injection.
- **`vm_orchestrator.ps1`**: The specific PowerShell script to run on the *Host* machine. It manages the VM lifecycle (Stop -> Snapshot Revert -> Start -> Inject -> Run).
- **`requirements.txt`**: Python dependencies for the agent.

## Setup Instructions

### 1. Host Machine (Controller)
1.  Ensure Hyper-V is enabled and you have a Virtual Machine created (default name `QA_Sandbox_Win11`).
2.  Create a snapshot of the VM in a "Clean" state (OS installed, Python installed, correct resolution). Name it `Clean_Base_State`.
3.  Update the parameters in `vm_orchestrator.ps1` to match your specific paths:
    ```powershell
    $VmName = "Your_VM_Name"
    $BuildPath = "Path\To\Your\Installer.exe"
    ```

### 2. Guest VM (The Sandbox)
1.  Install Python 3.9+.
2.  Install dependencies: `pip install -r requirements.txt`.
3.  Install **Tesseract OCR** and add it to PATH.
4.  Ensure PowerShell Remoting is enabled: `Enable-PSRemoting -Force`.

## Running the Test
Open PowerShell as Administrator on the Host and run:

```powershell
.\vm_orchestrator.ps1
```

## Logs & Reports
Artifacts (screenshots, logs, crash dumps) will be gathered in `C:\QA_Logs` inside the VM. 
*(Future improvement: script to pull these back to Host)*
