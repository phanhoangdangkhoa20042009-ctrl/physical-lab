import time

from antigravity_framework.core.graph_engine import Spider
from antigravity_framework.core.human_input import HumanActor
from antigravity_framework.core.auditor import VisualAuditor
from antigravity_framework.core.vm_manager import VMManager
from antigravity_framework.core.cognitive_explorer import CognitiveExplorer 
from antigravity_framework.utils import reporting, accessibility

class ChaosOrchestrator:
    def __init__(self, app_path, vm_name=None, mode="spider"):
        self.app_path = app_path
        self.vm_name = vm_name
        self.mode = mode
        
        # Initialize components
        self.vm_manager = VMManager(vm_name) if vm_name else None
        
        # Note: In a real run, we'd attach to the process after launch
        self.spider = None 
        self.explorer = CognitiveExplorer(persona="Newbie") if mode == "explorer" else None
        
        self.human = HumanActor()
        self.auditor = VisualAuditor()
        self.reporter = reporting.HTMLReporter()
        self.history = [] # Track actions for reporting
        
    def run_suite(self, cycles=1):
        print(f"[*] Starting {cycles} chaos cycles on {self.app_path}...")
        
        for i in range(cycles):
            print(f"--- Cycle {i+1} ---")
            
            # 0. Clean State (VM Revert)
            if self.vm_manager:
                self.vm_manager.revert_to_snapshot()
                self.vm_manager.start_vm()
            
            # 1. Launch App
            # 1. Launch App
            self._launch_app()
            self.spider = Spider(root_element=self._get_app_root())
            
            # Branch Logic based on Mode
            if self.mode == "spider":
                print("[*] Mode: SPIDER (Graph Traversal)")
                # 2. Discovery Loop (Recursive Crawl)
                self.spider.crawl()
                # For demo, just traverse and report visited nodes
                self.history.append({"msg": f"Cycle {i} Spider Crawl Complete", "visited": len(self.spider.visited_set)})

            elif self.mode == "explorer":
                 print("[*] Mode: COGNITIVE EXPLORER (AI Agent)")
                 # Run Agent Loop
                 self.explorer.run_agent_loop(steps=10)
                 self.history.append({"msg": f"Cycle {i} Explorer Loop Compelte"})


            
            # 4. Audit
            self._perform_audit(i)
            
    def _launch_app(self):
        print(f"[*] Launching {self.app_path}...")
        import sys
        import subprocess
        try:
            if self.app_path.endswith('.py'):
                subprocess.Popen([sys.executable, self.app_path])
            else:
                subprocess.Popen([self.app_path])
        except Exception as e:
            print(f"Error launching app: {e}")
        time.sleep(2)
        
    def _get_app_root(self):
        # Use simple regex based on app name for now, or assume app_path gives a handle
        root = accessibility.get_root_window(app_path=self.app_path)
        if not root:
             print("[!] Could not find application window. Using Stub.")
             return "ROOT_STUB"
        return root

    def _perform_action(self, node):
        print(f"[*] Executing action on Node {node.id}")
        # 1. Move Mouse
        self.human.move_mouse_human_like((0,0), (100, 100))
        # 2. Click
        # 3. Type if needed
        self.history.append({"node": node.id, "action": "click", "timestamp": time.time()})

    def _perform_audit(self, cycle_id):
        print("[*] Auditing state...")
        # Capture screenshot
        img_path = f"captures/cycle_{cycle_id}.png"
        # self.auditor.capture_screen(img_path)
        
        # Analyze
        # result = self.auditor.audit_capture(img_path, {})
        # if result['status'] != 'PASS':
        #    print(f"[!] Issue detected: {result['issues']}")
        pass

    def generate_report(self):
        print("[*] Generating Full Report...")
        # Add summary to reporter
        for item in self.history:
             self.reporter.add_bug("Log Entry", str(item))
             
        self.reporter.generate_report("final_report.html")
