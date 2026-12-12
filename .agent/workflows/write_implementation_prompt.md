---
description: Write a professional, deeply-analyzed implementation prompt/plan. Use when user asks to "write a prompt", "viết prompt", "plan this", "lên kế hoạch", or needs a comprehensive analysis before coding.
---

# WRITE IMPLEMENTATION PROMPT — Workflow

> **Mục đích:** Tạo prompt/plan chuyên nghiệp, chi tiết, actionable — KHÔNG phải viết code.
> **Khi nào dùng:** User yêu cầu viết prompt, lên kế hoạch, phân tích trước khi sửa code.
> **Output:** 1 artifact `.md` với đầy đủ phân tích, task breakdown, dependency graph.

---

## NGUYÊN TẮC BẮT BUỘC

1. **Không bao giờ viết prompt sơ sài.** Prompt phải đủ chi tiết để một AI agent khác (không có context) có thể thực thi mà không cần hỏi lại.
2. **Mọi kết luận phải có bằng chứng từ code.** Cite file path + line number. Không được giả định.
3. **Luôn phân tích hậu quả.** Mỗi thay đổi → "cái gì sẽ vỡ?" → "fix kèm gì?"
4. **Task phải nhỏ, có dependency rõ ràng.** Không task nào > 2h estimated work.
5. **Adapt theo loại prompt** — UX redesign ≠ bug fix ≠ feature add ≠ refactor.

---

## PHASE 1: THU THẬP (30% thời gian)

### 1.1 — Đọc Rules & Skills BẮT BUỘC
Trước khi viết bất kỳ dòng nào:
- [ ] Đọc `.clinerules` → Nạp mindset, architecture laws, QA levels
- [ ] Scan `.agent/skills/` → Xác định skills nào áp dụng cho từng task
- [ ] Scan `.agent/workflows/` → Có workflow verification nào liên quan?
- [ ] Đọc `docs/BUG_REGISTRY.md` → Tránh đề xuất fix đã bị revert hoặc đã ghi nhận

### 1.2 — Khảo sát Code Thực Tế
**KHÔNG viết prompt dựa trên trí nhớ.** Phải mở file và đọc.

Checklist tối thiểu:
- [ ] Mở và đọc MỌI file liên quan đến scope yêu cầu
- [ ] Tìm `document.getElementById`, `any` types, `// TODO`, `// HACK` → ghi nhận anti-patterns
- [ ] Grep store defaults (Zustand initial state) → phát hiện auto-play, wrong defaults
- [ ] Check cleanup patterns (`useEffect return`, `dispose()`, `reset()`) → memory leaks
- [ ] Đọc component tree (parent → children) → hiểu data flow

### 1.3 — Chụp Hiện Trạng (Nếu UI/UX)
Nếu prompt liên quan đến UI/UX:
- [ ] Mở browser, navigate đến mỗi module
- [ ] Screenshot hoặc mô tả chi tiết trạng thái hiện tại
- [ ] Ghi nhận: layout dimensions, color values, font sizes, z-index conflicts
- [ ] Test basic interactions: click, drag, resize → ghi nhận bugs

---

## PHASE 2: CHẨN ĐOÁN (30% thời gian)

### 2.1 — Phân Loại Vấn Đề

Mỗi vấn đề phải được phân loại theo template:

```markdown
### BUG-ID: Tên ngắn gọn
| Field         | Value                                          |
|---------------|------------------------------------------------|
| File          | `path/to/file.tsx`                             |
| Line          | L42-55                                         |
| Root Cause    | [Mô tả chính xác tại sao bug xảy ra]          |
| Evidence      | [Code snippet hoặc grep output chứng minh]     |
| Severity      | 🔴 Critical / 🟡 Major / 🟢 Minor             |
| Hậu quả fix   | [Cái gì sẽ vỡ nếu fix bug này?]               |
| Fix kèm       | [Task nào phải làm trước/cùng lúc?]            |
```

### 2.2 — Phân Loại Theo Type

Tùy loại prompt, focus khác nhau:

#### Type A: UX/UI Redesign
- Layout audit: đo viewport %, panel width, z-index layers
- Visual audit: color consistency, typography hierarchy, contrast ratios
- Interaction audit: auto-play state, idle state, animation transitions
- Wireframe sketch: ASCII layout diagram cho BEFORE và AFTER

