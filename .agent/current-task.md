# Current Task: Nâng Cấp Giao Diện Toàn Diện Phòng Thí Nghiệm Vật Lý (Tactile 3D / Warm Cream)

## 1. Trạng Thái & Tiến Độ
- [x] Khôi phục và tái thiết lập `CollisionScene.tsx` theo chuẩn TypeScript và hệ thống Tactile 3D.
- [x] Nâng cấp Top Status Bar (`CollisionScene.tsx`) với badge SGK, nút 2D/3D `.btn-3d`, nút Hỏi AI Giám Khảo `.btn-3d-orange`.
- [x] Nâng cấp Bảng điều khiển va chạm (`CollisionBottomDock.tsx`): Nền `#FAF7F0`, viền `#263D5B`, nút bấm `.btn-3d`, tabs phân đoạn, presets thẻ nổi, slider cam `#C83000`.
- [x] Nâng cấp Rương dụng cụ vật lý (`EquipmentChest.tsx`): Tab nổi 3D, drawer trượt nền `#FAF7F0`, viền `border-[2.5px] border-[#263D5B]`, 21 thẻ thiết bị và nút `.btn-3d btn-3d-orange`.
- [x] Nâng cấp Đồ thị động năng (`EnergyGraph.tsx`): Khung thẻ trắng bo góc 2D Tactile, canvas nền `#FAF7F0`, trục `#263D5B`, đường năng lượng tương phản cao.
- [x] Đồng bộ `SimulationsView.tsx` với badge trạng thái trực tuyến chuẩn hệ thống.
- [x] Kiểm tra tĩnh: `npx tsc --noEmit` đạt **0 lỗi**.
- [x] Đóng gói kiểm thử production: `npm run build` thành công trong **40.37s** (0 cảnh báo lỗi).
- [x] Chạy Playwright E2E trên Vite preview cục bộ (port 4173): Đạt **0 console errors, 0 runtime exceptions**, ảnh chụp kiểm thử hoàn hảo.

## 2. Cam Kết Nghiêm Ngặt
- **TUYỆT ĐỐI CHƯA DEPLOY**: Tuân thủ chỉ đạo của người dùng: *"khi nào xong tôi xác nhận ms được deploy k được deploy bậy bạ"*. Chỉ chạy nghiệm thu cục bộ và chờ lệnh xác nhận từ người dùng trước khi thực hiện bất kỳ lệnh deploy nào.
