---
description: Verify Visual Core (Phase 1) features
---

# CHECKPOINT 1: Visual Components
1. **GlassCards Interaction**:
    - Hover over widgets in the dashboard.
    - [ ] Confirm spotlight effect follows cursor.
    - [ ] Confirm subtle 3D tilt effect works.
    - [ ] Confirm "frosted glass" blur is visible against background.

2. **Haptic Buttons**:
    - [ ] Hover SideBar buttons: Confirm scale + glow effect.
    - [ ] Click SideBar buttons: Confirm "click" animation (scale down).

3. **Hero 3D Header**:
    - [ ] Confirm floating icosahedron in dashboard header.
    - [ ] Confirm it rotates slowly.
    - [ ] Confirm it is non-intrusive (screen blend properties).

# CHECKPOINT 2: Adaptive Dashboard (Bento Grid)
1. **Drag & Drop**:
    - [ ] Click and hold a widget (e.g., "Tiến độ ghi nhớ").
    - [ ] Drag it to a new position.
    - [ ] Release and confirm it snaps into place.
    - [ ] Reload page (`F5`) and confirm order persists.

2. **Add Widget**:
    - [ ] Click "Thêm tiện ích".
    - [ ] Toggle a widget (e.g., Music Player) and confirm it appears.

# CHECKPOINT 3: Theme System (Liquid Transition)
1. **Color Palette**:
    - Locate the Palette Switcher in the Sidebar footer (circles).
    - [ ] Click 'Cyan' (Ocean). Confirm accents change to Cyan.
    - [ ] Click 'Orange' (Sunset). Confirm accents change to Orange.

2. **Liquid Dark/Light Mode**:
    - Locate the Sun/Moon toggle button.
    - [ ] Click it.
    - [ ] **CRITICAL**: Confirm a circle MASK expands from your cursor position to reveal the new theme.
    - [ ] Confirm the entire app switches to Light/Dark mode.
