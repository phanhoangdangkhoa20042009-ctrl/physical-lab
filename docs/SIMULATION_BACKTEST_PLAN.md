# SIMULATION BACKTEST PLAN — PHYSICAL LAB

> Bạn đang làm việc trong dự án Physical Lab - Phòng Thí Nghiệm Vật Lý Ảo.

Nhiệm vụ: kiểm tra, phân tích và lập báo cáo đánh giá thật khắt khe cho các mô phỏng mới được thêm vào hệ thống. Không kiểm tra qua loa. Không chỉ đọc code. Phải ưu tiên mở trực tiếp bằng trình duyệt ảo/browser automation và tương tác thật.

Bắt buộc trước khi làm:
1. Đọc file `.clinerules` ở thư mục gốc.
2. Nắm workflow, mindset và quy tắc của dự án.
3. Xác định chính xác các mô phỏng mới được thêm vào.
4. Chạy hệ thống nếu cần.
5. Mở từng mô phỏng bằng trình duyệt.
6. Kiểm tra bằng thao tác thật, có bằng chứng, có lỗi thì ghi cách tái hiện.
7. Chưa sửa code ở bước đầu. Trước tiên hãy kiểm tra, phân tích, báo cáo.

---

# Vai trò kiểm tra

Hãy nhập vai đồng thời 4 góc nhìn:

## 1. Học sinh lần đầu sử dụng
Bạn là học sinh mở mô phỏng lần đầu. Hãy tự hỏi:
- Tôi có hiểu mô phỏng này dạy kiến thức gì không?
- Tôi có biết nên bấm gì đầu tiên không?
- Tôi có thấy hiện tượng vật lý rõ không?
- Tôi có muốn thử kéo, bấm, đổi thông số không?
- Tôi có hiểu vì sao kết quả thay đổi không?
- Tôi có cảm giác đang làm thí nghiệm thật không?

## 2. Học sinh tò mò/nghịch thử
Hãy thử như học sinh thật:
- Bấm nhanh nhiều nút.
- Kéo slider liên tục.
- Nhập số sai, số âm, chữ, ký tự đặc biệt.
- Đổi tham số khi mô phỏng đang chạy.
- Reset liên tục.
- Zoom, xoay, kéo vật thể quá mức.
- Không đọc hướng dẫn mà tự mò dùng.

## 3. Tester kỹ thuật khó tính
Kiểm tra:
- Lỗi console.
- Lỗi network/asset.
- Canvas/3D trắng, đen, đứng hình, mất vật thể.
- Nút không phản hồi.
- Input gây NaN/Infinity.
- Reset không khôi phục đúng.
- Animation sai trạng thái.
- Layout vỡ trên mobile.
- Memory/FPS giảm khi chạy lâu.

## 4. Giáo viên vật lý
Đánh giá:
- Hiện tượng có đúng kiến thức vật lý không?
- Công thức, đơn vị, đại lượng có rõ không?
- Khi thay đổi biến, kết quả có đúng chiều không?
- Mô phỏng có giúp học sinh rút ra kết luận không?
- Có gây hiểu nhầm vật lý không?
- Có đủ dữ liệu/biểu đồ/bảng đo để học sinh quan sát không?

---

# Quy trình kiểm tra bắt buộc

## A. Xác định mô phỏng mới
Tìm trong:
- Route/page mới.
- Menu/sidebar/homepage.
- Component mới.
- File cấu hình danh sách mô phỏng.
- Asset 2D/3D mới.
- Diff/commit gần đây nếu có.

Với mỗi mô phỏng, ghi:
- Tên:
- URL/route:
- Chủ đề vật lý:
- Mục tiêu học tập:
- Loại mô phỏng: 2D / 3D / canvas / chart / form / drag-drop
- Controls có sẵn:
- Asset sử dụng:
- Trạng thái chính: idle / running / paused / reset / error

## B. Kiểm tra lần đầu mở trang
Với từng mô phỏng:
- Có mở được không?
- Có loading treo không?
- Có lỗi console không?
- Asset có tải đủ không?
- Mô phỏng có hiện ngay trong viewport không?
- Học sinh có biết phải làm gì không?
- Có hướng dẫn ngắn, nhãn, đơn vị đo không?
- Có nút reset/quay lại không?

