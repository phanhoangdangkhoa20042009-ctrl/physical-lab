# SKILLS REGISTRY — AGENT ENGINEERING HANDBOOK
> **Quy tắc tuyệt đối:** File này chỉ được THÊM VÀO. Không bao giờ xóa. Mỗi skill có ID, ngày rút ra, mức độ ứng dụng, và ví dụ code/command thực tế.

---

## 📐 KIẾN TRÚC (ARCHITECTURE)

### ARCH-001: FSD (Feature-Sliced Design) Migration Protocol (2026-05-18)
**Khi nào dùng:** Bất kỳ lần nào cần di dời >3 files sang vị trí mới trong codebase.
**Thứ tự bắt buộc — KHÔNG ĐẢO:**
```powershell
# Step 1: Tạo thư mục đích
New-Item -ItemType Directory -Force -Path "src\destination\"

# Step 2: Copy, không Move
Copy-Item -Path "source\*" -Destination "src\destination\" -Recurse -Force

# Step 3: Chạy NGAY migration script (ghi sẵn, không viết inline)
node scripts/fix_imports.cjs

# Step 4: Verify bắt buộc — phải = 0 errors
npx tsc --noEmit

# Step 5: Chỉ xóa khi đã verify thành công
Remove-Item -Path "source" -Recurse -Force
```
**Nguyên tắc vàng:** "Script First, Move Second, Verify Third, Delete Last."

---

### ARCH-002: Import Path Strategy cho Multi-Layer Structure (2026-05-18)
**Khi nào dùng:** Khi codebase có cấu trúc FSD với nhiều tầng `src/app/`, `src/core/`, `src/domain/`.
**Quy tắc:**
```typescript
// ✅ ĐÚNG — Cross-layer imports phải dùng alias tuyệt đối
import { Flashcard } from '@/src/domain/types';
import { useGasPhysics } from '@/src/core/hooks/useGasPhysics';
import { geminiService } from '@/src/core/services/geminiService';

// ✅ ĐÚNG — Intra-module imports được phép dùng relative
import { PendulumControls } from './PendulumControls';

// ❌ SAI — Cross-layer với relative path (time bomb)
import { Flashcard } from '../../../types';
import { geminiService } from '../../services/geminiService';
```
**Setup trong vite.config.ts:**
```typescript
resolve: { alias: { '@': path.resolve(__dirname, '.') } }
```

---

### ARCH-003: Zustand Lab Cleanup Pattern (Anti Memory Leak) (2026-05-18)
**Khi nào dùng:** Mọi Lab component có WebGL/Rapier physics.
**Implementation bắt buộc:**
```tsx
// MỌI Lab top-level component phải có block này:
useEffect(() => {
    return () => {
        // 1. Reset Zustand store
        useLabStore.getState().reset();
        
        // 2. Nếu có manual Three.js objects
        // scene.traverse(obj => {
        //     if (obj.geometry) obj.geometry.dispose();
        //     if (obj.material) obj.material.dispose();
        // });
        
        // 3. Nếu có Web Workers
        // workerRef.current?.terminate();
    };
}, []);
```
**Store phải có `reset()` action:**
```typescript
// store/useLabStore.ts
const useLabStore = create<LabStore>((set) => ({
    // ... state
    reset: () => set(initialState), // BẮT BUỘC
}));
```

---

### ARCH-004: React-Three-Rapier Context Tree (Fix useRapier Error) (2026-05-18)
**Khi nào dùng:** Khi gặp lỗi `useRapier must be used within <Physics />`
**Root cause:** Hook Rapier (`useRigidBody`, `useCollider`, v.v.) bị gọi bên ngoài cây `<Physics>`.
**Fix pattern:**
```tsx
// ❌ SAI — useRapier hook được gọi ngang cấp với Physics
const MechanicsBuilder = () => (
    <Canvas>
        <Physics>...</Physics>
        <MyObjectWithRapierHook /> {/* ← Đây là lỗi! */}
    </Canvas>
);

// ✅ ĐÚNG — Tách objects thành sub-component, bọc trong Physics
const MechanicsScene = () => {
    const { world } = useRapier(); // ← An toàn vì đang trong <Physics>
    return <></>;
};

const MechanicsBuilder = () => (
    <Canvas>
        <React.Suspense fallback={null}>
            <Physics updatePriority={1} timeStep="vary">
                <MechanicsScene />  {/* ← LUÔN bọc trong Physics */}
            </Physics>
        </React.Suspense>
    </Canvas>
);
```

