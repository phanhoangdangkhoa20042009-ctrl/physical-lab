# 🔬 PHYSICAL LAB — MASTER RESTRUCTURING PROMPT V1.0
> **Dành cho AI Agent thực thi:** Claude / Gemini / Cursor
> **Nguyên tắc:** Đọc file này từ đầu đến cuối trước khi làm bất cứ điều gì.
> **Mục tiêu:** Tái cấu trúc toàn bộ hệ thống từ UX/UI → Frontend → Backend sao cho mỗi lab hoạt động độc lập, không ảnh hưởng lẫn nhau khi sửa đổi.

---

## 0. BẮT BUỘC ĐỌC TRƯỚC KHI LÀM

```
1. .clinerules                                      → Luật cốt lõi
2. docs/BUG_REGISTRY.md                             → 25 bugs đã xảy ra — KHÔNG lặp lại
3. docs/SKILLS_REGISTRY.md                          → Kỹ năng kỹ thuật đã rút ra
4. .agent/workflows/agent_working_protocol.md       → Quy trình 7 bước bắt buộc
5. .agent/skills/karpathy-guidelines/SKILL.md       → Nguyên tắc code tối giản
```

**KHÔNG viết code trước khi đọc xong 5 file này.**

---

## 1. CHẨN ĐOÁN HIỆN TRẠNG (Root Cause)

### Vấn đề "fix mãi mà không dùng được"

| # | Triệu chứng | Root Cause | Status |
|---|---|---|---|
| P1 | Canvas đen khi mở lab | WebGL context bị kill | ✅ FIXED BUG-025 |
| P2 | Switch lab gây crash | entityRefs không clear | ✅ FIXED BUG-C02 |
| P3 | Chunk 2.29MB | Rapier không có manualChunk | ✅ FIXED (session 6) |
| P4 | `@ts-ignore` 11 nơi không giải thích | Technical debt | ⚠️ CẦN FIX |
| P5 | ElectrostaticsLab tĩnh | Chưa có Coulomb dynamics | 🔴 CRITICAL |
| P6 | Thermo màu particle sai | Logic màu dùng vị trí sai | 🔴 CRITICAL |
| P7 | ESLint 3 warnings | Biến khai báo không dùng | ⚠️ QUICK FIX |
| P8 | UX không nhất quán | Không có shared Design System | 🟠 HIGH |
| P9 | Không có AI hint per-lab | AI chỉ là chat tổng quát | 🟡 MEDIUM |

### Những gì ĐANG TỐT (đừng đụng vào)

```
✅ FSD Architecture hoàn chỉnh
✅ TypeScript 0 errors
✅ Bundle splitting: vendor-rapier, vendor-d3, vendor-three
✅ Zustand reset() pattern
✅ WebGL cleanup chuẩn
✅ Dev: http://localhost:3000
```

---

## 2. HỆ THỐNG 1: UX/UI DESIGN SYSTEM

> **Triết lý:** UX nhất quán > UX đẹp. Học sinh cần NHẤT QUÁN giữa các lab.

### Task UX-2: Design Tokens (LÀM ĐẦU TIÊN)
**File:** `src/components/ui/tokens/design-tokens.ts` [NEW]

```typescript
export const LAB_COLORS = {
  mechanics:      { primary: '#10b981', accent: '#34d399' },
  electromagnetism: { primary: '#3b82f6', accent: '#60a5fa' },
  optics:         { primary: '#a855f7', accent: '#c084fc' },
  wave:           { primary: '#06b6d4', accent: '#22d3ee' },
  thermodynamics: { primary: '#ef4444', accent: '#f87171' },
  circuit:        { primary: '#f59e0b', accent: '#fbbf24' },
  capacitor:      { primary: '#22c55e', accent: '#4ade80' },
} as const;

export const LAB_TYPOGRAPHY = {
  labTitle:      'font-display font-black text-white tracking-wider',
  sectionHeader: 'text-[10px] font-bold text-slate-500 uppercase tracking-widest',
  metricValue:   'font-mono text-white text-sm tabular-nums',
  metricLabel:   'text-slate-400 text-xs',
} as const;

export const LAB_LAYOUT = {
  sidebarWidth: '280px',
  sidebarBg:    'bg-black/30 backdrop-blur-md border-r border-white/10',
  toolbarH:     'h-14',
  canvasBg:     'bg-[#050508]',
} as const;
```

