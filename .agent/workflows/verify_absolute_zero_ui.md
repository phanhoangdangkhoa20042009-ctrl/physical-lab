# VERIFY — Absolute Zero Laboratory UI System
> **Phiên bản:** V1.0 | **Ngày tạo:** 2026-05-20 | **Tác giả:** Agent Session 8
> **Mục tiêu:** Kiểm tra đồng bộ Design System (neon-slider, glass-panel, led-readout) trên toàn bộ 10 module Lab.

---

## 🎯 SCOPE KIỂM TRA

Hệ thống này kiểm tra **2 loại tiêu chí**:

| Loại | Mô tả | Tool |
|------|--------|------|
| **Static** | Grep tìm class cũ/sai còn sót lại | `grep_search` |
| **Runtime** | Browser check UI thực tế | `chrome-devtools-mcp` |

---

## MODULE CHECKLIST

Danh sách 10 file cần đạt chuẩn:

| # | File | Class bắt buộc | Class bị cấm |
|---|------|----------------|--------------|
| 1 | `lab-circuit/CircuitWorkbench.tsx` | `neon-slider` | `accent-*`, `bg-white/20 rounded` (native) |
| 2 | `lab-mechanics/PendulumLab.tsx` | `neon-slider`, `glass-panel` | `bg-[#111827]/90 backdrop-blur` (hardcoded) |
| 3 | `lab-mechanics/ArchimedesLab.tsx` | `neon-slider` | `className="w-full"` (bare, no class) |
| 4 | `lab-mechanics/MechanicsBuilder.tsx` | `glass-panel` | `bg-[#0a0f18] border border-white/10` (inline) |
| 5 | `lab-wave/InterferenceLab.tsx` | `glass-panel` | `bg-[#1e293b]/50` (inline nav button) |
| 6 | `lab-wave/interference/ThinFilm.tsx` | `neon-slider` | `accent-red-500`, `accent-blue-300` |
| 7 | `lab-wave/interference/YoungsDoubleSlit.tsx` | `neon-slider` | `accent-teal-500` |
| 8 | `lab-solar/AstronomyLab.tsx` | `neon-slider` | `accent-cyan-500` |
| 9 | `lab-electromagnetism/FaradayLab.tsx` | `neon-slider` | `accent-indigo-500`, `accent-blue-500` |
| 10 | `lab-electromagnetism/VoltageTerrain3D.tsx` | `glass-panel` | `bg-black/50 backdrop-blur border` (inline) |

---

## BƯỚC 1 — STATIC ANALYSIS (Chạy đầu tiên, nhanh nhất)

### 1A. Kiểm tra class cũ còn sót (Nên = 0 kết quả)

**Lệnh tìm kiếm các input[range] chưa được nâng cấp:**
```
grep_search:
  Query: "className=\"w-full accent-"
  SearchPath: src/
  Includes: ["*.tsx"]
```
→ **Pass nếu:** 0 file trả về (trừ GasLab2D đã dùng ConsoleSlider custom)

```
grep_search:
  Query: "className=\"w-full h-1 bg-white/10 rounded-lg cursor-pointer\""
  SearchPath: src/
  Includes: ["*.tsx"]
```
→ **Pass nếu:** 0 kết quả

```
grep_search:
  Query: "accent-cyan-500 h-1 bg-white/20"
  SearchPath: src/
  Includes: ["*.tsx"]
```
→ **Pass nếu:** 0 kết quả

### 1B. Kiểm tra class mới đã được áp dụng (Nên > 0 kết quả)

```
grep_search:
  Query: "neon-slider"
  SearchPath: src/
  Includes: ["*.tsx"]
```
→ **Pass nếu:** ≥ 8 file trả về (bao gồm đủ các module trong bảng trên)

```
grep_search:
  Query: "glass-panel"
  SearchPath: src/
  Includes: ["*.tsx"]
```
→ **Pass nếu:** ≥ 5 file trả về

