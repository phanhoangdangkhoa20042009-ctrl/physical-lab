---
description: Full System Check for Physical Lab (Capacitor Sim)
---

# {{TÊN_DỰ_ÁN}} - SYSTEM VERIFICATION WORKFLOW
> **Critical Focus:** Physics Accuracy, Real-time Performance, Stability.

## 1. Environment & Initialization
1. **Startup Check:**
   - Run `npm run dev`. Verify server at `http://localhost:3000`.
   - Check Console: No `Hydration Error` or `Context Error`.
2. **Asset Loading:**
   - 3D Models (GLB/GLTF): Load time < 2s.
   - Textures: No missing textures (pink/black checks).
   - Audio: Sound assets loaded without decoding errors.

## 2. Core Physics Logic (The "Engine" Check)
> *Mục tiêu: Input thay đổi -> Logic tính toán -> Output hiển thị đúng định luật.*

1. **Input Response (Biến đầu vào):**
   - **Slider/Input A ({{VÍ_DỤ_KHỐI_LƯỢNG}}):** Drag Min -> Max.
     - **Logic:** Kết quả {{VÍ_DỤ_CHU_KỲ}} phải tăng/giảm theo công thức chuẩn.
     - **Visual:** Vật thể 3D phải to lên/nhỏ lại hoặc thay đổi trạng thái tương ứng.
   - **Slider/Input B ({{VÍ_DỤ_ĐỘ_CỨNG}}):**
     - **Logic:** Kiểm tra tác động ngược chiều (nếu có).
2. **Boundary Cases (Các trường hợp biên):**
   - **Zero State:** Khi thông số về 0, hệ thống có bị lỗi chia cho 0 (`NaN`) không? Vật thể có dừng lại hợp lý không?
   - **Max State:** Khi thông số tối đa, vật thể có bị văng ra khỏi màn hình không?
3. **Simulation Control:**
   - Pause/Play: Vật lý phải dừng lại ngay lập tức và tiếp tục mượt mà.
   - Reset: Mọi thông số và vị trí vật thể phải về trạng thái ban đầu.

## 3. Visual & Interaction (Frontend/UI)
1. **Control Panel:**
   - Labels: 100% Tiếng Việt, đúng thuật ngữ chuyên ngành.
   - Responsiveness: UI không che khuất vật thể chính trên màn hình nhỏ.
2. **Data Visualization (Đồ thị/Đồng hồ):**
   - **Graph:** Vẽ đồ thị thời gian thực (nếu có). Đường nét phải mượt (anti-aliasing).
   - **Sync:** Giá trị trên đồng hồ đo phải khớp với trạng thái hình ảnh (Ví dụ: Đồng hồ chỉ 10V thì đèn phải sáng).
3. **Visual Effects (VFX):**
   - Các hiệu ứng (Lửa, Khói, Điện, Nước) phải bật/tắt đúng lúc.

## 4. Performance & Stress Testing (Quan Trọng)
1. **Stress Test:**
   - Đẩy tất cả thông số lên mức cao nhất (Max particles, Max speed).
   - Chạy liên tục trong 5 phút.
   - **Yêu cầu:** JS Heap không tăng đột biến (No Memory Leak).
2. **FPS Check:**
   - Duy trì > 45 FPS trên máy cấu hình trung bình.
   - Kiểm tra `Draw Calls` (nếu dùng Three.js): Nên giữ dưới 1000 calls.
3. **Re-render Check:**
   - Dùng React Profiler. Kéo thanh trượt không được làm render lại cả trang web (Chỉ render Canvas và UI số).

## 5. Source Code Integrity
1. **Math/Physics Function:**
   - Kiểm tra các hàm tính toán trong file logic (VD: `calculatePhysics.ts`).
   - Đảm bảo xử lý `dt` (delta time) để chuyển động đều trên mọi tần số quét màn hình.
2. **Type Safety:** Không sử dụng `any` cho các biến vật lý quan trọng.

---
**Status Log:**
- [ ] Environment Ready
- [ ] Physics Correctness
- [ ] UI/UX Polished
- [ ] Performance Passed