**Verify:** `npx tsc --noEmit` → 0 errors.

---

### Task UX-1: LabShell Component
**File:** `src/components/ui/core/LabShell.tsx` [NEW]

```tsx
import React from 'react';
import { LAB_LAYOUT } from '../tokens/design-tokens';

interface LabShellProps {
  title: string;
  icon?: React.ReactNode;
  sidebar: React.ReactNode;
  canvas: React.ReactNode;
  toolbar?: React.ReactNode;
  meter?: React.ReactNode;
  onReset?: () => void;
}

export const LabShell: React.FC<LabShellProps> = ({
  title, icon, sidebar, canvas, toolbar, meter, onReset
}) => (
  <div className={`flex h-full ${LAB_LAYOUT.canvasBg} text-slate-200 overflow-hidden`}>
    {/* Sidebar — controls */}
    <div className={`${LAB_LAYOUT.sidebarWidth} shrink-0 flex flex-col ${LAB_LAYOUT.sidebarBg}`}>
      <div className={`${LAB_LAYOUT.toolbarH} border-b border-white/5 flex items-center gap-3 px-5`}>
        {icon}
        <h2 className={LAB_TYPOGRAPHY.labTitle + ' text-base'}>{title}</h2>
        {onReset && (
          <button onClick={onReset} title="Reset thí nghiệm"
            className="ml-auto p-1.5 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition">
            ↺
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-4">
        {sidebar}
      </div>
    </div>

    {/* Main viewport */}
    <div className="flex-1 flex flex-col overflow-hidden relative">
      {toolbar && (
        <div className={`${LAB_LAYOUT.toolbarH} border-b border-white/5 bg-[#0a0f18] flex items-center px-4 shrink-0`}>
          {toolbar}
        </div>
      )}
      <div className="flex-1 relative overflow-hidden">
        {canvas}
        {meter && (
          <div className="absolute top-4 right-4 z-10 pointer-events-none">
            {meter}
          </div>
        )}
      </div>
    </div>
  </div>
);
```

**Verify:** Import vào `AirTrackLab.tsx` → visual check layout đúng.

---

### Task UX-4: DataReadout Component
**File:** `src/components/ui/core/DataReadout.tsx` [NEW]

```tsx
interface DataReadoutProps {
  label: string;
  value: number | string;
  unit?: string;
  theory?: number;      // Giá trị lý thuyết để so sánh
  precision?: number;
}

export const DataReadout: React.FC<DataReadoutProps> = ({
  label, value, unit, theory, precision = 3
}) => {
  const numVal = typeof value === 'number' ? value : parseFloat(value as string);
  const errorPct = theory != null && theory !== 0
    ? Math.abs((numVal - theory) / theory * 100)
    : null;
  const color = errorPct == null ? 'text-white'
    : errorPct < 2 ? 'text-emerald-400'
    : errorPct < 10 ? 'text-yellow-400'
    : 'text-red-400';

  return (
    <div className="flex justify-between items-baseline py-1 border-b border-white/5">
      <span className="text-slate-400 text-xs">{label}</span>
      <span className={`font-mono text-sm ${color}`}>
        {typeof value === 'number' ? value.toFixed(precision) : value}
        {unit && <span className="text-slate-500 text-xs ml-1">{unit}</span>}
      </span>
    </div>
  );
};
```

---

### Task UX-5: Fix @ts-ignore (Audit)

Với mỗi `@ts-ignore` trong codebase:

| File | Lý do | Hành động |
|---|---|---|
| `NewtonRingsPiP.tsx` L33 | R3F JSX element | Thêm comment: `// R3F JSX: 'mesh' not in IntrinsicElements — augmented globally in declarations.d.ts` |
| `GradeSelector.tsx` L41, L58 | Third-party lib | Thêm comment giải thích lib nào |
| `CommandPalette.tsx` L3 | Import type thiếu | Thêm `@types/` hoặc comment |
| `PDFExportModal.tsx` L5, L7 | jspdf types | Install `@types/jspdf` nếu có |
| `RippleTank3D.tsx` L175, L181 | R3F JSX | Comment giải thích |
| `DiegeticControl.tsx` L56 | R3F JSX | Comment giải thích |
| `DamEnvironment.tsx` L41 | R3F JSX | Comment giải thích |

