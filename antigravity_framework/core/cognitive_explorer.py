import time
import random
import logging
import datetime

class CognitiveExplorer:
    def __init__(self, persona="Newbie", api_key=None, max_requests=100):
        self.logger = logging.getLogger(__name__)
        self.persona = persona
        self.api_key = api_key if api_key else "DEMO-KEY-123456" # Default/Mock Key
        self.max_requests = max_requests
        self.used_requests = 0
        self.is_connected = False
        
        self._connect_to_ai()

    def _connect_to_ai(self):
        """
        Simulates connection to the AI Backend (LLM).
        """
        print(f"[*] Connecting to AI Brain as '{self.persona}'...")
        # Simulation of API Handshake
        if self.api_key.startswith("INVALID"):
             self.is_connected = False
             print("[!] API Key Invalid. AI Features Disabled.")
        else:
             self.is_connected = True
             print("[+] AI Connection Established.")
             self.check_api_status()

    def check_api_status(self):
        """
        Displays API Key status and remaining usage.
        """
        status = "ACTIVE" if self.is_connected else "INACTIVE"
        remaining = self.max_requests - self.used_requests
        
        print("\n" + "="*40)
        print(f" AI SERVICE STATUS: {status}")
        print(f" API Key: {self.api_key[:4]}****{self.api_key[-4:]}")
        print(f" Usage: {self.used_requests}/{self.max_requests} (Daily Cap)")
        print(f" Remaining Quota: {remaining} requests")
        if remaining == 0:
             print(" [!] You have 0 requests left today.")
        print("="*40 + "\n")
        
        return {
            "status": status,
            "remaining": remaining
        }

    def run_agent_loop(self, steps=10):
        """
        Main AI Loop: Observe -> Decide -> Act
        """
        if not self.is_connected:
            print("[!] AI disconnected. Skipping Explorer Loop.")
            return

        print(f"[*] Starting {steps} steps of curiosity-driven exploration...")
        
        for i in range(steps):
            if self.used_requests >= self.max_requests:
                print("\n" + "!"*50)
                print(f"[!] QUOTA EXCEEDED: You have used all {self.max_requests} free daily requests.")
                
                now = datetime.datetime.now()
                # Reset at midnight tomorrow
                reset_time = (now + datetime.timedelta(days=1)).replace(hour=0, minute=0, second=0, microsecond=0)
                time_until_reset = reset_time - now
                hours, remainder = divmod(int(time_until_reset.total_seconds()), 3600)
                minutes, _ = divmod(remainder, 60)
                
                print(f"[!] Quota Reset Time: {reset_time.strftime('%Y-%m-%d %H:%M:%S')}")
                print(f"[!] Please return in: {hours} hours and {minutes} minutes.")
                print("!"*50 + "\n")
                break
                
            # 1. Observe (Mock Screenshot Analysis)
            # 2. Decide (Mock LLM Call)
            decision = self._consult_llm("Current Screen State Data")
            
            # 3. Act
            print(f"    [Step {i+1}] AI Decision: {decision}")
            time.sleep(1) 

    def _consult_llm(self, context):
        """
        Mock LLM Inference. Increments quota.
        """
        self.used_requests += 1
        actions = ["Click 'Settings'", "Scroll Down", "Hover 'Help'", "Click 'Capture'"]
        return random.choice(actions)
