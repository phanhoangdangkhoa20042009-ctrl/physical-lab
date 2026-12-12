# Project Memory

## Changelog
- **2026-04-27:** 
  - Thực hiện audit toàn bộ hệ thống. Phát hiện 19 bugs (3 Critical, 8 Medium, 8 Minor).
  - Hoàn thành Phase 1: Fix critical bugs (API JSON parsing, Dependency conflicts, Cursor issues).
  - Hoàn thành Phase 2: Refactoring (Tách `constants.ts` 82KB ra `data/history.ts`, setup lazy loading R3F scenes, ThemeContext integration).
  - Hoàn thành Phase 3: Minor cleanup (DOMPurify cho HTML hiểm, xóa `as any` trên motion.div, dọn dẹp các file `.log` rác).
  - Hoàn thành Phase 4: Thiết lập hệ thống Skills, định dạng chuẩn tài liệu Claude Code.

- **2026-05-18:**
  - Hoàn thành FSD Architecture Migration Phase 1 & 2: Di dời toàn bộ top-level pages sang `src/app/pages/`, core infrastructure vào `src/core/`, domain files (`types.ts`, `constants.ts`, `data/`) vào `src/domain/`.
  - Xử lý và giải quyết dứt điểm 80+ lỗi TypeScript `Cannot find module` thông qua automation script (`fix_all_imports.cjs`).
  - Gộp folder `components/` gốc vào `src/components/` (đã tồn tại từ trước).
  - Kết quả cuối phiên: `npx tsc --noEmit` = Exit Code 0, Zero TypeScript Errors toàn hệ thống.
  - Tạo mới: `docs/BUG_REGISTRY.md` (hệ thống theo dõi lỗi), `docs/SKILLS_REGISTRY.md` (thư viện kỹ năng kỹ thuật).
  - Cập nhật `.clinerules` với Section 8 (FSD Laws) và Section 9 (Skills Library).
  - Bugs tồn đọng ghi nhận: BUG-009 (useRapier Context), BUG-010 (Memory Leak) — scheduled Phase 4.

## Lessons Learned
- **Vite & Import Maps:** Không dùng `importmap` trực tiếp trong `index.html` khi đang chạy môi trường Vite dev (sẽ gây xung đột module resolution với `node_modules`). Đã xóa.
- **R3F Bundle Size:** Render 3D scenes rất nặng. `GeneratorScene` và `CollisionScene` đã được bọc trong `React.lazy()` để giảm tải main JS chunk.
- **State Updates:** Hạn chế lưu các giá trị thay đổi liên tục (như thời gian) vào Redux/Zustand global.
- **CSS global:** Cẩn thận với `cursor: none` gắn vào wrapper gốc (App), nếu JavaScript sập (ErrorBoundary chưa bắt) thì app trắng bóc và không có chuột để reload.

---

## SESSION LOG: 2026-05-18 — FSD ARCHITECTURE MIGRATION (PHASE 1 & 2 COMPLETED)
**Trạng thái cuối phiên:** `npx tsc --noEmit` → Exit Code 0. Zero TypeScript errors toàn hệ thống.

### 🔥 LỖI KỸ THUẬT ĐÃ GẶP & ĐÃ XỬ LÝ

**BUG-001: Đứt gãy Import khi Move Files (Critical)**
- **Nguyên nhân gốc:** Move file ra khỏi thư mục cũ mà không update relative import (`'./CircuitSimulator'` → sai khi file đã sang `src/app/pages/`). Gây ra gần 80 lỗi `Cannot find module`.
- **Cách xử lý:** Viết Node.js script (`fix_all_imports.cjs`) để regex-replace toàn bộ relative imports thành alias tuyệt đối (`@/src/...`). Chạy một lần, fix toàn bộ codebase.
- **Bài học:** KHÔNG BAO GIỜ move file thủ công mà không có automation script. Mọi di dời file quy mô lớn phải đi kèm một migration script được chạy ngay lập tức sau đó.

