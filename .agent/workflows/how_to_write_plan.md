# HOW TO WRITE PLAN + TASK BRIEF (Chuẩn V10)
> **Mục đích:** Quy trình BUỘC phải theo khi nhận yêu cầu "viết plan", "lên kế hoạch", "phân tích".
> **Output:** 1 artifact `implementation_plan.md` có ĐẦYĐỦ Plan + Task Brief cho từng task.
> **Phiên bản:** V1.0 — 2026-05-20

---

## ⛔ BƯỚC 0 — ĐỌC FILE HỆ THỐNG TRƯỚC (HARD GATE — KHÔNG BỎ QUA)

> **RULE TUYỆT ĐỐI:** KHÔNG được viết bất kỳ dòng plan nào khi chưa đọc đủ các file dưới đây.

### Danh sách file BẮT BUỘC đọc theo thứ tự:

| Thứ tự | File | Tool | Mục đích |
|--------|------|------|---------|
| 1 | `.clinerules` | `view_file` (toàn bộ) | Nạp laws, anti-patterns, tech stack |
| 2 | `docs/BUG_REGISTRY.md` | `view_file` (toàn bộ) | Tránh re-fix bug cũ |
| 3 | `.agent/current-task.md` | `view_file` (toàn bộ) | Context session hiện tại |
| 4 | `.agent/workflows/agent_working_protocol.md` | `view_file` L1-100 | Quy trình làm việc V3 |
| 5 | **File CODE liên quan** | `view_file` (toàn bộ từng file) | Evidence thực tế |
| 6 | **Grep patterns** | `grep_search` | Tìm existing + scope |

### Checklist tự xác nhận (AI khai báo trong plan):
```
✅ EVIDENCE THU THẬP — [Ngày] [Giờ]
[x] Đã đọc .clinerules V__ — key rules: [liệt kê]
[x] Đã đọc BUG_REGISTRY.md — bugs liên quan: [liệt kê]
[x] Đã đọc current-task.md — context: [tóm tắt 1 câu]
[x] Đã đọc agent_working_protocol.md V3
[x] Files code đã view_file: [danh sách path + line ranges]
[x] Grep đã chạy: [danh sách pattern + kết quả tóm tắt]
```

**Nếu thiếu bất kỳ mục nào → DỪNG → ĐỌC NGAY → tiếp tục**

---

## 📐 BƯỚC 1 — CẤU TRÚC PLAN (TEMPLATE BẮT BUỘC)

Mọi plan phải có ĐỦ 8 section sau. Không được bỏ section nào:

```markdown
# IMPLEMENTATION PLAN — [Tên dự án/Task] V[N]
> Nguyên tắc: [1 câu philosophy]
> Ngày: YYYY-MM-DD | Session: N | Loại task: [1-9]

---

## 0. EVIDENCE THU THẬP
[Checklist đã đọc file hệ thống — bắt buộc]

## 1. CHẨN ĐOÁN SÂU
[Bảng bug/vấn đề có file:line:rootcause:severity]

## 2. SCOPE OF WORK
[Bảng files sẽ thay đổi: MODIFY / NEW / DELETE + lý do]

## 3. THIẾT KẾ KỸ THUẬT
[Data flow, code design, trade-offs]

## 4. PLAN THỰC THI
[Bảng tasks có thứ tự, estimate, risk]

## 5. DEPENDENCY GRAPH
[Mermaid diagram hoặc ASCII]

## 6. RISK MATRIX
[Bảng risk + rollback cho từng task]

## 7. VERIFY PLAN
[Static checks + Runtime tests + Regression]

## 8. TASK BRIEFS — HƯỚNG DẪN CHI TIẾT TỪNG TASK
[Xem Bước 2 bên dưới — BẮT BUỘC]
```

---

## 📋 BƯỚC 2 — TASK BRIEF (BẮT BUỘC CHO MỖI TASK)

> **Lý do:** Tiết kiệm token, AI không phải re-research, user kiểm soát được từng bước.
> Viết như hướng dẫn cho nhân viên mới: đủ chi tiết để làm mà không cần hỏi lại.

### Template Task Brief:

