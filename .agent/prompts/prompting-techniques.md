# PROMPTING TECHNIQUES — Cách Viết Prompt Hiệu Quả
# Source: github.com/obviousworks/vibe-coding-ai-rules/docs/best-practices.md — MIT License
# Adapted + extended for Physical Lab workflow

> **Mục đích:** Hướng dẫn USER (và AI) viết prompt/yêu cầu đúng chuẩn để AI hiểu chính xác và không phải đoán mò.

---

## NGUYÊN TẮC VÀ — "CONTEXT IS KING"

| ❌ Mơ hồ | ✅ Cụ thể |
|---|---|
| "Follow best practices" | "Copy error handling từ `src/core/hooks/useWebGLCleanup.ts`" |
| "Write clean code" | "Functions must have explicit return types. Max 50 lines per function." |
| "Fix the bug" | "Field lines trong `FaradayScene3D.tsx` L218-245 không anchor vào poles (`x=±1.4`)" |
| "Cải thiện UI" | "Thêm loading spinner vào nút Submit trong `CircuitWorkbench.tsx` L87" |

**Rule:** Explicit > Implicit. Concrete > Abstract. Examples > Descriptions.

---

## PATTERN 1: FEATURE IMPLEMENTATION (Thêm tính năng mới)

```
Context: "Tôi đang implement [tên feature] trong [file/location]"
Requirements: "Nó phải [hành vi cụ thể 1], [hành vi cụ thể 2]"
Constraints: "Theo pattern từ [file tham khảo]"
Validation: "Phải test được [scenario cụ thể]"
Done When: "Xong khi [kết quả đo được]"
```

**Ví dụ thực tế (Physical Lab):**
```
Context: Tôi đang implement photogate timer trong PulleySystemLab.tsx
Requirements:
- Đo thời gian vật đi qua beam (trigger khi y < -0.5m)
- Hiển thị t1, t2, Δt với độ chính xác 3 chữ số thập phân
- Reset về 0 khi nhấn "Thí nghiệm mới"

Constraints:
- Theo timer pattern từ src/modules/lab-mechanics/PulleySystemLab.tsx L45-80
- Dùng useRef (không useState) cho timer value — xem BUG-012

Validation:
- Thả vật từ y=2m, timer phải ghi nhận đúng thời gian rơi

Done When:
- npx tsc --noEmit → 0 errors
- Vật rơi → timer chạy → hiển thị Δt chính xác
```

---

## PATTERN 2: BUG REPORT (Báo bug để AI fix)

```
Observation: "Tôi thấy: [hành vi thực tế]"
Expected: "Phải là: [hành vi mong đợi]"
Context: "File liên quan: [paths], đã thử: [debugging steps]"
Question: "Tôi nên xem ở đâu tiếp theo?"
```

**Ví dụ thực tế:**
```
Observation: Sau khi navigate từ Máng Đệm Khí sang Máy Atwood, 
             toàn bộ vật thể 3D invisible. Chỉ có grid và light còn hiện.
Expected: Các <Box> và <Sphere> phải render bình thường.
Context:
- File: src/core/hooks/useWebGLCleanup.ts
- Đã thử: reload page → hết. Navigate lại → tái hiện.
Question: Nguyên nhân ở đâu và cách fix?
```

---

## PATTERN 3: REVIEW REQUEST (Yêu cầu AI review code)

```
Before we proceed, review the code you just wrote:

1. Security: Có validate input không? Injection risks?
2. Performance: Có O(n²) không? Re-render không cần thiết?
3. Error Handling: Nếu [edge case] xảy ra thì sao?
4. Testing: Test cases nào cần cover?
5. Compliance: Có tuân theo .clinerules không?

List concerns theo mức độ: Critical / High / Medium / Low
```

---

## PATTERN 4: ITERATIVE (Task lớn, làm từng phase)

```
Implement [feature] theo 3 phase:

Phase 1 (10 min): Core logic
- [Cụ thể thứ 1]
- [Cụ thể thứ 2]  
- Happy path only
- DỪNG và để tôi test

Phase 2 (10 min): Error handling
- Validation
- Edge cases
- Error states
- DỪNG và để tôi test

Phase 3 (5 min): Polish
- Loading states
- Cleanup

Bắt đầu Phase 1 thôi. KHÔNG sang Phase 2 cho đến khi tôi confirm.
```

---

## PATTERN 5: DIAGNOSIS REQUEST (Yêu cầu phân tích sâu)

```
Phân tích [vấn đề] và trả lời:
1. Root cause là gì? (cite file + line number)
2. Tại sao bug này xảy ra? (explain mechanism)
3. Những gì bị ảnh hưởng nếu fix? (chain reaction)
4. Kế hoạch fix gồm mấy bước?
5. Verify như thế nào sau khi fix?

CHƯA sửa code. Chỉ phân tích.
```

---

## TRUST SPECTRUM — Khi Nào Review Kỹ Hơn

```
Cần review ít ←──────────────────────────────────────────────→ Cần review nhiều

Boilerplate    Business Logic    Physics Algorithms    WebGL Memory
  (quick)      (integration       (unit tests +         (manual
               test + review)    math verification)      review)
```

**Physics Lab specific:**
- `g = 9.81`, `T = 2π√(L/g)`: **LUÔN verify bằng tay** với calculator
- WebGL dispose patterns: **LUÔN đọc BUG-018 trước**
- Zustand store mutations: **Medium risk** — check for stale closure (BUG-012)

---

## DEBBUGGING FLOW CHUẨN

```
[Bug reported]
      ↓
Observation → Expected → Context → "What I've tried"
      ↓
AI hypotheses (≥2)
      ↓
Test hypothesis 1 → fail?
      ↓
Test hypothesis 2 → fail?
      ↓
Sau 3 lần fail → DỪNG, báo user, rollback
```

**KHÔNG cho phép:**
- Fix bug bằng cách patch thêm code không hiểu
- Dùng `// @ts-ignore` để "tắt" lỗi TypeScript
- Tiếp tục khi đã fail 3 lần liên tiếp

---

## TOKEN BUDGET — Tối Ưu Context

```
Context allocation (Physical Lab):
├── .clinerules:         ~3,000 tokens (always loaded)
├── BUG_REGISTRY.md:     ~2,000 tokens (load khi debug)
├── File đang edit:      ~1,000 tokens
├── Related files:       ~2,000 tokens
└── Output buffer:       10,000+ tokens
```

**Best practices:**
- Đọc file-scoped trước: `npx tsc --noEmit src/specific/file.ts`
- Không load toàn bộ codebase vào context — chỉ file liên quan
- Tạo session mới khi context quá lớn (>50K tokens)

---

## QUICK REFERENCE — Prompt Templates

### Fix a specific bug:
```
Bug: [mô tả ngắn gọn]
File: `path/to/file.tsx` L[N]
Root cause (nếu biết): [...]
Expected fix: [...]
KHÔNG thêm gì ngoài scope này.
```

### Add a feature:
```
Feature: [tên]
Trong: `path/to/file.tsx`
Pattern theo: `path/to/reference.tsx`
Constraints: [...]
Done when: npx tsc → 0 errors + [behavior]
```

### Analyze before fix:
```
Phân tích [vấn đề] trong [file] L[N]:
- Root cause?
- Chain reaction?  
- Plan fix?
CHƯA sửa code.
```
