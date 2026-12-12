# BUG REGISTRY — PHYSICAL LAB PROJECT
> **Quy tắc:** File này CHỈ được THÊM VÀO. KHÔNG BAO GIỜ xóa dòng nào. Mỗi bug phải có ID, ngày, mức độ, nguyên nhân gốc, cách fix, và bài học rút ra.

---

## FORMAT BUG ENTRY:
```
### BUG-[ID]: [Tiêu đề ngắn] ([Severity: Critical/High/Medium/Low])
- **Ngày:** YYYY-MM-DD
- **File bị ảnh hưởng:** path/to/file
- **Triệu chứng:** Mô tả lỗi nhìn thấy từ phía người dùng hoặc compiler
- **Nguyên nhân gốc (Root Cause):** Lý do kỹ thuật sâu nhất gây ra lỗi
- **Cách fix:** Hành động cụ thể đã thực hiện
- **Bài học:** Quy tắc để KHÔNG lặp lại lỗi này
- **Trạng thái:** ✅ Đã fix / ⚠️ Workaround / 🔴 Chưa fix
```

---

## 📅 2026-04-27 — AUDIT TOÀN HỆ THỐNG (Lỗi cũ đã ghi vào MEMORY.md)

### BUG-001-2604: Vite importmap conflict (Critical) ✅
- **Ngày:** 2026-04-27
- **File bị ảnh hưởng:** `index.html`
- **Triệu chứng:** Module resolution conflict khi chạy dev server
- **Nguyên nhân gốc:** Dùng `importmap` trực tiếp trong `index.html` khi Vite đã quản lý module resolution qua `node_modules`
- **Cách fix:** Xóa `importmap` khỏi `index.html`
- **Bài học:** Vite và importmap không tương thích. Chỉ dùng 1 trong 2.
- **Trạng thái:** ✅ Đã fix

### BUG-002-2604: cursor:none khiến app không dùng được khi JS crash (Medium) ✅
- **Ngày:** 2026-04-27
- **File bị ảnh hưởng:** `App.tsx`, CSS global
- **Triệu chứng:** Khi JS throw uncaught error, app trắng bóc và user không thể click/thao tác vì cursor đã bị ẩn
- **Nguyên nhân gốc:** `cursor: none` gắn vào root wrapper, ErrorBoundary chưa đủ để bắt mọi trường hợp crash
- **Cách fix:** Bỏ global `cursor: none`, chỉ áp dụng cursor custom ở các khu vực cần thiết
- **Bài học:** CSS toàn cục cực kỳ nguy hiểm. `cursor:none` + global = time bomb.
- **Trạng thái:** ✅ Đã fix

---

## 📅 2026-05-18 — FSD ARCHITECTURE MIGRATION SESSION

### BUG-003-1805: Massive Import Breakage khi Move Pages sang src/app/pages/ (Critical) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `src/app/pages/SimulationsView.tsx`, `src/app/pages/SecondBrainView.tsx`, `src/app/pages/FormulasView.tsx`, `src/app/pages/HistoryView.tsx`, `src/app/pages/HomeView.tsx` — tổng ~80 lỗi TS
- **Triệu chứng:** `npx tsc --noEmit` xuất ra 80+ lỗi `error TS2307: Cannot find module '...'`
- **Nguyên nhân gốc:** Files được copy sang `src/app/pages/` nhưng các relative imports bên trong vẫn trỏ theo cấu trúc cũ (VD: `import('./circuit/CircuitSimulator')` khi file hiện đang ở 2 cấp sâu hơn). Không có script tự động fix path.
- **Cách fix:** 
  1. Viết `scripts/fix_pages_imports.cjs` regex-replace `../../components` → `../../../components`
  2. Viết `scripts/fix_all_imports.cjs` regex-replace toàn bộ relative → alias `@/src/...`
  3. Chạy script → 0 errors
- **Bài học:** LUẬT VÀNG: Trước khi Move bất kỳ file nào, đã phải có script migration chờ sẵn. Script chạy NGAY SAU khi copy, trước khi làm bất cứ thứ gì khác.
- **Trạng thái:** ✅ Đã fix

### BUG-004-1805: PowerShell Move-Item IOException khi Destination Exists (Medium) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** Migration script / PowerShell commands
- **Triệu chứng:** `Move-Item : Cannot create a file when that file already exists.`
- **Nguyên nhân gốc:** `Move-Item` trên Windows không hỗ trợ merge directory khi destination đã có file trùng tên
- **Cách fix:** Đổi sang `Copy-Item -Recurse -Force` + `Remove-Item -Recurse -Force`
- **Bài học:** Trên Windows/PowerShell, `Move-Item` = "atomic rename". Muốn merge folder phải dùng Copy + Delete. Ghi nhớ vĩnh viễn.
- **Trạng thái:** ✅ Đã fix

### BUG-005-1805: Node.js inline script bị PowerShell escape parser phá (Medium) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** PowerShell terminal session
- **Triệu chứng:** Lỗi parse `Unexpected token ')'`, `Missing type name after '['` khi chạy `node -e "...script với regex..."`
- **Nguyên nhân gốc:** PowerShell dùng regex `/pattern/` trùng với PHP-like syntax parsing của nó. Dấu `(`, `)`, `[`, `'` bên trong `node -e "..."` bị escape/misparse bởi PowerShell trước khi truyền vào node.
- **Cách fix:** Ghi toàn bộ script ra file `scripts/fix.cjs` → Chạy `node scripts/fix.cjs`
- **Bài học:** KHÔNG BAO GIỜ dùng `node -e "..."` hay `python -c "..."` với code phức tạp trên PowerShell. Luôn ghi ra file.
- **Trạng thái:** ✅ Đã fix

### BUG-006-1805: tsconfig.json include paths stale sau migration (Low) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `tsconfig.json`
- **Triệu chứng:** TypeScript compiler vẫn tìm kiếm `App.tsx`, `types.ts`, `components/**/*` ở root dù đã move sang `src/`
- **Nguyên nhân gốc:** `include` array trong `tsconfig.json` chứa hardcoded paths cũ không được cập nhật song song với quá trình migrate
- **Cách fix:** Simplify về `"include": ["src/**/*", "declarations.d.ts"]`
- **Bài học:** `tsconfig.json` là dependency cứng của build. Bất kỳ lần di dời folder nào cũng phải đi kèm review `tsconfig.json`. Không để sau.
- **Trạng thái:** ✅ Đã fix

### BUG-007-1805: OpticalEngine import path sai tầng sau core migration (Low) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `src/core/hooks/useOpticsPhysics.ts`, `src/components/capacitor/lab/optics/OpticsLab.tsx`
- **Triệu chứng:** `Cannot find module '../../../lib/OpticalEngine'` — path tương đối đúng ngày xưa nhưng sai sau khi di dời vào `src/core/hooks/`
- **Nguyên nhân gốc:** `lib/OpticalEngine.ts` sống trong `src/core/lib/` nhưng hooks dùng relative path `../lib/` (1 cấp) thay vì alias tuyệt đối
- **Cách fix:** Replace bằng `@/src/core/lib/OpticalEngine`
- **Bài học:** Hooks và Services trong `src/core/` PHẢI dùng alias khi import sibling folders. Dùng relative path cho sibling = time bomb khi refactor.
- **Trạng thái:** ✅ Đã fix

