# IMPLEMENTATION PLAN — Đồng bộ UX/UI Phòng Thí Nghiệm Vật Lý (Simulations Lab) sang phong cách Tactile 3D / Nền Kem Ấm `#FAF7F0`
> Nguyên tắc: Đồng nhất toàn diện hệ sinh thái — Không còn phân mảnh giữa giao diện chung và phòng thí nghiệm — Tuyệt đối không deploy bậy bạ.
> Ngày: 2026-11-15 | Session: Live Fix & Lab Polish | Loại task: Loại 4 UI/UX / Design + Loại 3 Refactor.

---

## 0. EVIDENCE THU THẬP
```
✅ EVIDENCE THU THẬP — 2026-11-15 10:10:00
[x] Đã đọc .clinerules V10 — §1 Plan-First, §4 Design System, §5 Zustand getState() trong RAF, §6 R3F gl.dispose(), §10 HARD GATE, §14 Task Briefs
[x] Đã đọc docs/BUG_REGISTRY.md — BUG-018 (traverse dispose), BUG-025 (forceContextLoss), BUG-042 (DockNav overlap), BUG-044 (oklab color)
[x] Đã đọc .agent/current-task.md — Đã hoàn thiện Home, SecondBrain YouPass, Formulas KaTeX & Mindmap, live deployment verified 5/5
[x] Đã đọc .agent/workflows/agent_working_protocol.md V3 & how_to_write_plan.md V1.0
[x] Files code đã view_file toàn bộ:
    • src/app/pages/SimulationsView.tsx (L1-L230)
    • src/components/collision/CollisionScene.tsx (L1-L751)
    • src/components/collision/CollisionBottomDock.tsx (L1-L413)
    • src/components/ui/EquipmentChest.tsx (L1-L313)
    • src/components/collision/EnergyGraph.tsx (L1-L129)
[x] Grep đã chạy: kiểm tra các class màu neon cyan, dark glassmorphism, và các nút điều khiển 3D
```

---

## 1. CHẨN ĐOÁN SÂU

| # | File | Vị trí (Line) | Root Cause Kỹ Thuật | Mức Độ |
|---|------|---------------|---------------------|:------:|
| 1 | `src/components/collision/CollisionScene.tsx` | L640–L665 | Thanh Top Status Bar của màn hình mô phỏng dùng giao diện sci-fi tối (`bg-black/80 border-b border-cyan-900/30 text-cyan-400`), lệch tông hoàn toàn so với phong cách nền kem `#FAF7F0`, viền mực `#263D5B`, cam đất `#C83000` của toàn hệ thống. | High |
| 2 | `src/components/collision/CollisionBottomDock.tsx` | L180–L246 | Khung `BẢNG ĐIỀU KHIỂN VA CHẠM` bên trái dùng màu nền đen xanh `#080d16]/95` với viền cyan neon `border-cyan-900/40`, nút bấm phẳng mờ nhạt, không có xúc giác 3D nhấc thẻ. | High |
| 3 | `src/components/collision/CollisionBottomDock.tsx` | L5–L22, L55–L150 | Các thanh trượt `Slider` dùng `accent-cyan-400`, thẻ `BallCard` dùng nền xanh đen `#0b1322` và input viền tối khó quan sát trên màn hình máy chiếu hoặc ban ngày. | Medium |
| 4 | `src/components/ui/EquipmentChest.tsx` | L226–L273 | Rương thiết bị nổi (`EquipmentChest`) dùng tab kéo trôi nổi màu tối `bg-[#0c1424]/90` và ngăn kéo tối `rgba(10,15,25,0.85)`, không đồng bộ với phong cách tem nhãn bảo tàng / học liệu của app. | High |
| 5 | `src/components/collision/EnergyGraph.tsx` | L34–L36, L108–L125 | Đồ thị động năng tức thời vẽ trên nền canvas đen `#060a12` và bọc ngoài bởi container xanh đen `#080d1a`, gây đứt gãy thị giác khi đặt trên các màn hình sáng. | Medium |
| 6 | `src/app/pages/SimulationsView.tsx` | L156–L205 | Thanh tiêu đề chung của Simulation View cần tinh chỉnh layout responsive để khi cả `AnimatedSidebar`, `CollisionBottomDock` và `EquipmentChest` thao tác cùng lúc thì không bao giờ đè lên canvas hoặc nút thoát "Trang Chủ". | Medium |

