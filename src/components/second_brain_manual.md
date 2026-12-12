# Báo Cáo Chi Tiết & Hướng Dẫn Sử Dụng Hệ Thống Second Brain

## 1. Giới Thiệu Chung
**Second Brain** (Bộ Não Thứ Hai) là một hệ điều hành học tập cá nhân hóa, tích hợp sức mạnh của Trí tuệ Nhân tạo (AI) để giúp người dùng lưu trữ, tổ chức, ghi nhớ và vận dụng kiến thức Vật Lý một cách hiệu quả nhất. Hệ thống không chỉ là nơi ghi chép mà còn là một "người bạn đồng hành" thông minh, giúp chuyển đổi thông tin thụ động thành kiến thức chủ động.

---

## 2. Tổng Quan Chức Năng (Dashboard)
Đây là trung tâm chỉ huy của hệ thống, nơi cung cấp cái nhìn toàn cảnh về tiến độ học tập.

### Các Chức Năng Chính:
*   **Tổng Quan Cá Nhân (Header):**
    *   Hiển thị lời chào, cấp độ (Level), điểm kinh nghiệm (XP) và chuỗi ngày học liên tục (Streak).
    *   **Nút Cấu Hình API Key:** (Mới cập nhật) Cho phép người dùng nhập khóa API Gemini để kích hoạt các tính năng AI.
*   **Hệ Thống Widget (Tiện ích):** Người dùng có thể tùy chỉnh không gian làm việc bằng cách kéo thả, thêm hoặc xóa các widget:
    *   **Đồng Hồ Tập Trung (Pomodoro):** Giúp quản lý thời gian học tập hiệu quả (25 phút học, 5 phút nghỉ).
    *   **Biểu Đồ Ghi Nhớ:** Hiển thị phần trăm kiến thức đã được "master" (ghi nhớ sâu).
    *   **Đếm Ngược Kỳ Thi:** Nhắc nhở về số ngày còn lại đến kỳ thi quan trọng.
    *   **Sự Thật Vật Lý:** Cung cấp các kiến thức thú vị mỗi ngày để khơi gợi cảm hứng.
    *   **Công Thức Ngẫu Nhiên:** Hiển thị ngẫu nhiên một công thức để ôn tập thụ động.

**Cách Sử Dụng:**
*   Nhấn nút "Thêm Tiện Ích" để mở kho widget.
*   Kéo thả các widget để sắp xếp lại vị trí theo ý thích.
*   Nhấn nút "Play" trên đồng hồ để bắt đầu phiên học tập trung.

---

## 3. Soạn Thảo Thông Minh (Editor)
Nơi người dùng nhập liệu và xây dựng cơ sở dữ liệu kiến thức.

### Các Chức Năng Chính:
*   **Soạn Thảo Rich-Text:** Hỗ trợ định dạng văn bản đầy đủ, chèn công thức Toán/Lý ($LaTeX$).
*   **AI Smart Flashcards:**
    *   Tự động tạo bộ câu hỏi ôn tập (Trắc nghiệm, Đúng/Sai, Tự luận) từ nội dung ghi chú.
    *   Người dùng có thể chọn số lượng và loại câu hỏi.
*   **Cây Suy Diễn (Derivation Tree):** (Tính năng cao cấp) Vẽ sơ đồ tư duy chứng minh công thức, giúp hiểu rõ nguồn gốc kiến thức thay vì học vẹt.
*   **Xuất Tài Liệu (PDF/Markdown):** Cho phép tải ghi chú về máy để in ấn hoặc lưu trữ offline.
*   **Ghi Âm & Đính Kèm:** Hỗ trợ ghi âm bài giảng trực tiếp hoặc đính kèm link YouTube.

**Cách Sử Dụng:**
*   Nhấn "Tạo Ghi Chú Mới", nhập tiêu đề và nội dung.
*   Chọn "AI Flashcards" -> Cấu hình số lượng -> "Tạo" để AI sinh câu hỏi tự động.

---

## 4. Khu Vực Luyện Tập (Learn Mode)
Hệ thống ôn tập ngắt quãng (Spaced Repetition System - SRS) giúp tối ưu hóa trí nhớ.