---

### ARCH-005: FSD Layer Dependency Rules (2026-05-18)
**Diagram phụ thuộc cho phép:**
```
app/pages → core/, components/, domain/     ✅
core/hooks → core/lib, core/utils, domain/  ✅
components → core/, domain/                 ✅
modules    → core/, domain/                 ✅

app/pages  → modules/ trực tiếp            ❌ (phải qua React.lazy dynamic import)
core/      → components/                    ❌ (circular risk)
components → app/                           ❌ (circular!)
modules    → components/ dùng chung        ✅ (OK, vẫn trong src/)
```

---

## 🛠️ SCRIPTING & AUTOMATION

### SCRIPT-001: Universal Import Fixer (Node.js CJS) (2026-05-18)
**Khi nào dùng:** Sau mỗi lần di dời file hàng loạt.
**File:** `scripts/fix_imports.cjs`
```javascript
const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
    if (!fs.existsSync(dir)) return;
    fs.readdirSync(dir).forEach(f => {
        const p = path.join(dir, f);
        fs.statSync(p).isDirectory() ? walkDir(p, callback) : callback(p);
    });
}

const ALIAS_MAP = [
    // Pattern: [regex, replacement]
    [/from (['"])(\.\.\/)+types(['"])/g, 'from $1@/src/domain/types$3'],
    [/from (['"])(\.\.\/)+constants(['"])/g, 'from $1@/src/domain/constants$3'],
    [/from (['"])(\.\.\/)+hooks\/(.*?)(['"])/g, 'from $1@/src/core/hooks/$3$4'],
    [/from (['"])(\.\.\/)+services\/(.*?)(['"])/g, 'from $1@/src/core/services/$3$4'],
    [/from (['"])(\.\.\/)+store\/(.*?)(['"])/g, 'from $1@/src/core/store/$3$4'],
    [/from (['"])(\.\.\/)+lib\/(.*?)(['"])/g, 'from $1@/src/core/lib/$3$4'],
    [/from (['"])(\.\.\/)+utils\/(.*?)(['"])/g, 'from $1@/src/core/utils/$3$4'],
    [/from (['"])(\.\.\/)+data\/(.*?)(['"])/g, 'from $1@/src/domain/data/$3$4'],
    [/from (['"])(\.\.\/)+components\/(.*?)(['"])/g, 'from $1@/src/components/$3$4'],
    [/import\((['"])(\.\.\/)+components\/(.*?)(['"])\)/g, 'import($1@/src/components/$3$4)'],
];

walkDir('./src', filePath => {
    if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    for (const [pattern, replacement] of ALIAS_MAP) {
        content = content.replace(pattern, replacement);
    }
    if (content !== original) fs.writeFileSync(filePath, content, 'utf8');
});

console.log('✅ Import paths fixed via alias mapping.');
```

---

### SCRIPT-002: PowerShell Safe Directory Merge (2026-05-18)
**Khi nào dùng:** Khi cần merge 2 folder trên Windows, khi đích đã tồn tại.
```powershell
# Merge source/ vào dest/ (dest đã tồn tại)
Copy-Item -Path "source\*" -Destination "dest\" -Recurse -Force

# Sau khi verify xong:
Remove-Item -Path "source" -Recurse -Force

# KHÔNG ĐƯỢC DÙNG:
# Move-Item -Path "source" -Destination "dest" -Force   ← IOException!
```

---

### SCRIPT-003: TypeScript Error Triage Pattern (2026-05-18)
**Khi nào dùng:** Khi `tsc --noEmit` ra >10 errors.
**Nhận dạng loại lỗi:**
```bash
# Lỗi TS2307 (Cannot find module) — Import path sai
# → Chạy fix_imports.cjs

# Lỗi TS2307 tập trung ở 1 folder mới
# → tsconfig.json chưa include folder đó hoặc alias chưa setup

# Lỗi TS2339 (Property does not exist on type 'unknown')
# → Type assertion thiếu hoặc import type sai

# Lỗi lan rộng sau 1 lần move
# → Dùng pattern: grep errors theo file prefix để tìm epicenter
npx tsc --noEmit 2>&1 | Select-String "Cannot find module" | Group-Object { $_.Line.Split("(")[0] }
```

