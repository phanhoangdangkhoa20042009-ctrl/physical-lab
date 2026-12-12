# SKILL: TypeScript + React Patterns
# Đọc file này khi: viết hooks, components, stores, types mới
# Phiên bản: V1.0 — 2026-05-21

---

## Zustand Store Pattern

```typescript
// ✅ Chuẩn — luôn có reset(), actions co-located
import { create } from 'zustand';

interface LabState {
  mode: 'build' | 'play';
  entities: Record<string, Entity>;
  setMode: (mode: 'build' | 'play') => void;
  reset: () => void; // BẮT BUỘC
}

export const useLabStore = create<LabState>((set, get) => ({
  mode: 'build',
  entities: {},
  setMode: (mode) => set({ mode }),
  reset: () => set({ mode: 'build', entities: {} }),
}));

// ✅ Trong 60FPS useFrame — KHÔNG dùng useState
useFrame(() => {
  const { mode } = useLabStore.getState(); // getState(), không phải hook
  if (mode !== 'play') return;
});

// ❌ KHÔNG — stale closure
const [mode] = useState(store.mode);
useFrame(() => { if (mode !== 'play') return; }); // mode cũ
```

---

## Component Pattern

```typescript
// ✅ Arrow function components
export const MechanicsBuilder: React.FC = () => { ... }

// ✅ Explicit return types
export const useWebGLCleanup = (): void => { ... }

// ✅ useRef thay document.getElementById
const timerRef = useRef<HTMLSpanElement>(null);
// trong RAF:
if (timerRef.current) timerRef.current.innerText = `${t.toFixed(3)}s`;

// ❌ KHÔNG
document.getElementById('timer').innerText = '...';
```

---

## TypeScript Rules

```typescript
// ✅ unknown + type guard thay any
function processData(input: unknown): string {
  if (typeof input === 'string') return input;
  throw new Error('Expected string');
}

// ✅ const assertions cho literal types
const NODE_TYPES = ['pendulum', 'ball', 'spring'] as const;
type NodeType = typeof NODE_TYPES[number];

// ❌ any (phải giải thích nếu dùng)
const data: any = ...; // ← không được, dùng unknown
```

---

## Import Rules

```typescript
// ✅ Trong src/core/ — dùng @/ alias
import { useWebGLCleanup } from '@/src/core/hooks/useWebGLCleanup';

// ✅ ThemeContext — exact path
import { useTheme } from '@/src/app/providers/context/ThemeContext';

// ✅ Trong cùng module — relative ok
import { LabToolbar } from './ui/LabToolbar';

// ❌ relative trong src/core/
import { something } from '../../hooks/useX'; // ← bug magnet
```

---

## Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Components | PascalCase | `MechanicsBuilder` |
| Hooks | camelCase + use | `useWebGLCleanup` |
| Stores | camelCase + Store | `mechanicsStore.ts` |
| Constants | UPPER_SNAKE_CASE | `POLE_X = 1.4` |
| Types | PascalCase | `MechEntity` |