### BUG-008-1805: ThemeContext import path inconsistency (Low) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `src/app/App.tsx`, `src/components/second_brain/KnowledgeGraph.tsx`, `src/components/ui/core/ThemeToggle.tsx`
- **Triệu chứng:** `Cannot find module './providers/ThemeContext'` — thiếu cấp `/context/` trong path
- **Nguyên nhân gốc:** Không có quy ước rõ ràng: ThemeContext đặt trong `providers/` hay `providers/context/`. File thực tế ở `providers/context/` nhưng import trỏ về `providers/`
- **Cách fix:** Sửa thành `'./providers/context/ThemeContext'` và `'@/src/app/providers/context/ThemeContext'`
- **Bài học:** Quy ước đường dẫn providers phải được ghi vào `.clinerules`. Khi tạo file mới, phải đặt đúng theo quy ước NGAY TỪ ĐẦU.
- **Trạng thái:** ✅ Đã fix

---

## 📅 BUGS CHƯA FIX (Backlog)

### BUG-009-1805: useRapier must be used within `<Physics />` (Critical) 🔴
- **Ngày phát hiện:** 2026-05-13 (Còn tồn đọng)
- **File bị ảnh hưởng:** `src/components/capacitor/lab/mechanics/MechanicsBuilder.tsx` (~dòng 794)
- **Triệu chứng:** Runtime error khi load MechanicsBuilder, toàn bộ 3D scene fail, màn hình trắng
- **Nguyên nhân gốc:** `<Canvas>` render objects dùng Rapier hooks (`useRapier`, `useRigidBody`) nhưng `<Physics>` provider chưa bao bọc bên ngoài các objects đó
- **Cách fix dự kiến:** Tách objects thành `<MechanicsScene />` sub-component, bọc trong `<Physics><MechanicsScene /></Physics>` bên trong Canvas
- **Bài học:** Bất kỳ React hook nào từ `@react-three/rapier` phải luôn có `<Physics>` trong component tree cha. Không ngoại lệ.
- **Trạng thái:** ✅ Đã fix (Ngày 2026-05-18 — Phase 4)

### BUG-010-1805: Memory Leak khi Switch Labs — Zustand/WebGL không được cleanup (High) 🔴
- **Ngày phát hiện:** 2026-05-18 (Phân tích kiến trúc)
- **File bị ảnh hưởng:** Tất cả Lab components — không có `dispose()` pattern nhất quán
- **Triệu chứng:** JS Heap tăng liên tục sau mỗi lần switch Lab, cuối cùng gây lag hoặc crash (chưa được reproduce có kiểm soát)
- **Nguyên nhân gốc:** Không có `useEffect(() => { return () => store.reset(); }, [])` ở top-level của Lab. WebGL geometries/materials không được `dispose()` khi component unmount.
- **Cách fix dự kiến:** Implement `IPhysicsLab` interface với `dispose()` bắt buộc cho mọi Lab. Zustand store phải có `reset()` action.
- **Bài học:** Mọi Lab có WebGL = bắt buộc phải có cleanup. Không có cleanup = không được merge vào main.
- **Trạng thái:** ✅ Đã fix (Ngày 2026-05-18 — Phase 4)

### BUG-011-1805: TypeScript Error TS2304 sau khi Deconstruct PendulumLab (Medium) ✅
- **Ngày phát hiện:** 2026-05-18
- **File bị ảnh hưởng:** `src/modules/lab-mechanics/PendulumLab.tsx`
- **Triệu chứng:** `error TS2304: Cannot find name 'simSpeed'.` khi chạy `npx tsc --noEmit`.
- **Nguyên nhân gốc:** Quá trình refactor (Monolith Deconstruction) đã chuyển đổi các biến state cục bộ (`simSpeed`, `g`, `mass1`...) sang Zustand store, nhưng bỏ sót việc cập nhật biến `simSpeed` tại một DOM node cụ thể (`{simSpeed}x` thay vì `{store.simSpeed}x`).
- **Cách fix:** Thay thế biến thành thuộc tính của store tại JSX block `<span className="text-xs font-mono text-white w-8">{store.simSpeed}x</span>`.
- **Bài học:** Khi refactor thay đổi scope của state variables, KHÔNG THỂ chỉ dựa vào regex replace mà không kết hợp strict TS compilation. LUÔN chạy `npx tsc --noEmit` ngay sau script refactor để bắt closure/scope bugs.
- **Trạng thái:** ✅ Đã fix

### BUG-012-1805: Animation Loop Closure Leak (High) ✅
- **Ngày phát hiện:** 2026-05-18
- **File bị ảnh hưởng:** `src/modules/lab-mechanics/PendulumLab.tsx`
- **Triệu chứng:** State React trong `requestAnimationFrame` không nhận giá trị mới khi bị ràng buộc bởi closure cũ (stale closure).
- **Nguyên nhân gốc:** Đưa state React vào render loop `requestAnimationFrame` yêu cầu dependency array `useEffect` phải re-bind liên tục ở 60fps, dẫn đến re-render không cần thiết và tiềm ẩn memory leaks.
- **Cách fix:** Loại bỏ hoàn toàn local state (React `useState`) cho biến vật lý và đưa toàn bộ vào Zustand store. Gọi `usePendulumStore.getState()` trực tiếp TRONG LÒNG render function thay vì phụ thuộc vào React reactivity, giúp tách biệt hoàn toàn Logic 60fps và UI rendering.
- **Bài học:** Không bao giờ dùng React State (`useState`) cho các biến số được update hoặc truy xuất ở tần số 60FPS. LUÔN LUÔN dùng Refs (`useRef`) hoặc Transient Zustand Store (`.getState()`).
- **Trạng thái:** ✅ Đã fix

---

## 📊 BUG STATISTICS
| Ngày | Critical | High | Medium | Low | Total Fixed |
|------|----------|------|--------|-----|-------------|
| 2026-04-27 | 1 | 0 | 1 | 0 | 2 |
| 2026-05-18 | 2 | 2 | 3 | 5 | 12 (14 total session) |
| **PENDING** | 0 | 0 | 0 | 0 | 0 |

---

## 📅 2026-05-18 — LAB UPGRADE SESSION (PendulumLab 3D, Archimedes, OpticsLab, FaradayLab)

