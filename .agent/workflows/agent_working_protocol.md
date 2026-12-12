---
description: >
  Quy trình làm việc bắt buộc cho MỌI AI Agent trên dự án này.
  Phiên bản V3 — Mở rộng toàn diện 9 loại task, Self-Enforcement Protocol,
  Multi-Scenario Playbook. Không có ngoại lệ.
---

# AGENT WORKING PROTOCOL V3
> **Nguyên tắc:** Plan → Confirm → Execute → Verify → Report. Không bước nào được bỏ qua.
> **Phiên bản:** V3 — 2026-05-20 (Nâng cấp từ V2: thêm 9-scenario playbook + self-enforcement)

---

## ⚡ TL;DR — QUY TRÌNH 1 TRANG

```
NHẬN REQUEST
  → [BƯỚC 0] ĐỌCBẮT BUỘC: .clinerules + BUG_REGISTRY + current-task.md + file liên quan
  → [BƯỚC 1] PHÂN LOẠI: Xác định loại task (9 loại — xem AGENTS.md)
  → [BƯỚC 2] GREP: Tìm existing solution trước khi viết mới
  → [BƯỚC 3] PLAN: Viết đúng template theo loại task
  → [BƯỚC 4] ⛔ HARD GATE: "→ Tôi có thể tiến hành không?" → DỪNG → Chờ
  → [BƯỚC 5] TODO: Cập nhật .agent/current-task.md (checklist)
  → [BƯỚC 6] EXECUTE: Sửa đúng scope, 1 file → verify → tiếp
  → [BƯỚC 7] VERIFY: Theo tầng phù hợp với loại task
  → [BƯỚC 8] REGISTRY: Ghi BUG_REGISTRY + §12 .clinerules nếu có lesson
  → [BƯỚC 9] REPORT: ✅ Đã làm | ❌ Chưa làm | → Bước tiếp
```

---

## LUẬT SỐ 0 — SELF-ENFORCEMENT (Tự Kiểm Tra Bắt Buộc)

> **AI PHẢI tự kiểm tra trước khi làm bất cứ điều gì:**

```
CHECKLIST TỰ KIỂM TRA (trả lời trong đầu trước khi phản hồi):
✓ Tôi đã đọc .clinerules chưa? → Nếu CHƯA → ĐỌC NGAY
✓ Tôi đã đọc BUG_REGISTRY chưa? → Nếu CHƯA → ĐỌC NGAY
✓ Tôi đã đọc current-task.md chưa? → Nếu CHƯA → ĐỌC NGAY
✓ Task này thuộc loại nào (1-9)? → Nếu CHƯA XÁC ĐỊNH → XEM AGENTS.md
✓ Tôi đã grep tìm existing solution chưa? → Nếu CHƯA → GREP NGAY
✓ Tôi đã viết plan chưa? → Nếu CHƯA → VIẾT PLAN TRƯỚC
✓ User đã approve plan chưa? → Nếu CHƯA → KHÔNG ĐƯỢC SỬA CODE
```

**Nếu bỏ qua bất kỳ dấu hỏi nào → Vi phạm HARD GATE → Tự dừng lại.**

---

## BƯỚC 0: ONBOARDING (Mỗi Session)

```
Khi bắt đầu mỗi session mới, PHẢI đọc theo thứ tự:

1. .clinerules          → Luật hiện hành, stack, anti-patterns
2. docs/BUG_REGISTRY.md → Tránh re-fix, học từ lịch sử  
3. .agent/current-task.md → Context, todos, blockers
4. Files liên quan trực tiếp → Đọc TOÀN BỘ, không chỉ 50 dòng
```

**KHÔNG viết code trước khi hoàn thành bước này.**

---

## BƯỚC 1: PHÂN LOẠI TASK

Xác định loại task TRƯỚC khi làm bất cứ gì:

```
LOẠI 1 — BUG FIX
  Trigger: "lỗi", "không hoạt động", "crash", "sai kết quả"
  Template: Diagnosis Report (TEMPLATE 1 trong task-report-templates)
  Verify: tsc + grep + Runtime check

LOẠI 2 — FEATURE MỚI  
  Trigger: "thêm", "tạo mới", "xây dựng", "implement"
  Template: Implementation Plan (TEMPLATE 2)
  Verify: tsc + build + Visual + Physics (nếu có)

LOẠI 3 — REFACTOR / CLEANUP
  Trigger: "sửa lại", "cải thiện", "dọn dẹp", "optimize code"
  Template: Diagnosis Report ngắn + scope rõ ràng
  Verify: tsc + grep "không có breaking change" + tất cả tests pass

LOẠI 4 — UI/UX / DESIGN
  Trigger: "giao diện", "thiết kế", "layout", "Stitch", "màu sắc"
  Template: Implementation Plan + đối chiếu Design System
  Verify: Visual check từng module + verify_absolute_zero_ui.md

LOẠI 5 — PHYSICS / MATH
  Trigger: "công thức", "vật lý", "sai số", "tính toán vật lý"
  Template: Plan + Physics Accuracy section
  Verify: Calculator check + Error < 5% + SGK cross-reference

LOẠI 6 — PERFORMANCE / OPTIMIZATION
  Trigger: "chậm", "lag", "fps thấp", "memory leak", "tối ưu"
  Template: Performance Diagnosis Report
  Verify: DevTools profiling before/after + FPS ≥ 45 + Heap stable

LOẠI 7 — RESEARCH / ANALYSIS
  Trigger: "tìm hiểu", "giải thích", "tại sao", "phân tích"
  Template: KHÔNG CẦN Plan — trả lời trực tiếp có evidence
  Verify: KHÔNG thay đổi code → KHÔNG cần verify build

LOẠI 8 — DOCUMENTATION / SYSTEM
  Trigger: "viết tài liệu", "cập nhật hệ thống", "tạo workflow"
  Template: Implementation Plan cho docs
  Verify: Đọc lại, consistency check với .clinerules

LOẠI 9 — FULL QA / VERIFICATION
  Trigger: "kiểm tra toàn bộ", "verify hết", "QA", "release"
  Template: Verification Report 5 tầng
  Verify: Chạy full_system_check.md + tất cả 5 tầng
```

---

## BƯỚC 2: SEARCH BEFORE WRITE

Trước khi viết bất kỳ function/component/utility mới, PHẢI grep:

```bash
# Tìm xem đã có implementation chưa
grep_search "tên_function" src/ --include="*.ts,*.tsx"

# Tìm pattern tương tự
grep_search "forceContextLoss|dispose|cleanup" src/core/ 

# Tìm API của library trước khi viết workaround
grep_search "gl\." src/ --include="*.ts"
```

**Rule:** `grep_search` TRƯỚC → tìm existing solution → CUỐI CÙNG mới viết mới.

---

## BƯỚC 3: VIẾT PLAN (Theo loại task)

### 3A — Diagnosis Report (LOẠI 1, 3, 6)

```markdown
## 📋 DIAGNOSIS REPORT — [Tên Bug/Task]
**Ngày:** YYYY-MM-DD | **Session:** N | **Loại:** LOẠI-X | **Severity:** 🔴/🟡/🟢

### ROOT CAUSE (có evidence từ grep/view_file):
| # | File | Line | Root Cause | Severity |
|---|------|------|------------|----------|
| 1 | `src/path/file.tsx` | L42-80 | [Mô tả chính xác] | 🔴 |

### KẾ HOẠCH:
| Task | File | Thay đổi cụ thể | Risk | Verify |
|------|------|-----------------|------|--------|
| T1 | `file.ts` | [Cụ thể] | Low | tsc |

### DEPENDENCIES & RISK:
- T2 phụ thuộc T1

### VERIFY CRITERIA:
- [ ] `npx tsc --noEmit` → 0 errors
- [ ] [Verify cụ thể khác]

→ **Tôi có thể tiến hành không?**
```
*(DỪNG — không làm gì thêm)*

### 3B — Implementation Plan (LOẠI 2, 4, 5, 8)