---

## 2. SCOPE OF WORK

| Thao tác | File | Mục đích |
|---|---|---|
| **MODIFY** | `src/components/collision/CollisionScene.tsx` | Thay thế Top Status Bar sang phong cách Tactile Header với tem nhãn `badge-stamp`, nút 2D/3D `.btn-3d`, nút Ask AI `.btn-3d-orange`, thẻ chỉ số năng lượng nền kem viền mực. |
| **MODIFY** | `src/components/collision/CollisionBottomDock.tsx` | Chuyển toàn bộ Dock điều khiển sang nền kem ấm `#FAF7F0` viền `#263D5B`, các nút `.btn-3d`, thẻ Presets nhấc thẻ, thẻ bóng `BallCard` sáng rõ, sliders màu `#C83000`. |
| **MODIFY** | `src/components/ui/EquipmentChest.tsx` | Chuyển nút bấm và ngăn kéo Rương thiết bị sang nền `#FAF7F0`, viền đậm xúc giác, 21 thẻ thiết bị đo đồng bộ thẻ học tập. |
| **MODIFY** | `src/components/collision/EnergyGraph.tsx` | Chuyển nền đồ thị canvas và container bọc ngoài sang tông sáng viền mực `#263D5B`. |
| **MODIFY** | `src/app/pages/SimulationsView.tsx` | Tối ưu header bar và container wrapper tránh xung đột stacking context. |

---

## 3. THIẾT KẾ KỸ THUẬT

### 3.1. Bảng màu & Token Hệ thống (Tactile 3D Design Tokens)
* **Background:** Canvas 3D giữ nguyên không gian vật lý `#0a0a12` hoặc đệm khí để các quả cầu phản xạ ánh sáng chân thực, nhưng toàn bộ khung điều khiển DOM bọc ngoài (Top Bar, Left Dock, Right Chest, Modals) đổi sang `#FAF7F0` và `bg-white/95 backdrop-blur-md`.
* **Ink Border:** `border-[2.5px] border-[#263D5B]` hoặc `border-2 border-[#263D5B]`.
* **Drop Shadow (Xúc giác 3D):** `shadow-[0_4px_0_#263D5B]`, `shadow-[0_6px_0_#263D5B]`.
* **Accent Colors:** Đất nung / Cam rực `#C83000`, Hổ phách `#F59E0B`, Xanh lá chuẩn SI `#10B981`.
* **Typography:** Tiêu đề font `'Space Grotesk'`, nhãn thông số font `'JetBrains Mono'`, nội dung tiếng Việt `'Be Vietnam Pro'`.

### 3.2. Luồng dữ liệu (Data Flow)
* Toàn bộ trạng thái tương tác (`balls`, `elasticity`, `gravity`, `friction`, `isPaused`, `viewMode`) được giữ nguyên kết nối với `useCollisionStore` qua Zustand.
* Tuyệt đối không gọi `useState` trong vòng lặp 60 FPS (`useFrame`), dùng trực tiếp `useCollisionStore.getState()` theo đúng chuẩn `.clinerules §5`.

---

## 4. PLAN THỰC THI