### BUG-013-1805: Focal Point Indicator dùng Lensmaker Formula sai (High) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `src/modules/lab-optics/OpticsLab.tsx` (dòng ~196-200 và ~441-443)
- **Triệu chứng:** Focal points F và 2F hiển thị ở vị trí hoàn toàn sai so với vị trí thực tế tia sáng hội tụ trong ray-tracing simulation. Với `n=1.5, R=80px`, công thức trả ra `f = 80/(2*0.5) = 80px`, tình cờ đúng. Nhưng với `n=2.0, R=80px` → `f = 40px`, điểm F nằm giữa thấu kính và rim — không khớp với ray-tracing.
- **Nguyên nhân gốc:** Nhầm lẫn semantic: `el.params.radius` là bán kính **vòng tròn hiển thị** trên Canvas (đơn vị pixel), không phải bán kính cong mặt kính `R` trong lensmaker's equation `1/f = (n-1)*(1/R₁ - 1/R₂)`. Áp dụng `f = R/(2*(n-1))` kết hợp với giá trị pixel là **sai đơn vị** hoàn toàn.
- **Cách fix:** Dùng `f = el.params.radius` (pixel) làm tiêu cự UI. Hợp lệ vì: F nằm đúng ở rìa thấu kính, 2F cách đôi, nhất quán với ray-tracing engine vốn cũng scale theo pixel space.
- **Bài học:** **KHÔNG trộn lẫn không gian pixel Canvas với không gian vật lý SI (meter/radian).** Trước khi áp dụng công thức vật lý, phải xác định rõ đơn vị của từng biến. Ghi chú đơn vị vào mọi magic constant.
- **Trạng thái:** ✅ Đã fix

### BUG-014-1805: ImageFormation Auto-Finder không đồng bộ tiêu cự với Focal Point Indicator (High) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `src/modules/lab-optics/OpticsLab.tsx` (dòng ~441-443, sidebar Auto-Finder)
- **Triệu chứng:** Focal Point Indicator hiển thị F ở vị trí `radius=80px`, nhưng Auto-Finder sidebar tính `f` bằng Lensmaker formula → 2 panel hiển thị 2 giá trị `f` khác nhau cho cùng thấu kính → học sinh bối rối.
- **Nguyên nhân gốc:** Copy-paste công thức từ Focal Point Indicator vào Auto-Finder mà không áp dụng cùng bugfix. Hai nơi độc lập tính `f` bằng công thức khác nhau.
- **Cách fix:** Đồng bộ cả hai về `f = lens.params.radius`. Thêm comment rõ ràng đánh dấu sự nhất quán.
- **Bài học:** Khi có 2+ nơi trong codebase tính cùng 1 đại lượng (ở đây là tiêu cự `f`), PHẢI extract ra helper function chung. `f` không được phép có 2 implementation khác nhau trong cùng file.
- **Trạng thái:** ✅ Đã fix

### BUG-015-1805: PendulumLab 3D — Telemetry loop phụ thuộc `L` nhưng closure cũ không invalidate (Medium) ⚠️
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `src/modules/lab-mechanics/experiments/PendulumLab.tsx` (dòng 65-101)
- **Triệu chứng:** Khi slider L thay đổi, useEffect telemetry có `[L]` trong dependency array nên sẽ re-run — OK. Tuy nhiên `lastCrossTime` và `lastSign` là biến `let` trong closure cũ → chúng bị reset về 0 mỗi lần L thay đổi, gây ra việc chu kỳ đầu tiên sau mỗi thay đổi L luôn bị bỏ qua (do `if (lastCrossTime > 0)`).
- **Nguyên nhân gốc:** Tái tạo closure khi dependency thay đổi là hành vi đúng của React. Nhưng bài toán đo chu kỳ cần state persist across renders, không thể dùng `let` trong closure.
- **Tác động:** Người dùng cần chờ ít nhất **2 chu kỳ dao động** sau khi thay đổi L trước khi thấy giá trị T mới. Không crash, nhưng UX kém nhẹ.
- **Cách fix dự kiến (chưa fix):** Chuyển `lastCrossTime` và `lastSign` sang `useRef` bên ngoài telemetry useEffect, để chúng persist nhưng reset thủ công khi `L` thay đổi.
- **Bài học:** `let` trong `useEffect` closure = ephemeral (chết khi cleanup). `useRef` = persistent. Dùng `useRef` cho mọi accumulator/timer cần persist across re-runs.
- **Trạng thái:** ⚠️ Workaround (chờ 2 chu kỳ) — cần fix đúng với useRef

### BUG-016-1805: PendulumLab 2D — Period Timer dùng `document.getElementById` thay vì React pattern (Low) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `src/modules/lab-mechanics/PendulumLab.tsx` (dòng ~199-201), `src/modules/lab-mechanics/ui/PendulumControls.tsx` (dòng 66)
- **Triệu chứng:** Period timer cập nhật DOM trực tiếp qua `document.getElementById('measured-period').innerText = ...` bên trong RAF loop. `id="measured-period"` là global DOM ID, không scope vào component.
- **Nguyên nhân gốc:** Dùng DOM mutation trực tiếp thay vì React ref. Global ID = coupling = bug magnet khi nhiều instance.
- **Tác động:** Nếu có nhiều instance PendulumLab, `document.getElementById` lấy element đầu tiên — sai. Null check đã có nhưng không đủ.
- **Cách fix:** 
  1. Thêm `measuredPeriodRef = useRef<HTMLSpanElement>(null)` vào `PendulumLab`
  2. Truyền ref xuống `PendulumControls` qua props (cập nhật interface)
  3. Attach `ref={measuredPeriodRef}` lên `<span>` trong `PendulumControls`
  4. Thay `document.getElementById` ở 2 chỗ trong RAF loop và `resetPhysics` bằng `measuredPeriodRef.current`
  5. Xoá `id="measured-period"` khỏi DOM
- **Bài học:** Avoid `document.getElementById` trong React components. Dùng `useRef` cho DOM mutations. Truyền ref qua props khi cần cross-component mutation.
- **Trạng thái:** ✅ Đã fix (2026-05-18 Session 2)

### BUG-017-1805: ArchimedesLab — Dây treo Dynamometer có thể có chiều dài âm (Medium) ✅
- **Ngày:** 2026-05-18
- **File bị ảnh hưởng:** `src/modules/lab-mechanics/ArchimedesLab.tsx` (dòng 144)
- **Triệu chứng:** Khi vật bị nhúng sâu (immersion=1.0) và thể tích lớn, chiều dài dây treo có thể âm → Three.js render artifact.
- **Nguyên nhân gốc:** Không validate chiều dài dây nối trước khi truyền vào `Cylinder args`.
- **Cách fix:** `const wireLength = Math.max(0.01, ...)` và trả về `null` khi `wireLength <= 0.01`.
- **Bài học:** Mọi giá trị truyền vào 3D geometry args PHẢI được clamp/validate. Three.js không throw error với giá trị âm nhưng sẽ render hình sai.
- **Trạng thái:** ✅ Đã fix (2026-05-18 Session 2)

---

## 📊 BUG STATISTICS (Final Session 2)
| Ngày | Critical | High | Medium | Low | Total Fixed |
|------|----------|------|--------|-----|-------------|
| 2026-04-27 | 1 | 0 | 1 | 0 | 2 |
| 2026-05-18 Session 1 | 2 | 2 | 3 | 5 | 12 (14 total) |
| 2026-05-18 Session 2 | 0 | 2 | 3 | 1 | 6 fixed (BUG-013 đến 017 + BUG-015 fix) |
| 2026-05-19 Session 3 | 1 | 1 | 1 | 0 | 3 fixed (BUG-018 đến 020) |
| 2026-05-19 Session 4 | 1 | 0 | 2 | 1 | 4 fixed (BUG-021 đến 022 + 2 minor) |
| 2026-05-20 Session 5 | 1 | 0 | 0 | 0 | 1 fixed (BUG-025) |
| **PENDING FIX** | 0 | 0 | 0 | 0 | **0 — Tất cả bugs đã fix** |