---

## 🔍 DEBUGGING

### DEBUG-001: Quick Diagnose FSD Import Errors (2026-05-18)
**Khi nào dùng:** Sau một đợt di dời file lớn.
**Quy trình:**
```
1. npx tsc --noEmit > tsc_output.txt 2>&1
2. Nhóm lỗi theo folder (folder nào nhiều nhất = epicenter)
3. Kiểm tra tsconfig.json include paths
4. Kiểm tra vite.config.ts alias
5. Chạy fix_imports.cjs
6. Repeat từ bước 1 đến khi 0 errors
```

---

### DEBUG-002: Nhận Dạng Memory Leak trong Lab (2026-05-18)
**Khi nào dùng:** Khi app chậm dần sau nhiều lần switch Lab.
**Quy trình:**
```
1. Mở DevTools → Performance → Memory
2. Record heap snapshot trước khi vào Lab
3. Vào Lab, tương tác 30s
4. Record heap snapshot sau khi thoát Lab
5. So sánh: nếu Heap tăng > 5MB mỗi lần = leak
6. Tìm component không có useEffect cleanup
7. Tìm store không gọi reset() khi unmount
```

---

## 📋 CONFIG TEMPLATES

### CONFIG-001: tsconfig.json Chuẩn FSD (2026-05-18)
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "isolatedModules": true,
    "allowJs": true,
    "jsx": "react-jsx",
    "noEmit": true,
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": [
    "src/**/*",
    "declarations.d.ts"
  ],
  "exclude": ["node_modules", "dist", "functions"]
}
```
**Chú ý:** `include` KHÔNG được hardcode file cụ thể. Chỉ dùng glob patterns.

---

### CONFIG-002: vite.config.ts Alias Setup (2026-05-18)
```typescript
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'), // Alias cho root
    }
  }
  // Dùng: import x from '@/src/core/lib/x'
});
```

---

### ARCH-006: SRP Component Splitting cho Monolith Lab (2026-05-18)
**Khi nào dùng:** Khi file Lab vượt quá 300 dòng và trộn lẫn Logic, UI, Physics (như `MechanicsBuilder.tsx`).
**Implementation:**
- Tách toàn bộ UI/HUD controls vào thư mục con `ui/` (e.g., `ui/MechanicsToolbar.tsx`, `ui/MechanicsPropertiesPanel.tsx`).
- Giao tiếp giữa UI và Physics hoàn toàn thông qua Zustand store (`useMechanicsStore`). Không truyền props quá nhiều cấp.
- Shell component chính (`MechanicsBuilder.tsx`) chỉ đảm nhận việc render `<Canvas>`, gọi `<Physics>`, và chứa các custom hooks hoặc cleanup logic.
- **Nguyên tắc:** UI DOM không được phép render trực tiếp bên trong WebGL `<Canvas>` (ngoại trừ Html từ `@react-three/drei`, nhưng cũng nên tách riêng).
```

---

### ARCH-007: Transient Zustand State cho 60FPS Render Loop (2026-05-18)
**Khi nào dùng:** Khi component có loop `requestAnimationFrame` hoặc `useFrame` cần truy xuất UI State, nhưng việc dùng `useState` + dependency array gây ra performance leak hoặc bug stale closure.
**Implementation:**
- **Không bao giờ:** Gọi `setState` 60 lần/giây hoặc nhét các state thường xuyên cập nhật vào dependency array của `useEffect` chứa render loop.
- **Cách làm chuẩn:** 
  1. Trích xuất state vào Zustand (`usePendulumStore`).
  2. Bỏ trống dependency array `[]` của `useEffect` khởi tạo animation loop.
  3. Bên trong body của `render()` function (60 FPS), gọi trực tiếp `const sStore = usePendulumStore.getState();` để lấy snapshot MỚI NHẤT của state mà không trigger React re-render.
- **Nguyên tắc:** UI render qua React (reactive). Simulation logic (Canvas/WebGL) đọc từ Transient State (`.getState()`). Tách bạch 2 luồng này để tránh memory leaks và giật lag.
```
