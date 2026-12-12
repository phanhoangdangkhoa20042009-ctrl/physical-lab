# VIRTUAL PHYSICS LABORATORY ECOSYSTEM
## MASTER ARCHITECTURE & MODULAR MIGRATION PLAN (V2.0)

**Positioning:** Nền tảng mô phỏng vật lý giáo dục mang tư duy kỹ thuật công nghiệp (Engineering-inspired). 
Được thiết kế để phá vỡ ảo tưởng "mô phỏng vạn năng" (The Everything App Trap), hướng tới sự chính xác tuyệt đối trong từng phân hệ vật lý chuyên biệt và chạy mượt mà trên môi trường Web/Browser.

---

## I. NHỮNG VẤN ĐỀ CỐT LÕI ĐÃ ĐƯỢC GIẢI QUYẾT TRONG BẢN QUY HOẠCH NÀY

1. **Vấn đề "Giant Sandbox" (Sự sụp đổ của trạng thái):** Việc cố gắng gộp chung Cơ học (3D Rigid Bodies), Mạch điện (2D Node-based), và Nhiệt học (Grid-based PDEs) vào cùng một không gian mô phỏng dẫn đến bùng nổ độ phức tạp ma trận, làm giảm FPS trầm trọng và gây rò rỉ bộ nhớ (Memory Leak) WebGL.
   *Giải pháp:* Chuyển đổi sang **Kiến trúc Modular Topic-Based** (Phân hệ độc lập).
2. **Vấn đề VFX can thiệp Physics:** Hiệu ứng hình ảnh (Tia lửa, Hồ quang) trước đây được tính toán lẫn lộn với vật lý, gây sai lệch kết quả.
   *Giải pháp:* Phân tách hoàn toàn luồng dữ liệu thông qua **Event-Driven Architecture** (Physics -> Event Bus -> VFX).
3. **Vấn đề rác dữ liệu (Zombie State):** Khi chuyển từ thí nghiệm này sang thí nghiệm khác, các biến số và listener không được dọn sạch.
   *Giải pháp:* Áp dụng **Strict Lifecycle Management** (Mount/Unmount/Dispose) cho từng Lab.

---

## II. THE 8-PHASE MODULAR IMPLEMENTATION PLAN

Lộ trình được cấu trúc lại hoàn toàn, loại bỏ các yếu tố rườm rà (UI/UX phụ trợ, Hệ thống nạp bài giảng tĩnh) để tập trung 100% vào năng lực cốt lõi: **Sự chính xác của Engine Vật lý và Kiến trúc Cô lập (Isolation).**

### Nhóm 1: Nền tảng Hệ thống & Công cụ đo lường (Foundation)

#### PHASE 1: Clean Architecture & Technical Debt Eradication (ĐÃ HOÀN THÀNH)
- **Mục tiêu:** Quét sạch các đoạn code thử nghiệm ("romantic engineering"), trích xuất các công cụ dùng chung (RingBuffer, DAQ).
- **Kỹ thuật:** Xây dựng Dependency Graph, loại bỏ vòng lặp phụ thuộc (Circular dependencies).
- **Kết quả:** Codebase tinh gọn, sẵn sàng cho các engine nặng.

#### PHASE 2: Unified Orchestration & ECS Foundation (ĐÃ HOÀN THÀNH)
- **Mục tiêu:** Xây dựng khung quản lý trạng thái (State Management) dựa trên Entity-Component-System (ECS) để tách biệt Dữ liệu (Data) khỏi Hiển thị (View).
- **Kỹ thuật:** Sử dụng Zustand kết hợp với Refs mutation cho các vòng lặp tần số cao (60FPS) để đạt mục tiêu Zero-Allocation.
- **Giao thức:** `Physics Loop (Logic) -> Shared State -> Render Loop (Three.js)`.

#### PHASE 3: Domain Primitives Framework (ĐÃ HOÀN THÀNH)
- **Mục tiêu:** Tiêu chuẩn hóa các thực thể vật lý (Apparatus). Bất kể là Điện trở hay Khối nặng, tất cả đều phải tuân theo một Abstract Class/Interface chung về Thuộc tính (Mass, Resistance) và Trạng thái (Position, Velocity, Voltage).

#### PHASE 4: DAQ, Measurement & Real-time Analytics (ĐÃ HOÀN THÀNH)
- **Mục tiêu:** Hệ thống thu thập dữ liệu (Data Acquisition) chuẩn công nghiệp.
- **Kỹ thuật:** RingBuffers tốc độ cao không cấp phát bộ nhớ rác, Oscilloscope đa kênh với hệ thống Trigger (Rising/Falling edge).

---