| Thứ tự | Task ID | Tên Task | File | Ước tính | Mức độ rủi ro |
|:---:|---|---|---|:---:|:---:|
| 1 | **TASK-01** | Nâng cấp Top Status Bar của Collision Lab | `src/components/collision/CollisionScene.tsx` | 15 phút | Thấp |
| 2 | **TASK-02** | Đồng bộ Left Dock `CollisionBottomDock` sang Tactile 3D | `src/components/collision/CollisionBottomDock.tsx` | 25 phút | Trung bình |
| 3 | **TASK-03** | Chuyển đổi giao diện Rương thiết bị `EquipmentChest` | `src/components/ui/EquipmentChest.tsx` | 20 phút | Thấp |
| 4 | **TASK-04** | Nâng cấp đồ thị cơ năng tức thời `EnergyGraph` | `src/components/collision/EnergyGraph.tsx` | 10 phút | Thấp |
| 5 | **TASK-05** | Tinh chỉnh Header Bar và Stacking Context `SimulationsView` | `src/app/pages/SimulationsView.tsx` | 10 phút | Thấp |
| 6 | **TASK-06** | Type Check & Kiểm thử Playwright trên môi trường Local Preview | `tests/live-site-verification.spec.ts` | 15 phút | Thấp |

---

## 5. DEPENDENCY GRAPH

```mermaid
flowchart TD
    T1[TASK-01: CollisionScene Top Bar] --> T2[TASK-02: CollisionBottomDock Left Panel]
    T2 --> T3[TASK-03: EquipmentChest Drawer]
    T2 --> T4[TASK-04: EnergyGraph Overlay]
    T1 & T2 & T3 --> T5[TASK-05: SimulationsView Wrapper]
    T5 --> T6[TASK-06: Local TypeCheck & Playwright Preview]
    T6 -.-> USER_APPROVAL{Chờ User Trực Tiếp Duyệt Mới Deploy}
```

---

## 6. RISK MATRIX & MITIGATION

| Task ID | Rủi ro tiềm ẩn | Biện pháp phòng ngừa (Mitigation) | Kế hoạch Rollback |
|---|---|---|---|
| **TASK-01** | Nút 2D/3D hoặc Ask AI bị lệch layout trên mobile | Dùng flex-wrap và class `hidden sm:inline` cho các nhãn phụ. | Revert L640–L665 về mã gốc. |
| **TASK-02** | Xung đột kéo thả chuột (Raycaster) với các thanh trượt | Giữ nguyên `pointer-events-auto` cho Dock và `pointer-events-none` cho vùng canvas trống. | Revert file `CollisionBottomDock.tsx`. |
| **TASK-03** | Drawer đè lên nút điều khiển bóng | Đặt z-index phân tầng rõ: Top Bar `z-20`, Left Dock `z-30`, EquipmentChest `z-40`, Modal `z-50`. | Revert `EquipmentChest.tsx`. |
| **TASK-04** | Canvas 2D vẽ đồ thị bị mờ khi đổi màu nền | Cập nhật `ctx.fillStyle` sang nền kem nhạt `#F5F1E8` và nét vẽ cơ năng `#C83000` / `#2563EB` tương phản cao. | Revert `EnergyGraph.tsx`. |

---

## 7. VERIFY PLAN

1. **Tầng 1 (Static):** Chạy `npx tsc --noEmit` đạt 0 errors sau mỗi task.
2. **Tầng 2 (Build):** Chạy `npm run build` xuất ra các chunks gọn gàng, không có circular deps.
3. **Tầng 3 (Runtime Preview):** Chạy `npx vite preview --port 4173` và truy cập Playwright kiểm tra:
   - Nút chuyển góc nhìn 2D/3D hoạt động mượt mà.
   - Nút tạm dừng / tiếp tục và slider đàn hồi điều chỉnh đúng vật lý.
   - Drawer Rương thiết bị mở ra mượt mà, chuyển tab êm ái, chọn thiết bị chuyển đúng phòng lab.
   - Toàn bộ font chữ sắc nét, viền mực `#263D5B` và nút 3D xúc giác đồng bộ 100% với Home và Second Brain.
