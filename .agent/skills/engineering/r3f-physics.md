# SKILL: R3F + Three.js + Rapier Physics
# Đọc file này khi: sửa 3D scene, physics, WebGL, field lines
# Phiên bản: V1.0 — 2026-05-21

---

## Canvas Structure (Mandatory)

```tsx
// ✅ Pattern bắt buộc cho Lab modules
<Canvas>
  <Suspense fallback={null}>
    <WebGLGarbageCollector /> {/* từ useWebGLCleanup.ts */}
    <Physics>
      <SceneObjects />
    </Physics>
    <OrbitControls />
    <Environment />
  </Suspense>
</Canvas>
```

---

## WebGL Cleanup (CRITICAL — BUG-018, BUG-025)

```typescript
// ✅ ĐÚNG — dispose memory, KHÔNG kill context
return () => {
  if (gl?.renderLists) gl.renderLists.dispose();
  if (gl) gl.dispose();
  // KHÔNG gl.forceContextLoss() khi navigate — giết context vĩnh viễn
};

// ❌ NGUY HIỂM — phá Drei Shared Geometry Cache
scene.traverse((obj) => {
  if (obj.geometry) obj.geometry.dispose(); // ← BAN
  if (obj.material) obj.material.dispose();
});
```

---

## Geometry Validation (BUG-017)

```typescript
// ✅ LUÔN clamp trước khi dùng
const wireLength = Math.max(0.01, computedLength);
if (wireLength <= 0.01) return null;
<Cylinder args={[0.01, 0.01, wireLength, 8]} />

// ❌ Three.js không báo lỗi với giá trị âm — render sai
<Cylinder args={[0.01, 0.01, -0.5, 8]} />
```

---

## Field Lines / Physics Visualization (BUG-019)

```typescript
// ✅ Field lines PHẢI anchor tại tọa độ vật lý thực
const POLE_X = 1.4; // khớp với vị trí geometry của magnet
const x = lerp(-POLE_X, POLE_X, t);
const r = Math.sin(t * Math.PI) * loopHeight;

// ❌ Ellipse tổng quát không anchor vào poles
const x = amplitude * Math.sin(t); // không biết poles ở đâu
```

---

## Mesh Rules (BUG-022)

```tsx
// ✅ mesh chỉ có 1 geometry child
<mesh>
  <sphereGeometry args={[1, 32, 32]} />
  <meshStandardMaterial color="red" />
</mesh>

// ❌ duplicate geometry — silent override
<mesh>
  <sphereGeometry args={[1]} />
  <sphereGeometry args={[2]} /> {/* ← ghi đè silent */}
</mesh>
```

---

## ThreeEvent Types (BUG-023)

```typescript
// ✅ Explicit ThreeEvent type
import { ThreeEvent } from '@react-three/fiber';
const handleClick = (e: ThreeEvent<MouseEvent>) => { ... }

// ❌ any
const handleClick = (e: any) => { ... }
```

---

## Web Workers (BUG-021)

```typescript
// ✅ Worker trong component lifecycle
const workerRef = useRef<Worker>();
useEffect(() => {
  workerRef.current = new Worker(...);
  return () => workerRef.current?.terminate();
}, []);

// ❌ Module-level Worker — global leak
const worker = new Worker(...); // ← không cleanup được
```

---

## Physics Constants

```typescript
const G = 9.81;              // m/s² — trọng trường
const MU_0 = 4e-7 * Math.PI; // H/m — độ từ thẩm
// SGK VL12: T = 2π√(L/g), U = IR, F = qvB·sin(α)
// Error tolerance: < 5%
```
