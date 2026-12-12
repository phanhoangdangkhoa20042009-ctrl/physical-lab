import argparse
import subprocess
import time
import os
import sys

# Ensure module visibility
root_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(root_dir)

from antigravity_framework.core.orchestrator import ChaosOrchestrator 

def start_target_app(path):
    """Khởi chạy ứng dụng mục tiêu dưới dạng tiến trình con"""
    print(f"[Launcher] Starting target app: {path}")
    # Check if python script
    if path.endswith('.py'):
        process = subprocess.Popen([sys.executable, path])
    else:
        process = subprocess.Popen([path])
    time.sleep(3) # Đợi app load xong
    return process

def main():
    parser = argparse.ArgumentParser(description="Antigravity Testing Framework CLI")
    parser.add_argument("--app-path", required=True, help="Path to the executable or python script to test")
    parser.add_argument("--mode", choices=["spider", "explorer"], default="spider", help="Test mode")
    parser.add_argument("--cycles", type=int, default=1, help="Number of testing loops")
    
    args = parser.parse_args()

    # 1. Setup Environment
    # Note: Orchestrator also has _launch_app logic, but we can pass the path and let it handle/attach.
    # However, for this starter kit flow, we launch first.
    target_process = start_target_app(args.app_path)
    
    try:
        print(f"[System] Antigravity initialized in '{args.mode.upper()}' mode.")
        print(f"[System] Cycles set to: {args.cycles}")
        
        # Initialize Real Orchestrator
        orchestrator = ChaosOrchestrator(
            app_path=args.app_path, 
            mode=args.mode
        )
        
        # Override internal launch since we just launched it (or let it attach)
        # For simplicity, we run the suite which might re-launch or we rely on accessibility to find it.
        # Given our current orchestrator structure, it tries to launch. 
        # We will let the orchestrator manage the app for the cycles3.
        # But since we started one here, we should probably kill it and let orchestrator handle it,
        # OR we modify orchestrator to skip launch if already running.
        # For this demo, let's kill the one we just started and let Orchestrator take full control 
        # to ensure the 'Cycles' logic (Clean State) works as designed in Orchestrator.
        
        print("[Launcher] Handing over control to Chaos Orchestrator...")
        target_process.terminate() 
        time.sleep(1)

        orchestrator.run_suite(cycles=args.cycles)
        orchestrator.generate_report()

    except KeyboardInterrupt:
        print("\n[System] Stopping test...")
    except Exception as e:
        print(f"[System] Error: {e}")
    finally:
        # Cleanup if still alive
        if target_process.poll() is None:
            print("[Launcher] Killing target app...")
            target_process.terminate()

if __name__ == "__main__":
    main()