**BUG-002: `Move-Item` PowerShell thất bại khi Destination Exists (Medium)**
- **Nguyên nhân:** PowerShell `Move-Item` ném IOException khi thư mục đích đã tồn tại và có file trùng tên.
- **Cách xử lý:** Dùng `Copy-Item ... -Force` rồi `Remove-Item` thay vì `Move-Item` để có full control.
- **Bài học:** Trên Windows/PowerShell, luôn dùng `Copy-Item -Force` + `Remove-Item` thay vì `Move-Item` cho folder merge. `Move-Item` chỉ an toàn khi destination chưa tồn tại.

**BUG-003: Node.js Script Chạy Sai Trên PowerShell Do Escape Chars (Medium)**
- **Nguyên nhân:** Nhúng Node.js script inline vào lệnh PowerShell bằng `node -e "..."` dẫn đến ký tự regex (`/`, `(`, `'`) bị PowerShell escape parser nghiền nát.
- **Cách xử lý:** Viết script ra file `.cjs` → Chạy `node scripts/fix.cjs`. Sạch sẽ và tái sử dụng được.
- **Bài học:** KHÔNG BAO GIỜ nhúng Node.js/Python script inline vào PowerShell bằng `-e`. Luôn ghi ra file trước rồi chạy.

**BUG-004: `tsconfig.json` include paths cũ, gây compile sai phạm vi (Low)**
- **Nguyên nhân:** `tsconfig.json` vẫn có `"components/**/*"`, `"App.tsx"`, `"types.ts"` trong `include` dù đã move sang `src/`. Compiler sẽ cố tìm file ở vị trí cũ.
- **Cách xử lý:** Dọn dẹp về `"include": ["src/**/*", "declarations.d.ts"]` sau khi hoàn tất migration.
- **Bài học:** `tsconfig.json` phải được cập nhật ĐỒNG THỜI với mọi lần move folder, không được để sau.

**BUG-005: OpticalEngine Import Path Sai Đa Tầng (Low)**
- **Nguyên nhân:** `useOpticsPhysics.ts` import `'../lib/OpticalEngine'` nhưng sau khi di dời vào `src/core/hooks/`, relative path đó trỏ sai tầng. Cần `'@/src/core/lib/OpticalEngine'`.
- **Cách xử lý:** Patch thủ công và hardcode alias tuyệt đối.
- **Bài học:** Hook files trong `src/core/hooks/` phải luôn dùng alias `@/src/core/...` thay vì relative path khi trỏ sang sibling folder của core.

**BUG-006: ThemeContext bị mất do cấu trúc providers/ không nhất quán (Low)**
- **Nguyên nhân:** File `ThemeContext.tsx` ở `src/app/providers/context/ThemeContext.tsx` nhưng `App.tsx` import từ `'./providers/ThemeContext'` (thiếu `/context/`).
- **Cách xử lý:** Sửa path thành `'./providers/context/ThemeContext'`.
- **Bài học:** Phải quy ước rõ ràng: providers/ThemeProvider sống ở `providers/` hay `providers/context/`. Không được lẫn lộn.

### ✅ KỸ THUẬT & SKILL ĐƯỢC RÚT RA (CHI TIẾT)

**SKILL-001: FSD Migration Strategy — "Write Script First, Move Second"**
Khi refactor quy mô lớn (>10 files), thứ tự bắt buộc là:
1. Tạo thư mục đích trước (`mkdir -Force`).
2. Copy file (`Copy-Item -Recurse -Force`).
3. Chạy migration script để fix import NGAY SAU ĐÓ.
4. Chạy `tsc --noEmit` để xác nhận.
5. Xóa thư mục cũ (`Remove-Item -Recurse`).
KHÔNG ĐẢO BƯỚC. KHÔNG BỎ BƯỚC.

