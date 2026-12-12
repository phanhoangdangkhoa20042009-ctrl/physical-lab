# AI Memory — Physical Lab Project
# File này ghi lại các lessons quan trọng. AI đọc file này trước khi plan.
# Không xóa entry cũ. Chỉ thêm mới.
# Phiên bản: V1.0 — 2026-05-21

---

## 🧠 LESSONS LEARNED (quan trọng nhất)

| ID | Bài học | Anti-pattern | Fix |
|----|---------|-------------|-----|
| M-001 | `useState` trong RAF loop → stale closure | `useState` trong `useFrame()` | `useStore.getState()` |
| M-002 | `document.getElementById` global = bug magnet | `getElementById` | `useRef<HTMLElement>(null)` |
| M-003 | Geometry args âm không báo lỗi, render sai | `<Cylinder args={[0.01, 0.01, -0.5]}/>` | `Math.max(0.01, value)` |
| M-004 | `scene.traverse + dispose()` phá Drei cache toàn app | `scene.traverse().dispose()` | `gl.dispose()` only |
| M-005 | Field lines không anchor vào poles → render sai | `Math.sin(t)` tổng quát | Dùng `POLE_X` constant |
| M-006 | `gl.forceContextLoss()` khi navigate = giết context vĩnh viễn | khi unmount lab | Chỉ khi app tắt hẳn |
| M-007 | Web Worker tạo ở module-level = global leak | `const worker = new Worker()` ngoài component | `useRef` + `useEffect` cleanup |
| M-008 | R3F mesh chỉ được có 1 geometry child | 2 geometry trong 1 mesh | Tách thành 2 mesh |
| M-009 | Relative imports trong `src/core/` → conflict | `../../hooks/useX` | `@/src/core/hooks/useX` |
| M-010 | ThemeContext path phải exact | import từ path sai | `@/src/app/providers/context/ThemeContext` |
| M-011 | `cursor: none` global + JS crash = user trapped | CSS global cursor:none | Scoped + fallback |
| M-012 | AI viết plan mà không đọc code thực tế → hallucination | Plan từ trí nhớ | grep + view_file trước |
| M-013 | Glass UI panels cần backdropFilter blur, không background đặc | `background:#1a1a26` | `rgba(255,255,255,0.04) + blur(12px)` |
| M-014 | Drei `<Text>` font param yêu cầu URL hợp lệ, không dùng hệ thống | `font="sans-serif"` | Loại bỏ prop font để default |
| M-015 | Self-Healing Fallback cho AI phải đồng bộ cả Text và JSON | Chỉ fallback chat, bỏ qua JSON | Thêm try/catch fallback client |

---

## 📦 PROJECT HISTORY SUMMARY

**Sessions 1-10:** Build Collision Lab, Faraday Lab, DockNav, AnimatedSidebar,
Left Control Panel, TypeScript cleanup, UX/UI design system V4.

**Session 11 (2026-05-21):**
- Xóa hệ thống .agent cũ (quá phức tạp, 590-line .clinerules)
- Tạo hệ thống mới: GEMINI.md (lean) + skills/ (on-demand)
- Đang rebuild UX/UI system với dark sci-fi glassmorphism

---

## 🔮 OPEN ITEMS (cần làm trong session tiếp)

- [ ] Hoàn thiện Phase 3: rebuild src/components/ui/ với shadcn/ui
- [ ] Verify tất cả lab modules sau UI rebuild