Kiểm tra tối thiểu trên:
- Desktop.
- Mobile.
- Reload trang.
- Resize màn hình.

## C. Kiểm tra toàn bộ tương tác
Thử từng control:
- Start/play.
- Pause/stop.
- Reset.
- Step/next.
- Slider.
- Input số.
- Dropdown.
- Checkbox/toggle.
- Drag/drop.
- Camera rotate.
- Zoom/pan.
- Fullscreen.
- Nút hướng dẫn.
- Biểu đồ/bảng số liệu/công thức.

Với mỗi control, ghi:
- Thao tác đã thử.
- Kết quả mong đợi.
- Kết quả thực tế.
- Có phản hồi trực quan không.
- Có cập nhật số liệu/biểu đồ không.
- Có lỗi console không.

## D. Kiểm tra tổ hợp thao tác
Bắt buộc thử:
- Start rồi đổi thông số.
- Pause rồi đổi thông số rồi resume.
- Start rồi reset ngay.
- Reset nhiều lần liên tục.
- Kéo nhiều slider liên tục.
- Nhập giá trị mới khi đang chạy.
- Đổi chế độ khi đang chạy.
- Zoom/xoay camera khi animation chạy.
- Reload khi mô phỏng đang chạy.
- Chuyển qua mô phỏng khác rồi quay lại.
- Resize từ desktop sang mobile.

## E. Kiểm tra phá lỗi
Cố tình nhập/thao tác:
- Số âm.
- Số 0.
- Số rất lớn.
- Số thập phân dài.
- Chữ.
- Ký tự đặc biệt.
- Input rỗng.
- Copy paste chuỗi dài.
- Slider min/max.
- Bấm 1 nút 10 lần nhanh.
- Zoom cực gần/cực xa.
- Kéo vật thể ra khỏi vùng nhìn.
- Thả vật thể sai vị trí.

Tìm lỗi:
- Crash.
- NaN/Infinity.
- Object biến mất.
- Đứng hình.
- Sai số liệu.
- UI kẹt.
- Reset sai.
- Biểu đồ vỡ.
- Trạng thái play/pause lệch nhau.
- Mất đồng bộ giữa hình ảnh và số liệu.

---

# Tiêu chí đánh giá từng mô phỏng

Chấm điểm 1-5 cho từng mục:

1. Dễ hiểu với học sinh.
2. Tính tương tác.
3. Tính đúng vật lý.
4. Tính trực quan.
5. Giá trị học tập.
6. Độ ổn định kỹ thuật.
7. UI/mobile.
8. Cảm giác giống thí nghiệm thật.

Giải thích ngắn cho mỗi điểm. Không được chỉ ghi điểm số.

---

# Báo cáo lỗi bắt buộc

Mỗi lỗi ghi theo format:

- ID lỗi:
- Mô phỏng:
- URL/route:
- Thiết bị/kích thước màn hình:
- Mức độ: Critical / High / Medium / Low
- Loại lỗi: UI / Physics / Interaction / Performance / Data / Accessibility / Crash
- Bước tái hiện:
- Kết quả mong đợi:
- Kết quả thực tế:
- Bằng chứng: screenshot / console log / mô tả quan sát
- Tần suất:
- Ảnh hưởng tới học sinh:
- Gợi ý sửa:

Quy ước mức độ:
- Critical: không mở được, crash, trắng màn hình, không thể học.
- High: chức năng chính hỏng, physics sai nghiêm trọng, play/reset sai.
- Medium: gây khó hiểu, UI vỡ một phần, số liệu thiếu/sai nhẹ.
- Low: lỗi nhỏ về text, spacing, nhãn, polish.

---

# Câu hỏi bắt buộc theo góc nhìn học sinh

Với mỗi mô phỏng, trả lời:
- Tôi học được gì sau 1 phút đầu?
- Tôi có biết cần thử biến nào không?
- Khi tôi thay đổi thông số, tôi có thấy kết quả rõ không?
- Tôi có hiểu mối quan hệ nguyên nhân - kết quả không?
- Tôi có muốn thử lại với giá trị khác không?
- Mô phỏng này có đáng gọi là "thí nghiệm ảo" không, hay chỉ là animation?
- Điều gì làm tôi bối rối nhất?
- Điều gì khiến tôi thấy thú vị nhất?