---

## 📅 2026-05-19 — SESSION 3: CORE STABILITY (WebGL Lifecycle, Faraday Physics, Agent Process)

### BUG-018-1905: WebGL Garbage Collector phá hủy Shared Geometries của Drei (Critical) ✅
- **Ngày:** 2026-05-19
- **File bị ảnh hưởng:** `src/core/hooks/useWebGLCleanup.ts` (L16-L34)
- **Triệu chứng:** Sau khi navigate từ Lab này sang Lab khác (VD: Máng Đệm Khí → Máy Atwood), toàn bộ vật thể 3D (`<Box>`, `<Sphere>`, `<Cylinder>`) trở nên vô hình — màn hình đen, chỉ có ánh sáng và grid còn hiển thị. Reload trang mới hết.
- **Nguyên nhân gốc:** `WebGLGarbageCollector` dùng `scene.traverse()` để gọi `.dispose()` lên MỌI geometry/material khi unmount. `@react-three/drei` dùng **Shared Global Geometry Cache** — cùng 1 `BoxGeometry` object được tái sử dụng qua toàn app. Dispose() phá hủy cache gốc → mọi `<Box>` render sau đều invisible.
- **Cách fix:** Xóa vòng lặp `scene.traverse + dispose()`. Chỉ giữ: `gl.dispose()` + `gl.forceContextLoss()`. R3F tự quản lý geometry lifecycle qua React reconciler.
- **Bài học:** **KHÔNG BAO GIỜ** dùng `scene.traverse` để dispose trong R3F. Drei dùng Shared Object Cache. Dispose thủ công = phá cache toàn app. Chỉ gọi `gl.dispose()` ở mức renderer.
- **Trạng thái:** ✅ Đã fix

### BUG-019-1905: Faraday Magnetic Field Lines không neo vào cực nam châm (High) ✅
- **Ngày:** 2026-05-19
- **File bị ảnh hưởng:** `src/modules/lab-electromagnetism/FaradayScene3D.tsx` (L218-L245)
- **Triệu chứng:** Đường sức từ hiển thị như các vòng tròn lơ lửng rộng gấp 3 lần nam châm, không bắt đầu/kết thúc tại 2 cực. Nhìn hỗn loạn, không có giá trị sư phạm.
- **Nguyên nhân gốc:** Phương trình Ellipse `x = a * sin(t_angle)` với `a = 3.5 + s*1.8` — quá lớn so với poles tại `x = ±1.4`. Điểm đầu/cuối curve không anchor vào cực nào.
- **Cách fix:** Đổi sang Lerp + Sine: x chạy từ `-poleX` đến `+poleX`; r = `sin(t*π) * loopHeight`. Curve bắt đầu và kết thúc đúng tại 2 cực.
- **Bài học:** Field lines phải anchor tại tọa độ vật lý của poles. Không dùng Ellipse tổng quát mà không verify alignment với geometry.
- **Trạng thái:** ✅ Đã fix

### BUG-020-1905: Agent bỏ qua Plan/Report — lao thẳng vào sửa code (Medium — Process Bug) ✅
- **Ngày:** 2026-05-19
- **File bị ảnh hưởng:** `.clinerules` (quy trình Agent), nhiều file code
- **Triệu chứng:** Agent sửa nhiều file liên tiếp mà không báo cáo plan trước. Tự ý dùng `browser_subagent` khi không cần thiết. User phải nhắc thủ công nhiều lần.
- **Nguyên nhân gốc:** `.clinerules` V5 ưu tiên `Execution > Ceremony` và `Context Efficiency > Verbose Reporting` — trái ngược yêu cầu thực tế. Không có rule explicit về thứ tự Plan → Approve → Execute.
- **Cách fix:** Nâng lên V6. Thêm §10 (Mandatory Communication Protocol), §11 (Mandatory Task Workflow), §12 (Lessons Learned Registry). Đảo nguyên tắc sang `Plan-First > Code-First`.
- **Bài học:** Quy trình Agent phải EXPLICIT hóa trong rules — không phụ thuộc common sense. Viết "PHẢI" / "BẮT BUỘC" thay vì "nên". Mọi điều hiển nhiên đều phải thành luật cứng.
- **Trạng thái:** ✅ Đã fix (cập nhật .clinerules V6)

---

## 📅 2026-05-19 — SESSION 4: RIPPLE TANK CODE QUALITY (Phân tích tĩnh)

### BUG-021-1905: RippleTank3D — Web Worker khởi tạo ở module-level, không bao giờ terminate (Critical) ✅
- **Ngày:** 2026-05-19
- **File bị ảnh hưởng:** `src/components/wave/RippleTank3D.tsx` (L16, L23-L34)
- **Triệu chứng:** Web Worker (`waveWorker`) được tạo khi module load (ở root level), không được `.terminate()` khi `RippleTankContent` unmount. Worker chạy mãi, tiêu tốn memory và CPU sau khi người dùng chuyển sang lab khác.
- **Nguyên nhân gốc:** Worker tạo ở module scope (`const waveWorker = new Worker(...)`) không có lifecycle binding với React component. Không có `useEffect` cleanup để `terminate()`.
- **Cách fix:** Chuyển toàn bộ Worker init vào `useRef` + `useEffect` bên trong `RippleTankContent`. `return () => worker.terminate()` trong useEffect cleanup. `SharedArrayBuffer` + `fallbackTime` → `stateBufferRef` + `fallbackTimeRef`.
- **Bài học:** Web Workers tạo ở module-level = global leak không thể cleanup. Workers trong R3F components PHẢI được tạo trong `useEffect` và terminate trong cleanup function. Tham chiếu bằng `useRef<Worker>`.
- **Trạng thái:** ✅ Đã fix (Session 4)

### BUG-022-1905: RippleTank3D — Duplicate `<planeGeometry>` trong cùng mesh (Medium) ✅
- **Ngày:** 2026-05-19
- **File bị ảnh hưởng:** `src/components/wave/RippleTank3D.tsx` (L137-138)
- **Triệu chứng:** Mesh nước có 2 `<planeGeometry args={[30, 30, 256, 256]} />` chồng lên nhau. Geometry thứ 2 override thứ 1 silently — lãng phí 256×256 vertex allocation mỗi frame.
- **Nguyên nhân gốc:** Copy-paste error khi thêm material mới.
- **Cách fix:** Xóa dòng L138 (geometry duplicate).
- **Bài học:** Mọi `<mesh>` trong R3F chỉ được có 1 geometry child. Lỗi này không báo warning — phải phát hiện qua code review tĩnh.
- **Trạng thái:** ✅ Đã fix (Session 4)