#### Type B: Bug Fix / Diagnosis
- Áp dụng skill `diagnose`: Reproduce → Hypothesize (3-5) → Instrument → Fix
- Mỗi hypothesis phải **falsifiable**: "Nếu X là nguyên nhân thì Y sẽ xảy ra"
- Chain reaction analysis: fix A → break B → need C

#### Type C: Feature Addition
- Áp dụng skill `tdd`: Define behaviors → Plan test seams → Vertical slices
- Interface design: input/output/side effects
- Integration points: which existing files need modification?

#### Type D: Refactoring / Architecture
- Áp dụng skill `improve-codebase-architecture`: Depth analysis, seam identification
- Deletion test: nếu xóa module này, complexity đi đâu?
- Migration protocol: `.clinerules` §8.1 (Copy → Fix imports → tsc → Delete)

### 2.3 — Hậu Quả Chains
Với MỖI thay đổi đề xuất, trả lời 3 câu hỏi:
1. **Cái gì vỡ?** — Component nào, file nào bị ảnh hưởng?
2. **Vỡ như nào?** — Type error? Runtime crash? Visual regression? Memory leak?
3. **Fix kèm gì?** — Task nào phải thêm vào plan?

---

## PHASE 3: CẤU TRÚC PROMPT (30% thời gian)

### 3.1 — Cấu Trúc Bắt Buộc

Mọi prompt phải có ĐẦY ĐỦ các section sau (thứ tự linh hoạt):

```markdown
# TIÊU ĐỀ: [Tên plan] V[version]
> Nguyên tắc: [1-line philosophy]

## 1. CHẨN ĐOÁN SÂU
   - Bảng vấn đề với file path, line number, root cause, severity
   - Evidence (code snippets)

## 2. TASK BREAKDOWN
   - Phases (nhóm logic)
   - Mỗi task:
     - Skill áp dụng
     - Files + exact changes
     - Code diff (before/after)
     - Verify command/criteria
     - Risk level
     - Hậu quả + dependencies

## 3. DEPENDENCY GRAPH
   - Mermaid diagram hoặc ASCII
   - Critical path highlighted
   - Parallel branches identified

## 4. SKILL & WORKFLOW MAPPING
   - Bảng: Task → Skill/Workflow → Lý do

## 5. RISK MATRIX & ROLLBACK
   - Bảng: Task → Risk → Rollback strategy
   - HIGH risk tasks: mitigation plan

## 6. TỔNG KẾT
   - Metrics: total tasks, files, time estimate, critical path
```

### 3.2 — Code Diff Format

Mỗi task có thay đổi code PHẢI có format:

```markdown
**File:** `path/to/file.tsx`
**Line:** L42

**BEFORE:**
\`\`\`tsx
// exact current code
\`\`\`

**AFTER:**
\`\`\`tsx
// exact proposed code
\`\`\`
```

### 3.3 — Verify Criteria Format

Mỗi task PHẢI có verify:

```markdown
**Verify:**
- Command: `npx tsc --noEmit` → 0 errors
- Browser: Navigate to X → expect Y
- QA Level: §7 Level N (description)
```

---

## PHASE 3.5: TASK BRIEF — HƯỚNG DẪN CHI TIẾT TỪNG TASK ⚠️ BẮT BUỘC

> **Rule V10:** MỌI plan PHẢI kèm TASK BRIEF đầy đủ cho từng task.
> Viết như hướng dẫn cho nhân viên mới — đủ để thực thi mà không cần hỏi lại.
> **Mục tiêu:** Tiết kiệm token, tiết kiệm thời gian, user kiểm soát được từng bước.

### FORMAT BẮT BUỘC CHO MỖI TASK:

