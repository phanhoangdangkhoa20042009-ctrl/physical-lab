# THE CURRICULUM-SCALE VIRTUAL PHYSICS ECOSYSTEM
**Absolute Master Directive & Architecture Blueprint**

*Tài liệu này là Thiết kế Tổng thể Tối thượng (Single Source of Truth) định hình toàn bộ dự án Physical Lab. Nó không định nghĩa một "trò chơi mô phỏng", mà định nghĩa một **Hệ sinh thái Giáo dục Vật lý Toàn diện (Curriculum-Scale Physics Ecosystem)**.*

---

## 1. COMPLETE SYSTEM ARCHITECTURE
Mọi hệ thống kỹ thuật đều phục vụ mục đích giáo dục.
- **Simulation Scheduler:** Timestep cố định (Fixed-dt) trên Web Worker, đảm bảo tính Deterministic.
- **ECS (Entity Component System):** Dữ liệu vật lý (Entity) tách rời hoàn toàn khỏi 3D (View). 
- **Event Bus:** Giao tiếp lỏng (Loose coupling). Chập mạch ở Physics Core bắn event `short_circuit` $\to$ Visualizer tự động sinh tia lửa điện.
- **State Versioning:** Lưu trạng thái toàn cục ở dạng Immutable Snapshots phục vụ Undo/Redo/Replay.

## 2. EXPERIMENT ECOSYSTEM BLUEPRINT
Mọi thí nghiệm không đứng độc lập mà nằm trong một hệ sinh thái tương tác:
- **Nguyên lý:** Năng lượng và thông tin có thể truyền qua lại giữa các phòng Lab (Ví dụ: Cơ năng $\to$ Máy phát điện $\to$ Điện năng $\to$ Nhiệt năng).
- **Multi-Stage Pipelines:** Máy phát sóng âm $\to$ Ống cộng hưởng $\to$ Sensor thu âm $\to$ Màn hình FFT phân tích phổ. 

## 3. MASTER KNOWLEDGE GRAPH STRUCTURE
Toàn bộ kiến thức vật lý được map thành Đồ thị Tri thức (Knowledge Graph):
- **Nodes:** Concept (Điện thế, Từ thông, Động lượng).
- **Edges:** Quan hệ toán học / Nhân quả ($V = E \cdot d$, $\Delta \Phi \to EMF$).
- Mỗi node chứa: *Công thức cơ bản, Hiểu lầm kinh điển (Misconceptions), Bài thí nghiệm liên quan, Dụng cụ cần thiết*.
*(Ví dụ: Khi học sinh click vào "Từ thông", hệ thống gợi ý bài thí nghiệm "Nam châm rơi qua ống đồng").*

## 4. COMPLETE APPARATUS HIERARCHY
Bộ khung "Lego Vật lý" tái sử dụng được (Reusable Scientific Apparatus):
- **Electrical:** Pin (Acquy), Nguồn AC/DC, Tụ điện, Điện trở, Cuộn cảm, Transformer, Diode, Transistor, Relay, Logic Gates.
- **Mechanical:** Xe lăn (Carts), Lò xo, Ròng rọc, Bánh đà, Con lắc, Bánh răng.
- **Optics:** Nguồn Laser, Thấu kính (Hội tụ/Phân kỳ), Gương, Lăng kính, Cách tử nhiễu xạ, Kính phân cực, Cáp quang.
- **Waves:** Bể sóng nước (Ripple tank), Nguồn rung, Ống cộng hưởng, Màng loa.
- **Thermal:** Nguồn nhiệt, Buồng pít-tông, Bể trao đổi nhiệt.
- **Modern/Particle:** Súng nã Electron (Electron gun), Bộ phát Photon, Ống CRT.

## 5. EDUCATIONAL WORKFLOW DESIGN
Mô phỏng quy trình nghiên cứu khoa học thực tế:
`Hypothesis $\to$ Build setup $\to$ Experiment $\to$ Measure $\to$ Analyze $\to$ Error analysis $\to$ Conclusion`
- **Beginner Mode:** UI khóa (Safe Mode), có hướng dẫn (Visual overlays), tương tác trực quan.
- **Intermediate Mode:** Tự lắp ráp, đo lường số liệu cơ bản, nhập công thức tính toán.
- **Advanced Mode:** Hệ thống không lý tưởng (có ma sát, R_leak, ESR). Bắt buộc phải tính Sai số (Tolerance/Drift).
- **Scientific Mode:** Truy cập raw data, gắn các Script hooks (Python/JS) để tự động hóa (Experiment automation).