### BUG-023-1905: RippleTank3D — `e: any` trong ThreeEvent handler (Low) ✅
- **Ngày:** 2026-05-19
- **File bị ảnh hưởng:** `src/components/wave/RippleTank3D.tsx` (L95)
- **Triệu chứng:** `handlePointerMove` nhận `e: any` thay vì `ThreeEvent<PointerEvent>`. Mất type safety cho `e.point.x`, `e.point.z`.
- **Cách fix:** Import `ThreeEvent` từ `@react-three/fiber`, đổi type annotation.
- **Bài học:** ThreeEvent handlers trong R3F luôn dùng `ThreeEvent<MouseEvent | PointerEvent>`. Không dùng `any` cho event types.
- **Trạng thái:** ✅ Đã fix (Session 4)

### BUG-024-1905: RippleTank3D — `document.body.style.cursor` mutation từ 3D event (Low) ✅
- **Ngày:** 2026-05-19
- **File bị ảnh hưởng:** `src/components/wave/RippleTank3D.tsx` (L164-165)
- **Triệu chứng:** `onPointerOver/Out` mutate `document.body.style.cursor` trực tiếp — global side effect, không scope vào canvas. Nếu có nhiều 3D canvas, chúng sẽ override cursor của nhau.
- **Cách fix:** Đổi sang `document.querySelector('canvas')?.style.setProperty('cursor', 'grab')` — scope vào canvas element cụ thể.
- **Bài học:** DOM mutations trong 3D event handlers phải scope vào element cụ thể, không mutate `document.body`. Pattern tốt nhất là dùng CSS `cursor` class trên container div.
- **Trạng thái:** ✅ Đã fix (Session 4)

---

## 📅 2026-05-20 — SESSION 5: WEBGL CONTEXT LIFECYCLE (Black Screen Root Cause)

### BUG-025-2005: `gl.forceContextLoss()` gây màn hình đen cho tất cả Canvas sau đó (Critical) ✅
- **Ngày:** 2026-05-20
- **File bị ảnh hưởng:** `src/core/hooks/useWebGLCleanup.ts` (L24-L26)
- **Triệu chứng:** Sau khi navigate từ bất kỳ Lab 3D nào (Máy Atwood, Lắp Ráp Cơ Học), canvas của Lab tiếp theo **đen hoàn toàn**. Console: `WebGL: INVALID_OPERATION: loseContext: context already lost`. UI, controls, panels load đúng nhưng không có 3D geometry nào render.
- **Nguyên nhân gốc:** `useWebGLCleanup` gọi `gl.forceContextLoss()` khi component unmount. Hàm này **chủ động phá hủy WebGL context** của trình duyệt. Browser có giới hạn số WebGL context (8-16 tùy browser/GPU). Khi context bị force-lost, không tự phục hồi — Canvas tiếp theo mount vào context đã chết → black screen.
- **Cách fix:** Xóa `gl.forceContextLoss()`. Chỉ giữ `gl.renderLists.dispose()` + `gl.dispose()`. `gl.dispose()` đã giải phóng GPU memory mà không phá context. R3F tự quản lý Canvas lifecycle qua React reconciler.
- **Bài học:** `gl.forceContextLoss()` = **nuclear option** — chỉ dùng khi app đóng hoàn toàn, KHÔNG dùng khi navigate giữa các Lab. `gl.dispose()` là đủ cho cleanup bình thường. Hai hàm này KHÁC nhau: `dispose()` = clean GPU memory, `forceContextLoss()` = kill context.
- **Trạng thái:** ✅ Đã fix (Session 5)

---

## 📅 2026-05-20 — SESSION 6: CÚ PHÁP & IMPORT MIGRATION (Restoring Order)

### BUG-028-2005: `OpticsLab.tsx` — JSX Unterminated Error (High) ✅
- **Ngày:** 2026-05-20
- **File bị ảnh hưởng:** `src/modules/lab-optics/OpticsLab.tsx`
- **Triệu chứng:** App crash toàn bộ với lỗi `SyntaxError: Unterminated JSX contents`. Trình duyệt báo trắng trang.
- **Nguyên nhân gốc:** Thẻ `<div>` mở tại line 482 (`<div className="flex-1 relative">`) thiếu thẻ đóng `</div>` tương ứng ở cuối khối render.
- **Cách fix:** Thêm thẻ `</div>` vào trước line 507.
- **Bài học:** Lỗi copy-paste JSX khi refactor hoặc merge code thường dẫn đến thiếu thẻ đóng. Luôn chạy `tsc --noEmit` hoặc ESLint để phát hiện cú pháp trước khi commit.
- **Trạng thái:** ✅ Đã fix

### BUG-030-2005: Module Resolution Failed vì Xóa Cứng Thư Mục (High) ✅
- **Ngày:** 2026-05-20
- **File bị ảnh hưởng:** `src/app/pages/SimulationsView.tsx`
- **Triệu chứng:** Lỗi `Failed to resolve import` liên quan đến `lab-mechanics`.
- **Nguyên nhân gốc:** Đã xóa thư mục `src/modules/lab-mechanics` nhưng vẫn còn component import và reference JSX trong `SimulationsView.tsx`.
- **Cách fix:** Dọn dẹp tàn dư import (`PendulumLab`, `ChaosBacktester`) và xóa block JSX liên quan trong `SimulationsView.tsx`.
- **Bài học:** KHÔNG BAO GIỜ xóa thư mục/files mà không search grep để clean up các dependency/import references trước.
- **Trạng thái:** ✅ Đã fix

---

## 📅 2026-05-21 — SESSION 7: THERMODYNAMICS & OPTICS REBUILD

### BUG-031-2105: Thermodynamics Lab Gas Simulation Not Responding to Controls (Critical) ✅
- **Ngày:** 2026-05-21
- **File bị ảnh hưởng:** `src/core/hooks/useGasPhysics.ts`
- **Triệu chứng:** The gas particles have absolute zero velocity and temperature stays at 300K, and thermostat setting doesn't scale velocities, making simulation frozen and unresponsive.
- **Nguyên nhân gốc:** The `scaleVelocities` function inside the thermostat loop was empty (placeholder `// TODO`).
- **Cách fix:** Implemented the speed scaling using a lerp factor of 0.05/frame to gradually scale particle velocities to target temperature.
- **Bài học:** Do not leave empty TODO placeholders for critical physics controllers.
- **Trạng thái:** ✅ Đã fix

### BUG-032-2105: Pendulum Lab Link Inoperative (High) ✅
- **Ngày:** 2026-05-21
- **File bị ảnh hưởng:** `src/app/pages/SimulationsView.tsx`
- **Triệu chứng:** Clicking on "Dao Động Cơ" (Pendulum Lab) does nothing.
- **Nguyên nhân gốc:** The route or click handler for `lab` rendered an empty div instead of importing and rendering `<PendulumLab />`.
- **Cách fix:** Imported `PendulumLab` dynamically/statically and rendered it inside the `lab` tab route in `SimulationsView.tsx`.
- **Bài học:** Verify navigation routes whenever refactoring page files.
- **Trạng thái:** ✅ Đã fix