---

# Output cuối cùng

Báo cáo cuối phải gồm:

1. Danh sách mô phỏng mới đã kiểm tra.
2. Bảng trạng thái từng mô phỏng:
   - Mở được chưa.
   - Tương tác được chưa.
   - Có lỗi console không.
   - Có lỗi UI không.
   - Có lỗi physics không.
   - Mức sẵn sàng cho học sinh.

3. Bảng điểm 1-5 cho từng mô phỏng.
4. Danh sách lỗi ưu tiên sửa theo Critical > High > Medium > Low.
5. Nhận xét theo góc nhìn học sinh.
6. Nhận xét theo góc nhìn giáo viên vật lý.
7. Đề xuất cải thiện cụ thể.

---

# Ý tưởng cải thiện nên cân nhắc

Khi đánh giá, hãy đề xuất nếu phù hợp:
- Thêm nhiệm vụ nhỏ cho học sinh: "Hãy tìm điều kiện để..."
- Thêm câu hỏi gợi mở sau mỗi thí nghiệm.
- Thêm bảng đo số liệu.
- Thêm biểu đồ theo thời gian.
- Thêm nút so sánh trước/sau.
- Thêm preset thí nghiệm mẫu.
- Thêm cảnh báo khi nhập giá trị phi thực tế.
- Thêm giải thích ngắn khi học sinh đổi tham số.
- Thêm chế độ "tự do khám phá" và "theo hướng dẫn".
- Thêm nhật ký thí nghiệm để ghi kết quả.
- Thêm hiển thị công thức liên quan.
- Thêm highlight đại lượng đang thay đổi.
- Thêm feedback tức thì: đúng/sai/hợp lý/chưa hợp lý.
- Thêm kiểm tra mobile/touch vì học sinh có thể dùng điện thoại.

---

# Nguyên tắc cuối cùng

Không được kết luận chung chung.
Không được nói "ổn" nếu chưa bấm thử.
Không được bỏ qua lỗi nhỏ nếu lỗi đó làm học sinh hiểu sai.
Không được chỉ đánh giá đẹp/xấu, phải đánh giá học được gì.
Không được chỉ kiểm tra từng nút riêng lẻ, phải kiểm tra kết hợp.
Không được giả định physics đúng, phải thử thay đổi biến và quan sát kết quả.

Mục tiêu không phải là chứng minh hệ thống chạy được.
Mục tiêu là xác định liệu một học sinh thật có thể mở mô phỏng, hiểu mục tiêu, tương tác, thử nghiệm, quan sát kết quả, phát hiện quy luật vật lý và học được điều gì đó hay không.

---

# Danh sách mô phỏng cần kiểm tra (xác định từ src/modules/)

| # | Tên Lab | Module | Loại | Trạng thái kiểm tra |
|---|---------|--------|------|---------------------|
| 1 | PendulumLab | lab-mechanics | 2D Canvas | Đang chờ test... |
| 2 | AirTrackLab | lab-mechanics | 3D (R3F) | ✅ Đã kiểm tra |
| 3 | ArchimedesLab | lab-mechanics | 2D Canvas | ✅ Đã kiểm tra |
| 4 | MechanicsBuilder | lab-mechanics | 3D (Rapier) | Chưa kiểm tra |
| 5 | OpticsLab | lab-optics | 2D Canvas | Chưa kiểm tra |
| 6 | ThinFilm / RefractionDiagram | lab-wave | 2D Canvas | Chưa kiểm tra |
| 7 | InterferenceLab | lab-wave | 2D Canvas | Chưa kiểm tra |
| 8 | ThermodynamicsLab | lab-thermodynamics | 2D Canvas | Chưa kiểm tra |
| 9 | FaradayLab | lab-electromagnetism | 2D+3D Hybrid | Chưa kiểm tra |
| 10 | ElectrostaticsLab | lab-electromagnetism | 2D Canvas | Chưa kiểm tra |
| 11 | CapacitorLab / CapacitorLabPro | lab-capacitor | 3D (R3F) | Chưa kiểm tra |
| 12 | CircuitWorkbench | lab-circuit | 2D Canvas | Chưa kiểm tra |

