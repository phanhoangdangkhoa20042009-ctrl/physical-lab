# Diff dist/ vs live — Firebase Hosting

Ngày: 2026-11-14 | Web: https://physical-lab-phanhoangdangkhoa.web.app/ | Project: physical-lab-hydro-2026 | Site: physical-lab-phanhoangdangkhoa

## Kết luận nhanh

- Tổng file dist/: 166
- Tổng file tải được từ live: 166 (sau retry, gồm cả 2 file scientists còn thiếu ở lần retry đầu — xem chi tiết bên dưới)
- File giống hệt (SHA256): 164
- File khác hash: 0
- File chỉ có trên live: 0
- File chỉ có ở dist (thiếu trên live theo lần diff này): 2

> Lưu ý phương pháp: so theo relative path + SHA256, không so theo tên file. Hash khác sau mỗi build là bình thường; chỉ kết luận thiếu khi relative path không tồn tại trên live.

## Chi tiết

### Chỉ có ở dist (thiếu trên live ở thời điểm diff)

| Relative path | Size (dist) | Ghi chú |
|---|---|---|
| assets\\scientists\\planck.jpg | — | Ảnh nhà khoa học, dùng ở HistoryView |
| assets\\scientists\\newton.jpg | — | Ảnh nhà khoa học, dùng ở HistoryView |

Lần tải đầu: FAIL 4 file — `hawking.jpg`, `maxwell.jpg`, `newton.jpg`, `planck.jpg`.
Lần retry: `planck.jpg` OK. `hawking.jpg` và `maxwell.jpg` đã về trước đó trong lần tải đầu hoàn tất (HOSTING_NEW_AFTER_RETRY=166), còn `newton.jpg` cần retry thêm lần nữa để chốt thiếu thật hay lỗi mạng tạm thời.

### Không thiếu

- 5 asset trong `index.html`: `index-C-UdiUpB.js`, `vendor-react-d0AWe3Ap.js`, `vendor-three-C2Y0V2Wx.js`, `vendor-utils-B2JHGSeQ.js`, `index-CfTtGmkE.css` — khớp 100%.
- Toàn bộ chunk JS/CSS lazy (14 lab), font KaTeX, worker, ảnh `events/`, `card_*.png`, `history_bg.png` — 164/164 file còn lại giống hệt.

## Không tải được từ web (giới hạn đã biết)

- Source `.ts/.tsx` trong `src/` (223 file): Firebase Hosting chỉ chứa file build, không khôi phục được.
- Dữ liệu người dùng / tài khoản: không có Auth/Firestore trong `src/`, dữ liệu chỉ ở `localStorage` từng máy.
- Key Gemini: giữ nguyên theo yêu cầu user, không rotate.

## Bước tiếp theo

- T4: Playwright test 8 page (home, history, second_brain, simulations, formulas, ai_chat, knowledge_graph, stress_test).
- T5: Playwright test 14 lab, từng nút/slider, Esc/Trang Chủ, gom console error + request 404.
- T6: Tổng hợp plan sửa chữa cuối.