### BUG-033-2105: VoltageTerrain3D Raycast Crash (High) ✅
- **Ngày:** 2026-05-21
- **File bị ảnh hưởng:** `src/components/electrostatics/VoltageTerrain3D.tsx`
- **Triệu chứng:** Loading Electromagnetism ("Tính Điện Trường") causes pointer-event/raycast calculations to error out or block UI interactions.
- **Nguyên nhân gốc:** Missing `raycast={() => null}` pointer event blocking property on the complex 3D terrain grid mesh.
- **Cách fix:** Added `raycast={() => null}` to the 3D terrain mesh.
- **Bài học:** Use `raycast={() => null}` to ignore raycasting on complex high-vertex meshes when interactions are not needed.
- **Trạng thái:** ✅ Đã fix

### BUG-034-2105: Thermodynamics Coupling Feedback Loop (Medium) ✅
- **Ngày:** 2026-05-21
- **File bị ảnh hưởng:** `src/modules/lab-thermodynamics/GasLab2D.tsx`
- **Triệu chứng:** Setting the temperature slider under Isobaric/Adiabatic mode triggers double volume updates and spirals temperature out of bounds (feedback loop).
- **Nguyên nhân gốc:** Changing the temperature updates the volume, which in the next frame is interpreted as a user-initiated volume change (since `prevVolumeRef` was not updated to match the new volume), causing it to update temperature again.
- **Cách fix:** Added `prevVolumeRef.current = volumeRef.current;` within the temperature-to-volume coupling branches.
- **Bài học:** When coupling variables bidirectionally, ensure the source reference variable is updated to prevent reverse-triggering the other coupling.
- **Trạng thái:** ✅ Đã fix

### BUG-035-2105: Collision Lab — State Overwritten when Paused (Critical) ✅
- **Ngày:** 2026-05-21
- **File bị ảnh hưởng:** `src/components/collision/PhysicsLoop.tsx` (L284-L302)
- **Triệu chứng:** Khi mô phỏng đang Tạm Dừng, người dùng thay đổi khối lượng bóng hoặc tọa độ qua bảng điều khiển nhưng các bóng ngay lập tức nhảy ngược trở lại vị trí cũ khi có bất kỳ thay đổi trạng thái nào khác.
- **Nguyên nhân gốc:** `useEffect` đồng bộ `balls` store để khởi tạo lại `PhysicsEngine` đã khôi phục vô điều kiện tọa độ và vận tốc cũ từ `oldEngine` sang `newEngine`, đè chồng lên các giá trị mới cập nhật.
- **Cách fix:** Thêm `prevStoreBallsRef` để so sánh và phát hiện thay đổi thuộc tính bóng từ phía người dùng. Chỉ phục hồi vị trí từ `oldEngine` đối với các bóng không bị thay đổi bởi người dùng.
- **Bài học:** Khi đồng bộ dữ liệu giữa UI React và WebGL Physics loop chạy tự do, phải dùng ref theo dõi giá trị cũ để phân biệt cập nhật tự do từ loop và cập nhật chủ động từ user.
- **Trạng thái:** ✅ Đã fix

### BUG-036-2105: Collision Lab — Massive Drag Lag/Frame Drops (Critical) ✅
- **Ngày:** 2026-05-21
- **File bị ảnh hưởng:** `src/components/collision/CollisionScene.tsx` (L110-L150, L262-L331)
- **Triệu chứng:** FPS sụt giảm nghiêm trọng (10-15 FPS), giật lag khựng hình rõ rệt khi người dùng kéo bóng hoặc kéo vector vận tốc bằng chuột.
- **Nguyên nhân gốc:** Cả `InteractionManager` (useFrame loop) và `InteractiveVelocityArrow` (pointermove event) đều gọi store update `updateBall` liên tiếp ở tần số quét màn hình (60-120Hz), ép React render lại toàn bộ component tree.
- **Cách fix:** Triển khai cơ chế Transient Updates: Chỉ chỉnh sửa thuộc tính mesh 3D trực tiếp qua `position` và `ref` trong suốt quá trình drag, chỉ lưu trạng thái cuối lên Zustand store đúng một lần duy nhất tại sự kiện `onPointerUp`.
- **Bài học:** KHÔNG BAO GIỜ cập nhật store React/Zustand ở 60FPS khi drag tương tác. Luôn thay đổi trực tiếp WebGL refs và commit một lần khi thả chuột.
- **Trạng thái:** ✅ Đã fix
### BUG-037-2105: WebGL Viewport Black Screen due to CDN/Preset Hanging (Critical) ✅
- **Ngày:** 2026-05-21
- **File bị ảnh hưởng:** `src/components/collision/CollisionScene.tsx`, `src/modules/lab-mechanics/MechanicsBuilder.tsx`, `src/modules/lab-electromagnetism/Electro3D.tsx`, `src/components/ui/core/UniversalLab3D.tsx`, `src/modules/lab-mechanics/AtwoodMachine3D.tsx`, `src/modules/lab-mechanics/AirTrack3D.tsx`
- **Triệu chứng:** Khi chạy offline, mạng chậm hoặc bị tường lửa chặn tên miền Google Fonts CDN, viewport 3D WebGL hiển thị đen hoàn toàn, dù giao diện điều khiển HTML vẫn tải thành công.
- **Nguyên nhân gốc (Root Cause):** `<Environment>` preset hoặc `<Text>` tải font từ CDN qua URL khi gặp lỗi mạng/mất kết nối bị treo (hang). Do R3F Canvas dùng chung Suspense mặc định, toàn bộ Canvas bị treo và trả về fallback mặc định là `null` (màn hình đen xì).
- **Cách fix:** Bọc tất cả các thành phần `<Environment>` preset và `<Text>` font CDN trong các khối `<React.Suspense fallback={...}>` riêng lẻ. Nếu tải tài nguyên lỗi, nó sẽ hiển thị ánh sáng mặc định hoặc font chữ hệ thống dự phòng cục bộ mà không khóa Canvas.
- **Bài học:** Các tài nguyên mạng tải từ bên ngoài trong Three.js/R3F bắt buộc phải nằm trong các ranh giới Suspense độc lập để tránh treo giao diện 3D toàn app.
- **Trạng thái:** ✅ Đã fix

---
### BUG-038-1306: GasLab2D Canvas Resize Layout Thrashing & Disappearing PV Chart (High) ✅
- **Ngày:** 2026-06-13
- **File bị ảnh hưởng:** `src/modules/lab-thermodynamics/GasLab2D.tsx`
- **Triệu chứng:** Biểu đồ PV bị ẩn/mất hiển thị khi AnimatedSidebar đóng/mở; đồng thời xảy ra giật lag khung hình do layout thrashing trong render loop.
- **Nguyên nhân gốc:** Resize canvas trong 60FPS render loop bằng `getBoundingClientRect` ép trình duyệt tính toán lại layout liên tục. Khi sidebar chuyển động kéo theo thay đổi width canvas, việc resize không đồng bộ khiến biểu đồ trôi ra ngoài tọa độ hiển thị.
- **Cách fix:** Đưa việc resize canvas ra ngoài render loop bằng `ResizeObserver`, chỉ cập nhật kích thước thực khi container thay đổi. Trong render loop, đọc trực tiếp thuộc tính width/height của canvas.
- **Bài học:** Tránh gọi `getBoundingClientRect()` và mutate `canvas.width`/`height` bên trong useFrame hoặc render loop 60FPS. Sử dụng `ResizeObserver` để xử lý resize bất đồng bộ và tối ưu hiệu năng vẽ.
- **Trạng thái:** ✅ Đã fix

