# BASELINE PERFORMANCE REPORT — V7.0
> Thời điểm ghi nhận: 2026-11-14 23:56 | Hệ thống: Physical Lab V1

## 1. KÍCH THƯỚC BUNDLE CHÍNH (dist/assets > 100 kB)
| Tên Tệp | Dung Lượng Thô (Bytes) | Dung Lượng (kB/MB) | Ghi Chú Phân Loại |
|---|---|---|---|
| `vendor-three-*.js` | 1,189,889 | ~1.19 MB | Thư viện 3D Three.js, R3F, Rapier |
| `vendor-katex-*.js` | 536,280 | ~536 kB | Thư viện toán học LaTeX KaTeX |
| `index-*.css` | 318,708 | ~318 kB | Toàn bộ CSS hệ thống |
| `SecondBrain-*.js` | 313,053 | ~313 kB | Second Brain (Chưa chia lazy các view con) |
| `vendor-recharts-*.js` | 300,856 | ~300 kB | Biểu đồ Recharts |
| `vendor-graph-*.js` | 252,597 | ~252 kB | Đồ thị không gian 3D |
| `FormulasView-*.js` | 206,812 | ~206 kB | Sổ học tập (Chưa tải động theo lớp) |
| `vendor-flow-*.js` | 141,792 | ~141 kB | Sơ đồ luồng React Flow |
| `vendor-react-*.js` | 103,202 | ~103 kB | React, ReactDOM, Framer Motion |

## 2. KIỂM KÊ CÔNG THỨC & DỮ LIỆU SỔ HỌC TẬP
- Khối 10: 5 bài học (~12 công thức), đa số thiếu `variables`, `jsEq` và bài giảng còn sơ sài.
- Khối 11: 7 bài học (19 công thức), `content` 1 dòng, thiếu mục lục `sections` và danh sách biến số.
- Khối 12: 7 bài học (22 công thức), thiếu `variables` và `jsEq`, ngôn ngữ chưa chuẩn mực sư phạm.

## 3. MỤC TIÊU CẢI THIỆN SAU TOÀN BỘ QUÁ TRÌNH
- Tách `FormulasView` thành các chunk con theo từng khối lớp (< 80 kB mỗi lớp).
- Tách `SecondBrain` thành 9 lazy views (< 50 kB mỗi view).
- Xóa bỏ `mode="wait"`, thời gian chuyển cảnh đạt < 300ms.
- Hoàn thiện 100% công thức có `variables`, `jsEq`, `references` và `safeEvaluateFormula`.
- Bảo toàn WebGL context tối đa 60s, giảm thời gian mở lại phòng thí nghiệm từ 2s xuống < 100ms.