---

## 3. HỆ THỐNG 2: LAB MODULES — CRITICAL BUGS

### Task LAB-2: ThermodynamicsLab Fix (QUICK WIN)
**File:** `src/modules/lab-thermodynamics/ThermodynamicsLab.tsx`

```
CHẨN ĐOÁN: Tìm logic gán màu cho particle.
Bug pattern: if (x < width/2) → hot color
Fix pattern: if (props[i*4+2] === 1) → hot color (type stored at spawn time)
```

**Verify:** Chạy scenario "Trộn khí": hot particles phải giữ màu đỏ sau khi trộn.

---

### Task LAB-5: ESLint Quick Fix
**Files:** `scripts/fix_all_imports.cjs` (L26), `scripts/repair_encoding.js` (L5), `scripts/test_models.js` (L18)

```javascript
// Thêm prefix _ vào tên biến không dùng:
const _newPaths = ...;    // fix_all_imports.cjs
const _outputPath = ...;  // repair_encoding.js
const _result = ...;      // test_models.js
```

**Verify:** `npm run lint` → exit code 0, 0 warnings.

---

### Task LAB-4: AtwoodLab — m1/m2 Sliders + Real-time Telemetry
**File:** `src/modules/lab-mechanics/experiments/PulleySystemLab.tsx`

**Physics:**
```
a_theory = (m1 - m2) * g / (m1 + m2)    [g = 9.81]
T_theory = 2 * m1 * m2 * g / (m1 + m2)

a_actual = delta_velocity / delta_time   [từ Rapier]
error% = |a_actual - a_theory| / a_theory * 100
```

**UI cần thêm:**
- Slider m1 (0.1 → 5.0 kg, step 0.1)
- Slider m2 (0.1 → 5.0 kg, step 0.1)
- DataReadout: a_lý_thuyết, a_thực, T_lý_thuyết, sai số%
- Khi m1 = m2 → cân bằng → alert "Cân bằng — không có gia tốc"

---

### Task LAB-1: ElectrostaticsLab — Dynamic Simulation
**File:** `src/modules/lab-electromagnetism/ElectrostaticsLab.tsx`

**Physics loop (60FPS):**
```typescript
// Với mỗi cặp điện tích (qi, qj):
const r = distance(qi.pos, qj.pos);
const F = K * Math.abs(qi.charge * qj.charge) / (r * r);  // K = 8.99e9
const dir = normalize(qj.pos - qi.pos);
const sign = qi.charge * qj.charge > 0 ? -1 : 1;          // cùng dấu = đẩy
qi.velocity += (F * sign * dir / qi.mass) * dt;
qi.pos += qi.velocity * dt;

// BUG-019: Field lines PHẢI anchor tại tọa độ vật lý của charge
// KHÔNG dùng ellipse tổng quát
```

**Verify:** +10nC và -10nC: hút nhau → di chuyển lại gần. +10nC và +10nC: đẩy nhau.

---

### Task LAB-6: OpticsLab — Curved Mirrors
**File:** `src/modules/lab-optics/OpticsLab.tsx`

```typescript
// Thêm element types: 'concave_mirror' | 'convex_mirror'
// Ray reflection: reflect(rayDir, normal) = rayDir - 2 * dot(rayDir, normal) * normal
// Normal tại điểm hit trên gương cong = normalize(center - hitPoint)
// Focal length: f = R / 2 (concave dương, convex âm)
```

---

## 4. HỆ THỐNG 3: FRONTEND ARCHITECTURE

### Task FE-1: Tích hợp LabShell vào tất cả labs

**Thứ tự ưu tiên (ít risk nhất trước):**
1. `AirTrackLab.tsx` — Lab có sidebar rõ ràng nhất, dễ refactor nhất
2. `AtwoodLab/PulleySystemLab.tsx` — Sau khi LAB-4 xong
3. `ThermodynamicsLab.tsx` — Sau LAB-2
4. Các lab còn lại