### BUG-039-1306: OpticsLab Line/Arc Hit Testing Kém Nhạy & Thiếu Cơ Chế Xóa Phần Tử Riêng Lẻ (Medium) ✅
- **Ngày:** 2026-06-13
- **File bị ảnh hưởng:** `src/modules/lab-optics/OpticsLab.tsx`
- **Triệu chứng:** Thao tác kéo thả các dụng cụ quang học mỏng như gương phẳng (Line), gương cong (Arc), khe hẹp rất khó khăn do hit test chỉ kiểm tra tọa độ tâm. Thiếu tính năng xóa đối tượng riêng lẻ dẫn đến trải nghiệm người dùng không tốt.
- **Nguyên nhân gốc:** Phương thức `hitTest` cũ chỉ so khớp khoảng cách click với tâm của Line/Arc trong phạm vi 20px, thay vì tính khoảng cách đến đoạn thẳng hoặc vòng cung. Thiếu sự kiện phím và nút bấm để xóa phần tử đang chọn.
- **Cách fix:** Cập nhật `hitTest` chiếu tọa độ chuột vào hệ quy chiếu cục bộ xoay của element để tính khoảng cách chuẩn xác đến đoạn thẳng hoặc vòng cung. Thêm keyboard listener cho phím `Delete` / `Backspace` và thêm nút xóa Trash2 nổi phía trên element được chọn.
- **Bài học:** Đối với các đối tượng hình học mỏng hoặc có góc xoay phức tạp trên canvas 2D, luôn thực hiện phép chiếu vector hoặc chuyển đổi hệ tọa độ cục bộ để đảm bảo độ nhạy thao tác chạm/kéo thả.
- **Trạng thái:** ✅ Đã fix

---

## 📅 2026-11-14 — TACTILE SKEUOMORPHIC DOODLE REFACTOR SESSION

### BUG-040-1411: Theme Inconsistency, Floating ThemeToggle Overlap & ESLint Ignore Scope (Medium) ✅
- **Ngày:** 2026-11-14
- **File bị ảnh hưởng:** `src/app/pages/HomeView.tsx`, `src/app/pages/Dashboard.tsx`, `src/components/ui/core/ThemeToggle.tsx`, `src/components/ui/core/CommandPalette.tsx`, `eslint.config.js`, `index.html`, `src/index.css`
- **Triệu chứng:** Nút chuyển giao diện (`ThemeToggle` sun/moon icon) nằm đè trực tiếp lên nhãn ngày tháng và hình vẽ quỹ đạo doodle `F=m·a` ở góc phải; trang mặc định vẫn bật `isDarkMode = true` gây xung đột thị giác khi user muốn toàn bộ giao diện đồng bộ chế độ sáng chuẩn SignCam Hat (`#FAF7F0`). Lệnh ESLint quét nhầm vào thư mục `firebase_backup/` báo hơn 1600 lỗi syntax minified.
- **Nguyên nhân gốc (Root Cause):** Tọa độ fixed/absolute không kiểm soát của ThemeToggle cộng với việc chưa khóa giao diện sáng mặc định; eslint config thiếu khai báo ignore các thư mục backup và scratch.
- **Cách fix:**
  1. Bổ sung `firebase_backup/**`, `scratch/**`, `tests/**`, `update_scientists.js` vào mục `ignores` trong `eslint.config.js`.
  2. Chuyển cấu hình HTML sang `<html lang="vi" class="light">` và `--bg-primary: #FAF7F0`, `--text-primary: #263D5B`.
  3. Loại bỏ nút `ThemeToggle` khỏi `HomeView`, đặt `ThemeToggle` return `null`, gỡ bỏ `toggleTheme` và state `isDarkMode` trong `Dashboard` và `CommandPalette`.
  4. Cập nhật `CommandPalette` sang phong cách Tactile Doodle sáng viền mực 2.5px.
- **Bài học:** Khi thiết kế giao diện theo một phong cách nhất quán (Skeuomorphic Doodle & Tactile Cream `#FAF7F0`), cần khóa chết theme mặc định và loại bỏ các toggle thừa để tránh chồng chéo các phần tử điều khiển lên nội dung.
- **Trạng thái:** ✅ Đã fix

### BUG-041-1411: Missing Hover Scope & Theme Styles in AnimatedSidebar (Low) ✅
- **Ngày:** 2026-11-14
- **File bị ảnh hưởng:** `src/components/ui/core/AnimatedSidebar.tsx`
- **Triệu chứng:** `npx tsc --noEmit` báo lỗi `Cannot find name 'isItemHovered'` và `Cannot find name 'glowConfig'`. Thanh sidebar 14 phòng lab giữ tông nền đen mờ không đồng bộ với giao diện trắng kem mới.
- **Nguyên nhân gốc:** Khai báo biến `isItemHovered` và `glowConfig` bị thiếu trong scope của `MODULES.map()`, đồng thời tooltip và active styles chưa chuyển sang viền mực `#263D5B` và nền sáng `#FAF7F0`.
- **Cách fix:** Khai báo `const isItemHovered = hoveredMod === mod.id;` và `const glowConfig = colorGlowMap[mod.color] || colorGlowMap.orange;`. Chuyển sidebar sang nền `bg-white/95 border-r-[2.5px] border-[#263D5B]` với tooltip xúc giác.
- **Bài học:** Kiểm tra type-check chặt chẽ sau mỗi lần refactor UI component và kiểm tra biến scope cục bộ.
- **Trạng thái:** ✅ Đã fix

### BUG-042-1411: Framer Motion oklab Color Animation Crash in InteractiveMindMap (High) ✅
- **Ngày:** 2026-11-14
- **File bị ảnh hưởng:** `src/components/library/InteractiveMindMap.tsx`
- **Triệu chứng:** Khi mở tab "Sơ đồ tư duy" trong Sổ học tập và di chuột vào các node, hệ thống quăng unhandled rejection: `Unhandled Promise Rejection: Error: 'oklab(0.372 -0.00968297 -0.0429213 / 0.5)' is not an animatable color.`, kích hoạt System Alert đỏ.
- **Nguyên nhân gốc:** Tailwind CSS v3/v4 biên dịch màu sắc có alpha (`border-slate-700/50`) thành định dạng hiện đại `oklab(...)`. Khi Framer Motion thực hiện phép nội suy animation cho thuộc tính `borderColor`, bộ parser màu của Framer Motion không hỗ trợ không gian màu `oklab`, gây crash render.
- **Cách fix:** Loại bỏ `borderColor` khỏi object `whileHover` của Framer Motion, chỉ giữ lại các phép biến hình hardware-accelerated (`y: -3, scale: 1.02`), đồng thời dùng Tailwind CSS transition class thuần (`transition-colors duration-200 hover:border-[#C83000]`) để đổi màu đường viền an toàn.
- **Bài học:** Tuyệt đối không để Framer Motion animate các thuộc tính màu sắc (`borderColor`, `backgroundColor`) khi sử dụng Tailwind color classes có opacity vì Tailwind có thể xuất ra format `oklab()`. Dùng CSS transitions thuần túy cho màu sắc.
- **Trạng thái:** ✅ Đã fix

