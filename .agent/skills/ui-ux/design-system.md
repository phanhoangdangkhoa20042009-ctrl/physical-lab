# SKILL: UI/UX Design System
# Đọc file này khi: sửa UI, thêm component mới, styling
# Phiên bản: V1.0 — 2026-05-21

---

## Design Language — "Dark Sci-Fi Lab"

Phong cách: **Dark glassmorphism + Scientific precision**
Cảm hứng: Linear.app + Framer + Apple Vision Pro spatial UI

### Color Palette

```typescript
// Primary backgrounds
--bg-base:     #0a0a0f    // Gần đen, hint blue
--bg-surface:  #111118    // Surface layer
--bg-elevated: #1a1a26    // Cards, panels

// Glass effect
--glass-bg:    rgba(255,255,255,0.04)
--glass-border:rgba(255,255,255,0.08)
--glass-blur:  backdrop-filter: blur(12px)

// Accent — Electric Blue (physics/energy)
--accent:      #4f9eff    // Primary action
--accent-glow: rgba(79,158,255,0.3)

// Semantic
--success:     #22c55e
--warning:     #f59e0b
--danger:      #ef4444
--physics:     #a78bfa    // Purple cho physics data

// Text
--text-primary:   #f0f0ff
--text-secondary: rgba(240,240,255,0.6)
--text-muted:     rgba(240,240,255,0.3)
```

### Typography

```typescript
// Font stack
--font-sans: 'Inter', -apple-system, sans-serif
--font-mono: 'JetBrains Mono', 'Fira Code', monospace

// Sizes
--text-xs:   0.75rem   // 12px
--text-sm:   0.875rem  // 14px
--text-base: 1rem      // 16px
--text-lg:   1.125rem  // 18px
--text-xl:   1.25rem   // 20px
```

### Spacing

```typescript
--space-1: 0.25rem  // 4px
--space-2: 0.5rem   // 8px
--space-3: 0.75rem  // 12px
--space-4: 1rem     // 16px
--space-6: 1.5rem   // 24px
--space-8: 2rem     // 32px
```

---

## Component Patterns

### Glass Card

```tsx
// ✅ Glassmorphism panel
<div style={{
  background: 'rgba(255,255,255,0.04)',
  border: '1px solid rgba(255,255,255,0.08)',
  backdropFilter: 'blur(12px)',
  borderRadius: '12px',
  padding: '16px',
}}>

// ❌ KHÔNG dùng background đặc trong panels
<div style={{ background: '#1a1a26' }}> // ← flat, không glassmorphism
```

### Lab Control

```tsx
// ✅ Slider với sci-fi style
<input type="range" className="lab-slider" />
// CSS: accent-color: #4f9eff; height: 2px;

// ✅ Value readout
<span className="font-mono text-sm text-[#4f9eff]">
  {value.toFixed(3)} m/s
</span>
```

### Micro-animations

```tsx
// ✅ Framer Motion — subtle, không gây lag
<motion.div
  initial={{ opacity: 0, y: 4 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.2, ease: 'easeOut' }}
>

// ❌ KHÔNG animate 60FPS với JS
// Dùng CSS transitions cho hover states
```

---

## Rules

1. **Dark mode only** — không cần light mode trong lab
2. **Glass over opaque** — panels phải backdropFilter blur
3. **Monospace cho data** — mọi số vật lý dùng font-mono
4. **Accent duy nhất** — chỉ dùng #4f9eff cho primary actions
5. **Purple cho physics** — data visualization dùng #a78bfa
6. **Không text quá nhỏ** — min text-sm (14px)
7. **Animation < 200ms** — tránh ảnh hưởng FPS R3F