```markdown
---
### 🔧 TASK [ID]: [Tên ngắn gọn]
**Loại:** Bug Fix / Feature / Refactor / UI / Cleanup  
**Skill áp dụng:** [`tên-skill`] — [lý do chọn skill này]  
**File:** `path/to/file.tsx`  
**Dòng:** L[X]–L[Y]  
**Thời gian ước tính:** X phút  
**Risk:** Low / Medium / High  

#### 📖 Mô tả vấn đề
[Giải thích CHI TIẾT tại sao task này cần làm.  
Không viết chung chung. Phải có bối cảnh kỹ thuật.]

#### 🗺️ Hướng dẫn thực hiện (Step-by-step)
1. **Bước 1:** [Hành động cụ thể — đọc file gì trước, grep gì]
2. **Bước 2:** [Thay đổi cụ thể — thêm/xóa/sửa dòng nào]
3. **Bước 3:** [Verify ngay — chạy lệnh gì]

#### ✏️ Code thay đổi
**File:** `src/path/file.tsx` — **Dòng:** L42

**BEFORE:**
```tsx
// code cũ cần xóa/thay
```

**AFTER:**
```tsx
// code mới thay vào
```

#### ⚠️ Chú ý khi làm
- [Điều có thể sai nếu không cẩn thận]
- [Anti-pattern cần tránh — tham chiếu BUG-ID nếu có]
- [Dependency: task nào phải xong trước task này]

#### ✅ Tiêu chí hoàn thành (Definition of Done)
- [ ] `npx tsc --noEmit` → 0 errors
- [ ] `grep "[pattern cũ]" src/` → 0 kết quả
- [ ] [Kiểm tra visual/runtime cụ thể]
- [ ] [Test case cụ thể — hành động → kết quả mong đợi]

#### 🔙 Rollback nếu thất bại
[Cách revert về trạng thái trước: file nào, dòng nào phục hồi]

---
```

### VÍ DỤ THỰC TẾ (Template được điền đầy đủ):

```markdown
---
### 🔧 TASK T1: Fix JSX Unterminated OpticsLab
**Loại:** Bug Fix  
**Skill áp dụng:** `diagnose/SKILL.md` — vì cần trace chính xác cây JSX  
**File:** `src/modules/lab-optics/OpticsLab.tsx`  
**Dòng:** L482–L515  
**Thời gian ước tính:** 3 phút  
**Risk:** Low  

#### 📖 Mô tả vấn đề
`<div className="flex-1 relative">` mở tại L482 bao gồm nhầm cả Bottom Dock
(L512) bên trong. Bottom Dock PHẢI là sibling (anh em), không phải con.
Khi thiếu `</div>` đóng flex-1 trước L512, Vite báo lỗi `Unterminated JSX`.

#### 🗺️ Hướng dẫn thực hiện
1. Mở file `src/modules/lab-optics/OpticsLab.tsx`
2. Đọc L480–L520 để hiểu cấu trúc cây DOM
3. Sau dòng kết thúc floating-tools `</div>` (khoảng L505):
   - Thêm 1 dòng `</div>` để đóng `<div className="flex-1 relative">` tại L482
4. Chạy `npx tsc --noEmit` để xác nhận

#### ✏️ Code thay đổi
**File:** `src/modules/lab-optics/OpticsLab.tsx` — **Sau dòng L509**

**BEFORE:**
```tsx
            </div>   {/* close: div absolute hint text */}

            {/* Bottom Dock */}
            <div className="w-full shrink-0 bg-[#0a0f18]...">
```

**AFTER:**
```tsx
            </div>   {/* close: div absolute hint text */}
            </div>   {/* ← THÊM DÒNG NÀY: close <div flex-1 relative> L482 */}

            {/* Bottom Dock */}
            <div className="w-full shrink-0 bg-[#0a0f18]...">
```

#### ⚠️ Chú ý khi làm
- KHÔNG thêm `</div>` ở chỗ sai — đếm từng cặp thẻ
- Dùng `view_file` đọc L480–L730 để đếm cây DOM trước
- Nếu sau khi thêm `</div>` mà Vite vẫn báo lỗi → đọc lại cây

#### ✅ Tiêu chí hoàn thành
- [ ] Vite dev server không còn màn đỏ JSX
- [ ] `npx tsc --noEmit` → 0 errors
- [ ] Mở OpticsLab trong browser → render bình thường

#### 🔙 Rollback nếu thất bại
Xóa dòng `</div>` vừa thêm. File về trạng thái cũ.
---
```

### QUY TẮC VIẾT TASK BRIEF:

| Quy tắc | Chi tiết |
|---------|---------|
| **Không được viết mơ hồ** | ❌ "Fix lỗi UI" → ✅ "Thêm `</div>` sau L509 trong OpticsLab.tsx" |
| **Phải có Before/After** | Mọi thay đổi code phải có code cũ và code mới cạnh nhau |
| **Step-by-step tuyệt đối** | Đủ chi tiết để AI mới không cần context trước đó vẫn làm được |
| **Phải cite BUG ID** | Nếu liên quan đến bug đã biết → ghi `(tránh BUG-018)` |
| **Phải có DoD** | Definition of Done = checklist cụ thể, không phải "xem như xong" |
| **Thời gian thực tế** | Ước tính 3 phút / 15 phút / 1 giờ — để user lên lịch |
| **Risk phải giải thích** | Risk: High → giải thích TẠI SAO high, không chỉ ghi "High" |

---

## PHASE 4: REVIEW & POLISH (10% thời gian)

### 4.1 — Self-Review Checklist
Trước khi submit prompt, kiểm tra:

- [ ] **Completeness:** Mọi file trong scope đều được phân tích?
- [ ] **Evidence:** Mọi kết luận có cite file:line?
- [ ] **Consequences:** Mọi change có "hậu quả" section?
- [ ] **Dependencies:** Task graph có cycle không? Critical path rõ ràng?
- [ ] **Actionable:** AI agent khác đọc prompt này có thực thi được không cần hỏi lại?
- [ ] **Skills mapped:** Mỗi task có đúng skill/workflow?
- [ ] **Verify criteria:** Mỗi task có command/check cụ thể?
- [ ] **Risk assessed:** HIGH risk tasks có rollback plan?

### 4.2 — Anti-Patterns (KHÔNG được phép)
- ❌ "Cải thiện UI" → quá mơ hồ, phải chỉ rõ thay đổi gì, ở đâu
- ❌ "Refactor toàn bộ" → phải breakdown thành tasks ≤2h
- ❌ Cite file mà không đọc → hallucination, vi phạm `.clinerules` §2
- ❌ Bỏ qua hậu quả → fix A làm vỡ B mà không biết
- ❌ Task không có verify → không thể confirm done
- ❌ Task phụ thuộc task khác mà không ghi dependency
- ❌ Dùng "nên", "có thể" → phải rõ ràng "PHẢI", "KHÔNG ĐƯỢC"

---

## EXAMPLES: Adapt Theo Loại Prompt

### Example A: UX/UI Redesign (như prompt V3 ở trên)
- Focus: Layout diagrams (ASCII), visual params (colors, sizes), wireframes
- Tasks: Layout restructure → Component creation → Visual polish → Verification
- Skills: `karpathy-guidelines` (surgical visual changes), `improve-architecture` (layout depth)

### Example B: Bug Fix Campaign
- Focus: Reproduction steps, hypothesis ranking, chain reactions
- Tasks: Reproduce → Minimize → Fix → Regression test (per `diagnose` skill)
- Skills: `diagnose` (primary), `tdd` (regression tests)

### Example C: Feature Addition
- Focus: Interface design, integration points, test behaviors
- Tasks: Design interface → Tracer bullet → Incremental features → Polish
- Skills: `tdd` (vertical slices), `karpathy-guidelines` (simplicity)

### Example D: Architecture Refactor
- Focus: Module depth analysis, seam identification, migration protocol
- Tasks: Explore → Present candidates → Grilling → Execute → Verify
- Skills: `improve-codebase-architecture` (primary), `karpathy-guidelines` (surgical)

---

## QUICK REFERENCE: Skill Selection Matrix

| Tình huống | Skill | Lý do |
|---|---|---|
| Thay đổi 1-5 lines, không side effects | `karpathy-guidelines` | Surgical, minimal |
| Bug có chain reaction, cần reproduce | `diagnose` | Feedback loop → hypothesis → fix |
| Tạo component/module mới | `improve-codebase-architecture` | Deep module design |
| Feature mới cần test | `tdd` | Red-green-refactor |
| Restructure layout/architecture | `improve-codebase-architecture` | Seam analysis |
| Verify sau khi xong | `/full_system_check` workflow | Visual + Physics + Perf |
| Stress test lifecycle | `.clinerules` §7 Level 5 | Memory/WebGL integrity |