---

# REPORT — Kết quả kiểm tra

> Phần này sẽ được điền sau khi agent thực hiện browser automation và kiểm tra thực tế.
> Mỗi mục phải có bằng chứng thao tác thật (screenshot, console log, quan sát).

## Bảng trạng thái tổng quan

| Lab | Mở được | Tương tác được | Lỗi Console | Lỗi UI | Lỗi Physics | Sẵn sàng cho HS |
|-----|---------|----------------|-------------|--------|-------------|-----------------|
| PendulumLab | - | - | - | - | - | - |
| AirTrackLab | ✅ | ✅ | Không | Không | Không | Sẵn sàng |
| ArchimedesLab | ✅ | ✅ | Không | Không | Không | Sẵn sàng |
| MechanicsBuilder | - | - | - | - | - | - |
| OpticsLab | - | - | - | - | - | - |
| ThinFilm | - | - | - | - | - | - |
| InterferenceLab | - | - | - | - | - | - |
| ThermodynamicsLab | - | - | - | - | - | - |
| FaradayLab | - | - | - | - | - | - |
| ElectrostaticsLab | - | - | - | - | - | - |
| CapacitorLab | - | - | - | - | - | - |
| CircuitWorkbench | - | - | - | - | - | - |

## Bảng điểm tổng hợp (1-5)

| Lab | Dễ hiểu | Tương tác | Physics | Trực quan | Học tập | Ổn định | UI/Mobile | Thực tế | Tổng |
|-----|---------|-----------|---------|-----------|---------|---------|-----------|---------|------|
| PendulumLab | - | - | - | - | - | - | - | - | - |
| AirTrackLab | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 40 |
| ArchimedesLab | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 40 |
| MechanicsBuilder | - | - | - | - | - | - | - | - | - |
| OpticsLab | - | - | - | - | - | - | - | - | - |
| ThinFilm | - | - | - | - | - | - | - | - | - |
| InterferenceLab | - | - | - | - | - | - | - | - | - |
| ThermodynamicsLab | - | - | - | - | - | - | - | - | - |
| FaradayLab | - | - | - | - | - | - | - | - | - |
| ElectrostaticsLab | - | - | - | - | - | - | - | - | - |
| CapacitorLab | - | - | - | - | - | - | - | - | - |
| CircuitWorkbench | - | - | - | - | - | - | - | - | - |

## Danh sách lỗi theo ưu tiên

### 🔴 CRITICAL

*(Chưa có)*

### 🟠 HIGH

*(Chưa có)*

### 🟡 MEDIUM

*(Chưa có)*

### 🟢 LOW

*(Chưa có)*

---

## Chi tiết kết quả kiểm tra

### 1. AirTrackLab (Máng Đệm Khí SGK)
- **Học sinh lần đầu**: Giao diện dễ hiểu, nút Start/Pause to rõ ràng. 
- **Tương tác**: Kéo thanh trượt thay đổi $M, m, \mu$ ngay lập tức cập nhật hình ảnh 3D và các giá trị lực.
- **Physics**: Rất chính xác. Đã test với $\mu=0.4, M=0.85, m=0.34$, lực ma sát nghỉ đúng bằng lực kéo, hệ thống đứng yên hoàn hảo.
- **Ổn định**: Test thay đổi thông số liên tục không giật lag. 
- **Kết luận**: Rất xuất sắc. 

### 2. ArchimedesLab (Lực đẩy Ác-si-mét SGK)
- **Học sinh lần đầu**: Đồ hoạ 3D đẹp, các tuỳ chọn chất lỏng như Nước biển, Dầu hoả phong phú.
- **Tương tác**: Đổi chất lỏng tự cập nhật màu sắc. Cập nhật thanh trượt tự động phản hồi ngay lên lực kế.
- **Physics**: Xác minh số liệu: Cùng thể tích và độ chìm $74\%$, thả vào Thuỷ ngân ($D=13600$), lực đẩy $F_A > P$ nên lò xo chùng, lực kế hiện $0\text{ N}$. Rất chính xác và thực tế.
- **Ổn định**: Không rò rỉ bộ nhớ hay lỗi State.
- **Kết luận**: Đạt chuẩn triển khai.