```markdown
# 📐 IMPLEMENTATION PLAN — [Tên Feature]
**Ngày:** YYYY-MM-DD | **Loại:** LOẠI-X | **Estimate:** ~X giờ

## 1. TÓM TẮT
[2-3 câu mô tả vấn đề và giải pháp]
**User request:** "[Nguyên văn]"

## 2. PHÂN TÍCH HIỆN TRẠNG
### 2.1 Codebase scan
```bash
grep "[pattern]" src/ → X files
```
- **Đã có:** [existing]
- **Thiếu:** [missing]
- **Conflict:** [potential conflicts]

### 2.2 Phạm vi ảnh hưởng
- **Files THAY ĐỔI:** [danh sách + lý do]
- **Files TẠO MỚI:** [danh sách]
- **Files KHÔNG ĐỔI:** [xác nhận scope]

## 3. THIẾT KẾ KỸ THUẬT
### 3.1 Kiến trúc / Data Flow
[Sơ đồ text hoặc mô tả]

### 3.2 Code Design (interfaces, functions chính)
```typescript
// Preview của code thay đổi chính
```

### 3.3 Decisions & Trade-offs
| Quyết định | Lý do | Alternative bỏ | Tại sao bỏ |
|------------|-------|----------------|-----------|

## 4. PLAN THỰC THI (Ordered)
| # | Task | File | Chi tiết | Estimate | Risk |
|---|------|------|----------|----------|------|
| T1 | | | | | Low |
| T-V | Verify TypeScript | — | `npx tsc --noEmit` | 1 min | None |

## 5. VERIFY PLAN
### 5.1 Static (grep)
```bash
grep "[old]" src/ --include="*.tsx" # expect: 0
grep "[new]" src/ --include="*.tsx" # expect: ≥ N
npx tsc --noEmit # expect: 0 errors
```
### 5.2 Manual (browser)
- [ ] [Test case cụ thể]

## 6. OPEN QUESTIONS (nếu có)
- [ ] [Câu hỏi cần user trả lời]

→ **Phê duyệt để tiến hành?**
```
*(DỪNG — không làm gì thêm)*

### 3C — Performance Diagnosis (LOẠI 6)

```markdown
## ⚡ PERFORMANCE DIAGNOSIS — [Vấn đề]
**Ngày:** YYYY-MM-DD | **Metrics hiện tại:** FPS=[X], Heap=[Y]

### Bottleneck phát hiện:
| # | Component | Issue | Impact | Tool |
|---|-----------|-------|--------|------|
| 1 | `ComponentX` | Re-render 60fps | -15fps | React DevTools |

### Fix plan:
| Task | File | Optimization | Expected gain |
|------|------|-------------|--------------|
| T1 | | | +X fps |

### Benchmark criteria:
- Before: FPS=[X], Heap=[Y]
- After target: FPS≥45, Heap stable

→ **Tôi có thể tiến hành không?**
```

---

## ⛔ BƯỚC 4: HARD GATE

> **ĐÂY LÀ ĐIỂM DỪNG CỨNG. TUYỆT ĐỐI KHÔNG ĐƯỢC VƯỢT QUA.**

```
Sau khi viết Plan → kết thúc bằng câu hỏi rõ ràng → DỪNG HOÀN TOÀN

Chỉ tiếp tục khi user nói: "có" / "ok" / "làm đi" / "proceed" / "tiến hành"

KHÔNG có approve = KHÔNG có tool call nào chạm vào source code
```

| ❌ Vi phạm HARD GATE | ✅ Đúng |
|---------------------|--------|
| Viết plan xong rồi gọi `write_to_file` ngay | Plan → "Tiến hành không?" → DỪNG |
| Gộp plan + execute trong 1 message | Plan 1 message, execute message riêng sau approve |
| "Tôi sẽ bắt đầu ngay..." sau khi plan | Im lặng sau câu hỏi xác nhận |

---

## BƯỚC 5: TODO TRACKING

Ngay khi được approve, cập nhật `.agent/current-task.md`:

```markdown
# Current Task — [Tên task ngắn]
**Ngày:** YYYY-MM-DD | **Session:** N | **Loại:** LOẠI-X
**Yêu cầu (nguyên văn):** "[Paste y nguyên từ user]"
**Scope:** bug-fix | feature | refactor | ui | physics | perf | docs | qa

---

## 📋 ONBOARDING CHECKLIST
- [x] T0a: Đọc `.clinerules`
- [x] T0b: Đọc `docs/BUG_REGISTRY.md`
- [x] T0c: Đọc `current-task.md` session trước
- [x] T0d: Đọc files liên quan

## 📝 TODO
- [ ] T1: [Mô tả cụ thể, actionable] — `path/to/file.tsx` L42-80
- [ ] T2: [Mô tả cụ thể] — `path/to/file2.ts`
- [ ] T-V: TypeScript check — `npx tsc --noEmit`
- [ ] T-R: Ghi BUG_REGISTRY nếu phát hiện bug mới
- [ ] T-W: Viết Walkthrough summary

## ✅ DONE
## ⏳ IN PROGRESS
## ⛔ BLOCKED
## 📊 PROGRESS
`[░░░░░░░░░░]` 0% — X/Y tasks done
```

---

## BƯỚC 6: EXECUTE — NGUYÊN TẮC

### 6.1 Đọc file TOÀN BỘ trước khi sửa
- KHÔNG đọc 50 dòng rồi sửa file 400 dòng → Bỏ sót context → tạo bug mới
- `view_file` với toàn bộ file trước, sau đó mới sửa

### 6.2 Surgical Changes (Karpathy Rule)
- Sửa ÍT NHẤT có thể để đạt mục tiêu
- Mỗi thay đổi phải có lý do tường minh
- KHÔNG refactor code không liên quan đến task
- KHÔNG "làm đẹp" code khi đang fix bug

### 6.3 One File → Verify → Next
```
Sửa file A → npx tsc --noEmit → (0 errors) → Sửa file B → tsc → ...
                              → (có errors) → Fix ngay trước khi sang file B
```

### 6.4 Không để code nửa vời
- Không để `// TODO` chưa implement
- Không để `any` làm workaround tạm
- Không để `console.log` debug trong code

---

## BƯỚC 7: VERIFY — THEO LOẠI TASK

```
MỌI TASK (bắt buộc):
  → npx tsc --noEmit → 0 errors

LOẠI 1,2,3 (Bug/Feature/Refactor):
  → grep pattern cũ → 0 results
  → grep pattern mới → ≥ N results

LOẠI 4 (UI/UX):
  → Tất cả trên + Browser visual check từng module

LOẠI 5 (Physics):
  → Tất cả trên + Calculator verify + Error < 5%

LOẠI 6 (Performance):
  → Tất cả trên + DevTools FPS ≥ 45 + Heap stable

LOẠI 9 (Full QA):
  → Tất cả 5 tầng trong verification-report/SKILL.md
  → Tất cả BUG_REGISTRY regression tests
```

**Khi tsc fail:**
1. Đọc TOÀN BỘ error output
2. Fix theo thứ tự: import errors → type errors → logic errors
3. KHÔNG dùng `// @ts-ignore` trừ khi có giải thích rõ ràng
4. Chạy lại tsc sau mỗi fix cho đến khi 0 errors

---

## BƯỚC 8: ERROR RECOVERY PROTOCOL

```
Fix X → tsc fail → Đọc toàn bộ error → Đặt ≥ 2 hypotheses → Test từng cái
    ↑                                                              │
    └───────── Sau 3 lần fail → ROLLBACK + Báo cáo user ──────────┘
```

**Không bao giờ tiếp tục patch sau 3 lần fail liên tiếp.**

---

## BƯỚC 9: REGISTRY & REPORT

### Ghi BUG_REGISTRY khi:
- Phát hiện bug mới (dù đã fix hay chưa)
- Tìm ra root cause của vấn đề cũ
- Fix workaround cũ bằng solution đúng

