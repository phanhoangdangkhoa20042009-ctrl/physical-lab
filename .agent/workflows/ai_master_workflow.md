# 🤖 AI MASTER WORKFLOW — HỆ THỐNG LÀM VIỆC CHUYÊN NGHIỆP
> **Phiên bản:** V1.0 | **Tạo:** 2026-05-20 | **Dùng cho:** Mọi AI Agent (Claude, GPT, Gemini, Cursor, Cline...)
> **Mục tiêu:** Chuẩn hóa toàn bộ quy trình từ nhận yêu cầu → plan → thực thi → kiểm tra → báo cáo

---

## 🗂️ MỤC LỤC

| Phần | Nội dung |
|------|----------|
| [PHẦN A](#phần-a--tổng-quan-hệ-thống) | Tổng quan hệ thống — Triết lý & Kiến trúc |
| [PHẦN B](#phần-b--quy-trình-7-bước) | Quy trình 7 bước bắt buộc |
| [PHẦN C](#phần-c--viết-plan-chuẩn) | Cách viết PLAN (Implementation Plan) |
| [PHẦN D](#phần-d--viết-task-chuẩn) | Cách viết TASK (Todo Tracking) |
| [PHẦN E](#phần-e--viết-verification-report) | Cách viết Verification Report |
| [PHẦN F](#phần-f--viết-walkthrough) | Cách viết Walkthrough (Session Summary) |
| [PHẦN G](#phần-g--kiểm-tra-tự-động) | Hệ thống kiểm tra tự động |
| [PHẦN H](#phần-h--báo-cáo-cuối-session) | Template báo cáo cuối session |
| [PHẦN I](#phần-i--phân-chia-nhiệm-vụ-parallel) | Phân chia nhiệm vụ song song |
| [PHẦN J](#phần-j--anti-patterns--lỗi-thường-gặp) | Anti-patterns & Lỗi thường gặp |
| [PHẦN K](#phần-k--vòng-lặp-hoàn-chỉnh-ví-dụ-thực-tế) | Ví dụ thực tế end-to-end |

---

## PHẦN A — TỔNG QUAN HỆ THỐNG

### A.1 Triết lý cốt lõi (3 nguồn)

```
┌─────────────────────────────────────────────────────────────┐
│  1. KARPATHY PRINCIPLES       2. MATT POCOCK WORKFLOWS      │
│     "Surgical changes"           "Module thinking"          │
│     "Think before coding"        "Independent agents"       │
│     "Simplicity first"           "Typed contracts"          │
│                                                             │
│  3. CLAUDE CODE BEST PRACTICES                              │
│     "Search before write"        "One change at a time"     │
│     "Todo tracking"              "Error recovery loop"      │
└─────────────────────────────────────────────────────────────┘
```

### A.2 Kiến trúc tài liệu AI

```
.agent/
├── workflows/                    ← WORKFLOW FILES (đọc khi cần)
│   ├── ai_master_workflow.md     ← FILE NÀY — Hướng dẫn tổng thể
│   ├── agent_working_protocol.md ← Quy trình làm việc hàng ngày
│   ├── full_system_check.md      ← Kiểm tra toàn hệ thống
│   └── verify_[tên].md           ← Verify theo feature cụ thể
│
├── skills/                       ← SKILL FILES (chuyên biệt)
│   ├── diagnose/SKILL.md         ← Debug & root cause analysis
│   ├── tdd/SKILL.md              ← Test-driven development
│   └── prototype/SKILL.md        ← Rapid prototyping
│
├── prompts/                      ← PROMPT TEMPLATES
│   ├── prompting-techniques.md   ← Cách viết prompt tốt
│   └── generate-clinerules.md    ← Tái tạo rules khi cần
│
└── current-task.md               ← TODO TRACKING (update mỗi session)

docs/
└── BUG_REGISTRY.md               ← LỊCH SỬ BUG (không bao giờ xóa)

.clinerules                       ← LUẬT CỐT LÕI (đọc đầu tiên)
```

### A.3 Kim tự tháp ưu tiên

```
          ┌─────────────┐
          │  ĐỌC RULES  │  ← .clinerules, BUG_REGISTRY
          └──────┬──────┘
                 │
          ┌──────▼──────┐
          │    PLAN     │  ← Diagnosis Report, Implementation Plan
          └──────┬──────┘
                 │
          ┌──────▼──────┐
          │   CONFIRM   │  ← Hard Gate — Chờ user approve
          └──────┬──────┘
                 │
          ┌──────▼──────┐
          │   EXECUTE   │  ← 1 file → verify → tiếp
          └──────┬──────┘
                 │
          ┌──────▼──────┐
          │   VERIFY    │  ← tsc → build → browser → physics
          └──────┬──────┘
                 │
          ┌──────▼──────┐
          │   REPORT    │  ← Walkthrough + Registry update
          └─────────────┘
```

---

## PHẦN B — QUY TRÌNH 7 BƯỚC

### ⚡ TL;DR — 1 TRANG

```
NHẬN REQUEST
  │
  ▼ BƯỚC 1: ONBOARDING (đọc)
  ├── .clinerules           → Nạp luật hiện hành
  ├── docs/BUG_REGISTRY.md  → Tránh re-fix bug cũ
  ├── .agent/current-task.md→ Biết context session
  └── File liên quan trực tiếp
  │
  ▼ BƯỚC 2: SEARCH (grep)
  ├── Tìm existing implementation
  ├── Tìm pattern tương tự
  └── Tìm API/thư viện sẵn có
  │
  ▼ BƯỚC 3: PLAN (viết)
  ├── Diagnosis Report (bug/fix)
  ├── Implementation Plan (feature)
  └── → Tôi có thể tiến hành không?  ← DỪNG ở đây
  │
  ▼ BƯỚC 4: CONFIRM (chờ)
  └── Chờ user: "có" / "ok" / "làm đi"
  │
  ▼ BƯỚC 5: EXECUTE (làm)
  ├── Update current-task.md (todo)
  ├── 1 file → verify → file tiếp theo
  └── Surgical changes only
  │
  ▼ BƯỚC 6: VERIFY (kiểm tra)
  ├── Level 1: npx tsc --noEmit   ← LUÔN LUÔN
  ├── Level 2: npm run build       ← khi nhiều thay đổi
  ├── Level 3: Static grep check   ← kiểm tra class/pattern
  └── Level 4: Browser visual      ← khi user yêu cầu
  │
  ▼ BƯỚC 7: REPORT (báo cáo)
  ├── Update BUG_REGISTRY
  ├── Update .clinerules §12 (lessons)
  ├── Update current-task.md (done)
  └── Viết Walkthrough
```

---

## PHẦN C — VIẾT PLAN CHUẨN

### C.1 Khi nào cần Plan?

| Tình huống | Loại Plan |
|------------|-----------|
| Fix bug rõ ràng (1-2 file, < 10 dòng) | Diagnosis Report (ngắn) |
| Feature mới hoặc refactor | Implementation Plan (đầy đủ) |
| Thay đổi ảnh hưởng > 3 file | Implementation Plan đầy đủ |
| Yêu cầu mơ hồ chưa rõ scope | Hỏi clarifying questions TRƯỚC |

### C.2 Template Diagnosis Report (Bug Fix)

```markdown
## 📋 DIAGNOSIS REPORT — [Tên Bug / Task]
**Ngày:** YYYY-MM-DD | **Session:** N | **Severity:** 🔴/🟡/🟢

---

### 1. Vấn đề quan sát được
> Mô tả chính xác triệu chứng, evidence cụ thể.
> Ví dụ: "Slider trong PendulumControls.tsx L110-113 dùng
> `accent-cyan-500` thay vì `neon-slider` class của design system."

### 2. Root Cause (có evidence)
| # | File | Line | Root Cause | Severity |
|---|------|------|------------|----------|
| 1 | `src/modules/lab-mechanics/ui/PendulumControls.tsx` | L110-113 | `accent-cyan-500` chưa được nâng cấp lên `neon-slider` | 🟡 |
| 2 | `src/modules/lab-optics/OpticsLab.tsx` | L656 | Tương tự | 🟡 |

### 3. Kế hoạch thực thi
| Task | File | Thay đổi cụ thể | Risk | Verify |
|------|------|-----------------|------|--------|
| T1 | `PendulumControls.tsx` | Thay L110-153: `accent-*` → `neon-slider` | Low | grep |
| T2 | `OpticsLab.tsx` | Thay L656-701: `accent-*` → `neon-slider` | Low | grep |
| T3 | Verify toàn bộ | `grep accent- src/ --include="*.tsx"` → 0 kết quả | None | grep |

### 4. Dependencies & Risk
- T3 phụ thuộc T1, T2
- Không ảnh hưởng logic — chỉ CSS class

### 5. Verify Criteria
- `grep "accent-" src/modules/ --include="*.tsx"` → 0 results
- `grep "neon-slider" src/ --include="*.tsx"` → ≥ 12 files
- TypeScript: không có lỗi mới

→ **Tôi có thể tiến hành không?**
```
*(DỪNG — không làm gì thêm)*

### C.3 Template Implementation Plan (Feature)

```markdown
# IMPLEMENTATION PLAN — [Tên Feature]
**Ngày:** YYYY-MM-DD | **Session:** N
**Mục tiêu:** [Mô tả ngắn gọn mục tiêu]

---

## 1. TÓM TẮT
[2-3 câu mô tả feature, background context, tại sao cần làm]

## 2. PHÂN TÍCH HIỆN TRẠNG
### 2.1 Codebase scan
- **Đã có:** [những gì đã có, tìm qua grep]
- **Thiếu:** [những gì cần thêm]
- **Pattern sẵn có:** [pattern có thể tái sử dụng]

### 2.2 Tác động
- **Files sẽ thay đổi:** [danh sách]
- **Files sẽ tạo mới:** [danh sách]
- **Files KHÔNG thay đổi:** [khẳng định scope rõ ràng]

## 3. THIẾT KẾ KỸ THUẬT
### 3.1 Kiến trúc
[Mô tả kiến trúc, data flow, component tree...]

### 3.2 API / Interface
```typescript
// Interfaces mới hoặc thay đổi
interface NewFeatureProps {
  param1: string;
  param2: number;
}
```

### 3.3 Decisions & Trade-offs
| Quyết định | Lý do | Alternative được bỏ |
|------------|-------|---------------------|
| Dùng Zustand store | Consistency với codebase | useState — quá local |

## 4. PLAN THỰC THI (Ordered)
| # | Task | File | Chi tiết | Estimate | Risk |
|---|------|------|----------|----------|------|
| T1 | [Làm gì] | `path/to/file.tsx` | [Chi tiết cụ thể] | 5 min | Low |
| T2 | [Làm gì] | `path/to/file2.ts` | [Chi tiết cụ thể] | 10 min | Medium |
| T3 | Verify TypeScript | - | `npx tsc --noEmit` | 1 min | None |
| T4 | Static check | - | grep patterns | 1 min | None |

## 5. VERIFY PLAN
### 5.1 Automated Checks
```bash
npx tsc --noEmit                    # 0 errors
grep "neon-slider" src/ -l          # ≥ N files
grep "old-pattern" src/ --include="*.tsx"  # 0 results
```

### 5.2 Manual Checks
- [ ] Visual: [Mô tả cần kiểm tra gì trên UI]
- [ ] Physics: [Kiểm tra công thức nếu liên quan]
- [ ] Regression: [Các bug cũ cần verify không tái phát]

## 6. OPEN QUESTIONS
- [ ] [Câu hỏi cần user trả lời trước khi bắt đầu]

---
→ **Phê duyệt để tiến hành?**
```

---

## PHẦN D — VIẾT TASK CHUẨN

### D.1 File: `.agent/current-task.md`

```markdown
# Current Task — [Tên Task Ngắn]
**Ngày:** YYYY-MM-DD | **Session:** N
**Yêu cầu (nguyên văn):** "[Paste nguyên văn từ user]"
**Scope:** `bug-fix` | `feature` | `refactor` | `analysis` | `verification`
**Priority:** 🔴 Critical | 🟡 High | 🟢 Normal

---

## 📋 ONBOARDING CHECKLIST
- [x] T0a: Đọc `.clinerules`
- [x] T0b: Đọc `docs/BUG_REGISTRY.md`
- [x] T0c: Đọc `current-task.md` (session trước)
- [x] T0d: Đọc files liên quan trực tiếp

## 📝 TODO
- [ ] T1: [Mô tả cụ thể, actionable] — `path/to/file.tsx` L42-80
- [ ] T2: [Mô tả cụ thể, actionable] — `path/to/file2.ts`
- [ ] T3: Verify — `grep "pattern" src/` → 0 results
- [ ] T4: TypeScript check — `npx tsc --noEmit`
- [ ] T5: Ghi BUG_REGISTRY nếu phát hiện bug mới
- [ ] T6: Update .clinerules §12 nếu có lesson mới
- [ ] T7: Viết Walkthrough summary

## ✅ DONE
*(Tick từng item khi hoàn thành)*

## ⏳ IN PROGRESS
- T2: [Đang làm gì]

## ⛔ BLOCKED
- [Item bị block] — **Lý do:** [Tại sao] — **Cần:** [Gì để unblock]

## 📊 PROGRESS
`[████████░░]` 80% — 5/7 tasks done

---
*Cập nhật: [YYYY-MM-DD HH:MM]*
```

### D.2 Quy tắc cập nhật Task

```
Khi BẮT ĐẦU task  → Đánh dấu "⏳ IN PROGRESS"
Khi XONG task      → Tick [x] và move sang "✅ DONE" 
Khi BỊ BLOCK       → Ghi vào "⛔ BLOCKED" với lý do
Khi KẾT THÚC session → Viết phần HANDOFF
```

### D.3 Template Handoff (cuối session)

```markdown
---
## 🤝 SESSION HANDOFF — [Ngày]
**Agent session này:** [Claude Sonnet / GPT-4 / ...]
**Thời gian làm việc:** ~X giờ

### Đã hoàn thành:
- [x] T1: [Mô tả + files đã thay đổi]
- [x] T2: [Mô tả + kết quả verify]

### Chưa hoàn thành:
- [ ] T5: [Lý do chưa làm]

### Context cần biết:
> "BUG-025: gl.forceContextLoss() gây black screen. Đã fix bằng gl.dispose()
>  trong file X. Nếu thấy canvas đen → kiểm tra useWebGLCleanup.ts trước."

### Bước tiếp theo ngay lập tức:
1. [Việc đầu tiên cần làm]
2. [Việc thứ hai]

### Files đã thay đổi trong session này:
- `src/modules/lab-mechanics/ui/PendulumControls.tsx` — neon-slider upgrade
- `src/modules/lab-optics/OpticsLab.tsx` — neon-slider upgrade
```

---

## PHẦN E — VIẾT VERIFICATION REPORT

### E.1 Cấu trúc Verification Report

```markdown
# VERIFICATION REPORT — [Tên Hệ Thống / Feature]
**Ngày chạy:** YYYY-MM-DD HH:MM | **Agent:** [Tên]
**Môi trường:** localhost:XXXX | npm run dev

---

## 1. STATIC ANALYSIS ✅/❌

### 1a. Pattern cũ phải biến mất (expect: 0 results)
| Pattern cần tìm | Kết quả | Status |
|-----------------|---------|--------|
| `accent-cyan-500` trong `<input type="range">` | 0 files | ✅ |
| `bg-white/20 rounded cursor-pointer` trong inputs | 0 files | ✅ |
| `accent-blue-500` trong range inputs | 0 files | ✅ |

### 1b. Pattern mới phải tồn tại (expect: > 0 results)
| Pattern cần tìm | Kết quả | Target | Status |
|-----------------|---------|--------|--------|
| `neon-slider` | 28 files | ≥ 12 files | ✅ |
| `glass-panel` | 9 files | ≥ 5 files | ✅ |
| `.neon-slider` trong `index.css` | 5 định nghĩa | ≥ 1 | ✅ |

### 1c. CSS Design Tokens
| Token | Defined in | Status |
|-------|-----------|--------|
| `.neon-slider` | `index.css` L306 | ✅ |
| `.glass-panel` | `index.css` L280 | ✅ |
| `--color-neon-cyan` | `index.css` | ✅ |

---

## 2. BUILD VERIFICATION

| Check | Command | Result | Status |
|-------|---------|--------|--------|
| TypeScript | `npx tsc --noEmit` | 0 errors | ✅ |
| Production build | `npm run build` | Success | ✅ |
| Lint | `npm run lint` | 0 warnings | ✅ |

---

## 3. RUNTIME CHECK — Per Module

### Module: [Tên Lab]
| # | Test Case | Hành động | Expected | Actual | Status |
|---|-----------|-----------|----------|--------|--------|
| R1 | Slider style | Kéo thanh T | Glow effect cyan | ✅ Đúng | ✅ |
| R2 | LED readout | Quan sát giá trị | Orange glow | ✅ Đúng | ✅ |
| R3 | Glass panel | Inspect HUD | backdrop-blur | ✅ Đúng | ✅ |

---

## 4. PERFORMANCE CHECK

| Metric | Tool | Value | Target | Status |
|--------|------|-------|--------|--------|
| FPS (bình thường) | DevTools | 60fps | ≥ 45fps | ✅ |
| FPS (tải cao) | DevTools | 48fps | ≥ 45fps | ✅ |
| Heap sau switch × 3 | Memory tab | +2MB | < +15% | ✅ |
| Canvas sau switch | Visual | Render đúng | Không đen | ✅ |

---

## 5. PHYSICS CORRECTNESS

| Công thức | Test Case | Expected | Actual | Error% | Status |
|-----------|-----------|----------|--------|--------|--------|
| Archimedes FA=ρVg | ρ=1000,V=0.001,i=50% | 4.905 N | 4.91 N | 0.1% | ✅ |
| Boyle P₁V₁=P₂V₂ | T=const, V₁=5L | P₂=P₁×V₁/V₂ | P₂=... | <5% | ✅ |
| Pendulum T=2π√(L/g) | L=1m | T=2.006s | T=2.01s | 0.2% | ✅ |

---

## 6. REGRESSION TESTS

| Bug ID | Mô tả | Test | Result |
|--------|-------|------|--------|
| BUG-018 | Drei cache phá sau switch | Navigate AirTrack→Atwood | Objects visible ✅ |
| BUG-025 | Black screen sau navigate | Switch 3 labs liên tiếp | Canvas OK ✅ |
| BUG-019 | Field lines không anchor | Bật Faraday field lines | Lines tại cực ✅ |

---

## 7. KẾT QUẢ TỔNG HỢP

```
STATIC ANALYSIS:  ✅ 4/4 checks pass
BUILD:            ✅ 0 errors, 0 warnings  
RUNTIME UI:       ✅ 21/21 test cases pass
PERFORMANCE:      ✅ FPS ≥ 45, Heap stable
PHYSICS:          ✅ Error < 5% all formulas
REGRESSION:       ✅ 0 known bugs reintroduced
```

### Trạng thái cuối:
- **PASS:** 31/31 checks
- **FAIL:** 0
- **STATUS:** ✅ PRODUCTION READY

### Tồn đọng (nếu có):
- [ ] [Item chưa verify được, lý do]
```

---

## PHẦN F — VIẾT WALKTHROUGH

### F.1 Template Walkthrough (Session Summary)

```markdown
# WALKTHROUGH — [Tên Session / Feature]
**Ngày:** YYYY-MM-DD | **Session:** N | **Agent:** [Tên]
**Liên quan:** [Implementation Plan / Task ID]

---

## 1. TÓM TẮT CÔNG VIỆC

### Đã hoàn thành:
- ✅ Nâng cấp 28 sliders từ `accent-*` → `neon-slider` trên 12 file
- ✅ Nâng cấp 9 panels từ hardcoded bg → `glass-panel`
- ✅ Fix BUG-025: `forceContextLoss` gây black screen

### Chưa hoàn thành:
- ❌ Runtime browser verification (không có browser access)
- ❌ `npm run build` (terminal sandbox issue)

### Không làm (ngoài scope):
- Không thay đổi physics logic
- Không thay đổi component structure

---

## 2. THAY ĐỔI CHI TIẾT

### 2.1 Files đã sửa
| File | Thay đổi | Lines |
|------|----------|-------|
| `PendulumControls.tsx` | 13 sliders → neon-slider | L110-153 |
| `AirTrackControls.tsx` | 3 sliders → neon-slider | L114-133 |
| `MechanicsPropertiesPanel.tsx` | 5 sliders + glass-panel | L20-65 |
| `InterferenceLab3D.tsx` | 8 sliders → neon-slider | L474-513 |
| `OpticsLab.tsx` | 7 sliders → neon-slider | L643-701 |
| `AirWedge.tsx` | 1 slider → neon-slider | L148-152 |
| `AirTrackSidebar.tsx` | Slider component → neon-slider | L21 |
| `CapacitorLab.tsx` | 4 sliders → neon-slider | L433-463 |
| `experiments/PendulumLab.tsx` | 2 sliders → neon-slider | L200-212 |

### 2.2 Files KHÔNG thay đổi (xác nhận)
- Tất cả file khác ngoài danh sách trên
- Không thay đổi CSS definition (chỉ usage)

---

## 3. VERIFICATION KẾT QUẢ

### Static Analysis:
```
grep "accent-" src/modules/ --include="*.tsx" → 0 files (✅)
grep "neon-slider" src/ --include="*.tsx"     → 28 occurrences (✅)
grep "glass-panel" src/ --include="*.tsx"     → 9 files (✅)
grep "neon-slider" index.css                  → 5 definitions (✅)
```

### Còn chờ verify (cần user):
- [ ] `npm run build` → 0 errors
- [ ] Browser visual check từng module

---

## 4. BUGS PHÁT HIỆN TRONG SESSION

| Bug ID | Mô tả | Status |
|--------|-------|--------|
| (none) | Không phát hiện bug mới | — |

---

## 5. LESSONS LEARNED

| # | Bài học | Áp dụng vào |
|---|---------|-------------|
| 1 | `AirTrackSidebar.tsx` có reusable `<Slider>` component với dynamic class — cần cập nhật ở component level, không ở từng usage | Khi upgrade design token, scan cả reusable components |
| 2 | `InterferenceLab3D.tsx` dùng inline `style={{ accentColor: laserColor }}` cho wavelength slider — đây là intentional (rainbow track) → giữ style nhưng thêm class `neon-slider` | Luôn đọc context trước khi replace |

---

## 6. BƯỚC TIẾP THEO

1. **Ngay lập tức:** Chạy `npm run build` để verify TypeScript
2. **Sau đó:** Mở browser, test từng module theo checklist trong `verify_absolute_zero_ui.md`
3. **Nếu có lỗi:** Xem BUG_REGISTRY trước, fix theo protocol
4. **Cuối cùng:** Update `current-task.md` mark done

---

## 7. SCREENSHOTS / RECORDINGS
*(Đính kèm nếu có browser access)*

![Before](path/to/before.png)
![After](path/to/after.png)
```

---

## PHẦN G — HỆ THỐNG KIỂM TRA TỰ ĐỘNG

### G.1 Tầng kiểm tra (từ nhanh → toàn diện)

```
TẦNG 1: INSTANT (< 10 giây)
  ├── grep_search: tìm pattern cũ/mới
  └── Không cần build, không cần browser

TẦNG 2: FAST (1-3 phút)
  ├── npx tsc --noEmit        → TypeScript errors
  └── npm run lint             → Code quality

TẦNG 3: BUILD (3-5 phút)
  ├── npm run build            → Production bundle
  └── Bundle size check

TẦNG 4: VISUAL (15-30 phút)
  ├── chrome-devtools-mcp      → Per-module visual check
  └── lighthouse_audit         → Performance score

TẦNG 5: FULL QA (30-60 phút)
  ├── Tất cả tầng 1-4
  ├── Physics correctness
  └── Regression test
```

### G.2 Script Static Analysis (copy-paste dùng ngay)

```bash
# ===== KIỂM TRA CLASS CŨ ĐÃ ĐƯỢC LOẠI BỎ =====
# Nên trả về 0 kết quả

grep -rn "accent-cyan-500\|accent-blue-500\|accent-red-500" \
  src/modules/ --include="*.tsx"

grep -rn "bg-white/20 rounded-lg cursor-pointer" \
  src/modules/ --include="*.tsx"

# ===== KIỂM TRA CLASS MỚI ĐÃ ĐƯỢC ÁP DỤNG =====
# Nên trả về số kết quả mong đợi

grep -rn "neon-slider" src/ --include="*.tsx" | wc -l
grep -rn "glass-panel" src/ --include="*.tsx" | wc -l

# ===== KIỂM TRA CSS DEFINITION =====
grep -n "neon-slider\|glass-panel" index.css

# ===== KIỂM TRA TYPESCRIPT =====
npx tsc --noEmit 2>&1 | tail -5

# ===== KIỂM TRA IMPORTS =====
grep -rn "from '\.\./" src/core/ --include="*.ts"
# → 0 results (core dùng @/ alias)
```

### G.3 Checklist 5 phút (sau mỗi code change)

```markdown
## ⚡ QUICK CHECK (5 phút)

### Static (grep_search):
- [ ] Pattern cũ = 0 results
- [ ] Pattern mới ≥ N results
- [ ] CSS definition tồn tại

### TypeScript:
- [ ] `npx tsc --noEmit` → 0 errors

### Smoke test:
- [ ] App vẫn load ở localhost
- [ ] Không có console errors
- [ ] Feature vừa sửa hoạt động

### Kết quả: ✅ OK / ❌ FIX NEEDED
```

### G.4 Checklist Full QA (trước khi deploy)

```markdown
## 🔬 FULL QA CHECKLIST (30-60 phút)

### Tầng 1 — Static:
- [ ] Tất cả pattern cũ = 0 results
- [ ] Tất cả pattern mới ≥ target
- [ ] CSS tokens được định nghĩa
- [ ] Import paths đúng alias

### Tầng 2 — Build:
- [ ] `npx tsc --noEmit` → 0 errors
- [ ] `npm run build` → success
- [ ] `npm run lint` → 0 warnings
- [ ] Bundle size < target

### Tầng 3 — Runtime per module:
*Với mỗi module trong hệ thống:*
- [ ] Load không có console error
- [ ] Controls hoạt động
- [ ] Visual đúng design system
- [ ] Performance ≥ 45fps

### Tầng 4 — Physics:
- [ ] Công thức 1: [tên] → sai số < X%
- [ ] Công thức 2: [tên] → sai số < X%

### Tầng 5 — Regression:
*Với mỗi BUG đã fix:*
- [ ] BUG-XXX: [mô tả test]
- [ ] BUG-YYY: [mô tả test]

### Kết quả:
- PASS: X/Y
- FAIL: [danh sách]
- STATUS: ✅ READY / ⚠️ NEEDS FIX / 🔴 BLOCKED
```

---

## PHẦN H — BÁO CÁO CUỐI SESSION

### H.1 Format báo cáo chuẩn

```markdown
## 📊 BÁO CÁO SESSION — [Ngày HH:MM]

### ✅ Đã hoàn thành:
1. [Item cụ thể, có file reference]
2. [Item cụ thể, có verify result]
3. [Item cụ thể]

### ⏳ Đang làm dở:
- [Item + % hoàn thành + lý do dừng]

### ❌ Chưa làm (lý do):
- [Item] → Lý do: [Cụ thể]
- [Item] → Lý do: [Cụ thể]

### ⚠️ Lưu ý quan trọng:
- [Risk hoặc side effect cần biết]
- [Known issue chưa fix]

### 🔍 Phát hiện trong quá trình làm:
- [Điều bất ngờ, bug mới, pattern hay]

### 📋 Verify kết quả:
```
grep neon-slider:  28 occurrences ✅
grep accent-*:     0 occurrences  ✅  
tsc --noEmit:      CẦN CHẠY THỦ CÔNG ⚠️
```

### → Bước tiếp theo ngay lập tức:
1. [Việc đầu tiên, cụ thể, có thể làm ngay]
2. [Việc thứ hai]
```

---

## PHẦN I — PHÂN CHIA NHIỆM VỤ SONG SONG

### I.1 Nguyên tắc parallelization

```
CÓ THỂ LÀM SONG SONG (không phụ thuộc nhau):
  ✅ grep_search nhiều file cùng lúc
  ✅ view_file nhiều file cùng lúc
  ✅ Sửa file độc lập nhau

KHÔNG được làm song song:
  ❌ Sửa file A đang phụ thuộc kết quả sửa file B
  ❌ Verify khi chưa hoàn thành sửa
  ❌ Báo cáo trước khi verify
```

### I.2 Template phân chia 5 luồng

```markdown
## 🔀 PHÂN CÔNG SONG SONG — [Tên Task]

### LUỒNG 1 — UI/Visual (ưu tiên cao)
**Phụ trách:** Tất cả file visual, CSS, Design System
**Files:**
- `src/modules/lab-A/ComponentA.tsx`
- `src/modules/lab-B/ComponentB.tsx`
**Verify:** `grep neon-slider` + visual check

### LUỒNG 2 — Core Logic (ưu tiên cao)
**Phụ trách:** Hooks, stores, utilities
**Files:**
- `src/core/hooks/useXxx.ts`
- `src/core/store/xxxStore.ts`
**Verify:** `npx tsc --noEmit`

### LUỒNG 3 — Physics/Math (ưu tiên medium)
**Phụ trách:** Công thức, physics accuracy
**Files:**
- `src/modules/lab-C/physics.ts`
**Verify:** Unit test với giá trị biên

### LUỒNG 4 — Documentation (ưu tiên low)
**Phụ trách:** Docs, comments, README
**Files:**
- `docs/BUG_REGISTRY.md`
- `.clinerules`
**Verify:** Đọc lại

### LUỒNG 5 — Testing/Verification (chạy sau cùng)
**Phụ trách:** Tổng hợp kết quả, viết report
**Sau khi:** Luồng 1-4 đã xong
**Output:** Verification Report đầy đủ

### MERGE PLAN:
1. Luồng 1 + 2 merge trước → verify tsc
2. Luồng 3 merge → verify physics
3. Luồng 4 luôn cuối
4. Luồng 5 sau tất cả
```

### I.3 Dependency Matrix

```
         L1   L2   L3   L4   L5
L1  ──── ✅   🔗   ──   ──   ←
L2  ─────     ✅   ──   ──   ←
L3  ──────────     ✅   ──   ←
L4  ─────────────── ✅   ←
L5  ──────────────────── ✅

✅ = Độc lập
🔗 = Phụ thuộc một phần
← = L5 đợi tất cả xong
```

---

## PHẦN J — ANTI-PATTERNS & LỖI THƯỜNG GẶP

### J.1 Lỗi về Plan

| ❌ Anti-pattern | Hậu quả | ✅ Thay bằng |
|----------------|---------|-------------|
| Viết plan rồi execute ngay cùng message | Mất quyền kiểm soát của user | Plan → "Tiến hành không?" → DỪNG |
| Plan mơ hồ, không có file/line cụ thể | Agent làm sai scope | Bảng: file \| line \| cause \| risk |
| Plan không có verify criteria | Không biết khi nào xong | Luôn có "Done when: ..." |
| Không hỏi clarifying questions khi mơ hồ | Làm sai hoàn toàn | Hỏi trước, làm sau |

### J.2 Lỗi về Execute

| ❌ Anti-pattern | Hậu quả | ✅ Thay bằng |
|----------------|---------|-------------|
| Sửa 5 file cùng lúc | Không biết file nào gây bug | 1 file → verify → tiếp |
| Đọc 50 dòng rồi sửa file 400 dòng | Bỏ sót context | Đọc toàn bộ file trước |
| Refactor code không liên quan | Scope creep | Chỉ sửa đúng scope plan |
| Để `console.log` trong code | Code bẩn | Xóa hết trước khi báo done |
| Viết code mới mà không grep trước | Duplicate code | grep → tìm existing → mới viết |

### J.3 Lỗi về Verify

| ❌ Anti-pattern | Hậu quả | ✅ Thay bằng |
|----------------|---------|-------------|
| Báo "xong" mà không chạy tsc | TypeScript errors ẩn | Luôn tsc trước khi báo done |
| Dùng `@ts-ignore` không giải thích | Technical debt | Giải thích + khi nào remove |
| Verify chỉ 1 test case | Edge case miss | Multiple test cases |
| Không chạy regression test | Bug cũ tái phát | Luôn test BUG_REGISTRY items |

### J.4 Lỗi về Report

| ❌ Anti-pattern | Hậu quả | ✅ Thay bằng |
|----------------|---------|-------------|
| Báo "xong" khi còn việc dở | User bị lừa | Liệt kê rõ DONE / NOT DONE |
| Không ghi BUG_REGISTRY | Bug sẽ tái phát | Ghi ngay khi phát hiện |
| Không update current-task.md | Session sau mất context | Cập nhật cuối mỗi session |
| Xin lỗi dài dòng khi sai | Waste time | Đi thẳng vào root cause + fix |

---

## PHẦN K — VÒNG LẶP HOÀN CHỈNH (VÍ DỤ THỰC TẾ)

### K.1 Ví dụ: Upgrade Design System (đã thực hiện trong dự án này)

**User request:** "Kiểm tra lại đối chiếu với hệ thống bạn tạo, tránh để lại lỗi"

---

**BƯỚC 1: ONBOARDING**
```
→ Đọc .clinerules: nắm tech stack, design system tokens
→ Đọc BUG_REGISTRY: biết BUG-018, BUG-025 nguy hiểm
→ Đọc current-task.md: biết đang ở Phase 4 UI upgrade
→ Đọc verify_absolute_zero_ui.md: biết checklist cần đối chiếu
```

**BƯỚC 2: SEARCH**
```
→ grep "type=\"range\"" src/modules/ → tìm TẤT CẢ sliders
→ Phát hiện 50+ range inputs, chỉ có 25 dùng neon-slider
→ 25+ inputs còn dùng accent-* chưa được nâng cấp!
```

**BƯỚC 3: PLAN** *(message này — báo cáo phát hiện)*
```
→ Liệt kê 8 file còn lỗi: PendulumControls, AirTrackControls,
  MechanicsPropertiesPanel, InterferenceLab3D, OpticsLab,
  AirWedge, AirTrackSidebar, CapacitorLab, experiments/PendulumLab
→ Không cần Diagnosis Report riêng vì đã rõ scope → làm luôn
```

**BƯỚC 4: CONFIRM** *(user: đã có context từ request)*

**BƯỚC 5: EXECUTE**
```
→ Fix AirTrackControls (3 sliders) → verify grep
→ Fix PendulumControls (13 sliders) → verify grep
→ Fix MechanicsPropertiesPanel (5 sliders + glass-panel)
→ Fix InterferenceLab3D (8 sliders) — parallel với OpticsLab
→ Fix OpticsLab (7 sliders) — parallel
→ Fix AirWedge, AirTrackSidebar, CapacitorLab, PendulumLab experiments
```

**BƯỚC 6: VERIFY**
```bash
# Final scan
grep "accent-blue-500|accent-amber-500|..." src/modules/ → 0 results ✅
grep "bg-slate-800 rounded-lg appearance-none" src/modules/ → 0 results ✅
grep "neon-slider" src/ → 28 occurrences ✅
```

**BƯỚC 7: REPORT**
```
✅ Đã làm: 9 files, 35+ sliders nâng cấp
⚠️ Chưa verify: npm build (terminal issue)
→ Bước tiếp: User chạy npm run build để xác nhận
```

---

### K.2 Flowchart tổng thể

```
USER REQUEST
     │
     ▼
┌────────────┐    Không rõ    ┌──────────────┐
│  Rõ ràng?  │ ────────────► │ Hỏi 1-3 câu  │
└─────┬──────┘                └──────┬───────┘
      │ Rõ                           │ Rõ rồi
      ▼                              │
┌────────────┐                       │
│  ONBOARDING│ ◄─────────────────────┘
│  (Đọc 3   │
│   files)  │
└─────┬──────┘
      │
      ▼
┌────────────┐
│   SEARCH   │
│  (grep)    │
└─────┬──────┘
      │
      ▼
┌────────────┐
│    PLAN    │ ──────────────► "Tiến hành không?" ──► STOP
└─────┬──────┘                                         │
      │                                         User approve
      ▼                                               │
┌────────────┐ ◄────────────────────────────────────────┘
│  EXECUTE   │
│ (1→verify  │
│  →next)    │
└─────┬──────┘
      │
      ▼
┌────────────┐    FAIL    ┌──────────────────┐
│   VERIFY   │ ─────────► │ Error Recovery   │
└─────┬──────┘            │ 3 attempts       │
      │ PASS              │ → rollback + ask │
      │                   └──────────────────┘
      ▼
┌────────────┐
│   REPORT   │
│ + REGISTRY │
│ + HANDOFF  │
└────────────┘
```

---

## TỔNG KẾT — CHECKLIST ĐỦ ĐỂ LÀM ĐÚNG

```markdown
## CHECKLIST AI AGENT (dùng trước mỗi task)

### Trước khi làm:
- [ ] Đã đọc .clinerules
- [ ] Đã đọc BUG_REGISTRY (tránh re-fix)
- [ ] Đã grep tìm existing solution
- [ ] Plan đã rõ (file | line | cause | risk)
- [ ] Đã hỏi user và có approve

### Trong khi làm:
- [ ] current-task.md đang được cập nhật
- [ ] 1 file → verify → tiếp theo
- [ ] Không sửa ngoài scope plan
- [ ] Không để TODO chưa implement

### Sau khi làm:
- [ ] tsc → 0 errors
- [ ] grep verify → đúng kết quả
- [ ] BUG_REGISTRY đã cập nhật
- [ ] current-task.md mark done
- [ ] Walkthrough đã viết
- [ ] Báo cáo: ✅ đã làm | ❌ chưa làm | → bước tiếp
```

---

*Tạo bởi: Agent Session 8 — 2026-05-20*
*Dựa trên: Kinh nghiệm thực chiến từ dự án Physical Lab*
*Cập nhật khi có lesson mới từ BUG_REGISTRY*