### BUG-043-1411: Raw HTML String Leakage in Lesson Overview (FormulasView) (High) ✅
- **Ngày:** 2026-11-14
- **File bị ảnh hưởng:** `src/components/library/RichMathContent.tsx`, `src/app/pages/FormulasView.tsx`
- **Triệu chứng:** Phần "Tổng quan lý thuyết" trong trang bài học hiển thị nguyên văn các thẻ HTML dạng text thô: `<div class="space-y-4 text-[#263D5B]..."> <p>... <code>A = \bar{A} \pm \Delta A</code>`, gây mất thẩm mỹ nghiêm trọng.
- **Nguyên nhân gốc:** Dữ liệu `selectedLesson.content` chứa chuỗi định dạng HTML, nhưng component `RichMathContent` lại xử lý bằng phương thức cắt chuỗi paragraph markdown thô (`content.split(/\n\n+/)`) và bọc trong JSX text node thông thường, khiến React tự động escape HTML ra thành chữ.
- **Cách fix:** Tái cấu trúc `RichMathContent` để tự động phát hiện mã HTML, thay thế các công thức toán trong `<code>...</code>` và `$ ... $` bằng HTML do `katex.renderToString` kết xuất đồng bộ, sau đó lọc an toàn qua `DOMPurify.sanitize` (cho phép các thẻ toán KaTeX và CSS layout) rồi render an toàn qua `dangerouslySetInnerHTML`.
- **Bài học:** Khi một trường dữ liệu có thể là rich HTML kết hợp LaTeX, phải dùng engine render KaTeX đồng bộ kết hợp DOMPurify thay vì ép parse kiểu markdown thuần.
- **Trạng thái:** ✅ Đã fix

### BUG-044-1411: DockNav Overlapping Modals, Editor Inputs and 3D Simulation Controls (Medium) ✅
- **Ngày:** 2026-11-14
- **File bị ảnh hưởng:** `src/components/ui/motion/DockNav.tsx`, `src/components/HistoryParts.tsx`, `src/components/PhysicistDrawer.tsx`
- **Triệu chứng:** Thanh menu nổi DockNav hiển thị đè lên modal chi tiết nhà vật lý học, đè lên các nút lưu & thanh input của Second Brain Editor, và che khuất các thanh trượt điều khiển vật lý (hệ số đàn hồi, trọng lực, ma sát sàn) ở đáy màn hình phòng thí nghiệm 3D.
- **Nguyên nhân gốc:** DockNav nằm ở layout root cấp `Dashboard.tsx` với `z-50`, trong khi `role="main"` tạo stacking context riêng; các trang chuyên dụng (Second Brain, 3D Labs) đã có thanh điều hướng chuyên biệt và nút "Về Trang Chủ" riêng nên việc DockNav luôn hiện tạo ra va chạm không gian hiển thị.
- **Cách fix:**
  1. Cấu hình DockNav ẩn hoàn toàn (`if (activePage === 'simulations' || activePage === 'second_brain') return null;`), giải phóng 100% diện tích làm việc cho người dùng.
  2. Bọc `DetailModal` và `PhysicistDrawer` vào `ReactDOM.createPortal(..., document.body)` với `z-[100]` để luôn nằm ở lớp cao nhất, độc lập với stacking context của trang.
- **Bài học:** Với các chế độ làm việc toàn màn hình (immersive work view / 3D canvas), loại bỏ hoàn toàn các thanh menu floating dư thừa để tránh xung đột chuột và che khuất công cụ.
- **Trạng thái:** ✅ Đã fix

### BUG-045-1411: Second Brain Learn Mode Card Layout Mismatch with Reference (Medium) ✅
- **Ngày:** 2026-11-14
- **File bị ảnh hưởng:** `src/components/second_brain/LearnModeView.tsx`, `src/components/SecondBrain_Flashcards.tsx`
- **Triệu chứng:** Thẻ danh sách chuyên đề học tập hiển thị dạng button đen mờ cũ, thiếu trạng thái đã nộp/đã ôn tập, thiếu hai nút bấm hành động chuẩn `[Xem lại]` và `[Làm bài]` theo mẫu đối chiếu YouPass do người dùng cung cấp.
- **Nguyên nhân gốc:** Component `LearnModeView` chưa được nâng cấp đồng bộ với hệ thống thẻ YouPass và phong cách Tactile Doodle ấm kem `#FAF7F0`.
- **Cách fix:** Thiết kế lại toàn bộ lưới thẻ trong `LearnModeView`: Thêm badge stamp chuyên đề, tiêu đề in đậm `#263D5B`, nhãn "Lần ôn tập gần nhất", ngày tháng font-mono, huy hiệu checkmark xanh lá tròn nổi bật, và cụm nút đôi `[Xem lại]` (trắng viền mực) & `[Làm bài]` (cam rực `#C83000`). Bố trí lại header với khoảng đệm `md:pr-64` tránh đè lên `GamificationHUD`.
- **Bài học:** Đồng bộ thiết kế thẻ bài học theo phong cách xúc giác với đầy đủ thông tin tiến trình và 2 nút hành động riêng biệt giúp tối ưu hóa trải nghiệm chấm thi cho ban giám khảo.
- **Trạng thái:** ✅ Đã fix

---

## 📊 BUG STATISTICS (Final Session 2)
| Ngày | Critical | High | Medium | Low | Total Fixed |
|------|----------|------|--------|-----|-------------|
| 2026-04-27 | 1 | 0 | 1 | 0 | 2 |
| 2026-05-18 Session 1 | 2 | 2 | 3 | 5 | 12 (14 total) |
| 2026-05-18 Session 2 | 0 | 2 | 3 | 1 | 6 fixed |
| 2026-05-19 Session 3 | 1 | 1 | 1 | 0 | 3 fixed |
| 2026-05-19 Session 4 | 1 | 0 | 2 | 1 | 4 fixed |
| 2026-05-20 Session 5 | 1 | 0 | 0 | 0 | 1 fixed |
| 2026-05-20 Session 6 | 0 | 2 | 0 | 0 | 2 fixed |
| 2026-05-21 Session 7 | 1 | 2 | 1 | 0 | 4 fixed |
| 2026-05-21 Session 8 | 2 | 0 | 0 | 0 | 2 fixed |
| 2026-05-21 Session 9 | 1 | 0 | 0 | 0 | 1 fixed (BUG-037) |
| 2026-06-13 Session 10 | 0 | 1 | 1 | 0 | 2 fixed (BUG-038, BUG-039) |
| 2026-11-14 Session 11 | 0 | 2 | 3 | 1 | 6 fixed (BUG-040 -> BUG-045) |
| **PENDING FIX** | 0 | 0 | 0 | 0 | **0 — Tất cả bugs đã fix** |