4. **Tầng 4 (Cam kết người dùng):** **KHÔNG CHẠY `firebase deploy`** cho đến khi người dùng vào xem và gõ xác nhận trực tiếp.

---

## 8. TASK BRIEFS — HƯỚNG DẪN CHI TIẾT TỪNG TASK

---
### 🔧 TASK 01: Nâng cấp Top Status Bar của Collision Lab
| Thuộc tính | Giá trị |
|---|---|
| **Loại** | UI / Design |
| **Skill** | `verify_absolute_zero_ui.md` |
| **File** | `src/components/collision/CollisionScene.tsx` |
| **Dòng** | L638–L665 |
| **Ước tính** | 15 phút |
| **Risk** | Low |
| **Phụ thuộc** | Không phụ thuộc |

#### 📖 Mô tả vấn đề kỹ thuật
Thanh header tại L640 sử dụng nền tối đen mờ `bg-black/80 backdrop-blur border-b border-cyan-900/30` với chữ xanh neon `text-cyan-400`. Cần tái cấu trúc thành thanh công cụ xúc giác: nền trắng mờ `bg-white/95 border-b-[2.5px] border-[#263D5B]`, nhãn tem kiểm định, các nút bấm `.btn-3d` và các thẻ pill đo lường font mono.

#### 🗺️ Hướng dẫn thực hiện
1. **Đọc trước:** `view_file src/components/collision/CollisionScene.tsx L635-L670`.
2. **Sửa code:** Thay thế đoạn JSX thanh Top Status Bar tại L638-L665 bằng mã giao diện mới.
3. **Verify:** Chạy `npx tsc --noEmit` xác nhận 0 lỗi.

#### ✏️ Code Diff (BEFORE → AFTER)
**BEFORE (L639–L665):**
```tsx
            {/* Top Status Bar */}
            <div className="h-10 bg-black/80 backdrop-blur flex items-center px-4 gap-4 shrink-0 z-10 border-b border-cyan-900/30">
                <span className="text-cyan-400 font-bold tracking-widest text-sm">ELASTIC COLLISION LAB</span>
                
                {/* 2D/3D View Mode Toggle */}
                <button
                    onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
                    className={`ml-4 px-3 py-1 rounded text-xs font-bold transition-all border ${
                        viewMode === '2d'
                            ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400 font-semibold shadow-[0_0_8px_rgba(6,182,212,0.4)]'
                            : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white'
                    }`}
                >
                    {viewMode === '2d' ? 'Góc Nhìn: 2D Sơ Đồ 📐' : 'Góc Nhìn: 3D Thực Tế 🌍'}
                </button>

                <span className="text-yellow-400 text-xs font-bold ml-auto font-mono">Total KE: {totalEnergy.toFixed(2)} J</span>
                <span className="text-gray-400 text-xs font-mono">Balls: {balls.length}</span>
                <span className="text-gray-400 text-xs font-mono">e: {useCollisionStore.getState().elasticity}</span>
                <button
                    onClick={() => handleAskAI()}
                    disabled={isAiLoading}
                    className="ml-4 px-3 py-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded text-xs font-bold transition-all disabled:opacity-50"
                >
                    {isAiLoading ? 'Analyzing...' : 'Ask AI ✨'}
                </button>
            </div>
```