**SKILL-002: Alias Path Strategy cho Monorepo-Like Structure**
Khi codebase có nhiều tầng thư mục (`src/core/hooks/`, `src/components/`, `src/domain/`), relative path gây ra lỗi rất dễ. Chiến lược chuẩn:
- Trong `vite.config.ts`: `alias: { '@': path.resolve(__dirname, '.') }`
- Mọi import cross-folder PHẢI dùng alias: `@/src/core/...`, `@/src/domain/...`
- Relative path (`../../../`) CHỈ được phép trong cùng một module/folder.

**SKILL-003: PowerShell Directory Merge Pattern**
```powershell
# ĐÚNG — Merge folder A vào B khi B đã tồn tại:
Copy-Item -Path "A\*" -Destination "B\" -Recurse -Force
Remove-Item -Path "A" -Recurse -Force
# SAI — Không dùng Move-Item khi B đã tồn tại
```

**SKILL-004: Node.js Automation Script Pattern cho Import Fix**
Mẫu script chuẩn để fix import sau khi di dời file:
```javascript
// scripts/fix_imports.cjs
const fs = require('fs');
const path = require('path');
function walkDir(dir, callback) { /* recursive walk */ }
const fixImports = (filePath) => {
    let content = fs.readFileSync(filePath, 'utf8');
    // regex replace relative → absolute alias
    content = content.replace(/from (['"])\.\.\/types(['"]) /g, 'from $1@/src/domain/types$2');
    fs.writeFileSync(filePath, content);
};
walkDir('./src', fixImports);
```
Luôn ghi script ra file trong `scripts/` folder, không inline vào shell.

**SKILL-005: Zero-Defect Checkpoint Protocol (BẮT BUỘC)**
Mỗi lần kết thúc 1 block công việc (dù nhỏ), bắt buộc:
```bash
npx tsc --noEmit    # Exit Code phải là 0
```
Nếu khác 0 → DỪNG LẠI, FIX trước, không chuyển sang task khác.

**SKILL-006: Phân tích Lỗi TS bằng pattern nhận dạng nhanh**
Khi thấy nhiều lỗi `Cannot find module`:
- Nếu lỗi tập trung ở 1 folder → file chưa được migrate hoặc import chưa cập nhật.
- Nếu lỗi lan rộng khắp → tsconfig.json include paths sai hoặc alias chưa được cấu hình.
- Nếu lỗi chỉ ở 1-2 file → sửa thủ công từng file.

**SKILL-007: Architectural Discipline — FSD Layer Rules (Cấm vi phạm)**
- `src/app/pages/` → chỉ import từ `src/core/`, `src/components/`, `src/domain/`. KHÔNG import lẫn nhau.
- `src/core/hooks/` → KHÔNG import từ `src/components/`. Chỉ import từ `src/core/` và `src/domain/`.
- `src/components/` → KHÔNG import từ `src/app/`. Nếu cần shared, đưa vào `src/domain/` hoặc `src/core/`.
- Vi phạm layer = kỳ coupling nguy hiểm, sẽ gây circular dependency.

**SKILL-008: ThemeContext/Context Provider — Quy ước vị trí chuẩn**
- Tất cả React Context Provider phải sống trong `src/app/providers/context/`.
- Export pattern: `export { ThemeProvider, useTheme } from './ThemeContext'`.
- Import pattern từ bên ngoài: `import { useTheme } from '@/src/app/providers/context/ThemeContext'`.
- KHÔNG rải Context files lung tung trong `components/` hay `hooks/`.

---

## SESSION LOG: 2026-05-18 — FSD MIGRATION & MONOLITH DECONSTRUCTION (PHASE 3, 4, 5)
**Trạng thái cuối phiên:** Toàn bộ Simulation Labs đã di dời sang `src/modules/`. `MechanicsBuilder.tsx` được refactor chia nhỏ. `npx tsc --noEmit` → Exit Code 0.

