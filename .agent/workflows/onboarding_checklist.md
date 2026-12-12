# ONBOARDING CHECKLIST — TRƯỚC KHI LÀM BẤT CỨ GÌ
> **Mục đích:** File nhỏ, đọc nhanh, checklist cứng. AI đọc file này TRƯỚC TIÊN mỗi session.
> **Phiên bản:** V1.0 — 2026-05-20

---

## ⚡ TL;DR — 30 GIÂY ĐỌC

```
NHẬN REQUEST → PHÂN LOẠI → ĐỌC FILE → PLAN → APPROVE → CODE → VERIFY → REPORT
         ↑                      ↑               ↑
    (bảng 9 loại)         (7 file bắt buộc)  (HARD GATE)
```

**KHÔNG LÀM GÌ CHO ĐẾN KHI ĐỌC XONG 7 FILE BÊN DƯỚI.**

---

## 📋 BƯỚC 0: ĐỌC 7 FILE (BẮT BUỘC — KHÔNG BỎ QUA)

| # | File | Tool dùng | Thời gian |
|---|------|-----------|----------|
| 1 | `.clinerules` | `view_file` toàn bộ | ~2 phút |
| 2 | `docs/BUG_REGISTRY.md` | `view_file` (ưu tiên đọc phần cuối — bugs mới nhất) | ~2 phút |
| 3 | `.agent/current-task.md` | `view_file` toàn bộ | ~30 giây |
| 4 | `.agent/workflows/agent_working_protocol.md` | `view_file` L1-60 (TL;DR) | ~1 phút |
| 5 | `.agent/workflows/how_to_write_plan.md` | `view_file` toàn bộ | ~2 phút |
| 6 | **Files CODE liên quan đến task** | `view_file` toàn bộ từng file | ~tùy |
| 7 | **Grep patterns liên quan** | `grep_search` | ~tùy |

> **Lưu ý:** File 6 và 7 là về code thực tế. Không đọc code = Plan là hallucination.

---

## 🗂️ BƯỚC 1: PHÂN LOẠI TASK (9 LOẠI)

Xác định loại task TRƯỚC khi chọn template:

```
Request có "lỗi/crash/sai/không hoạt động"     → LOẠI 1: Bug Fix
Request có "thêm/tạo/implement/xây dựng"       → LOẠI 2: Feature
Request có "sửa lại/dọn dẹp/optimize/refactor" → LOẠI 3: Refactor
Request có "giao diện/UI/thiết kế/Stitch"      → LOẠI 4: UI/UX
Request có "công thức/vật lý/sai số/tính toán" → LOẠI 5: Physics
Request có "chậm/lag/fps/memory/tối ưu"        → LOẠI 6: Performance
Request có "giải thích/phân tích/tại sao"      → LOẠI 7: Research (trả lời thẳng)
Request có "viết tài liệu/cập nhật hệ thống"   → LOẠI 8: Documentation
Request có "kiểm tra toàn bộ/QA/verify"        → LOẠI 9: Full QA
```

---

## 📐 BƯỚC 2: VIẾT PLAN + TASK BRIEF

> **Xem chi tiết:** `.agent/workflows/how_to_write_plan.md`

**Tóm tắt ngắn:**
- Plan phải có Evidence Section (đã đọc gì)
- Plan phải có Diagnosis với file:line:cause
- Plan phải có Task Brief chi tiết cho mỗi task
- Mỗi Task Brief phải có: Skill + Before/After + Steps + DoD + Rollback
- Plan kết thúc bằng HARD GATE: "→ Tôi có thể tiến hành không?"

---

## ⛔ BƯỚC 3: HARD GATE — DỪNG, CHỜ APPROVE

```
VIẾT PLAN XONG → HỎI "→ Tôi có thể tiến hành không?" → DỪNG HOÀN TOÀN

KHÔNG viết thêm gì. KHÔNG call tool. KHÔNG sửa code.
Chờ user reply: "OK" / "có" / "làm đi" / "tiến hành"
```

---

## ✅ BƯỚC 4-9: EXECUTE → VERIFY → REPORT

```
EXECUTE:  1 file → verify → file tiếp theo (không sửa 5 file cùng lúc)
VERIFY:   npx tsc --noEmit → 0 errors (BẮT BUỘC sau mỗi file)
REGISTRY: Ghi BUG_REGISTRY.md nếu phát hiện bug mới
REPORT:   ✅ Đã làm | ❌ Chưa làm | → Bước tiếp
```

---

## 🚨 SELF-ENFORCEMENT — TỰ KIỂM TRA

Trước khi trả lời user bất kỳ thứ gì liên quan đến code/plan:

```
✓ Đã đọc .clinerules TRONG session này?    → CHƯA → ĐỌC NGAY
✓ Đã đọc BUG_REGISTRY?                    → CHƯA → ĐỌC NGAY
✓ Đã đọc current-task.md?                 → CHƯA → ĐỌC NGAY
✓ Đã đọc how_to_write_plan.md?            → CHƯA → ĐỌC NGAY
✓ Task đã phân loại (loại 1-9)?           → CHƯA → PHÂN LOẠI NGAY
✓ Đã grep + view_file code thực tế?       → CHƯA → LÀM NGAY
✓ Plan đã có Task Brief đầy đủ?           → CHƯA → VIẾT THÊM
✓ User đã approve plan?                   → CHƯA → KHÔNG CODE
```
