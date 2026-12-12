# SKILL: Verify & Report
# Đọc file này khi: sau khi thực hiện xong task
# Phiên bản: V1.0 — 2026-05-21

---

## Verify Hierarchy

```bash
# Bắt buộc sau MỌI thay đổi
npx tsc --noEmit

# Khi có nhiều thay đổi
npm run lint

# Chỉ khi user yêu cầu verify production
npm run build
```

---

## Report Format (Cuối mỗi task)

```markdown
✅ Đã làm:
  1. [Item cụ thể + file + verify result]
  2. [Item cụ thể...]

❌ Chưa làm (lý do):
  - [Item] → Lý do: [cụ thể]

⚠️ Lưu ý:
  - [Risk, side effects, known issues]

→ Bước tiếp: [cụ thể, actionable]
```

---

## Checklist Cuối Session

```
- [ ] npx tsc --noEmit → 0 errors
- [ ] .agent/current-task.md đã cập nhật (tasks [x])
- [ ] .agent/memory.md đã ghi nếu phát hiện bug mới
- [ ] Không file nào ở trạng thái nửa vời
- [ ] Không có console.log debug trong code
- [ ] Báo cáo đã gửi theo format trên
```