### 🔥 THÀNH TỰU KIẾN TRÚC
1. **Module Extraction (Phase 3):** Hoàn tất di dời toàn bộ 21 sub-projects (Mechanics, Optics, Capacitor, Electromagnetism, Wave, Thermodynamics, Circuit, Solar) sang cấu trúc `src/modules/*` độc lập. Đã xóa vĩnh viễn thư mục `src/components/capacitor/lab/`.
2. **Physics Engine Integrity (Phase 4):** Xác nhận Rapier physics `<Physics>` đã bọc đúng chuẩn. Bổ sung `useMechanicsStore.reset()` và `entityRefs.clear()` vào unmount cleanup để giải quyết rò rỉ bộ nhớ.
3. **Monolith Deconstruction (Phase 5):** `MechanicsBuilder.tsx` giảm từ 839 dòng xuống còn 482 dòng bằng cách tách Toolbar và PropertiesPanel sang thư mục `src/modules/lab-mechanics/ui/`.

### ✅ KỸ THUẬT & SKILL ĐƯỢC RÚT RA
- **Controller Shell Pattern:** Tách Lab component chính thành một "Shell" chỉ quản lý state và WebGL Canvas. Toàn bộ UI (HUD, Toolbar) được tách ra thư mục `ui/` và giao tiếp qua Zustand global store.
- **Atomic Migration Loop:** Luôn tuân theo quy trình `Copy → Chạy fix_imports.cjs → Verify tsc → Xóa gốc`. Không bao giờ gộp nhiều thư mục vào di dời cùng lúc nếu không có script.
- **Zustand Lifecycle Cleanup:** Mọi Lab có Physics / WebGL cần dọn dẹp state và references rác trong hook `useEffect` `return () => { ... }` để tránh Memory Leak khi chuyển qua lại giữa các môn học.

---

## SESSION LOG: 2026-05-18 — FSD MIGRATION & MONOLITH DECONSTRUCTION (PHASE 6)
**Trạng thái cuối phiên:** Toàn bộ Simulation Labs đã được giải phóng khỏi cấu trúc Monolith (Phase 5/6). Tất cả các DOM/UI đã được tách biệt hoàn toàn khỏi WebGL render loops. `npx tsc --noEmit` → Exit Code 0.

### 🔥 THÀNH TỰU KIẾN TRÚC
1. **PendulumLab Deconstruction (777 dòng -> 2 modules):** Đã tách toàn bộ Menu UI ra `PendulumControls.tsx`, chuyển trạng thái local sang `usePendulumStore.ts`. 
2. **AirTrackLab Deconstruction (368 dòng -> 2 modules):** Đã tách toàn bộ Control Panel UI ra `AirTrackControls.tsx`.
3. **CapacitorLabPro Deconstruction (279 dòng -> 2 modules):** Trích xuất `InstrumentationPanel.tsx` giúp cô lập React DOM khỏi Three.js Mesh.
4. **Zero-Defect Quality Assurance:** Liên tục sử dụng `npx tsc --noEmit` sau mỗi bước file text modification để bắt sớm các lỗi Closure Scope và Variable Shadowing (Ví dụ TS2304 `simSpeed`).

### ✅ KỸ THUẬT & SKILL ĐƯỢC RÚT RA (Cập nhật)
- **Transient Zustand State (`ARCH-007`):** Loại bỏ hoàn toàn React `useState` trong các file chạy `requestAnimationFrame` (60FPS). Áp dụng pattern gọi `store.getState()` bên trong vòng lặp animation để khắc phục triệt để lỗi "Stale Closure" và "Memory Leak" do re-render.
- **Khắt khe với Refactoring:** Cấm tuyệt đối việc sử dụng Regex Replace mù quáng khi động đến scope biến. LUÔN biên dịch lại TypeScript để đảm bảo tính toàn vẹn của mã nguồn.
