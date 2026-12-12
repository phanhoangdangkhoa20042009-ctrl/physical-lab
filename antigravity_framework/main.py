import sys
import argparse
from core.orchestrator import ChaosOrchestrator

def main():
    parser = argparse.ArgumentParser(description="Antigravity: Total Coverage Testing Framework")
    parser.add_argument("--app-path", required=True, help="Path to the executable under test")
    parser.add_argument("--vm-name", help="Name of the VM to orchestrate (optional)")
    parser.add_argument("--mode", choices=["spider", "explorer"], default="spider", help="Operational mode: 'spider' (Graph) or 'explorer' (AI)")
    parser.add_argument("--cycles", type=int, default=1, help="Number of chaos cycles to run")
    
    args = parser.parse_args()
    
    print(f"[*] Initializing Antigravity for target: {args.app_path}")
    
    orchestrator = ChaosOrchestrator(
        app_path=args.app_path,
        vm_name=args.vm_name,
        mode=args.mode
    )
    
    try:
        orchestrator.run_suite(cycles=args.cycles)
    except KeyboardInterrupt:
        print("\n[!] Interrupted by user. Generating partial report...")
        orchestrator.generate_report()
        sys.exit(0)
    except Exception as e:
        print(f"\n[CRITICAL ERROR] {e}")
        # In a real scenario, we would capture stack trace and screenshot here
        sys.exit(1)

if __name__ == "__main__":
    main()
