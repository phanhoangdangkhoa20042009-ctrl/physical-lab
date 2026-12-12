# Vagrantfile API/syntax version. Don't touch unless you know what you're doing!
Vagrant.configure("2") do |config|
  # Use a standard generic Windows 10 box.
  # Ensure you have the 'vagrant-guest_additions' plugin if needed.
  config.vm.box = "gusztavvargadr/windows-10"

  # VM Hardware Configuration
  config.vm.provider "virtualbox" do |vb|
    vb.name = "Antigravity_Win10_Worker"
    vb.gui = true
    vb.memory = "4096"
    vb.cpus = 2
    # Enable 3D acceleration for realistic rendering if supported
    vb.customize ["modifyvm", :id, "--accelerate3d", "on"]
  end

  # Folder Sync: Map the current project folder to C:\Antigravity on the Guest
  config.vm.synced_folder ".", "/Antigravity"

  # Provisioning: Install Dependencies via PowerShell (Chocolatey)
  config.vm.provision "shell", shell: "powershell", inline: <<-SHELL
    # 1. Install Chocolatey (Package Manager)
    if (-not (Get-Command choco -ErrorAction SilentlyContinue)) {
      Set-ExecutionPolicy Bypass -Scope Process -Force; 
      [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; 
      iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
    }

    # 2. Install Python 3.10
    choco install python --version=3.10.0 -y
    
    # 3. Install Tesseract OCR
    choco install tesseract -y
    
    # 4. Install Visual C++ Redistributables (common dependency)
    choco install vcredist140 -y

    # 5. Install Python Dependencies
    # Assuming requirements.txt is synced to C:\Antigravity
    pip install -r C:\Antigravity\antigravity_framework\requirements.txt

    # 6. Install Target Application
    # Logic: Check if installer exists in synced folder, then run it silently
    $InstallerPath = "C:\Antigravity\Installer\App.exe"
    if (Test-Path $InstallerPath) {
        Write-Host "Installing Target App..."
        Start-Process -FilePath $InstallerPath -ArgumentList "/S", "/VERYSILENT" -Wait
    } else {
        Write-Host "Warning: Installer not found at $InstallerPath"
    }

    Write-Host "Antigravity Environment Ready."
  SHELL
end