### 1C. Kiểm tra neon-slider được định nghĩa trong CSS

```
grep_search:
  Query: "neon-slider"
  SearchPath: src/index.css
```
→ **Pass nếu:** có kết quả (class đã được định nghĩa trong Design System)

```
grep_search:
  Query: "glass-panel"
  SearchPath: src/index.css
```
→ **Pass nếu:** có kết quả

---

## BƯỚC 2 — BUILD VERIFICATION

```bash
npx tsc --noEmit
```
→ **Pass nếu:** 0 TypeScript errors

```bash
npm run build
```
→ **Pass nếu:** build thành công, không có warning về missing imports

---

## BƯỚC 3 — BROWSER RUNTIME CHECK (Per-Module)

Sử dụng `chrome-devtools-mcp` để chụp ảnh và kiểm tra từng module.

### 3A. Design System Global

| Test | Hành động | Kết quả mong đợi |
|------|-----------|------------------|
| CSS Variables | Mở DevTools > Console > `getComputedStyle(document.body).getPropertyValue('--color-neon-cyan')` | Trả về `#00f5ff` hoặc giá trị tương đương |
| Font Load | Kiểm tra Network tab khi load trang | JetBrains Mono và Geist được load từ Google Fonts |
| glass-panel render | Inspect bất kỳ element `glass-panel` nào | `backdrop-filter: blur(...)` và `background: rgba(...)` áp dụng |

### 3B. Module: GasLab2D (Nhiệt Động Lực Học)

**URL:** `http://localhost:5173` → Tab "Nhiệt Động Lực"

| # | Test | Hành động | Pass nếu |
|---|------|-----------|----------|
| G1 | Slider Temperature | Kéo thanh trượt T từ min đến max | Thanh trượt có glow effect cyan, track fill animation |
| G2 | LED Readout P | Quan sát giá trị P khi T thay đổi | Số hiển thị glow màu orange (`led-readout` class) |
| G3 | Carnot Mode | Chọn "Chu Trình Carnot" | T_H/T_C sliders xuất hiện với neon-slider style |
| G4 | Adiabatic Mode | Chọn "Đoạn Nhiệt" | γ slider xuất hiện, style nhất quán |

### 3C. Module: PendulumLab (Cơ học)

**URL:** Tab "Cơ Học" → "Con Lắc"

| # | Test | Hành động | Pass nếu |
|---|------|-----------|----------|
| P1 | HUD Angle | Bấm Play, quan sát góc HUD | HUD có `glass-panel` glass effect (không phải solid dark bg) |
| P2 | Speed Slider | Kéo thanh tốc độ ở bottom | `neon-slider` style với track fill |
| P3 | HUD Update | Swing pendulum | θ và ω cập nhật real-time trong HUD |

### 3D. Module: InterferenceLab (Sóng)

**URL:** Tab "Sóng" → "Giao Thoa"

| # | Test | Hành động | Pass nếu |
|---|------|-----------|----------|
| I1 | Nav Button Active | Click từng mode (Vân Newton, Nêm KK, v.v.) | Active mode có `backdrop-blur-md` inset glow, inactive có `glass-panel` |
| I2 | Young's Sliders | Mở "Thí nghiệm Young" | Thanh khoảng cách khe/màn dùng `neon-slider` |
| I3 | ThinFilm Sliders | Mở "Khúc Xạ" | Thanh góc tới/n1/n2 dùng `neon-slider` |

### 3E. Module: FaradayLab (Điện Từ)

**URL:** Tab "Điện Từ" → "Cảm Ứng Điện Từ"

| # | Test | Hành động | Pass nếu |
|---|------|-----------|----------|
| F1 | Transformer Sliders | Tab "Máy Biến Áp" | U1, f, N2 sliders đều là `neon-slider` |
| F2 | Induction Sliders | Tab "Cảm Ứng" | N, S sliders đều là `neon-slider` |
| F3 | VoltageTerrain HUD | Mở địa hình điện thế 3D | HUD góc trái có `glass-panel` effect |

