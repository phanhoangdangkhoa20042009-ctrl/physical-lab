# SKILL: Plan Before Code — Hard Gate Protocol
# Đọc file này khi: bắt đầu task mới, viết plan
# Phiên bản: V1.0 — 2026-05-21

---

## The Hard Gate (Luật tuyệt đối)

```
PLAN (message 1)
  → Viết plan có file|line|thay đổi|risk
  → Kết thúc: "→ Tiến hành không?"
  → DỪNG HOÀN TOÀN. Không gọi thêm tool.

EXECUTE (message 2)
  → CHỈ sau khi user nói: "có" / "ok" / "làm đi"
```

**Không có approve = không có tool call nào chạm vào source code.**

---

## Plan Templates

### Bug Fix / Refactor

```markdown
## 📋 PLAN — [Tên task]

### Phân tích (Evidence từ grep/view_file):
| # | File | Line | Vấn đề | Severity |
|---|------|------|--------|----------|
| 1 | `src/...` | L42 | [cụ thể] | 🔴/🟡/🟢 |

### Kế hoạch:
| Task | File | Thay đổi | Risk |
|------|------|----------|------|
| T1 | `file.tsx` | [cụ thể] | Low |
| T-V | Verify | — | `npx tsc --noEmit` |

→ Tiến hành không?
```

### Feature / UI

```markdown
## 📋 PLAN — [Tên feature]

**Tóm tắt:** [2-3 câu]

### Phạm vi thay đổi:
- Files MODIFY: [danh sách + lý do]
- Files NEW: [danh sách]
- Files KHÔNG đổi: [xác nhận]

### Kế hoạch thực thi:
| # | Task | File | Estimate | Risk |
|---|------|------|----------|------|
| T1 | | | | Low |

### Verify:
- [ ] npx tsc --noEmit → 0 errors
- [ ] [Test case cụ thể]

→ Phê duyệt không?
```

---

## Checklist Trước Khi Viết Plan

```
✓ Đã grep_search code liên quan?      → CHƯA → grep ngay
✓ Đã view_file TOÀN BỘ file liên quan? → CHƯA → đọc ngay
✓ Plan có file + line cụ thể?         → CHƯA → thêm vào
✓ Plan có risk assessment?             → CHƯA → thêm vào
```

---

## Anti-Patterns

| ❌ Không được | ✅ Thay bằng |
|-------------|------------|
| Plan + execute trong 1 message | Plan → hỏi → dừng → chờ |
| "Tôi sẽ bắt đầu ngay..." | Im lặng sau câu hỏi xác nhận |
| Plan mơ hồ không có file/line | Bảng: file \| line \| thay đổi |
| Đọc 50 dòng rồi sửa file 400 dòng | view_file toàn bộ |
