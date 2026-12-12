# PROMPT: Analyze Project and Generate AI Coding Rules
# Source: github.com/obviousworks/vibe-coding-ai-rules — MIT License
# Adapted for Physical Lab project

Dùng prompt này khi muốn **AI tự phân tích codebase** và tự động tạo ra rules phù hợp.

---

## Cách dùng

Paste nội dung dưới đây vào AI và để nó tự phân tích project:

---

You are an expert at analyzing codebases and generating optimized AI coding assistant configurations.

**Format to generate:** Cline `.clinerules` (single Markdown file)

## Step 1: Project Discovery

Examine this project and understand:

1. **Package Configuration**
   - Read `package.json` → identify: name, version, dependencies, scripts
   - Read `tsconfig.json` → compiler options, path aliases

2. **Technology Stack**
   - Primary language + version
   - Frameworks (check imports, configs)
   - Physics engines (look for rapier, cannon-es, ammo.js)
   - State management (zustand, redux, recoil)
   - 3D rendering (three.js, r3f, drei)
   - Build tool (vite, webpack, parcel)

3. **Project Structure**
   - Map directory tree (top 3 levels)
   - Identify: source location, test location, config files
   - FSD layers: app/, core/, components/, modules/, domain/

4. **Code Patterns** — Sample 3-5 files to find:
   - Naming conventions (camelCase, PascalCase, SNAKE_CASE)
   - Import patterns (alias vs relative)
   - Error handling patterns
   - State management patterns (useState vs useRef vs Zustand)
   - WebGL cleanup patterns (dispose, forceContextLoss)

5. **Existing Rules**
   - Read `.clinerules` (if exists)
   - Read `docs/BUG_REGISTRY.md` (if exists)
   - Read `AGENTS.md` (if exists)
   - Extract: known bugs, established patterns, forbidden patterns

6. **Physics Accuracy Requirements**
   - Check for physics constants (g = 9.81, etc.)
   - Check for formula implementations
   - Identify simulation accuracy requirements

## Step 2: Generate `.clinerules`

Based on your analysis, generate a `.clinerules` file that includes:

1. **Project Overview** — What you discovered
2. **Tech Stack** — Complete with specific versions + DO NOT USE list
3. **Setup Commands** — Based on package.json scripts
4. **Build & Dev Commands** — File-scoped (fast) AND project-wide (slow)
5. **Code Style** — Based on ACTUAL patterns found (not assumptions)
6. **Project Structure** — Actual FSD directory tree
7. **Anti-patterns** — From BUG_REGISTRY.md findings
8. **Workflow** — Plan → Confirm → Execute → Verify
9. **WebGL/3D Specific** — Disposal patterns, Drei cache rules, Rapier constraints

## Quality Rules

- Only include rules that match what you ACTUALLY found in the code
- Reference REAL file paths from the project
- Use ACTUAL dependency versions from package.json
- Match naming conventions from existing code — don't impose new ones
- Identify "DO NOT USE" from BUG_REGISTRY.md entries
- Every anti-pattern must cite the bug that caused it (e.g., "BUG-018")

## Output Format

```markdown
# LEAN ENGINEERING AGENT — PRODUCTION RULESET
# [Project Name] V[N] (Generated: YYYY-MM-DD)

## 1. CORE EXECUTION PRINCIPLES
[3-5 principles based on project needs]

## 2. TECH STACK
[Detected stack with versions]
### DO NOT USE:
[From BUG_REGISTRY and anti-patterns found]

## 3. SETUP COMMANDS
[From package.json scripts]

## 4. WORKFLOW
[Plan → Confirm → Execute → Verify]

## 5. CODE STYLE
[From actual code samples]

## 6. ARCHITECTURE LAWS
[From existing AGENTS.md and clinerules]

## 7. ANTI-PATTERNS (from BUG_REGISTRY)
[Cite each bug ID]

## 8. WHEN STUCK
[Escalation protocol]
```

---

**NOW ANALYZE the Physical Lab project and generate the updated `.clinerules`.**

Start by examining:
1. `package.json`
2. `tsconfig.json`
3. `docs/BUG_REGISTRY.md`
4. `src/core/hooks/useWebGLCleanup.ts`
5. `src/modules/lab-mechanics/MechanicsBuilder.tsx`
6. Any 2 Lab components in `src/modules/`
