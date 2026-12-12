<div align="center">

# ⚛️ Physical Lab — Phòng Thí Nghiệm Vật Lý Ảo 3D & Bộ Não Tri Thức

**Mô phỏng Vật Lý Phổ Thông Việt Nam tương tác thời gian thực | Interactive 3D/2D High School Physics Simulation & Knowledge Lab**

[![Author](https://img.shields.io/badge/T%C3%A1c%20Gi%E1%BA%A3-Phan%20Ho%C3%A0ng%20%C4%90%C4%83ng%20Khoa-C83000?style=for-the-badge&logo=github&logoColor=white)](#6-tác-giả--dự-án-nghiên-cứu--author--research-spotlight)
[![Class](https://img.shields.io/badge/L%E1%BB%9Bp-12%20L%C3%BD-263D5B?style=for-the-badge&logo=academia&logoColor=white)](#6-tác-giả--dự-án-nghiên-cứu--author--research-spotlight)
[![School](https://img.shields.io/badge/Tr%C6%B0%E1%BB%9Dng-THPT%20Chuy%C3%AAn%20Nguy%E1%BB%85n%20T%E1%BA%A5t%20Th%C3%A0nh-1D4ED8?style=for-the-badge&logo=googlescholar&logoColor=white)](#6-tác-giả--dự-án-nghiên-cứu--author--research-spotlight)

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript_5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js_%2F_R3F-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Physics Labs](https://img.shields.io/badge/14_Physics_Labs-3D_%2F_2D-C83000?style=flat-square)
![Gemini AI](https://img.shields.io/badge/Gemini_AI-Socratic_Tutor-8E75B2?style=flat-square&logo=googlegemini&logoColor=white)
![Public Repo](https://img.shields.io/badge/Visibility-Public_Open_Source-16A34A?style=flat-square)

</div>

> **Ngôn ngữ / Language:** [Tiếng Việt (Quick Links)](#-mục-lục-tiếng-việt) • [English (Quick Links)](#-english-table-of-contents) • [🏆 Tác Giả / Author](#6-tác-giả--dự-án-nghiên-cứu--author--research-spotlight) • [Hướng Dẫn Sử Dụng (`docs/USER_GUIDE.md`)](docs/USER_GUIDE.md) • [14 Phòng Thí Nghiệm (`docs/LAB_MODULES.md`)](docs/LAB_MODULES.md) • [Cài Đặt & Kiến Trúc (`docs/SETUP_AND_ARCHITECTURE.md`)](docs/SETUP_AND_ARCHITECTURE.md)

---

## 📑 Mục Lục Tiếng Việt

- [1. Giới Thiệu Dự Án / Project Overview](#1-giới-thiệu-dự-án--project-overview)
- [2. Khởi Động Nhanh & Bảo Mật API Key / Quick Start & API Key Security](#2-khởi-động-nhanh--bảo-mật-api-key--quick-start--api-key-security)
- [3. Các Màn Hình Chính / Main Application Views](#3-các-màn-hình-chính--main-application-views)
- [4. Tất Cả 14 Phòng Thí Nghiệm Vật Lý / All 14 Physics Lab Modules](#4-tất-cả-14-phòng-thí-nghiệm-vật-lý--all-14-physics-lab-modules)
- [5. Tài Liệu Chi Tiết / Documentation Index](#5-tài-liệu-chi-tiết--documentation-index)
- [6. Tác Giả & Dự Án Nghiên Cứu / Author & Research Spotlight](#6-tác-giả--dự-án-nghiên-cứu--author--research-spotlight)

## 📑 English Table of Contents

- [1. Project Overview](#1-giới-thiệu-dự-án--project-overview)
- [2. Quick Start & API Key Security](#2-khởi-động-nhanh--bảo-mật-api-key--quick-start--api-key-security)
- [3. Main Application Views (8 Views)](#3-các-màn-hình-chính--main-application-views)
- [4. All 14 Physics Lab Modules](#4-tất-cả-14-phòng-thí-nghiệm-vật-lý--all-14-physics-lab-modules)
- [5. Documentation Index](#5-tài-liệu-chi-tiết--documentation-index)
- [6. Author & Research Spotlight](#6-tác-giả--dự-án-nghiên-cứu--author--research-spotlight)

---

## 1. Giới Thiệu Dự Án / Project Overview

### 🇻🇳 Tiếng Việt

**Physical Lab** là nền tảng phòng thí nghiệm vật lý ảo tương tác dành cho học sinh phổ thông (Lớp 10, 11, 12 theo chương trình Giáo dục Phổ thông Việt Nam) và người yêu khoa học. Ứng dụng kết hợp **đồ họa 3D/2D thời gian thực 60FPS** (React Three Fiber, Rapier Physics, Matter.js, HTML5 Canvas), **kho công thức KaTeX tương tác**, **dòng chảy lịch sử vật lý**, **Second Brain (Bộ Não Thứ Hai)** với đồ thị tri thức 3D & thẻ ghi nhớ lặp lại ngắt quãng, cùng **Trợ Lý Gia Sư AI Gemini**.

**Điểm nổi bật:**
- **14 Phòng Thí Nghiệm Vật Lý Tương Tác:** Bao phủ Cơ học, Dao động & Sóng cơ, Quang học & Giao thoa, Tĩnh điện & Tụ điện, Mạch điện MNA, Cảm ứng điện từ Faraday, Nhiệt động lực học, Thiên văn học Hệ Mặt Trời và Sandbox vật lý tự do.
- **Độ chính xác chuẩn SGK (< 5% sai số):** Các mô phỏng dùng hằng số chuẩn ($g = 9.81\text{ m/s}^2$, $\mu_0 = 4\pi \times 10^{-7}\text{ H/m}$) và tích phân số chính xác (RK4, Verlet, MNA).
- **Rương Dụng Cụ 21 Thiết Bị (`EquipmentChest`):** Truy cập nhanh thước mét, đồng hồ bấm giây, lực kế, vôn kế, ampe kế, máy hiện sóng DSO, đầu dò Hall... gắn liền với từng phòng lab.
- **Second Brain & AI Tutor:** Hệ thống ghi chú Markdown/KaTeX, đồ thị tri thức 3D (`react-force-graph-3d`), chế độ Học tập / Kiểm tra / Ghép thẻ, và gia sư AI Socratic (hỗ trợ cả hình ảnh đề bài).

### 🇬🇧 English

**Physical Lab** is an interactive virtual physics laboratory built for high school students (Vietnamese Grades 10–12 curriculum) and physics learners. It combines **real-time 60FPS 3D/2D physics simulations** (React Three Fiber, Rapier, Matter.js, HTML5 Canvas), a **KaTeX formula library with interactive calculators**, a **chronological Physics History Explorer**, a **Second Brain knowledge & flashcard workspace**, and a **Gemini AI Physics Tutor**.

**Key Highlights:**
- **14 Interactive Physics Labs:** Covering Mechanics, Oscillations & Waves, Geometric & Wave Optics, Electrostatics & RC Capacitors, 2D MNA Circuit Analysis, Faraday Electromagnetic Induction, Thermodynamics (`GasLab2D`), 3D Solar System Astronomy, and a 2D Rigid-Body Sandbox.
- **Textbook-Aligned Accuracy (< 5% Error Tolerance):** Powered by analytical solvers, RK4 integrators, Modified Nodal Analysis (MNA), and standard physical constants ($g = 9.81\text{ m/s}^2$, $\mu_0 = 4\pi \times 10^{-7}\text{ H/m}$).
- **21-Tool Virtual Equipment Chest:** Quick-access drawer with standard laboratory instruments (oscilloscope, multimeter, Hall probe, teslameter, vernier tools) linked directly to target labs.
- **Second Brain & AI Tutor:** 10 integrated study sub-views including a 3D Knowledge Graph, Flashcards (`Learn`, `Test`, `Match`), Study Roadmap, and a Socratic Gemini AI Tutor supporting image-based problem analysis.

**Tech Stack:** React 18.3.1 • TypeScript ~5.8.2 • Vite 6.2.0 • `@react-three/fiber` 8.16.2 • `@react-three/drei` 9.105.6 • `@react-three/rapier` 2.2.0 • Matter.js 0.20 • Zustand 5.0.10 • Tailwind CSS v4 • KaTeX • Recharts • Google Gemini SDK

---

## 2. Khởi Động Nhanh & Bảo Mật API Key / Quick Start & API Key Security

### 🇻🇳 Cài Đặt & Chạy Local
1. **Cài đặt thư viện:**
   ```bash
   npm install
   ```
2. **Tạo file môi trường local (tùy chọn cho AI):**
   ```bash
   cp .env.example .env.local
   ```
   Sau đó cập nhật `VITE_GEMINI_API_KEY=your_api_key_here` trong `.env.local` (hoặc nhập trực tiếp trên giao diện ứng dụng qua **ApiKeyModal** trong *Second Brain -> Tổng Quan* để lưu vào `localStorage` của trình duyệt).
3. **Khởi chạy máy chủ phát triển (mặc định `http://localhost:3005`):**
   ```bash
   npm run dev
   ```
4. **Kiểm tra kiểu dữ liệu, lint và build production:**
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   npm run preview
   ```

### 🇬🇧 Local Setup & Commands
1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure local environment (optional, for AI features):**
   ```bash
   cp .env.example .env.local
   ```
   Set `VITE_GEMINI_API_KEY=your_api_key_here` inside `.env.local`, or leave `.env.local` empty and configure a key at runtime via the **ApiKeyModal** inside *Second Brain -> Tổng Quan* (stored only in your browser's `localStorage`).
3. **Start the Vite dev server (default `http://localhost:3005`):**
   ```bash
   npm run dev
   ```
4. **Verify TypeScript, ESLint, and static build:**
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   npm run preview
   ```

> ⚠️ **LƯU Ý BẢO MẬT QUAN TRỌNG (`VITE_GEMINI_API_KEY` vs `GEMINI_API_KEY`) / CRITICAL API KEY SECURITY WARNING**
> - **`VITE_GEMINI_API_KEY`** chỉ dùng cho **phát triển cục bộ (local dev)** hoặc thông qua `ApiKeyModal` (`localStorage` phía trình duyệt). **TUYỆT ĐỐI KHÔNG** gán giá trị `VITE_GEMINI_API_KEY` thật khi chạy `npm run build` để phát hành tĩnh (`dist/`), vì Vite sẽ nhúng tĩnh (inline) mọi biến `VITE_*` vào bundle JavaScript công khai!
> - **`GEMINI_API_KEY`** (không có tiền tố `VITE_`) **chỉ dùng ở phía máy chủ / backend proxy** (`server.js`, `api/gemini.js`, `backend-api/server.js`, `functions/src/index.ts`), không bao giờ bị đóng gói vào mã nguồn client `dist/`.
> - **English:** `VITE_GEMINI_API_KEY` is strictly for **local development** (or runtime browser `localStorage` via `ApiKeyModal`). **NEVER** set a real `VITE_GEMINI_API_KEY` in `.env`, `.env.production`, or shell environment when running `npm run build`, because Vite statically inlines `VITE_*` variables into the public `dist/` JavaScript bundle. For production deployments, keep `GEMINI_API_KEY` strictly on a backend proxy (`server.js`, `api/gemini.js`, `backend-api/server.js`, or `functions/src/index.ts`) and set `VITE_USE_FIREBASE_FUNCTIONS=true`.

---

## 3. Các Màn Hình Chính / Main Application Views

Giao diện điều hướng chính sử dụng thanh **DockNav** phía dưới cùng, bảng lệnh nhanh **`Ctrl+K` / `Cmd+K`** (`CommandPalette`), và chế độ tập trung **`Alt+Z`** (Zen Mode).  
*Navigation uses the bottom floating **DockNav**, the **`Ctrl+K` / `Cmd+K`** Command Palette, and **`Alt+Z`** Zen Mode.*

### 3.1 Trang Chủ & Đài Quan Sát (`HomeView`)
- **🇻🇳 Tiếng Việt:** Màn hình khởi đầu với lời chào theo thời gian thực, 4 thẻ đo lường (*Cấp độ*, *Chuỗi ngày học*, *Độ chính xác SGK < 5%*, *Tổng điểm XP*), lối tắt vào Phòng Thí Nghiệm & Second Brain, trích dẫn khoa học và thẻ điều hướng lịch sử.
- **🇬🇧 English:** Entry observatory featuring real-time greeting, 4 tactile telemetry meter cards (*Level*, *Study Streak*, *SGK Accuracy < 5%*, *Total XP*), quick-launch buttons for Simulations & Second Brain, and Newton's Logbook.

![HomeView — Trang Chủ & Đài Quan Sát](docs/screenshots/view-home.png)

### 3.2 Dòng Chảy Lịch Sử Vật Lý (`HistoryView`)
- **🇻🇳 Tiếng Việt:** Dòng thời gian tương tác các phát kiến vật lý từ Cổ đại đến Kỷ nguyên Lượng tử, hỗ trợ tìm kiếm, lọc theo 7 chủ đề (*Tất cả, Cơ học, Thiên văn, Điện từ, Quang học, Lượng tử, Hạt nhân*), hộp thoại chi tiết (`DetailModal`) và ngăn kéo vinh danh nhà vật lý (`PhysicistDrawer`).
- **🇬🇧 English:** Chronological Physics History timeline with instant search, 7 category filters (*All, Mechanics, Astronomy, Electromagnetism, Optics, Quantum, Nuclear*), `DetailModal`, and the Scientists Hall of Fame (`PhysicistDrawer`).

![HistoryView — Dòng Chảy Lịch Sử Vật Lý](docs/screenshots/view-history.png)

### 3.3 Sổ Tay & Công Thức Vật Lý (`FormulasView`)
- **🇻🇳 Tiếng Việt:** Thư viện công thức theo chương trình **Vật Lý Lớp 10, 11, 12**. Hỗ trợ xem chi tiết bài học với công thức **KaTeX**, chuyển tab **Sơ đồ tư duy (`InteractiveMindMap`)**, và tab **Đồ thị & Máy tính tương tác** cho từng công thức.
- **🇬🇧 English:** Structured Vietnamese curriculum library for **Grades 10, 11, and 12**. Includes KaTeX-rendered lesson notes, an interactive **Mind Map**, and per-formula interactive graphs & calculators.

| Chọn Lớp (Grades 10 / 11 / 12) | Chi Tiết Bài Học & KaTeX (Lesson Detail) |
| :---: | :---: |
| ![FormulasView Grades](docs/screenshots/view-formulas-grades.png) | ![FormulasView Lesson Detail](docs/screenshots/view-formulas-lesson.png) |

### 3.4 Bộ Não Thứ Hai (`SecondBrain`)
- **🇻🇳 Tiếng Việt:** Không gian quản lý tri thức cá nhân gồm **10 phân hệ** trên thanh bên (`SecondBrain_Sidebar`): *Tổng Quan* (widget kéo thả + cấu hình `ApiKeyModal`), *Soạn Thảo*, *Mạng Tri Thức 3D*, *Học Tập* (Flashcards), *Kiểm Tra*, *Ghép Thẻ*, *Mục Tiêu*, *Lộ Trình*, *Gia Sư AI*, và *Đánh Giá*.
- **🇬🇧 English:** Personal knowledge workspace with **10 sidebar sub-views**: *Dashboard* (draggable widgets + `ApiKeyModal`), *Editor*, *3D Knowledge Graph*, *Learn* (Flashcards), *Test*, *Match*, *Goals*, *Roadmap*, *AI Tutor*, and *Evaluation*.

| Tổng Quan Second Brain (Dashboard) | Chế Độ Học Tập & Flashcards (Learn Mode) |
| :---: | :---: |
| ![SecondBrain Dashboard](docs/screenshots/view-second-brain.png) | ![SecondBrain Learn Mode](docs/screenshots/view-second-brain-learn.png) |

### 3.5 Trợ Lý & Giám Khảo AI (`AIChatView`)
- **🇻🇳 Tiếng Việt:** Trò chuyện trực tiếp với trợ lý vật lý Gemini, hỗ trợ bật/tắt **Chế độ Gia sư Socratic** (gợi mở tư duy thay vì giải hộ ngay), tải ảnh đề bài/sơ đồ mạch điện để phân tích Vision, và các gợi ý câu hỏi nhanh.
- **🇬🇧 English:** Interactive Gemini Physics Tutor & Examiner supporting a **Socratic Tutor toggle**, image upload for visual physics problem analysis, and quick-prompt presets.

![AIChatView — Trợ Lý AI Vật Lý](docs/screenshots/view-ai-chat.png)

### 3.6 Kiểm Thử Hiệu Năng WebGL (`StressTestView`)
- **🇻🇳 Tiếng Việt:** Mở nhanh qua **`Ctrl+K` → `Stress Test System`**. Dùng `THREE.InstancedMesh` để kiểm tra khả năng dựng hình 1.000–10.000 vật thể 3D kèm bộ đếm FPS trực tiếp (`Stats`).
- **🇬🇧 English:** Accessible via **`Ctrl+K` → `Stress Test System`**. Benchmarks GPU/WebGL throughput with 1,000–10,000 `InstancedMesh` objects and a live FPS `Stats` monitor.

![StressTestView — Kiểm Thử Tải Đồ Họa WebGL](docs/screenshots/view-stress-test.png)

---

## 4. Tất Cả 14 Phòng Thí Nghiệm Vật Lý / All 14 Physics Lab Modules

Tất cả 14 mô-đun được truy cập trong màn hình **Mô phỏng (`SimulationsView`)** qua thanh bên `AnimatedSidebar` cùng **Rương Dụng Cụ 21 thiết bị (`EquipmentChest`)**. Xem hướng dẫn công thức & thông số chi tiết từng lab tại [`docs/LAB_MODULES.md`](docs/LAB_MODULES.md).  
*All 14 modules are hosted in `SimulationsView` via `AnimatedSidebar` alongside the 21-item `EquipmentChest`. See [`docs/LAB_MODULES.md`](docs/LAB_MODULES.md) for detailed formulas and interactive controls.*

### 4.1 `collision_pro` — Va Chạm Đàn Hồi Pro 3D / Elastic Collision Pro 3D (`3D`)
- **🇻🇳:** Mô phỏng va chạm đàn hồi và không đàn hồi 1D/2D/3D trên bàn đệm khí, bảo toàn động lượng $\vec{p} = m\vec{v}$ và động năng, kèm vectơ vận tốc, quỹ đạo, đồ thị năng lượng và phân tích AI.
- **🇬🇧:** 1D/2D/3D elastic and inelastic collisions on a virtual air-table with momentum/energy conservation, velocity vectors, energy charts, and AI explanation.

![Lab 01 — Va Chạm Đàn Hồi Pro 3D](docs/screenshots/lab-01-collision-pro.png)

### 4.2 `projectile` — Chuyển Động Ném Xiên / Projectile Motion (`3D`)
- **🇻🇳:** Khảo sát quỹ đạo parabol khi thay đổi góc ném $\alpha$, vận tốc đầu $v_0$, độ cao $h_0$, lực cản không khí, độ xoáy (spin) và hệ số đàn hồi khi nảy.
- **🇬🇧:** Parabolic and air-dragged projectile trajectories with tunable launch angle $\alpha$, initial speed $v_0$, height $h_0$, air drag, spin, bounce elasticity, and energy breakdown.

![Lab 02 — Chuyển Động Ném Xiên](docs/screenshots/lab-02-projectile.png)

### 4.3 `wave` — Sóng Cơ & Lan Truyền / Mechanical Waves & Propagation (`2D`)
- **🇻🇳:** Gồm 3 tab thí nghiệm: *Giao thoa sóng nước (2 nguồn)* (`RippleTank3D`), *Sóng dừng & Họa âm* (`StandingWave3D`), và *Sóng nước qua khe chắn 2D/3D* (`WaterSlitLab3D`).
- **🇬🇧:** Features 3 sub-labs: 2-source ripple tank interference (`RippleTank3D`), standing waves & harmonics (`StandingWave3D`), and water slit diffraction (`WaterSlitLab3D`).

![Lab 03 — Sóng Cơ & Lan Truyền](docs/screenshots/lab-03-wave.png)

### 4.4 `interference` — Giao Thoa Sóng Nước & Khe / Wave Interference & Optics 3D (`3D`)
- **🇻🇳:** 7 thí nghiệm quang học sóng: *Khúc xạ & Phản xạ toàn phần (Snell & TIR)*, *Khe Young 3D*, *Giao thoa kế Michelson*, *Vân tròn Newton*, *Gương Fresnel*, *Nêm không khí*, và *Màng mỏng*.
- **🇬🇧:** 7 wave-optics experiments: *Snell Refraction & Total Internal Reflection*, *Young's Double Slit 3D*, *Michelson Interferometer*, *Newton's Rings*, *Fresnel Mirror*, *Air Wedge*, and *Thin Film*.

![Lab 04 — Giao Thoa & Nhiễu Xạ Ánh Sáng](docs/screenshots/lab-04-interference.png)

### 4.5 `capacitor` — Tụ Điện & Mạch RC Pro / Capacitor & RC Circuit Pro (`3D`)
- **🇻🇳:** Mô phỏng nạp/xả tụ điện DC/AC, chèn tấm điện môi ($\varepsilon$), theo dõi dòng 64 electron dịch chuyển (`InstancedMesh`), cùng màn hình máy hiện sóng DSO và mạch RC/RLC/Ghép tụ.
- **🇬🇧:** 3D parallel-plate capacitor with dielectric insertion, 64 `InstancedMesh` drift electrons, DC/AC RC & RLC transient simulation, and live DSO oscilloscope screen.

![Lab 05 — Tụ Điện & Mạch RC Pro](docs/screenshots/lab-05-capacitor.png)

### 4.6 `circuit` — Mạch Điện 2D (MNA) / 2D Circuit Lab (Modified Nodal Analysis) (`2D`)
- **🇻🇳:** Kéo-thả linh kiện (nguồn DC/AC, điện trở, bóng đèn, tụ điện, cuộn cảm, khóa K, ampe kế, vôn kế), nối dây tự do và giải mạch tức thời bằng thuật toán Phân tích Nút Cải Tiến (MNA).
- **🇬🇧:** Drag-and-drop 2D circuit builder solved in real time via Modified Nodal Analysis (MNA) with live current animation and component inspection.

![Lab 06 — Mạch Điện 2D (MNA)](docs/screenshots/lab-06-circuit.png)

### 4.7 `static` — Tương Tác Điện Tích 3D / 3D Electrostatics & Voltage Terrain (`3D`)
- **🇻🇳:** Trực quan hóa địa hình điện thế $V$ bằng Shader 3D (`terrain`) và tương tác N-hạt theo định luật Coulomb $\vec{F} = k\frac{q_1 q_2}{r^2}\hat{r}$ (`nbody`) ở chế độ 3D/2D.
- **🇬🇧:** Real-time 3D Voltage Terrain shader and N-body Coulomb electrostatic particle simulator (`terrain` / `nbody`, `3d` / `2d`).

![Lab 07 — Tương Tác Điện Tích 3D](docs/screenshots/lab-07-electro3d.png)

### 4.8 `faraday` — Cảm Ứng Từ & Faraday / Electromagnetic Induction & Faraday (`3D`)
- **🇻🇳:** 6 kịch bản: *Thí nghiệm cơ bản*, *Định luật Lenz*, *Máy phát điện xoay chiều (AC)*, *Máy biến áp*, *Phanh Foucault (dòng điện xoáy)*, và *Thanh ray dẫn điện (suất điện động cảm ứng)*.
- **🇬🇧:** 6 interactive scenarios: *Basic Induction*, *Lenz's Law*, *AC Generator*, *Transformer*, *Foucault Eddy Brake*, and *Motional EMF Rail*.

![Lab 08 — Cảm Ứng Từ & Faraday](docs/screenshots/lab-08-faraday.png)

### 4.9 `optics` — Quang Hình Học Tuyến Tính / Geometric Ray-Tracing Optics (`3D`)
- **🇻🇳:** Bàn thí nghiệm quang hình với tia Laser, điểm sáng, chùm song song, thấu kính hội tụ/phân kỳ, lăng kính tán sắc, gương phẳng/cầu lõm/cầu lồi, màn chiếu và preset dựng sẵn.
- **🇬🇧:** Interactive optical bench with Laser, point/parallel beams, lenses, dispersive prism, flat/concave/convex mirrors, glass blocks, and quick presets.

![Lab 09 — Quang Hình Học Tuyến Tính](docs/screenshots/lab-09-optics.png)

### 4.10 `pendulum` — Con Lắc Đôi Hỗn Loạn / Chaotic Double Pendulum (`2D`)
- **🇻🇳:** Mô phỏng hệ hỗn loạn nhạy cảm với điều kiện ban đầu sử dụng bộ giải phương trình Lagrange bậc 4 (**RK4**), vẽ vết quỹ đạo và tùy chỉnh $m_1, m_2, l_1, l_2, g$ và lực cản.
- **🇬🇧:** Chaotic double pendulum solved with a 4th-order Runge-Kutta (**RK4**) Lagrangian integrator, featuring glowing trajectory trails and tunable $m_1, m_2, l_1, l_2, g$, damping.

![Lab 10 — Con Lắc Đôi Hỗn Loạn](docs/screenshots/lab-10-double-pendulum.png)

### 4.11 `lab` — Dao Động Cơ Lò Xo & Dây / Oscillations & Pendulum Lab (`3D`)
- **🇻🇳:** Phòng thí nghiệm dao động toàn diện với **12 chế độ** (*Con lắc đơn, Kép, Lò xo đứng, Lò xo ngang, Liên kết, Vật lý, Nón, Xoắn, Tắt dần, Thang máy, Blackburn, Từ tính*), kèm thước đo, đồng hồ bấm giây và đồ thị pha/năng lượng.
- **🇬🇧:** Comprehensive **12-mode** oscillation workbench (Simple, Double, Vertical/Horizontal Spring, Coupled, Physical, Conical, Torsional, Damped, Elevator, Blackburn, Magnetic) with phase-space, energy, and force plots.

![Lab 11 — Dao Động Cơ Lò Xo & Dây](docs/screenshots/lab-11-pendulum-lab.png)

### 4.12 `thermo` — Khí Lý Tưởng & Nhiệt Động / Ideal Gas & Thermodynamics (`2D`)
- **🇻🇳:** 10 chế độ nhiệt động (*Đẳng nhiệt Boyle, Đẳng tích Gay-Lussac, Đẳng áp Charles, Đoạn nhiệt, Chu trình Carnot, Động năng phân tử, Nén tự do, Máy nhiệt, PVT, Khuếch tán Graham*) cùng đồ thị $p-V$.
- **🇬🇧:** 10 thermodynamic modes (Isothermal, Isochoric, Isobaric, Adiabatic, Carnot Cycle, Kinetic Theory, Free Compression, Heat Engine, PVT, Graham Diffusion) with live $p-V$ plots.

![Lab 12 — Khí Lý Tưởng & Nhiệt Động](docs/screenshots/lab-12-gaslab-2d.png)

### 4.13 `astronomy` — Thiên Văn Hệ Mặt Trời / Solar System & Kepler Astronomy (`3D`)
- **🇻🇳:** Hệ Mặt Trời 3D với tỉ lệ *Trực quan (Visual)* và *Thực tế (Real)*, sao chổi Halley, vành đai tiểu hành tinh, định luật Kepler và bộ câu hỏi trắc nghiệm thiên văn.
- **🇬🇧:** 3D Solar System supporting *Visual* and *Real* scale modes, Halley's comet, asteroid belt, Kepler orbital telemetry, and an interactive astronomy quiz.

![Lab 13 — Thiên Văn Hệ Mặt Trời](docs/screenshots/lab-13-astronomy.png)

### 4.14 `builder` — Sandbox Vật Lý Tự Do / 2D Rigid-Body Physics Sandbox (`PRO`)
- **🇻🇳:** Môi trường vật lý 2D tự do chạy trên engine **Matter.js**, cho phép tạo khối hộp, hình cầu, tương tác kéo-thả trực tiếp bằng chuột và thử nghiệm va chạm trọng lực.
- **🇬🇧:** Freeform 2D rigid-body sandbox powered by **Matter.js**, allowing users to spawn boxes/circles and drag objects directly under gravity.

![Lab 14 — Sandbox Vật Lý Tự Do](docs/screenshots/lab-14-sandbox.png)

---

## 5. Tài Liệu Chi Tiết / Documentation Index

| Tài liệu / Document | Nội dung chính / Contents |
| :--- | :--- |
| [📖 `docs/USER_GUIDE.md`](docs/USER_GUIDE.md) | Hướng dẫn sử dụng đầy đủ mọi màn hình chính, `Ctrl+K`, 10 phân hệ Second Brain, `EquipmentChest` 21 thiết bị & cấu hình `ApiKeyModal` (VI & EN). |
| [🔬 `docs/LAB_MODULES.md`](docs/LAB_MODULES.md) | Chi tiết nguyên lý vật lý, công thức SGK, chế độ con và bảng điều khiển của toàn bộ 14 phòng thí nghiệm (VI & EN). |
| [🏗️ `docs/SETUP_AND_ARCHITECTURE.md`](docs/SETUP_AND_ARCHITECTURE.md) | Kiến trúc Feature-Sliced Design (FSD), thiết lập `.env.example`, phân biệt `VITE_GEMINI_API_KEY` vs `GEMINI_API_KEY`, và các lệnh build/verify (VI & EN). |

---

## 6. Tác Giả & Dự Án Nghiên Cứu / Author & Research Spotlight

<table>
  <tr>
    <td width="250" align="center" valign="top">
      <br />
      <img src="docs/assets/profile.jpg" width="220" alt="Phan Hoàng Đăng Khoa — 12 Lý, Trường THPT Chuyên Nguyễn Tất Thành" style="border-radius: 16px;" />
      <br /><br />
      <strong>PHAN HOÀNG ĐĂNG KHOA</strong><br />
      <sub>🎓 Lớp <b>12 Lý</b> • Chuyên Vật Lý</sub><br />
      <sub>🏫 <b>Trường THPT Chuyên Nguyễn Tất Thành</b></sub><br /><br />
      <a href="https://github.com/phanhoangdangkhoa20042009-ctrl">
        <img src="https://img.shields.io/badge/GitHub-phanhoangdangkhoa20042009--ctrl-263D5B?style=flat-square&logo=github" alt="GitHub Profile" />
      </a>
    </td>
    <td valign="top">
      <h3>🇻🇳 Giới Thiệu Tác Giả</h3>
      <ul>
        <li><b>Họ và tên:</b> Phan Hoàng Đăng Khoa</li>
        <li><b>Lớp:</b> 12 Lý (Chuyên Vật Lý)</li>
        <li><b>Đơn vị:</b> Trường THPT Chuyên Nguyễn Tất Thành</li>
        <li><b>Vai trò:</b> Nhà sáng lập, Kiến trúc sư phần mềm &amp; Phát triển hệ thống mô phỏng Vật Lý</li>
      </ul>
      <blockquote>
        <em>"Nơi những quy luật của vũ trụ không chỉ dừng lại ở các dòng công thức trên trang giấy, mà trở thành một hành trình trải nghiệm trực quan, sống động và đầy cảm hứng cho mọi học sinh yêu khoa học."</em>
      </blockquote>
      <p>
        Xuất phát từ niềm đam mê sâu sắc với <b>Vật Lý học</b> và <b>Kỹ thuật phần mềm hiện đại</b>, <b>Physical Lab</b> được xây dựng với mong muốn xóa nhòa khoảng cách giữa lý thuyết hàn lâm và thực nghiệm trực quan trong chương trình Vật Lý Phổ thông (Lớp 10 – 11 – 12).
      </p>
      <h4>🚀 Dấu Ấn Nổi Bật Của Dự Án</h4>
      <ul>
        <li><b>14 Phòng Thí Nghiệm 3D/2D Chuẩn SGK:</b> Tích hợp bộ giải số học chính xác (<code>RK4</code>, <code>Verlet</code>, <code>MNA</code>), sai số &lt; 5% so với lý thuyết.</li>
        <li><b>Hệ Sinh Thái Tri Thức Second Brain:</b> Kết hợp Đồ thị tri thức 3D, Flashcards lặp lại ngắt quãng và Trợ lý Gia sư AI Socratic (Gemini).</li>
        <li><b>Ngôn Ngữ Thiết Kế Tactile 3D &amp; Tối Ưu 60FPS:</b> Chia tách module động (Code-Splitting), dọn dẹp tài nguyên WebGL bài bản và trải nghiệm mượt mà trên trình duyệt.</li>
      </ul>
      <hr />
      <h3>🇬🇧 About the Author</h3>
      <ul>
        <li><b>Full Name:</b> Phan Hoàng Đăng Khoa</li>
        <li><b>Class:</b> Grade 12 Physics (12 Lý — Physics Specialized Class)</li>
        <li><b>School:</b> Nguyen Tat Thanh High School for the Gifted (<i>Trường THPT Chuyên Nguyễn Tất Thành</i>)</li>
        <li><b>Role:</b> Creator, Software Architect &amp; Physics Simulation Developer</li>
      </ul>
      <p>
        Born from a deep passion for <b>Physics</b> and <b>Interactive Graphics Engineering</b>, <b>Physical Lab</b> transforms abstract textbook formulas into tangible 60FPS 3D/2D simulations, pairing textbook-grade numerical solvers with a personal 3D Second Brain and Socratic AI mentorship.
      </p>
    </td>
  </tr>
</table>

<div align="center">
  <br />
  <b>⭐ Nếu bạn thấy dự án hữu ích, hãy tặng một ngôi sao (Star) để ủng hộ tác giả! ⭐</b><br />
  <sub>Made with passion for Physics &amp; Science by <b>Phan Hoàng Đăng Khoa (12 Lý — THPT Chuyên Nguyễn Tất Thành)</b></sub>
</div>