```markdown
---
### 🔧 TASK [ID]: [Tên ngắn — người đọc hiểu ngay không cần context]

| Thuộc tính | Giá trị |
|-----------|---------|
| **Loại** | Bug Fix / Feature / Refactor / UI / Cleanup |
| **Skill** | [`skill-name/SKILL.md`] — [lý do chọn skill này, không chọn skill khác] |
| **File** | `src/path/to/file.tsx` |
| **Dòng** | L[X]–L[Y] |
| **Ước tính** | [X] phút |
| **Risk** | Low / Medium ([lý do]) / High ([lý do cụ thể, tại sao nguy hiểm]) |
| **Phụ thuộc** | Task [X] phải xong trước / Không phụ thuộc |

#### 📖 Mô tả vấn đề kỹ thuật
[Giải thích sâu: bản chất kỹ thuật của vấn đề, KHÔNG viết chung chung.
Phải có: tên hàm/component, dòng code, lý do tại sao đây là bug/cần thay đổi.
Ví dụ: "`<div flex-1>` tại L482 bao bọc nhầm Bottom Dock (L512) bên trong — sai
cấu trúc sibling/child. Thiếu `</div>` đóng flex-1 trước khi Bottom Dock mở."]

#### 🗺️ Hướng dẫn thực hiện (Step-by-step)

**Bước 1 — Đọc trước (BẮT BUỘC):**
- `view_file src/path/file.tsx L[X]-L[Y]` — mục đích: [hiểu cấu trúc gì]
- `grep_search "[pattern]" src/` — mục đích: [xác nhận điều gì]

**Bước 2 — Thực hiện thay đổi:**
- Dùng tool: `replace_file_content` / `multi_replace_file_content`
- Vị trí: dòng L[X] trong file [path]
- Hành động: [thêm/xóa/sửa — mô tả rõ ràng]

**Bước 3 — Verify ngay (KHÔNG skip):**
- Chạy: `npx tsc --noEmit` → kết quả mong đợi: 0 errors
- Kiểm tra: [browser / grep / console]

#### ✏️ Code Diff (BEFORE → AFTER)

**File:** `src/path/file.tsx` | **Dòng:** L[X]

**BEFORE:**
```tsx
// [Dán code CŨ CHÍNH XÁC từ file — không paraphrase]
// [Nếu nhiều dòng: dán toàn bộ đoạn cần thay]
```

**AFTER:**
```tsx
// [Code MỚI CHÍNH XÁC — có comment giải thích chỗ thay đổi]
// [Phải compile được, không có syntax error]
```

**Lý do thay đổi:** [1 câu kỹ thuật giải thích tại sao code mới tốt hơn]

#### ⚠️ Chú ý bắt buộc
- ❌ **TRÁNH:** [Anti-pattern cụ thể — có thể link BUG-ID, ví dụ: "KHÔNG dùng scene.traverse (BUG-018)"]
- ❌ **TRÁNH:** [Lỗi thường gặp khi làm task này]
- ⚠️ **LƯU Ý:** [Side effect có thể xảy ra nếu làm sai]
- 🔗 **PHỤ THUỘC:** [Task nào phải xong trước + lý do kỹ thuật]

#### ✅ Definition of Done (DoD)
- [ ] `npx tsc --noEmit` → **0 errors, 0 warnings**
- [ ] `grep_search "[pattern cũ]" src/` → **0 kết quả** (pattern đã bị xóa)
- [ ] **Browser test:** Mở [URL] → thực hiện [hành động] → thấy [kết quả]
- [ ] **Console test:** Không có error nào liên quan đến [tên component/lỗi]
- [ ] **Regression:** [BUG-ID] không tái xuất hiện (mô tả cách test)

#### 🔙 Rollback Plan (nếu thất bại > 2 lần)
1. Revert bằng: [lệnh replace_file_content cụ thể để khôi phục BEFORE]
2. Report lại user: "Task [ID] thất bại sau 2 lần. Lý do: [X]. Cần hỗ trợ."
3. KHÔNG tiếp tục patch mà không có plan mới

---
```

---

## 🚫 DẤU HIỆU PLAN/TASK BRIEF KHÔNG HỢP LỆ

User có quyền từ chối và yêu cầu làm lại nếu:

| Lỗi | Mô tả |
|-----|-------|
| ❌ Thiếu Evidence Section | Không khai báo đã đọc file hệ thống nào |
| ❌ Root cause chung chung | "Lỗi JSX" thay vì "Thiếu `</div>` đóng L482 trước Bottom Dock L512" |
| ❌ Thiếu Before/After | Task sửa code mà không có code cũ + code mới cụ thể |
| ❌ Step-by-step mơ hồ | "Sửa lại file" thay vì "Dùng `replace_file_content`, dòng L42-45" |
| ❌ DoD chỉ có tsc | Thiếu browser test hoặc grep verify |
| ❌ Risk không giải thích | "Risk: High" mà không có lý do |
| ❌ Không có Rollback | Mỗi task phải có kế hoạch rollback cụ thể |
| ❌ Thiếu Dependency Graph | Plan ≥ 3 tasks mà không có graph |
| ❌ Estimate không có | Phải có ước tính thời gian từng task |

---

## 📊 BẢNG CHỌN SKILL NHANH

| Loại task | Skill ưu tiên | Lý do |
|-----------|--------------|-------|
| Bug crash, lỗi runtime | `diagnose/SKILL.md` | Reproduce → Hypothesis → Fix |
| Thêm component/feature mới | `karpathy-guidelines/SKILL.md` | Minimal, không over-engineer |
| Refactor, dọn dẹp code | `karpathy-guidelines/SKILL.md` | Surgical change, 1 file 1 lần |
| UI/UX, Stitch Design | `verify_absolute_zero_ui.md` | Align với Design System |
| Lỗi physics, công thức | `verification-report/SKILL.md` | Physics accuracy Tầng 5 |
| Performance, lag, FPS | `verification-report/SKILL.md` | Profiling trước/sau |
| Xóa code, delete module | `karpathy-guidelines/SKILL.md` | Deletion test, scope rõ |
| QA toàn hệ thống | `workflows/full_system_check.md` | 5 tầng verify |

---

## ⚡ QUICK REFERENCE — AI tự kiểm tra trước khi submit plan

```
PLAN READY CHECKLIST:
[ ] Có section "Evidence Thu Thập" với ≥ 6 items đã tick?
[ ] Mỗi bug/vấn đề có FILE:LINE:ROOT_CAUSE?
[ ] Mọi task có File + Dòng cụ thể?
[ ] Mọi task có BEFORE/AFTER code diff?
[ ] Mọi task có step-by-step ≥ 3 bước?
[ ] Mọi task có DoD ≥ 3 tiêu chí?
[ ] Mọi task có Rollback plan?
[ ] Có Dependency Graph (mermaid hoặc ASCII)?
[ ] Có Risk Matrix với lý do?
[ ] Kết thúc bằng "→ Tôi có thể tiến hành không?" (HARD GATE)?

NẾU BẤT KỲ MỤC NÀO CHƯA TICK → CHƯA ĐƯỢC SUBMIT PLAN
```
