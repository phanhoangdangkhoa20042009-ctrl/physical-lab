# SKILL: Fix Bugs — Diagnose → Fix → Verify
# Đọc file này khi: có lỗi, crash, sai kết quả
# Phiên bản: V1.0 — 2026-05-21

---

## Quy Trình Chuẩn

```
1. grep_search triệu chứng trong code
2. view_file TOÀN BỘ file nghi ngờ (không chỉ 50 dòng)
3. Đặt ≥ 2 hypotheses
4. Viết Diagnosis Report (template bên dưới)
5. Hỏi → DỪNG → chờ approve
6. Fix 1 file → tsc → fix tiếp
7. Fail 3 lần → ROLLBACK → báo user
```

---

## Diagnosis Report Template

```markdown
## 📋 DIAGNOSIS — [Tên Bug]

| # | File | Line | Root Cause | Severity |
|---|------|------|------------|----------|
| 1 | `src/path/file.tsx` | L42 | [Mô tả chính xác] | 🔴/🟡/🟢 |

| Task | File | Thay đổi | Risk | Verify |
|------|------|----------|------|--------|
| T1 | `file.tsx` | [Cụ thể] | Low | tsc |

→ Tiến hành không?
```

---

## Error Recovery

```
tsc fail → đọc TOÀN BỘ output → fix theo thứ tự:
  1. Import errors (đường dẫn sai, missing module)
  2. Type errors (wrong types, missing props)
  3. Logic errors (wrong values, missing returns)

Sau mỗi fix → chạy tsc lại → 0 errors mới sang file tiếp

3 lần fail liên tiếp → git diff → rollback → báo user
```

---

## Verify Hierarchy

```bash
npx tsc --noEmit     # LUÔN LUÔN (bắt buộc)
npm run lint         # khi có import changes
npm run build        # chỉ khi cần verify production bundle
```

---

## Known Anti-Patterns (từ Memory)

| Bug | Pattern | Fix |
|-----|---------|-----|
| BUG-012 | `useState` trong `useFrame` | `useStore.getState()` |
| BUG-016 | `document.getElementById` | `useRef<HTMLElement>` |
| BUG-017 | Geometry args âm | `Math.max(0.01, value)` |
| BUG-018 | `scene.traverse + dispose()` | `gl.dispose()` only |
| BUG-019 | Field lines không anchor | Dùng `POLE_X` constant |
| BUG-022 | Duplicate geometry trong mesh | 1 geometry child per mesh |
| BUG-025 | `gl.forceContextLoss()` khi navigate | `gl.dispose()` only |