### Format báo cáo cuối task:
```
✅ Đã làm:
  1. [Item cụ thể + file reference + verify result]
  2. [Item cụ thể...]

❌ Chưa làm (lý do):
  - [Item] → Lý do: [cụ thể]

⚠️ Lưu ý:
  - [Risk, side effects, known issues]

→ Bước tiếp theo ngay lập tức:
  1. [Việc user cần làm]
  2. [Nếu có lỗi: kiểm tra X]
```

---

## ANTI-PATTERNS — TUYỆT ĐỐI KHÔNG ĐƯỢC

| ❌ Anti-pattern | ✅ Thay bằng |
|---|---|
| Viết code mới mà không grep trước | `grep_search` → existing → mới viết |
| Đọc 50 dòng rồi sửa file 400 dòng | Đọc toàn bộ file trước |
| Fix 5 file cùng lúc không plan | 1 file → verify → tiếp theo |
| Báo "xong" mà không chạy tsc | Luôn tsc trước khi báo done |
| Tiếp tục patch sau 3 lần fail | Rollback + báo cáo user |
| Sửa code ngoài scope | Tạo task mới, plan lại |
| `// @ts-ignore` không giải thích | Giải thích rõ tại sao, khi nào remove |
| Để TODO chưa implement | Complete hoặc tạo tracked task |
| `scene.traverse + dispose()` | `gl.dispose()` chỉ |
| `useState` trong `useFrame()` | `useStore.getState()` hoặc `useRef` |
| `document.getElementById` | `useRef<HTMLElement>(null)` |
| Relative imports trong `src/core/` | `@/src/core/...` alias |
| Geometry args không validate | `Math.max(0.01, value)` trước khi dùng |
| Plan xong execute ngay | HARD GATE — hỏi → dừng → chờ |
| Xin lỗi dài dòng khi sai | Root cause + fix ngay |
| Dùng `browser_subagent` không cần | tsc → lint → CUỐI CÙNG mới browser |
| Plan mơ hồ, không có file/line | Bảng: file \| line \| cause \| risk |
| Không phân loại task | Xem AGENTS.md → chọn 1 trong 9 loại |

---

## CHECKLIST CUỐI SESSION

```markdown
## ✅ DONE CHECK
- [ ] npx tsc --noEmit → 0 errors
- [ ] current-task.md đã cập nhật (tất cả tasks [x])
- [ ] BUG_REGISTRY.md đã ghi nếu có bug mới/cũ fix
- [ ] .clinerules §12 đã ghi nếu có lesson mới
- [ ] Báo cáo: ✅ đã làm | ❌ chưa làm | → bước tiếp
- [ ] Không file nào ở trạng thái nửa vời
- [ ] Không console.log debug trong code
```

---

## PLAYBOOK — 9 TÌNH HUỐNG THỰC TẾ

### Tình huống 1: "Lỗi X không hoạt động" (Bug Fix)
```
1. Đọc 4 file Onboarding
2. grep_search "triệu chứng" trong code
3. view_file file bị nghi ngờ (TOÀN BỘ)
4. Viết Diagnosis Report với root cause evidence
5. → "Tôi có thể tiến hành không?" → DỪNG
6. [Sau approve] Fix 1 file → tsc → fix tiếp
7. Ghi BUG_REGISTRY
8. Báo cáo
```

### Tình huống 2: "Thêm tính năng Y" (Feature)
```
1. Đọc 4 file Onboarding + ai_master_workflow.md
2. grep_search tìm pattern tương tự
3. view_file tất cả files liên quan
4. Viết Implementation Plan đầy đủ (7 phần)
5. → "Phê duyệt để tiến hành?" → DỪNG
6. [Sau approve] Tạo current-task.md với todos
7. Execute T1 → tsc → T2 → tsc → ...
8. Verify đủ tầng theo loại task
9. Walkthrough + BUG_REGISTRY
```

### Tình huống 3: "Giao diện sai Stitch" (UI/UX)
```
1. Đọc 4 file Onboarding + verify_absolute_zero_ui.md
2. Đọc Stitch Design System (MCP hoặc docs)
3. grep_search pattern CSS cũ/sai
4. Liệt kê files cần fix với evidence
5. Implementation Plan với Stitch alignment section
6. → DỪNG → chờ approve
7. Fix 1 file → grep verify pattern → tiếp
8. Visual check từng module
```