## 6. SCIENTIFIC ANALYSIS SYSTEMS (MEASUREMENT FIRST-CLASS)
Đo lường là trái tim của phòng thí nghiệm:
- **Dụng cụ Đo:** Multimeter, Oscilloscope, Thermal Camera, Spectrum Analyzer, Field Probes, Force/Pressure Sensors.
- **Đặc tính Sensor:** Có nhiễu (Noise), Sai số (Uncertainty), Giới hạn đo (Saturation/Clipping), Độ trễ (Drift).
- **Công cụ Phân tích (Analysis Tools):** Đồ thị X-Y, Phân tích phổ FFT, Bode plots, Nyquist plots. Cho phép trích xuất (Export) ra CSV để xử lý ngoài.

## 7. EXPERIMENT GENERATION FRAMEWORK
Không code tay từng bài thí nghiệm. Mọi bài được sinh ra từ:
**[Apparatus] + [Physics Core] + [Measurement Workflow] + [JSON Preset] = Generated Experiment**
*(Ví dụ: Chỉ cần thay đổi 1 dòng trong file JSON `slit_count: 2`, bài Nhiễu xạ lỗ tròn lập tức biến thành bài Giao thoa khe Young kép).*

## 8. MISCONCEPTION & FAILURE EDUCATION SYSTEM
Không chặn lỗi, dùng lỗi để dạy vật lý (Failure-driven learning):
- **Sửa sai lầm (Misconception):** Sửa ảo tưởng "Electron chạy cực nhanh" bằng chế độ Drift Velocity (electron trôi như sên).
- **Học từ sự Phá hoại (Failure Education):**
  - *Nối tắt:* Bốc cháy $\to$ Bài học về Joule Heating.
  - *Quá áp Tụ điện:* Đánh thủng kính $\to$ Bài học Dielectric Breakdown.
  - *Sóng cộng hưởng sai:* Cầu gãy $\to$ Bài học Resonance Catastrophe.

## 9. CROSS-DOMAIN MULTI-PHYSICS INTERACTION
Kết nối các miền vật lý:
- Cơ học $\leftrightarrow$ Điện từ (Máy phát điện, Railgun).
- Điện $\leftrightarrow$ Nhiệt (Hiệu ứng Joule, Nhiệt điện trở).
- Sóng $\leftrightarrow$ Quang học (Chứng minh ánh sáng là sóng qua nhiễu xạ).

## 10. SIMULATION FIDELITY & PERFORMANCE STRATEGY
Không Simulate Brute-Force.
- **High Fidelity:** Lõi phương trình vi phân (RK4) cho Mạch điện/Cơ học.
- **Medium Fidelity:** Truyền nhiệt (Grid-based approximation), Lan truyền sóng.
- **Approximate (VFX):** Số lượng electron bay (chỉ vẽ tượng trưng), Tia lửa điện, Khói (Post-processing particle).
- **Capability Fallback:** Máy tính yếu tự động ngắt Shader khói lửa, giảm Sub-steps, ưu tiên giữ vững độ chính xác của Toán học cốt lõi (60 FPS Target).

## 11. CURRICULUM MAPPING SYSTEM
Map 100% chương trình học từ THCS $\to$ Đại học (Mechanics, Electromagnetism, Electrostatics, Optics, Waves, Thermodynamics, Semiconductors, Modern Physics). 

## 12. TEACHER & CLASSROOM SYSTEMS
- **Presentation Mode:** Giáo viên trình chiếu với các Overlay công thức khổng lồ.
- **Lesson Presets:** Bấm 1 nút setup xong toàn bộ hệ thống thấu kính.
- **Assessment/Challenge Mode:** Phát cho học sinh một "Blackbox" (mạch kín) bắt dùng Oscilloscope đo và đoán bên trong có linh kiện gì.

## 13. SAVE/REPLAY & SERIALIZATION SYSTEMS
- Serialization toàn bộ Scene thành JSON dung lượng nhỏ.
- Cho phép Save/Load cấu hình phòng thí nghiệm.
- **Deterministic Replay:** Lưu lại hạt giống (Seed) và sự kiện bấm chuột $\to$ Replay lại thí nghiệm y hệt 100% không sai lệch 1 khung hình.

## 14. PLUGIN & EXTENSIBILITY ARCHITECTURE
- Mở API để sinh viên/lập trình viên tự viết thêm Apparatus (Ví dụ: Sinh viên tự code component Diode đường cong phi tuyến) cắm vào Engine mà không cần sửa Core codebase.

---
**FINAL GOAL MET:** Biến dự án thành "Virtual Physics University" - nơi học sinh học bằng trực giác, sinh viên học bằng phân tích, và mọi hiện tượng vô hình trở nên Hữu hình, Đo lường được, và Khám phá được.