**AFTER:**
```tsx
            {/* Tactile 3D Top Status Bar */}
            <div className="h-12 bg-white/95 backdrop-blur-md flex items-center px-4 gap-3 shrink-0 z-10 border-b-[2.5px] border-[#263D5B] shadow-xs text-[#263D5B]">
                <div className="badge-stamp text-[10px] sm:text-xs bg-amber-50 text-[#263D5B] border-[#263D5B]">
                    <span className="w-2 h-2 rounded-full bg-[#C83000] animate-pulse"></span>
                    <span className="font-black tracking-wider uppercase">VA CHẠM ĐÀN HỒI 3D</span>
                </div>
                
                {/* 2D/3D View Mode Toggle Button */}
                <button
                    onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
                    className={`btn-3d text-xs py-1 px-3 ${
                        viewMode === '2d' ? 'btn-3d-orange font-bold' : 'btn-3d-white font-semibold'
                    }`}
                >
                    {viewMode === '2d' ? '📐 Góc Nhìn 2D Sơ Đồ' : '🌍 Góc Nhìn 3D Thực Nghiệm'}
                </button>

                <div className="ml-auto flex items-center gap-2 font-mono text-xs">
                    <div className="px-2.5 py-1 rounded-lg bg-amber-100/70 border border-[#263D5B]/30 font-bold text-[#B45309]">
                        Total KE: <span className="text-[#C83000]">{totalEnergy.toFixed(2)} J</span>
                    </div>
                    <div className="hidden sm:flex px-2 py-1 rounded-lg bg-slate-100 border border-[#263D5B]/20 font-bold text-slate-600">
                        Vật thể: {balls.length}
                    </div>
                    <div className="hidden md:flex px-2 py-1 rounded-lg bg-slate-100 border border-[#263D5B]/20 font-bold text-slate-600">
                        e: {useCollisionStore.getState().elasticity}
                    </div>
                </div>

                <button
                    onClick={() => handleAskAI()}
                    disabled={isAiLoading}
                    className="btn-3d btn-3d-orange text-xs py-1 px-3 flex items-center gap-1.5"
                >
                    {isAiLoading ? 'Đang phân tích...' : '✨ Hỏi AI Giám Khảo'}
                </button>
            </div>
```

#### ✅ Definition of Done
- [ ] `npx tsc --noEmit` đạt 0 errors.
- [ ] Header mới hiển thị đúng nền trắng viền `#263D5B`.
- [ ] Chuyển đổi qua lại giữa 2D và 3D trơn tru không giật khung hình.

---
### 🔧 TASK 02: Đồng bộ Left Dock `CollisionBottomDock` sang Tactile 3D
| Thuộc tính | Giá trị |
|---|---|
| **Loại** | UI / Refactor |
| **Skill** | `verify_absolute_zero_ui.md` |
| **File** | `src/components/collision/CollisionBottomDock.tsx` |
| **Dòng** | L1–L413 |
| **Ước tính** | 25 phút |
| **Risk** | Medium |
| **Phụ thuộc** | Task 01 |

#### 📖 Mô tả vấn đề kỹ thuật
Bảng điều khiển bên trái chứa các presets, thanh trượt vật lý và danh sách bóng đang dùng nền tối màu và viền cyan. Cần chuyển đổi sang nền `bg-white/95 border-r-[2.5px] border-[#263D5B]`, nút điều khiển `btn-3d`, tabs phân hệ rõ ràng và các slider điều khiển mang màu thương hiệu `#C83000`.

#### 🗺️ Hướng dẫn thực hiện
1. **Đọc trước:** Xem toàn bộ file `src/components/collision/CollisionBottomDock.tsx`.
2. **Sửa code:**
   - Đổi `Slider`: Nền track xám nhạt, thumb cam `#C83000`, giá trị hiển thị dạng font mono đậm.
   - Đổi `BallCard`: Nền `#FAF7F0` viền `border-2 border-[#263D5B] shadow-[0_2px_0_#263D5B]`, input tọa độ rõ ràng.
   - Đổi container chính và các nút presets.
3. **Verify:** Chạy `npx tsc --noEmit` xác nhận 0 lỗi.

#### ✅ Definition of Done
- [ ] `npx tsc --noEmit` đạt 0 errors.
- [ ] Các thanh slider kéo mượt, cập nhật đúng tham số vật lý vào store.
- [ ] Nút Thêm / Xóa bóng và Đặt lại hoạt động chuẩn xác 100%.

