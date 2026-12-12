# Hướng Dẫn Sử Dụng Physical Lab / User Guide

> **Điều hướng nhanh / Quick Navigation:** [← Trang chủ README](../README.md) • [14 Phòng Thí Nghiệm](LAB_MODULES.md) • [Cài Đặt & Kiến Trúc](SETUP_AND_ARCHITECTURE.md)

---

## 📑 Mục Lục / Table of Contents

1. [Điều Hướng & Phím Tắt Toàn Cục / Global Navigation & Keyboard Shortcuts](#1-điều-hướng--phím-tắt-toàn-cục--global-navigation--keyboard-shortcuts)
2. [Trang Chủ & Đài Quan Sát (`HomeView`)](#2-trang-chủ--đài-quan-sát-homeview)
3. [Phòng Thí Nghiệm Mô Phỏng & Rương Dụng Cụ (`SimulationsView` & `EquipmentChest`)](#3-phòng-thí-nghiệm-mô-phỏng--rương-dụng-cụ-simulationsview--equipmentchest)
4. [Bộ Não Thứ Hai (`SecondBrain` — 10 Phân Hệ)](#4-bộ-não-thứ-hai-secondbrain--10-phân-hệ)
5. [Sổ Tay & Công Thức Vật Lý (`FormulasView`)](#5-sổ-tay--công-thức-vật-lý-formulasview)
6. [Dòng Chảy Lịch Sử Vật Lý (`HistoryView`)](#6-dòng-chảy-lịch-sử-vật-lý-historyview)
7. [Trợ Lý & Giám Khảo AI (`AIChatView`)](#7-trợ-lý--giám-khảo-ai-aichatview)
8. [Kiểm Thử Hiệu Năng Hệ Thống (`StressTestView`)](#8-kiểm-thử-hiệu-năng-hệ-thống-stresstestview)
9. [Cấu Hình API Key Trực Tiếp (`ApiKeyModal`)](#9-cấu-hình-api-key-trực-tiếp-apikeymodal)

---

## 1. Điều Hướng & Phím Tắt Toàn Cục / Global Navigation & Keyboard Shortcuts

### 🇻🇳 Tiếng Việt
Physical Lab là ứng dụng một trang (Single-Page Observatory) chuyển đổi mượt mà giữa các phân hệ chính qua React state (`Dashboard.tsx`) mà không làm gián đoạn ngữ cảnh làm việc:
- **Thanh DockNav (dưới màn hình):** Truy cập nhanh 6 khu vực chính: *Trang chủ* (`home`), *Lịch sử* (`history`), *Mô phỏng* (`simulations`), *Second Brain* (`second_brain`), *Công thức* (`formulas`), và *AI Chat* (`ai_chat`). *(Lưu ý: DockNav tự động ẩn khi bạn vào chế độ tập trung trong Phòng thí nghiệm hoặc Second Brain để không che khuất vùng điều khiển.)*
- **Bảng Lệnh Nhanh (`Ctrl+K` / `Cmd+K`):** Mở `CommandPalette` để tìm và nhảy tức thì tới bất kỳ màn hình nào, bao gồm cả **Stress Test System** (`T`).
- **Chế Độ Tập Trung (`Alt+Z`):** Bật/tắt `zen-mode` trên `document.body`.
- **Thoát Phòng Thí Nghiệm (`Esc`):** Nhấn `Esc` khi đang ở trong `SimulationsView` để quay về Trang Chủ ngay lập tức.

### 🇬🇧 English
Physical Lab uses snappy state-driven view switching inside `Dashboard.tsx` (`src/app/pages/Dashboard.tsx`) so WebGL scenes and study progress stay responsive:
- **Bottom `DockNav`:** Instant access to 6 core areas: *Trang chủ* (Home), *Lịch sử* (History), *Mô phỏng* (Simulations), *Second Brain*, *Công thức* (Formulas), and *AI Chat*. *(Automatically hides in immersive `simulations` and `second_brain` views so controls remain unobstructed.)*
- **Command Palette (`Ctrl+K` / `Cmd+K`):** Opens `CommandPalette` (`src/components/ui/core/CommandPalette.tsx`) with keyboard navigation (`↑`, `↓`, `Enter`) and quick shortcuts (`H`, `L`, `B`, `P`, `C`, `A`, `T`) — including **Stress Test System**.
- **Zen Mode (`Alt+Z`):** Toggles `zen-mode`.
- **Exit Lab (`Esc`):** Press `Esc` inside `SimulationsView` to return to `HomeView`.

---

## 2. Trang Chủ & Đài Quan Sát (`HomeView`)

### 🇻🇳 Tiếng Việt
`HomeView` đóng vai trò trung tâm điều phối học tập của học sinh:
1. **Thanh trạng thái & Lời chào động:** Hiển thị lời chào theo khung giờ (sáng/chiều/tối), trạng thái hệ thống trực tuyến và ngày hiện tại theo chuẩn tiếng Việt.
2. **4 Thẻ Đo Thông Số Thực Nghiệm (Telemetry Meter Cards):** Đọc trực tiếp từ hồ sơ `sb_profile` trong `localStorage`:
   - **Cấp độ hiện tại (`Lvl`):** Danh hiệu *Explorer* và thanh tiến trình XP cơ học.
   - **Chuỗi ngày học (`Streak`):** Theo dõi tần suất ôn tập liên tục.
   - **Độ chính xác SGK:** Mục tiêu sai số `< 5%` so với sách giáo khoa.
   - **Tổng điểm kinh nghiệm (`XP`):** Tích lũy khi hoàn thành bài học, Flashcard và thí nghiệm.
3. **Thẻ truy cập nhanh:** Nút *Khởi Động Thí Nghiệm Ngay*, *Khám Phá Second Brain*, thẻ *Newton Logbook Quote*, *Dòng chảy lịch sử* và banner *Trợ lý AI*.

### 🇬🇧 English
`HomeView` (`src/app/pages/HomeView.tsx`) acts as the student's central observatory:
1. **Live Telemetry Header:** Time-aware greeting, online system indicator, and localized date badge.
2. **4 Tactile Meter Cards:** Synced with `localStorage` (`sb_profile`) displaying **Current Level**, **Study Streak**, **SGK Accuracy (`< 5%` error target)**, and **Total XP** alongside a mechanical XP progress bar.
3. **Quick Launch Cards:** Direct entry buttons for Simulations, Second Brain, History Timeline, and AI Chat.

![HomeView — Trang Chủ & Đài Quan Sát](screenshots/view-home.png)

---

## 3. Phòng Thí Nghiệm Mô Phỏng & Rương Dụng Cụ (`SimulationsView` & `EquipmentChest`)

### 🇻🇳 Tiếng Việt
Khi bấm **Mô phỏng** trên DockNav hoặc **Khởi Động Thí Nghiệm Ngay**, bạn bước vào `SimulationsView` gồm:
- **Thanh bên `AnimatedSidebar` (bên trái):** Chứa danh sách **14 phòng thí nghiệm** gắn nhãn `3D`, `2D` hoặc `PRO`. Rê chuột vào tên lab sẽ kích hoạt preload trước tài nguyên (`modulePreloaders`) để mở phòng lab mượt mà; bấm nút mũi tên/hamburger để ghim mở rộng hoặc thu gọn (`Thu gọn menu`) nhằm tối đa hóa không gian thí nghiệm.
- **Rương Thiết Bị Thí Nghiệm (`EquipmentChest`, cạnh phải màn hình):** Ngăn kéo trượt chứa **21 thiết bị đo & dụng cụ chuẩn SGK** chia thành 4 nhóm:
  1. **Cơ học (5 thiết bị):** *Thước mét tiêu chuẩn*, *Đồng hồ bấm giây cơ*, *Lực kế lò xo*, *Bộ quả cân chuẩn*, *Khối nêm cản ma sát*.
  2. **Điện học (6 thiết bị):** *Ampe kế kỹ thuật số*, *Vôn kế điện tử hiển thị số*, *Ôm kế đo điện trở*, *Biến trở con chạy*, *Hộp điện trở thập phân*, *Bản mạch thí nghiệm (Breadboard)*.
  3. **Từ học (5 thiết bị):** *Kim la bàn từ tính*, *Nam châm chữ U*, *Bình mạt sắt rắc mịn*, *Đầu dò cảm biến Hall*, *Tesla kế kỹ thuật số*.
  4. **Thiết bị đo chung (5 thiết bị):** *Máy hiện sóng kĩ thuật số DSO*, *Vạn năng kế số True-RMS*, *Nguồn điện một chiều điều chỉnh DC*, *Súng đo nhiệt độ hồng ngoại IR*, *Giá đỡ thí nghiệm chữ V*.
  Mỗi dụng cụ hiển thị thông số kỹ thuật chi tiết và nút **"Sử dụng thiết bị"** để mở thẳng phòng thí nghiệm tương ứng (`collision_pro`, `capacitor`, `circuit`, `faraday`).

### 🇬🇧 English
Entering `SimulationsView` (`src/app/pages/SimulationsView.tsx`) provides:
- **Left `AnimatedSidebar`:** Lists all **14 physics lab modules** (`3D`, `2D`, `PRO`). Hovering over an item triggers chunk preloading; clicking the header toggle pins or collapses the sidebar (`Thu gọn menu`) to keep left-edge lab controls clear.
- **Right `EquipmentChest` Drawer (`src/components/ui/EquipmentChest.tsx`):** Houses **21 SGK-calibrated virtual instruments** across 4 tabs (*Mechanics*, *Electricity*, *Magnetism*, *General Instruments*), each showing physical specs and a **"Sử dụng thiết bị"** button that jumps directly to its corresponding lab module.

👉 Xem hướng dẫn chi tiết từng phòng thí nghiệm tại **[`docs/LAB_MODULES.md`](LAB_MODULES.md)**.  
👉 *See **[`docs/LAB_MODULES.md`](LAB_MODULES.md)** for full details of all 14 lab modules.*

---

## 4. Bộ Não Thứ Hai (`SecondBrain` — 10 Phân Hệ)

### 🇻🇳 Tiếng Việt
`SecondBrain` (`src/modules/second-brain/SecondBrain.tsx`) kết hợp quản lý ghi chú, mạng tri thức và game hóa (`GamificationHUD`) thông qua **10 phân hệ** trên thanh `SecondBrain_Sidebar`:

| STT | Tên Trên Thanh Bên | Mã View | Chức Năng Chính |
| :-: | :--- | :--- | :--- |
| 1 | **Tổng Quan** | `dashboard` | Bảng điều khiển gồm các widget có thể kéo-thả (`@dnd-kit`), thống kê học tập và nút mở **Cấu hình AI (`ApiKeyModal`)**. |
| 2 | **Soạn Thảo** | `write` | Trình soạn thảo ghi chú vật lý hỗ trợ Markdown + KaTeX và sinh flashcard tự động. |
| 3 | **Mạng Tri Thức** | `graph` | Đồ thị tri thức 3D tương tác (`SecondBrain_Graph`) kết nối khái niệm & công thức. |
| 4 | **Học Tập** | `learn` | Ôn luyện Flashcard hai mặt (câu hỏi / đáp án) tích hợp điểm XP. |
| 5 | **Kiểm Tra** | `test` | Tạo bài kiểm tra trắc nghiệm & tự đánh giá kiến thức từ bộ thẻ đã lưu. |
| 6 | **Ghép Thẻ** | `match` | Trò chơi ghép cặp khái niệm – công thức tính giờ rèn phản xạ nhanh. |
| 7 | **Mục Tiêu** | `goals` | Đặt mục tiêu điểm số, số thẻ cần ôn mỗi ngày và theo dõi tiến độ. |
| 8 | **Lộ Trình** | `roadmap` | Lộ trình ôn tập vật lý theo tuần/chương với AI gợi ý kế hoạch. |
| 9 | **Gia Sư AI** | `tutor` | Gia sư AI gắn ngữ cảnh ghi chú cá nhân của bạn trong Second Brain. |
| 10 | **Đánh Giá** | `evaluation` | Báo cáo phân tích điểm mạnh/điểm yếu và hiệu quả ghi nhớ theo thời gian. |

### 🇬🇧 English
`SecondBrain` (`src/modules/second-brain/SecondBrain.tsx`) provides a complete personal physics knowledge base with **10 sidebar sub-views** (`src/components/SecondBrain_Sidebar.tsx`) and a live `GamificationHUD`:
1. **Tổng Quan (`dashboard`):** Draggable widget grid (`@dnd-kit`), study overview, and the **`ApiKeyModal`** AI settings trigger.
2. **Soạn Thảo (`write`):** Markdown & KaTeX physics note editor with flashcard creation.
3. **Mạng Tri Thức (`graph`):** Interactive 3D Knowledge Graph linking concepts and formulas.
4. **Học Tập (`learn`):** Two-sided Flashcard study mode awarding XP.
5. **Kiểm Tra (`test`):** Interactive quiz generator from saved flashcards.
6. **Ghép Thẻ (`match`):** Timed concept-to-formula matching game.
7. **Mục Tiêu (`goals`):** Personal study target tracker.
8. **Lộ Trình (`roadmap`):** Structured learning roadmap & AI study plans.
9. **Gia Sư AI (`tutor`):** Context-aware AI Tutor grounded in your own notes.
10. **Đánh Giá (`evaluation`):** Performance analytics and mastery evaluation.

| Tổng Quan Second Brain (`dashboard`) | Chế Độ Học Tập & Flashcards (`learn`) |
| :---: | :---: |
| ![SecondBrain Dashboard](screenshots/view-second-brain.png) | ![SecondBrain Learn](screenshots/view-second-brain-learn.png) |

---

## 5. Sổ Tay & Công Thức Vật Lý (`FormulasView`)

### 🇻🇳 Tiếng Việt
`FormulasView` (`src/app/pages/FormulasView.tsx`) chia nhỏ dữ liệu theo từng khối lớp (`grade10`, `grade11`, `grade12` được tải lười qua code-splitting):
1. **Chọn Khối Lớp (`grades`):** Chọn **Vật Lý Lớp 10**, **Lớp 11** hoặc **Lớp 12**.
2. **Danh Sách Bài Học (`lessons`):** Duyệt lưới bài học theo từng chương của chương trình mới.
3. **Chi Tiết Bài Học (`lesson-detail`):** Chuyển đổi giữa 2 tab:
   - **Nội dung bài học:** Hiển thị lý thuyết giàu công thức **KaTeX** (`RichMathContent`), chú giải ký hiệu (`SymbolLegend`) và thẻ công thức.
   - **Sơ đồ tư duy:** Hiển thị sơ đồ kiến thức trực quan (`InteractiveMindMap`).
4. **Chi Tiết Công Thức (`formula-detail`):** Gồm tab **Lý thuyết** (diễn giải công thức, đơn vị, vectơ `VectorVisualizer`) và tab **Đồ thị & Máy tính tương tác** (`InteractiveFormulaCalculator` + `FormulaGraph` + `MiniSim`).

### 🇬🇧 English
`FormulasView` lazily loads curriculum data (`src/domain/data/grade10`, `grade11`, `grade12`) across four drill-down stages:
1. **Grade Selector (`grades`):** Choose Grade 10, Grade 11, or Grade 12.
2. **Lesson Grid (`lessons`):** Browse chapter-organized lessons.
3. **Lesson Detail (`lesson-detail`):** Switch between **Nội dung bài học** (KaTeX-formatted theory & symbol legends) and **Sơ đồ tư duy** (`InteractiveMindMap`).
4. **Formula Detail (`formula-detail`):** Inspect theory, vector diagrams, interactive parameter calculators, and live graphs.

| Chọn Lớp (Grades 10 / 11 / 12) | Chi Tiết Bài Học & KaTeX (Lesson Detail) |
| :---: | :---: |
| ![FormulasView Grades](screenshots/view-formulas-grades.png) | ![FormulasView Lesson Detail](screenshots/view-formulas-lesson.png) |

---

## 6. Dòng Chảy Lịch Sử Vật Lý (`HistoryView`)

### 🇻🇳 Tiếng Việt
`HistoryView` (`src/app/pages/HistoryView.tsx`) tái hiện tiến trình khám phá vật lý từ thời Aristotle, Archimedes đến Galileo, Newton, Faraday, Maxwell, Einstein và cơ học lượng tử:
- **Tìm kiếm & Bộ lọc 7 danh mục:** Tìm theo tên sự kiện, nhà khoa học hoặc năm phát minh; lọc nhanh theo *Tất cả*, *Cơ học*, *Thiên văn*, *Điện từ*, *Quang học*, *Lượng tử*, *Hạt nhân*.
- **Hộp thoại chi tiết (`DetailModal`):** Bấm vào bất kỳ mốc thời gian nào để đọc bối cảnh lịch sử và ý nghĩa khoa học.
- **Ngăn kéo Danh Nhân Vật Lý (`PhysicistDrawer`):** Xem tiểu sử và đóng góp của các nhà bác học tiêu biểu.

### 🇬🇧 English
`HistoryView` presents a chronological physics timeline from antiquity to the quantum age:
- **Instant Search & 7 Category Filters:** Filter by event title, physicist, or year across *All, Mechanics, Astronomy, Electromagnetism, Optics, Quantum, Nuclear*.
- **`DetailModal` & `PhysicistDrawer`:** Click timeline milestones or scientist portraits to inspect historical context and breakthroughs.

![HistoryView — Dòng Chảy Lịch Sử Vật Lý](screenshots/view-history.png)

---

## 7. Trợ Lý & Giám Khảo AI (`AIChatView`)

### 🇻🇳 Tiếng Việt
`AIChatView` (`src/app/pages/AIChatView.tsx`) cung cấp không gian hỏi đáp Vật Lý chuyên sâu:
- **Chế độ Gia Sư Socratic:** Khi bật công tắc Socratic, AI không giải hộ đáp án ngay mà đặt câu hỏi gợi mở từng bước để học sinh tự suy luận.
- **Phân tích ảnh bài tập (Vision):** Tải lên ảnh đề bài, đồ thị hoặc sơ đồ thí nghiệm để AI đọc và hướng dẫn giải.
- **Giới hạn nhịp gửi & Hạn mức ngày:** Tích hợp cooldown 5 giây chống spam và `QuotaManager` hiển thị số câu hỏi còn lại trong ngày.

### 🇬🇧 English
`AIChatView` (`src/app/pages/AIChatView.tsx`) is an interactive Gemini physics assistant:
- **Socratic Mode Toggle:** Guides students with step-by-step hints instead of revealing final answers immediately.
- **Image Vision Analysis:** Upload physics diagrams or problem screenshots for contextual explanation.
- **Anti-Spam Cooldown & Daily Quota:** Built-in 5-second cooldown and `QuotaManager` tracking.

![AIChatView — Trợ Lý AI Vật Lý](screenshots/view-ai-chat.png)

---

## 8. Kiểm Thử Hiệu Năng Hệ Thống (`StressTestView`)

### 🇻🇳 Tiếng Việt
Truy cập qua **`Ctrl+K` → `Stress Test System`**. Màn hình này render hàng nghìn khối đa diện 3D bằng `THREE.InstancedMesh` (thanh trượt từ `1.000` đến `10.000` vật thể), hiển thị bảng đo FPS trực tiếp (`Stats`) và nút `STOP SIMULATION / RESUME` để kiểm tra khả năng xử lý WebGL của thiết bị.

### 🇬🇧 English
Opened via **`Ctrl+K` → `Stress Test System`**, `StressTestView` (`src/app/pages/StressTestView.tsx`) renders `1,000–10,000` animated `THREE.InstancedMesh` objects with a live `Stats` FPS overlay and pause/resume toggle to benchmark GPU performance.

![StressTestView — Kiểm Thử Tải Đồ Họa WebGL](screenshots/view-stress-test.png)

---

## 9. Cấu Hình API Key Trực Tiếp (`ApiKeyModal`)

### 🇻🇳 Tiếng Việt
Nếu bạn chạy ứng dụng ở môi trường local hoặc muốn dùng key Gemini cá nhân mà không cần sửa file mã nguồn:
1. Vào **Second Brain → Tổng Quan (`dashboard`)** và bấm nút **Cấu hình AI**.
2. Nhập một hoặc nhiều **Google Gemini API Key** (phân cách bằng dấu phẩy `,` để `AntigravityClient` tự động xoay vòng key khi gặp lỗi quota/429).
3. Chọn mô hình ưu tiên (`gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-1.5-flash`, `gemini-1.5-pro`) và tùy chọn bật/tắt **AI Coach (Autocontext)**.
4. Bấm **Lưu Cấu Hình** — key chỉ được lưu trong `localStorage` trên trình duyệt của riêng bạn (`GEMINI_API_KEY`).

### 🇬🇧 English
To use your own Gemini key at runtime without editing source files:
1. Open **Second Brain → Tổng Quan (`dashboard`)** and click the **AI Settings** button (`ApiKeyModal`, `src/components/ApiKeyModal.tsx`).
2. Enter one or more comma-separated Gemini API keys (enabling automatic key rotation in `AntigravityClient`).
3. Choose your preferred model (`gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-1.5-flash`, `gemini-1.5-pro`) and optionally toggle **AI Coach (Autocontext)**.
4. Click **Lưu Cấu Hình** — credentials are persisted exclusively in your browser's `localStorage`.
