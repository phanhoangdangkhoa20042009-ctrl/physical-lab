---
description: 
---

**Role:** Lead Technical Artist & Serious Game Designer (AAA Standard).
**Target System:** Physical Lab - Hydro Generator Simulation.
**Framework:** React Three Fiber (R3F) + Antigravity ECS.

**OBJECTIVE:**
Chuyển đổi ứng dụng mô phỏng giáo dục hiện tại thành một trải nghiệm **"Cinematic Interactive Simulation"** (Mô phỏng tương tác điện ảnh). Mục tiêu là đạt được chất lượng hình ảnh (Visual Fidelity) và cảm giác điều khiển (Game Feel) ngang tầm các tựa game mô phỏng cao cấp (như *Satisfactory* hoặc *Detroit: Become Human*), nhưng hoàn toàn tuân thủ các định luật vật lý thực tế.

---

### 1. VISUAL STYLE & ENVIRONMENT (Phong cách & Môi trường)
> *Keywords: Industrial Realism, High-Tech Lab, PBR Textures.*

* **Atmosphere (Bầu không khí):** Thay vì nền xám nhàm chán, hãy tạo ra một môi trường "Industrial Clean Room" (Phòng thí nghiệm công nghiệp). Ánh sáng theo phong cách **Studio Lighting** (3 điểm sáng) kết hợp với **Volumetric Fog** (sương mù thể tích) nhẹ để tạo chiều sâu không gian.
* **Materials (Vật liệu):** Áp dụng PBR (Physically Based Rendering) chuẩn xác:
    * *Kim loại (Tuabin/Stator):* Phải có độ nhám (Roughness) không đồng đều, vết xước nhỏ (Micro-scratches) và phản xạ môi trường (Environment Map).
    * *Cuộn dây đồng:* Phải có ánh kim đặc trưng (Metallic) và lớp cách điện bóng nhẹ.
    * *Nước:* Không chỉ là màu xanh, mà phải có độ trong suốt (Transmission), khúc xạ (Refraction) và phản xạ ánh sáng (Specular).
* **Detailing:** Thêm các chi tiết "Imperfection" (sự không hoàn hảo) để tăng tính thực tế: Vết dầu mỡ nhẹ trên trục quay, bụi bay trong không khí, tem nhãn cảnh báo trên máy móc.

### 2. ANIMATION & PHYSICS FEEL (Chuyển động & Cảm giác vật lý)
> *Keywords: Inertia, Weight, Fluid Dynamics.*

* **Weighted Animation (Trọng lượng):** Tuabin khổng lồ không được tăng tốc tức thì. Nó phải có quán tính (Inertia). Khi tăng `FlowRate`, tuabin phải rùng mình nhẹ rồi mới tăng tốc từ từ. Khi tắt nước, nó phải quay trớn một lúc mới dừng.
* **Particle System (Hệ thống hạt):**
    * *Nước vào:* Dòng nước áp lực cao va đập vào cánh quạt phải tạo ra bọt trắng (Splash particles) và sương nước (Mist).
    * *Điện:* Khi điện áp cao, không khí xung quanh các cực nam châm có thể hơi biến dạng (Heat distortion) hoặc có các tia lửa điện vi mô (Micro-sparks) nếu vượt ngưỡng.
* **Camera Behavior:** Camera không đứng yên hoàn toàn. Thêm hiệu ứng "Handheld Shake" cực nhẹ (micro-movement) để tạo cảm giác người quan sát đang đứng đó thực sự.

### 3. UX/UI: DIEGETIC & HUD (Giao diện người dùng)
> *Keywords: Glassmorphism, Sci-fi HUD, Data Visualization.*

* **Diegetic UI (Giao diện gắn liền bối cảnh):** Hạn chế các nút bấm 2D dán đè lên màn hình.
    * Các thông số (Volt, Ampere) nên hiển thị trên các màn hình LCD ảo gắn trực tiếp lên thân máy phát điện trong không gian 3D.
    * Thanh trượt điều khiển có thể thiết kế như các cần gạt cơ khí hoặc bảng điều khiển cảm ứng nổi (Holographic Panel) đặt cạnh máy.
* **Feedback Loops (Vòng phản hồi):**
    * *Visual:* Khi kéo thanh trượt "Lưu lượng", đường ống nước phải rung nhẹ.
    * *Audio (Gợi ý):* Tích hợp âm thanh biến đổi theo tốc độ (Pitch shifting). Tiếng rít của tuabin tần số cao khi quay nhanh.
* **Interactive Highlights:** Khi chuột lướt qua (Hover) các bộ phận (Rotor, Stator), bộ phận đó phải sáng lên (Outline glow) và hiện thông số kỹ thuật chi tiết (Tooltip dạng Tech-specs).

### 4. TECHNICAL CONSTRAINTS (Ràng buộc kỹ thuật)
* **Performance:** Dù đồ họa đẹp nhưng phải dùng kỹ thuật **Instancing** cho nước và **Baked Lighting** (Ánh sáng nướng sẵn) cho môi trường tĩnh để đảm bảo 60 FPS trên trình duyệt.
* **Implementation:** Sử dụng `react-three/drei` (cho Shaders, Environment) và `react-spring` (cho chuyển động UI mượt mà).

**OUTPUT REQUIREMENT:**
Hãy cung cấp mã nguồn (hoặc kế hoạch triển khai) để nâng cấp Scene hiện tại theo định hướng trên, ưu tiên phần **Shader nước (Water Shader)** và **Vật liệu kim loại (Metal Material)** trước.