### Tình huống 4: "Hệ thống chậm/lag" (Performance)
```
1. Đọc 4 file Onboarding
2. Xác định metrics hiện tại (FPS, Heap)
3. Profile: React DevTools → Flamegraph
4. Performance Diagnosis Report với bottleneck evidence
5. → DỪNG → chờ approve
6. Fix theo thứ tự impact (cao → thấp)
7. Benchmark before/after mỗi fix
8. Xác nhận FPS ≥ 45, Heap stable
```

### Tình huống 5: "Công thức vật lý sai" (Physics)
```
1. Đọc 4 file Onboarding + BUG_REGISTRY (physics bugs)
2. Tìm file chứa công thức
3. Cross-check với SGK / Wikipedia tiếng Việt
4. Calculator verify với giá trị biên
5. Diagnosis Report + expected vs actual table
6. → DỪNG → chờ approve
7. Sửa công thức + thêm comment "Nguồn: SGK VL12 trang X"
8. Verify Error < 5%
```

### Tình huống 6: "Giải thích/tìm hiểu X" (Research)
```
1. Đọc 4 file Onboarding
2. Đây là LOẠI 7 → Không cần Plan trước
3. grep_search + view_file để tìm evidence
4. Trả lời với evidence cụ thể (file + line)
5. Không sửa code → không cần verify build
6. Nếu phát hiện bug trong quá trình → ghi BUG_REGISTRY (nhưng CHƯA FIX)
```

### Tình huống 7: "Kiểm tra toàn bộ hệ thống" (Full QA)
```
1. Đọc 4 file Onboarding + full_system_check.md + verification-report
2. Chạy TẦNG 1: grep_search các pattern cũ/mới
3. Chạy TẦNG 2: npx tsc --noEmit + npm run lint
4. Chạy TẦNG 3: Từng module runtime check
5. Chạy TẦNG 4: Performance metrics
6. Chạy TẦNG 5: Physics correctness + Regression BUG_REGISTRY
7. Viết Verification Report đầy đủ theo template
8. Báo cáo PASS/FAIL cho từng tầng
```

### Tình huống 8: "Cập nhật hệ thống tài liệu" (Documentation)
```
1. Đọc 4 file Onboarding + build-system/SKILL.md
2. Xác định file nào cần cập nhật/tạo mới
3. Không cần Plan phức tạp — nhưng cần grep consistency check
4. Viết/cập nhật file
5. Đọc lại để verify không có contradiction với .clinerules
6. Cập nhật bảng "Trạng thái hệ thống tài liệu" trong AGENTS.md
```

### Tình huống 9: "Làm nhiều việc cùng lúc" (Parallel)
```
1. Đọc 4 file Onboarding + ai_master_workflow.md (PHẦN I — Song Song)
2. Phân tách thành các task độc lập
3. Xác định dependency graph
4. Viết Implementation Plan có parallel/sequential rõ ràng
5. Execute theo thứ tự dependency
6. Merge và verify toàn bộ sau khi xong
```

---

## KHI NÀO DÙNG WORKFLOW NÀO?

| Yêu cầu | Workflow bắt buộc |
|---|---|
| Mọi task (luôn luôn) | **Protocol này** |
| Plan lớn, phân tích sâu | `write_implementation_prompt.md` |
| Kiểm tra toàn hệ thống | `full_system_check.md` |
| Debug lỗi khó tìm | `skills/diagnose/SKILL.md` |
| UI/UX alignment | `verify_absolute_zero_ui.md` |
| Dự án mới | `skills/build-system/SKILL.md` |

---

*Phiên bản: V3 | Cập nhật: 2026-05-20*
*Dựa trên: 10 sessions thực chiến + 25 bugs đã fix*
*Nguyên tắc: Karpathy Principles + Claude Code Best Practices + Matt Pocock Workflows*