### Các Chức Năng Chính:
*   **Flashcard 2 Mặt:** Mặt trước câu hỏi (hỗ trợ hiển thị công thức đẹp mắt), mặt sau đáp án và giải thích chi tiết.
*   **Đánh Giá Mức Độ:** Sau khi xem đáp án, người dùng tự đánh giá mức độ hiểu (Quên, Nhớ mang máng, Đã thuộc) để thuật toán sắp xếp lịch ôn lại phù hợp.
*   **Chế Độ Ghép Thẻ (Match Mode):** Trò chơi nối từ/công thức giúp ôn tập nhanh phản xạ.
*   **Chế Độ Kiểm Tra (Test Mode):** Tạo bài thi thử ngẫu nhiên từ kho dữ liệu, mô phỏng áp lực phòng thi.

**Cách Sử Dụng:**
*   Vào mục "Học Tập", chọn bộ thẻ cần ôn.
*   Lật thẻ, xem đáp án và chọn mức độ ghi nhớ.
*   Hệ thống sẽ tự động ẩn thẻ đã thuộc và hiện lại thẻ chưa thuộc vào ngày hôm sau.

---

## 5. Gia Sư AI (Socratic Tutor)
Một trợ lý ảo không bao giờ đưa ra đáp án ngay, mà sử dụng phương pháp gợi mở (Socratic) để hướng dẫn người dùng tự tìm ra câu trả lời.

### Các Chức Năng Chính:
*   **Trò Chuyện Theo Ngữ Cảnh:** AI hiểu rõ các ghi chú bạn đã tạo và sử dụng chúng làm cơ sở dữ liệu để trả lời.
*   **Gợi Ý Thay Vì Giải Hộ:** Đặt câu hỏi ngược lại để kích thích tư duy.
*   **Giải Thích Công Thức:** Có khả năng phân tích ý nghĩa từng đại lượng trong công thức vật lý.

**Cách Sử Dụng:**
*   Vào mục "Gia Sư AI", nhập câu hỏi (ví dụ: "Tại sao F=ma?").
*   Đọc câu trả lời gợi mở và tiếp tục đối thoại.

---

## 6. Đánh Giá & Mạng Lưới Tri Thức (Evaluation)
Công cụ phân tích sâu sắc về hiệu quả học tập.

### Các Chức Năng Chính:
*   **Mạng Lưới Tri Thức 3D (Knowledge Graph):**
    *   Trực quan hóa sự liên kết giữa các khái niệm (Nodes) và mối quan hệ (Edges).
    *   Giúp người dùng nhìn thấy "bản đồ tư duy" của chính mình.
    *   *(Đã được chuyển từ Menu chính vào mục Đánh Giá theo yêu cầu).*
*   **Báo Cáo Tiến Độ:** Biểu đồ so sánh giữa Mục tiêu (Target) và Thực tế (Actual) cho từng chủ đề (Cơ học, Nhiệt học, v.v.).
*   **Phân Tích Sâu (AI Insight):** AI phân tích dữ liệu học tập để đưa ra lời khuyên cụ thể (ví dụ: "Bạn đang yếu phần Quang học, hãy tập trung làm thêm bài tập thấu kính").

**Cách Sử Dụng:**
*   Vào mục "Đánh Giá".
*   Xem biểu đồ để biết phần nào đang yếu.
*   Bấm vào "Phân tích AI" để nhận lộ trình cải thiện.

---

## 7. Lộ Trình & Mục Tiêu (Roadmap & Goals)
*   **Roadmap:** Bản đồ định hướng phát triển tính năng của hệ thống (Giai đoạn 1: Xây dựng nền tảng -> Giai đoạn 2: AI nâng cao...).
*   **Quản Lý Mục Tiêu:** Cho phép người dùng tự đặt ra các mục tiêu (Ngắn hạn, Dài hạn) và theo dõi % hoàn thành.

---

## Kết Luận
Second Brain không đơn thuần là phần mềm, mà là một phương pháp học tập mới. Bằng cách kết hợp ghi chép chủ động, ôn tập khoa học và sự hỗ trợ của AI, người dùng có thể làm chủ kiến thức Vật Lý một cách sâu sắc và bền vững.