**Pattern chuẩn — Controller Shell (ARCH-006):**
```tsx
export const SomeLab = () => {
  useEffect(() => () => useSomeStore.getState().reset(), []);
  return (
    <LabShell
      title="Tên Lab"
      sidebar={<SidebarControls />}
      canvas={<LabCanvas3D />}
      meter={<DataPanel />}
    />
  );
};
```

### Task FE-3: Keyboard Shortcuts Hook
**File:** `src/core/hooks/useLabShortcuts.ts` [NEW]

```typescript
export const useLabShortcuts = (actions: {
  togglePlay?: () => void;
  reset?: () => void;
  toggleVectors?: () => void;
}) => {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return; // Không trigger khi typing
      if (e.code === 'Space') { e.preventDefault(); actions.togglePlay?.(); }
      if (e.code === 'KeyR' && !e.ctrlKey) actions.reset?.();
      if (e.code === 'KeyV') actions.toggleVectors?.();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [actions]);
};
```

---

## 5. HỆ THỐNG 4: BACKEND

### Task BE-1: Lab-Specific AI Hints
**File:** `server.js` (MODIFY) + `src/core/services/aiService.ts` (MODIFY)

```javascript
// Endpoint: POST /api/lab-hint
app.post('/api/lab-hint', async (req, res) => {
  const { labId, context, question } = req.body;
  const prompt = buildLabPrompt(labId, context, question);
  const hint = await callGemini(prompt);
  res.json({ hint, formula: extractFormula(hint) });
});

// Prompt templates per lab:
const LAB_PROMPTS = {
  atwood: ({ m1, m2, a_actual, a_theory }) =>
    `Học sinh thí nghiệm Máy Atwood: m1=${m1}kg, m2=${m2}kg.
     Gia tốc đo: ${a_actual.toFixed(2)} m/s². Lý thuyết: ${a_theory.toFixed(2)} m/s².
     Sai số: ${Math.abs((a_actual-a_theory)/a_theory*100).toFixed(1)}%.
     Giải thích ngắn gọn lý do sai số (ma sát, quán tính ròng rọc) bằng tiếng Việt, < 100 chữ.`,
  pendulum: ({ L, T_actual, T_theory }) => `...`,
  optics: ({ element, angle_i, angle_r }) => `...`,
};
```

---

## 6. VERIFY MASTER CHECKLIST

```bash
# Sau mỗi Phase — BẮT BUỘC:
npx tsc --noEmit                  # 0 errors
npm run lint                      # 0 warnings
npm run build                     # Build thành công

# Sau Phase 3 (Physics):
# Mở http://localhost:3000
# Test ThermodynamicsLab → Scenario trộn khí → màu đúng
# Test AtwoodLab → m1=5, m2=2 → a ≈ 4.21 m/s²
# Test ElectrostaticsLab → 2 điện tích di chuyển

# Full System Check:
# Switch qua 5 labs → không có canvas đen
# Reload page → không có crash
```

---

## 7. ANTI-PATTERNS TUYỆT ĐỐI KHÔNG LÀM

```
❌ useState trong useFrame/requestAnimationFrame → ARCH-007
❌ gl.forceContextLoss() → BUG-025
❌ scene.traverse + dispose() → BUG-018
❌ Field lines dùng ellipse tổng quát → BUG-019
❌ document.getElementById trong React → BUG-016
❌ @ts-ignore không có comment → Tech debt
❌ Sửa nhiều file cùng lúc mà không verify giữa chừng → Karpathy Rule 3
❌ Viết code trước khi có plan → .clinerules §1
```

---

## 8. THỨ TỰ THỰC HIỆN KHUYẾN NGHỊ

```
Ngày 1: UX-2 → LAB-5 → UX-5
         (Tokens, ESLint, @ts-ignore — không risk, quick wins)

Ngày 2: UX-4 → UX-1 → FE-3
         (Shared components, test trong AirTrackLab)

Ngày 3: LAB-2 → LAB-4
         (Critical physics bugs — verify bằng calculator trước)

Ngày 4: FE-1 (LAB-1)
         (ElectrostaticsLab Coulomb — phức tạp nhất)

Ngày 5: LAB-6 → FE-1 (integrate LabShell)
         (Mirror optics + đồng bộ layout)

Ngày 6+: BE-1 → BE-2
          (Backend AI hints + Firebase)
```