---
### 🔧 TASK 03: Chuyển đổi giao diện Rương thiết bị `EquipmentChest`
| Thuộc tính | Giá trị |
|---|---|
| **Loại** | UI / Design |
| **Skill** | `verify_absolute_zero_ui.md` |
| **File** | `src/components/ui/EquipmentChest.tsx` |
| **Dòng** | L225–L313 |
| **Ước tính** | 20 phút |
| **Risk** | Low |
| **Phụ thuộc** | Không phụ thuộc |

#### 📖 Mô tả vấn đề kỹ thuật
Rương dụng cụ 21 món đồ thí nghiệm đang mang lớp kính đen mờ và chữ xanh cyan. Cần chuyển nút mở rương và toàn bộ thẻ thiết bị sang phong cách tem bảo tàng vật lý nền kem viền mực `#263D5B`.

#### 🗺️ Hướng dẫn thực hiện
1. **Đọc trước:** Xem `src/components/ui/EquipmentChest.tsx`.
2. **Sửa code:** Cập nhật nút handle nổi cạnh phải màn hình và drawer kéo trượt.
3. **Verify:** Kiểm tra đóng/mở rương, lọc theo 4 danh mục và chọn thiết bị.

#### ✅ Definition of Done
- [ ] `npx tsc --noEmit` đạt 0 errors.
- [ ] Drawer trượt êm ái, hiển thị đủ 21 thiết bị với thông số kỹ thuật rõ ràng.

---
### 🔧 TASK 04: Nâng cấp đồ thị cơ năng tức thời `EnergyGraph`
| Thuộc tính | Giá trị |
|---|---|
| **Loại** | UI / Polish |
| **Skill** | `verify_absolute_zero_ui.md` |
| **File** | `src/components/collision/EnergyGraph.tsx` |
| **Dòng** | L34–L125 |
| **Ước tính** | 10 phút |
| **Risk** | Low |
| **Phụ thuộc** | Task 01 |

#### 📖 Mô tả vấn đề kỹ thuật
Đồ thị cơ năng overlay góc dưới phải đang vẽ trên nền đen. Cần chuyển container bọc ngoài sang thẻ trắng viền mực và nền canvas sang màu kem nhạt `#FDFBF7` với các đường vẽ năng lượng tương phản cao.

#### ✅ Definition of Done
- [ ] `npx tsc --noEmit` đạt 0 errors.
- [ ] Đồ thị vẽ liên tục mượt mà không giảm FPS của Canvas 3D.

---
### 🔧 TASK 05 & 06: Tinh chỉnh Stacking Context & Chạy Bộ Test Playwright Local Preview
| Thuộc tính | Giá trị |
|---|---|
| **Loại** | Full QA / Verification |
| **Skill** | `workflows/full_system_check.md` |
| **File** | `src/app/pages/SimulationsView.tsx`, `tests/live-site-verification.spec.ts` |
| **Ước tính** | 25 phút |
| **Risk** | Low |
| **Phụ thuộc** | TASK-01 đến TASK-04 |

#### 📖 Mô tả vấn đề kỹ thuật
Chạy typecheck, build production thử nghiệm cục bộ, khởi chạy máy chủ Preview (`npx vite preview --port 4173`) và chạy Playwright chụp ảnh màn hình phòng thí nghiệm mới để phân tích trực quan.

#### ✅ Definition of Done
- [ ] `npx tsc --noEmit` → 0 errors.
- [ ] `npm run build` → Hoàn thành sạch sẽ.
- [ ] Playwright test phòng thí nghiệm chụp ảnh lưu vào `playwright-report/` xác nhận không có lỗi layout.
- [ ] **CHỜ USER TRỰC TIẾP DUYỆT BẰNG LỜI NÓI MỚI TIẾN HÀNH DEPLOY.**

---

→ **Tôi có thể tiến hành thực hiện theo Plan này không?** (Vui lòng gõ "có" hoặc "ok" để tôi bắt đầu làm từng task).
