import subprocess
import time
import logging

class VMManager:
    def __init__(self, vm_name, snapshot_name="CleanState"):
        self.vm_name = vm_name
        self.snapshot_name = snapshot_name
        self.logger = logging.getLogger(__name__)
        self.vbox_manage_cmd = "VBoxManage" # Assumes VBoxManage is in PATH

    def _run_cmd(self, args):
        """
        Executes a VBoxManage command.
        """
        cmd = [self.vbox_manage_cmd] + args
        try:
            result = subprocess.run(cmd, capture_output=True, text=True, check=True)
            return result.stdout.strip()
        except subprocess.CalledProcessError as e:
            self.logger.error(f"VBoxManage Error: {e.stderr}")
            raise

    def revert_to_snapshot(self):
        """
        Power off (if running) and restore the clean snapshot.
        """
        self.logger.info(f"Reverting {self.vm_name} to snapshot '{self.snapshot_name}'...")
        
        # 1. Power off if running
        try:
            self._run_cmd(["controlvm", self.vm_name, "poweroff"])
            time.sleep(2) # Wait for shutdown
        except:
            pass # Maybe already off

        # 2. Restore snapshot
        self._run_cmd(["snapshot", self.vm_name, "restore", self.snapshot_name])
        self.logger.info("Snapshot restored.")

    def start_vm(self):
        """
        Starts the VM in headless or gui mode.
        """
        self.logger.info(f"Starting {self.vm_name}...")
        self._run_cmd(["startvm", self.vm_name, "--type", "gui"])
        # Wait for boot - simple sleep for now, could use guest additions to check status
        time.sleep(45) 
        self.logger.info("VM started.")

    def run_command_in_guest(self, command, username, password):
        """
        Executes a command inside the guest OS using Guest Additions.
        """
        self.logger.info(f"Running command in guest: {command}")
        self._run_cmd([
            "guestcontrol", self.vm_name, "run", 
            "--exe", "C:\\Windows\\System32\\cmd.exe", 
            "--username", username, 
            "--password", password, 
            "--", "/c", command
        ])