### Nhóm 2: Chuyên môn hóa Engine & Môi trường độc lập (Core Value)

#### PHASE 5: Implementation of Domain-Specific Solvers (ĐANG THỰC THI)
- **Mục tiêu:** Tích hợp các bộ giải toán học (Solvers) tối ưu nhất cho *từng* lĩnh vực, không dùng một solver chung chung.
- **Chi tiết kỹ thuật:**
  - **Mạch điện (Circuit):** Modified Nodal Analysis (MNA) kết hợp Newton-Raphson cho linh kiện phi tuyến (Diode).
  - **Cơ học (Mechanics):** Sử dụng Rapier3D (Rust/WASM) cho Rigid Body Dynamics, Constraints (Khớp nối, Ròng rọc) và Raycasting.
  - **Nhiệt học (Thermodynamics):** Finite Difference Method (FDM) trên Grid 2D.
- **Tiêu chuẩn:** Phải đạt độ chính xác giải tích (Analytical match) >= 99.5%.

#### PHASE 6: Modular Topic-Based Labs Architecture (TÂM ĐIỂM KIẾN TRÚC)
- **Mục tiêu:** Chia cắt dự án thành các "Phòng thí nghiệm" (Labs) biệt lập. Tránh hội chứng "Everything App" gây phình to hệ thống.
- **Cấu trúc Labs:**
  1. `Mechanics Lab`: Động lực học, động học, va chạm đàn hồi/mềm.
  2. `Electromagnetism Lab`: Từ trường tĩnh, cảm ứng điện từ (Faraday).
  3. `Circuit Lab`: Mạch điện xoay chiều/một chiều, đo lường tín hiệu.
  4. `Optics Lab`: Quang hình học (Raymarching), Quang sóng (Giao thoa).
- **Quy tắc Lifecycle (Bắt buộc):**
  - Mọi Lab đều có hàm `initialize()` và `dispose()`.
  - Khi chuyển Lab, bộ nhớ WebGL (Geometries, Materials, Textures), Rapier World, và Web Workers **phải được giải phóng hoàn toàn** (`scene.clear()`, `renderer.dispose()`).

---

### Nhóm 3: Hiển thị nâng cao & Kiểm định chất lượng (Finalization)

#### PHASE 7: Decoupled VFX, Shaders & Capability Tiering
- **Mục tiêu:** Hệ thống hình ảnh đẳng cấp mà không phá vỡ logic vật lý.
- **Kỹ thuật:**
  - **Event-Driven VFX:** Lỗi chạm chập mạch sinh ra event `ARC_FLASH`. Lớp VFX lắng nghe event này và kích hoạt Post-processing Bloom + Particle System. Nếu tắt lớp VFX, logic mạch điện vẫn chạy đúng.
  - **Capability Tier Detector:** Tự động đo đạc FPS thiết bị trong 3 giây đầu. Nếu `< 30FPS`, tự động fallback tắt đổ bóng (Shadows), tắt Volumetric Shaders và hạ mật độ hạt (Particles).

#### PHASE 8: Extreme Automated QA & Deterministic Verification
- **Mục tiêu:** 100% không có lỗi hồi quy (Regression-free) và không có rò rỉ bộ nhớ (Zero Memory Leak).
- **Kỹ thuật:**
  - **Browser-Use E2E Testing:** Sử dụng AI/Bot để tự động hóa click, kéo thả liên tục ở tốc độ cao (Chaos Testing) xuyên suốt các Lab.
  - **Memory Profiling:** Kiểm tra lượng JS Heap size sau mỗi lần chuyển đổi (Mount/Unmount) Lab trong Phase 6.
  - **Physics Snapshots:** So sánh output tọa độ/vận tốc tại Frame 1000 với kết quả chuẩn đã lưu (Golden Master Testing) để đảm bảo tính Deterministic.

---

## III. CHIẾN LƯỢC TRIỂN KHAI CHO MODULE HIỆN TẠI (MECHANICS LAB)
Dựa trên kiến trúc mới, công việc tiếp theo cho phân hệ `MechanicsBuilder.tsx` là:
1. **Cô lập Store:** Đảm bảo `mechanicsStore.ts` không chia sẻ state rác sang các Lab khác. Khi component unmount, gọi lệnh `mechanicsStore.getState().reset()`.
2. **Khớp nối (Constraints):** Xây dựng các loại Joint nâng cao của Rapier (Spherical, Prismatic, Revolute) để mô phỏng ròng rọc, đòn bẩy.
3. **Công cụ đo lường vật lý (Meter):** Cắm các Measurement Nodes vào các khối RigidBody để đo Động năng (Kinetic Energy) và Thế năng (Potential Energy) theo thời gian thực.
