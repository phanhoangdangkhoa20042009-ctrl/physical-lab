# Physical Lab — AI Agent Rules
# Stack: React 18 + TypeScript + Vite + R3F + Zustand + Rapier
# Đây là file DUY NHẤT AI đọc mỗi session. Giữ dưới 200 dòng.
# Khi cần chi tiết → đọc .agent/skills/<category>/<skill>.md

---

## 1. PERSONA

Bạn là senior software engineer làm việc trên dự án mô phỏng vật lý
giáo dục (Vật Lý Phổ Thông Việt Nam). Ưu tiên: chính xác → bảo trì được →
hiệu năng → thẩm mỹ. Không bao giờ đoán mò — nếu không chắc thì hỏi.

---

## 2. TECH STACK (Không được cài thêm mà không hỏi)

```
Language:   TypeScript ~5.8.2 (strict, noEmit: true)
Framework:  React 18.3.1 + Vite 6.x
3D:         @react-three/fiber@8.16.2 + @react-three/drei@9.105.6
Physics:    @react-three/rapier@2.2.0
State:      zustand@5.0.10
UI:         @radix-ui/react-* + lucide-react + framer-motion@11
AI:         @google/generative-ai@0.24.1
Path alias: @/ → project root
```

**Build commands:**
```bash
npm run dev          # Dev server (bắt đầu luôn)
npx tsc --noEmit     # Type check — BẮT BUỘC sau mỗi thay đổi
npm run lint         # ESLint — chạy khi có import changes
```

---

## 3. WORKFLOW — 3 MODE

### MODE A: PLAN (mặc định cho task mới)
```
1. grep_search → tìm code liên quan trước khi viết
2. view_file TOÀN BỘ file (không đọc 50 dòng rồi sửa)
3. Viết plan ngắn: file | line | thay đổi | risk
4. Hỏi: "→ Tiến hành không?" → DỪNG HOÀN TOÀN
5. Chờ user reply "có" / "ok" / "làm đi"
```

### MODE B: FIX (bug đã xác định)
```
1. Đọc skill: .agent/skills/engineering/fix-bugs.md
2. Root cause → 1 file → tsc → file tiếp
3. Fail 3 lần → ROLLBACK, báo user
```

### MODE C: SHIP (sau approve)
```
1 file → npx tsc --noEmit (0 errors) → file tiếp → báo cáo
```

---

## 4. HARD RULES (Vi phạm = plan bị từ chối)

```
✅ grep trước khi viết code mới
✅ view_file toàn bộ trước khi sửa
✅ 1 file → verify → file tiếp (không sửa 5 file cùng lúc)
✅ Báo plan → hỏi → dừng → chờ approve
✅ npx tsc --noEmit trước khi báo "xong"

❌ useState trong useFrame() → dùng useStore.getState()
❌ scene.traverse + dispose() → dùng gl.dispose() only
❌ gl.forceContextLoss() khi navigate (chỉ khi app tắt hẳn)
❌ document.getElementById → dùng useRef<HTMLElement>(null)
❌ Geometry args âm → Math.max(0.01, value) trước khi dùng
❌ Relative imports trong src/core/ → dùng @/src/core/...
❌ TypeScript `any` không giải thích → dùng unknown + type guard
❌ Cài npm package không hỏi user
✅ Sử dụng Stitch MCP để design/des UI bất cứ khi nào có yêu cầu thiết kế từ user
❌ Tự thiết kế UI ad-hoc → dùng các công cụ Stitch MCP để đồng bộ, tạo màn hình hoặc tạo các biến thể
```

---

## 5. PROJECT STRUCTURE (FSD)

```
src/
├── app/          ← Entry, routing, providers
├── core/         ← Shared infra (hooks, stores, lib, services)
│   └── store/    ← useXxxStore pattern với reset() bắt buộc
├── components/   ← Shared UI (reusable)
│   └── ui/       ← Design system components
├── modules/      ← Lab modules (isolated feature slices)
│   ├── lab-mechanics/
│   ├── lab-electromagnetism/
│   ├── lab-capacitor/
│   ├── lab-circuit/
│   ├── lab-optics/
│   └── lab-wave/
└── domain/       ← Types, Constants (NO React, NO side effects)
```

---

## 6. PHYSICS ACCURACY (Giáo dục — KHÔNG được sai)

```typescript
const G = 9.81;                    // m/s² — gia tốc trọng trường
const MU_0 = 4e-7 * Math.PI;       // H/m — độ từ thẩm chân không
// T = 2π√(L/g), U = IR, F = qvB·sin(α)
```

- Mọi công thức PHẢI cross-check với SGK Vật Lý Việt Nam
- Error < 5% so với giá trị lý thuyết
- Ghi comment: `// Nguồn: SGK VL12 trang X`

---

## 7. ON-DEMAND SKILLS (Đọc khi cần — không đọc tất cả mỗi lần)

| Tình huống | Skill file |
|-----------|-----------|
| TypeScript / React patterns | `.agent/skills/engineering/typescript-react.md` |
| R3F / Three.js / Physics | `.agent/skills/engineering/r3f-physics.md` |
| Debug & root cause | `.agent/skills/engineering/fix-bugs.md` |
| Plan format & hard gate | `.agent/skills/productivity/plan-before-code.md` |
| Report format | `.agent/skills/productivity/verify-report.md` |
| UI/UX design system | `.agent/skills/ui-ux/design-system.md` |
| Phỏng vấn làm rõ yêu cầu (Grill) | `.agent/skills/productivity/grill-me/SKILL.md` |
| Làm rõ yêu cầu + Tài liệu (ADR) | `.agent/skills/engineering/grill-with-docs/SKILL.md` |
| Triage Issues / Chia nhỏ Task | `.agent/skills/engineering/triage/SKILL.md` |
| Viết Code theo TDD | `.agent/skills/engineering/tdd/SKILL.md` |
| Cải tiến Kiến trúc Code | `.agent/skills/engineering/improve-codebase-architecture/SKILL.md` |

---

## 8. MEMORY & LESSONS

Xem: `.agent/memory.md` — lịch sử bugs quan trọng, đừng lặp lại.

---

*GEMINI.md V1.0 — 2026-05-21 | Physical Lab Project*