### 3F. Module: AstronomyLab (Thiên Văn)

**URL:** Tab "Vũ Trụ"

| # | Test | Hành động | Pass nếu |
|---|------|-----------|----------|
| A1 | Speed Control | Tìm thanh SPEED | `neon-slider` style, giá trị hiển thị màu cyan |
| A2 | Planet Orbits | Tăng tốc độ max | Quỹ đạo mượt, không giật lag |

### 3G. Module: ArchimedesLab (Cơ học)

**URL:** Tab "Cơ Học" → "Lực Đẩy Archimedes"

| # | Test | Hành động | Pass nếu |
|---|------|-----------|----------|
| AR1 | 3 Sliders | Kéo lần lượt Mass, Volume, Immersion | Tất cả 3 thanh trượt dùng `neon-slider` |
| AR2 | Physics | Immersion = 100% | Lực kế hiển thị đúng FA = D×V×g |

### 3H. Module: MechanicsBuilder (Sandbox 3D)

**URL:** Tab "Cơ Học" → "Lắp Ráp Cơ Học"

| # | Test | Hành động | Pass nếu |
|---|------|-----------|----------|
| MB1 | Welcome Overlay | Load lần đầu | Overlay có `glass-panel` style (không phải bg-[#0a0f18]) |
| MB2 | Mass HUD | Thêm Mass, bấm Play, click vào mass | Mini HUD hiển thị với `glass-panel` border |
| MB3 | Holographic Vectors | Play mode | Gravity/Velocity arrows hiển thị đúng |

---

## BƯỚC 4 — PERFORMANCE CHECK

### 4A. FPS Monitor

Dùng Chrome DevTools → Performance tab → Record 10 giây trong khi:
1. Chạy GasLab2D với N=500 particles
2. Chạy PendulumLab với Multiple pendulums
3. Chạy InterferenceLab3D (3D mode)

**Pass nếu:** FPS ≥ 45 ổn định, không có spike xuống dưới 20

### 4B. Memory Leak Check

1. Open DevTools → Memory tab
2. Load GasLab2D → Chạy 1 phút → Take heap snapshot → ghi lại số
3. Switch sang PendulumLab → Chạy 1 phút → Take heap snapshot → ghi lại số
4. Switch về GasLab2D → Take heap snapshot

**Pass nếu:** Heap size sau bước 4 ≈ bước 2 (±15%), không tăng liên tục

### 4C. WebGL Context Check (BUG-025 Regression)

1. Load AstronomyLab (3D) → đợi 5 giây
2. Switch sang FaradayLab (3D scene)
3. Switch sang MechanicsBuilder

**Pass nếu:** Mỗi lần switch, 3D scene render đúng, **không có màn hình đen**

---

## BƯỚC 5 — PHYSICS CORRECTNESS

### 5A. Boyle's Law (GasLab2D)

1. Mode "Đẳng Nhiệt", T cố định
2. Ghi V₁ và P₁
3. Kéo piston, ghi V₂ và P₂

**Pass nếu:** |P₁×V₁ - P₂×V₂| / (P₁×V₁) < 5% (sai số nhỏ)

### 5B. Archimedes (ArchimedesLab)

1. Đặt: ρ_liquid=1000, m=1kg, V=0.001m³, immersion=50%
2. Đọc FA trên lực kế

**Pass nếu:** FA ≈ 1000 × 0.001 × 0.5 × 9.81 ≈ **4.91 N** (sai số < 1%)

### 5C. Atwood Machine (AtwoodMachine3D)

1. Đặt m1=2kg, m2=3kg
2. Bấm Start, đo gia tốc thực (observe displacement)
3. So sánh với lý thuyết: a = (m2-m1)/(m1+m2) × g = (1/5) × 9.81 = **1.96 m/s²**

**Pass nếu:** Gia tốc quan sát ≈ 1.96 m/s² (sai số < 10%)

---

## BƯỚC 6 — REGRESSION: CÁC BUG LỊCH SỬ

Kiểm tra lại các bugs đã fix — đảm bảo không tái phát.

| Bug ID | Test | Pass nếu |
|--------|------|----------|
| BUG-018 | Navigate từ AirTrack3D → AtwoodMachine3D | 3D scene của Atwood vẫn render đúng (không invisible objects) |
| BUG-025 | Navigate từ AstronomyLab → MechanicsBuilder | Canvas của MechanicsBuilder không đen |
| BUG-019 | Mở FaradayScene3D, bật "Đường Sức Từ" | Field lines neo vào 2 cực nam châm, không lơ lửng |
| BUG-017 | ArchimedesLab, đặt immersion=100%, volume lớn | Không có render artifact ở dây treo |
| BUG-015 | PendulumLab, thay đổi chiều dài L | Period timer cập nhật sau tối đa 2 chu kỳ |

---

## CHECKLIST KẾT QUẢ

Điền vào sau khi chạy đầy đủ:

```markdown
## VERIFICATION REPORT — [Ngày]
**Agent:** [Tên agent chạy kiểm tra]
**Môi trường:** localhost:5173 | npm run dev

### Static Analysis:
- [ ] S1: Không còn `accent-*` trong input[range] — 0 files found
- [ ] S2: `neon-slider` áp dụng ≥ 8 files
- [ ] S3: `glass-panel` áp dụng ≥ 5 files
- [ ] S4: CSS classes được định nghĩa trong index.css
- [ ] S5: `npx tsc --noEmit` → 0 errors

### Build:
- [ ] B1: `npm run build` thành công

### Runtime — UI:
- [ ] G1-G4: GasLab2D — neon-slider, LED readout
- [ ] P1-P3: PendulumLab — glass-panel HUD, neon-slider speed
- [ ] I1-I3: InterferenceLab — glassmorphism nav buttons, neon-slider
- [ ] F1-F3: FaradayLab — tất cả sliders đồng bộ
- [ ] A1-A2: AstronomyLab — speed control
- [ ] AR1-AR2: ArchimedesLab — 3 sliders + physics
- [ ] MB1-MB3: MechanicsBuilder — overlay + mass HUD

### Performance:
- [ ] FPS ≥ 45 dưới tải cao
- [ ] Heap stable sau 3 lần switch labs
- [ ] Không có black screen (BUG-025 regression)

### Physics:
- [ ] Boyle's Law: P₁V₁ ≈ P₂V₂ (±5%)
- [ ] Archimedes: FA ≈ 4.91N (±1%)
- [ ] Atwood: a ≈ 1.96 m/s² (±10%)

### Regression:
- [ ] BUG-018: không vô hình sau switch
- [ ] BUG-025: không màn hình đen
- [ ] BUG-019: field lines anchor đúng cực

### Tổng kết:
- **PASS:** [x/21 tests]
- **FAIL:** [danh sách, lý do]
- **Trạng thái:** ✅ PRODUCTION READY / ⚠️ NEEDS FIX / 🔴 BLOCKED
```

---

## KHI NÀO CHẠY WORKFLOW NÀY?

| Tình huống | Hành động |
|------------|-----------|
| Sau mỗi session code UI | Chạy Bước 1 (Static) + Bước 2 (Build) |
| Trước khi deploy production | Chạy toàn bộ Bước 1 → 6 |
| Sau khi fix bug | Chạy Bước 6 (Regression) + Bước liên quan |
| Khi có báo cáo UI không nhất quán | Chạy Bước 3 (Browser check) cho module đó |

---
*Tạo bởi Agent Session 8 — 2026-05-20. Cập nhật khi có module mới được thêm vào hệ thống.*
