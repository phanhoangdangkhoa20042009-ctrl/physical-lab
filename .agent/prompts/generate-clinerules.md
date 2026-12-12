# PROMPT: Generate Custom AI IDE Rules Configuration
# Source: github.com/obviousworks/vibe-coding-ai-rules — MIT License
# Adapted for Physical Lab project

Dùng prompt này để **tạo mới hoặc tái cấu trúc** `.clinerules` từ đầu khi codebase thay đổi lớn.

---

## Cách dùng

Paste nội dung dưới đây vào AI (Claude, Gemini, GPT...) và điền vào các `{{placeholder}}`:

---

I need you to create a comprehensive, production-ready rules configuration for my **Cline** AI coding assistant.

### IDE Format: Cline → `.clinerules` (single file, Markdown)

---

## Project Information

**Project Name:** {{PROJECT_NAME}}
**Description:** {{PROJECT_DESCRIPTION}}
**Architecture:** {{ARCHITECTURE_TYPE}} (Monolith / Microservices / JAMstack)
**Domain:** {{DOMAIN}} (Educational / Physics Simulation / 3D Lab)
**Scale:** {{SCALE}} (MVP / Production / Enterprise)

### Core Technologies
- **Language:** {{PROGRAMMING_LANGUAGES}} (e.g., TypeScript 5.x)
- **Framework:** {{FRAMEWORKS}} (e.g., React + Vite, React Three Fiber)
- **Physics Engine:** {{PHYSICS}} (e.g., @react-three/rapier)
- **State Management:** {{STATE}} (e.g., Zustand)
- **Package Manager:** {{PACKAGE_MANAGER}} (npm / pnpm)

### Key Dependencies
{{KEY_DEPENDENCIES}}
(e.g., three@0.x, @react-three/fiber, @react-three/drei, @react-three/rapier)

### Tools
- **Linter:** ESLint
- **Type Checker:** TypeScript (npx tsc --noEmit)
- **Build:** Vite (npm run build)
- **Dev:** npm run dev

### Patterns to AVOID
{{AVOID_PATTERNS}}
(e.g., scene.traverse + dispose(), useState inside RAF loop, any type)

### Directory Structure
{{DIRECTORY_STRUCTURE}}

### Special Constraints
{{SPECIAL_CONSTRAINTS}}
(e.g., Drei uses Shared Geometry Cache — no manual dispose())

---

## Content Requirements (must include all)

1. Project Overview — purpose, stack, architecture
2. Tech Stack — all deps with versions, DO NOT USE list
3. Setup Commands — install, dev, build, tsc
4. File-Scoped Commands (fast) vs Project-Wide (slow, ask first)
5. Code Style — naming, formatting, do/don't with examples
6. Project Structure — directory tree, key files
7. Testing — how to verify, what commands
8. Security — auth, input validation
9. Workflow — Plan → Confirm → Execute → Verify
10. Safety & Permissions — what AI can/cannot do without asking
11. When Stuck — how to handle uncertainty

---

## Quality Requirements

- Token-efficient: no repetition, concise
- Specific: reference actual file paths
- Actionable: every rule is clear and enforceable
- Production-ready: from real-world best practices
- Use ✅ DO / ❌ DON'T format with code examples where helpful

---

**Generate the complete `.clinerules` based on the project information above.**
If any critical information is missing, state your assumption clearly.

---

## Physical Lab Pre-filled Version

Đây là version đã điền sẵn cho dự án Physical Lab:

```
Project Name: Physical Lab (Phòng Thí Nghiệm Vật Lý Ảo)
Description: Interactive 3D physics simulation suite for Vietnamese high school physics education
Architecture: JAMstack SPA
Domain: Educational / Physics Simulation
Scale: Production

Technologies:
- TypeScript 5.x
- React 18 + Vite 6
- React Three Fiber (R3F) + @react-three/drei + @react-three/rapier
- Zustand (state management)
- npm

Key Dependencies:
- three@0.x (Three.js)
- @react-three/fiber (R3F)
- @react-three/drei (helpers, shared geometries)
- @react-three/rapier (physics engine)

AVOID:
- scene.traverse + dispose() [destroys Drei Shared Geometry Cache]
- useState in 60FPS render loops [use Zustand .getState() or useRef]
- any TypeScript type [use proper types or unknown]
- browser_subagent without explicit user request

Special: 
- Educational context = physics accuracy required (g=9.81, correct formulas)
- Lab modules must isolate WebGL cleanup via gl.dispose() only
- FSD architecture: app/ > core/ > components/ > modules/ > domain/
```
