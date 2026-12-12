# Cài Đặt & Kiến Trúc Hệ Thống / Setup & Architecture

> **Điều hướng nhanh / Quick Navigation:** [← Trang chủ README](../README.md) • [Hướng Dẫn Sử Dụng](USER_GUIDE.md) • [14 Phòng Thí Nghiệm](LAB_MODULES.md)

---

## 📑 Mục Lục / Table of Contents

1. [Yêu Cầu Hệ Thống & Cài Đặt / Prerequisites & Installation](#1-yêu-cầu-hệ-thống--cài-đặt--prerequisites--installation)
2. [Cấu Hình Biến Môi Trường & Bảo Mật API Key / Environment Setup & API Key Security](#2-cấu-hình-biến-môi-trường--bảo-mật-api-key--environment-setup--api-key-security)
3. [Các Lệnh Phát Triển & Kiểm Chứng / Canonical Scripts & Verification](#3-các-lệnh-phát-triển--kiểm-chứng--canonical-scripts--verification)
4. [Kiến Trúc Feature-Sliced Design (FSD) / FSD Architecture](#4-kiến-trúc-feature-sliced-design-fsd--fsd-architecture)
5. [Kiến Trúc Dịch Vụ AI & Proxy / AI Service & Proxy Routing](#5-kiến-trúc-dịch-vụ-ai--proxy--ai-service--proxy-routing)
6. [Quy Ước Hiệu Năng WebGL & Vật Lý / WebGL & Physics Invariants](#6-quy-ước-hiệu-năng-webgl--vật-lý--webgl--physics-invariants)

---

## 1. Yêu Cầu Hệ Thống & Cài Đặt / Prerequisites & Installation

### 🇻🇳 Tiếng Việt
- **Node.js:** Khuyến nghị Node.js v18+ hoặc v20+ (kèm `npm`).
- **Trình duyệt:** Chrome / Edge / Firefox hỗ trợ WebGL2 để chạy các mô phỏng 3D mượt mà ở 60FPS.

```bash
# 1. Cài đặt dependencies
npm install

# 2. Tạo file biến môi trường local từ mẫu
cp .env.example .env.local

# 3. Khởi chạy môi trường phát triển (http://localhost:3005)
npm run dev
```

### 🇬🇧 English
- **Node.js:** Node.js v18+ or v20+ recommended (with `npm`).
- **Browser:** Modern Chromium/Firefox/Safari browser with WebGL2 enabled for 60FPS 3D rendering.

```bash
# 1. Install dependencies
npm install

# 2. Copy the environment template for local development
cp .env.example .env.local

# 3. Start the Vite dev server (http://localhost:3005)
npm run dev
```

---

## 2. Cấu Hình Biến Môi Trường & Bảo Mật API Key / Environment Setup & API Key Security

### 2.1 Mẫu `.env.example` / `.env.example` Template

File [`.env.example`](../.env.example) cung cấp danh sách biến môi trường mẫu (tuyệt đối không commit `.env`, `.env.local`, hay `.env.production` lên Git):

```env
# Gemini API Key (for local dev only - DO NOT commit real keys!)
VITE_GEMINI_API_KEY=your_api_key_here

# Firebase Configuration (Optional - auto-detected in production)
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef

# Use Firebase Functions / Backend Proxy
# 'false' for local dev direct API; 'true' for production proxy
VITE_USE_FIREBASE_FUNCTIONS=false
```

### 2.2 Phân Biệt `VITE_GEMINI_API_KEY` và `GEMINI_API_KEY` / `VITE_GEMINI_API_KEY` vs `GEMINI_API_KEY`

| Biến / Variable | Nơi Đọc / Where Read | Phạm Vi Sử Dụng / Intended Scope | Bảo Mật / Security Posture |
| :--- | :--- | :--- | :--- |
| **`VITE_GEMINI_API_KEY`** *(hoặc `localStorage.getItem('GEMINI_API_KEY')` qua `ApiKeyModal`)* | `src/core/services/aiService.ts`<br>`src/core/services/geminiService.ts` | **Chỉ dùng khi phát triển cục bộ (`npm run dev`)** hoặc do người dùng tự nhập trực tiếp tại runtime trong trình duyệt qua `ApiKeyModal`. | **Phía Client (Public).** Vite nhúng tĩnh mọi biến `VITE_*` vào bundle `dist/` khi build. |
| **`GEMINI_API_KEY`** *(không có tiền tố `VITE_`)* | `server.js`<br>`api/gemini.js`<br>`backend-api/server.js`<br>`functions/src/index.ts` | **Chỉ dùng ở phía Backend Proxy** (Express server, Vercel Serverless Function, Railway backend, hoặc Firebase Cloud Functions `callGeminiAPI`). | **Phía Server (Private).** Không bao giờ bị Vite đóng gói vào `dist/`. |

> 🚨 **CẢNH BÁO BẢO MẬT KHI BUILD TĨNH (`npm run build` / `dist/`)**
> - **Tiếng Việt:** **KHÔNG BAO GIỜ** đặt giá trị `VITE_GEMINI_API_KEY` thật trong `.env`, `.env.production` hoặc biến môi trường shell khi chạy `npm run build`. Các thành phần như `CollisionScene.tsx` import `aiService.ts`, khiến Vite **nhúng tĩnh (inline)** chuỗi `import.meta.env.VITE_GEMINI_API_KEY` trực tiếp vào các file JavaScript trong `dist/assets/`. Mọi bản build tĩnh (`dist/`) phải được build với `VITE_GEMINI_API_KEY` **trống hoặc chưa thiết lập**; trong production, hãy bật `VITE_USE_FIREBASE_FUNCTIONS=true` (kết hợp `VITE_VERCEL_API_URL` hoặc `VITE_FIREBASE_FUNCTIONS_URL`) và giữ `GEMINI_API_KEY` chỉ trên backend proxy (`server.js`, `api/gemini.js`, `backend-api/server.js`, `functions/src/index.ts`), hoặc để người dùng tự nhập key cá nhân vào `localStorage` qua `ApiKeyModal`.
> - **English:** **NEVER** bake a real `VITE_GEMINI_API_KEY` into a static production build (`npm run build` -> `dist/`). Because client modules (e.g., `aiService.ts`, `geminiService.ts`) read `import.meta.env.VITE_GEMINI_API_KEY`, Vite statically inlines that value into compiled JS bundles inside `dist/assets/`. Always build `dist/` with `VITE_GEMINI_API_KEY` unset or empty. For production AI calls, route traffic through one of the server-side proxies (`server.js`, `api/gemini.js`, `backend-api/server.js`, or `functions/src/index.ts`) where `GEMINI_API_KEY` stays strictly server-side, or let users enter their own runtime key in `ApiKeyModal` (`localStorage`).

*(Lưu ý: `vite.config.ts` không sử dụng `define` để inject `process.env.GEMINI_API_KEY` vào client bundle, đảm bảo biến server `GEMINI_API_KEY` không thể vô tình rò rỉ ra `dist/`.)*

---

## 3. Các Lệnh Phát Triển & Kiểm Chứng / Canonical Scripts & Verification

| Lệnh / Command | Script (`package.json`) | Mục Đích / Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Chạy máy chủ dev local tại `http://localhost:3005` (`vite.config.ts`). |
| `npx tsc --noEmit` | `npm run typecheck` | Kiểm tra toàn bộ TypeScript strict mode (`noEmit: true`), yêu cầu `0` lỗi. |
| `npm run lint` | `eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0` | Kiểm tra ESLint toàn dự án với `--max-warnings 0`. |
| `npm run build` | `vite build` | Đóng gói production ra thư mục `dist/` với code-splitting theo từng khối lớp và phòng lab. |
| `npm run preview` | `vite preview` | Chạy xem trước bản build tĩnh `dist/` cục bộ (mặc định `http://localhost:4173`). |
| `npm start` | `node server.js` | Khởi chạy backend proxy Express local (`PORT=3001`, endpoint `POST /api/gemini`, đọc `process.env.GEMINI_API_KEY`). |

---

## 4. Kiến Trúc Feature-Sliced Design (FSD) / FSD Architecture

### 🇻🇳 Tiếng Việt & 🇬🇧 English

Dự án tổ chức mã nguồn theo kiến trúc **Feature-Sliced Design (FSD)** trong thư mục `src/`:

```text
d:\Dowload\Physical lab\
├── src/
│   ├── app/                  # Entry point, providers, và các trang chính (Dashboard, HomeView, SimulationsView, FormulasView, HistoryView, AIChatView, StressTestView)
│   │   ├── pages/            # Các view cấp cao được lazy-load từ Dashboard.tsx
│   │   └── providers/        # App providers (Toast, Theme, ErrorBoundary)
│   ├── core/                 # Hạ tầng dùng chung (không phụ thuộc UI module cụ thể)
│   │   ├── hooks/            # Physics hooks (usePendulumPhysics, useFaradayPhysics, useGasPhysics, useOpticsPhysics) & useWebGLCleanup
│   │   ├── lib/              # Engine lõi (OpticalEngine, OscilloscopeDAQ)
│   │   ├── mocks/            # Mock tương thích (three-webgpu-mock.ts)
│   │   ├── services/         # AI services (aiService, geminiService, aiClient, AntigravityService, QuotaManager, ReportGenerator)
│   │   ├── store/            # Zustand stores dùng chung
│   │   ├── utils/            # Tiện ích chuẩn hóa
│   │   └── workers/          # Web Workers tính toán phụ trợ
│   ├── components/           # Shared UI & các thành phần mô phỏng tái sử dụng
│   │   ├── ui/               # Design system, DockNav, AnimatedSidebar, CommandPalette, EquipmentChest
│   │   ├── collision/        # Va chạm 3D (CollisionScene, PhysicsLoop, EnergyGraph...)
│   │   ├── circuit/          # Mạch điện 2D (CircuitSimulator, physics.ts MNA solver...)
│   │   ├── wave/             # Sóng cơ (WaveLab, RippleTank3D, StandingWave3D, WaterSlitLab3D)
│   │   ├── library/          # Sổ tay công thức (GradeSelector, LessonGrid, InteractiveMindMap, RichMathContent)
│   │   ├── second_brain/     # Các mode Learn / Test / Match / GamificationHUD
│   │   ├── simulations/      # CustomScenarioBuilder (Matter.js Sandbox)
│   │   └── ...               # ProjectileSim, DoublePendulumSim, ApiKeyModal, PhysicistDrawer...
│   ├── modules/              # Các feature slice độc lập (chunk riêng trong vite.config.ts)
│   │   ├── lab-capacitor/    # CapacitorLabPro
│   │   ├── lab-circuit/      # Tiện ích & mở rộng mạch điện
│   │   ├── lab-electromagnetism/ # Electro3D, FaradayLab, faradayStore
│   │   ├── lab-mechanics/    # PendulumLab, useCollisionStore
│   │   ├── lab-optics/       # OpticsLab
│   │   ├── lab-solar/        # AstronomyLab, SolarData, SolarSystem3D
│   │   ├── lab-thermodynamics/ # GasLab2D
│   │   ├── lab-wave/         # InterferenceLab (7 thí nghiệm giao thoa/khúc xạ)
│   │   └── second-brain/     # SecondBrain workspace & useSecondBrainStore
│   └── domain/               # Thuần dữ liệu & định nghĩa kiểu (NO React, NO side effects)
│       ├── constants.ts      # EVENTS_DATA, SCIENTISTS_DATA, hằng số vật lý
│       ├── types.ts          # TypeScript interfaces toàn dự án
│       └── data/             # grade10, grade11, grade12 (tách chunk riêng: grade-10-data, grade-11-data, grade-12-data)
├── api/gemini.js             # Vercel Serverless Function proxy (đọc process.env.GEMINI_API_KEY)
├── backend-api/server.js     # Standalone Express proxy cho Railway/Docker (đọc process.env.GEMINI_API_KEY)
├── functions/src/index.ts    # Firebase Cloud Functions v2 proxy (callGeminiAPI, explainPhysicalPhenomenon)
├── server.js                 # Root Express API server (`npm start`)
├── docs/                     # Tài liệu song ngữ & screenshots
└── vite.config.ts            # Cấu hình Vite 6, path alias `@/`, và Rollup manualChunks
```

### Code-Splitting & Chunk Strategy (`vite.config.ts`)
- **Dữ liệu SGK (`grade10`, `grade11`, `grade12`):** Tải động (dynamic `import()`) khi người dùng chọn lớp trong `FormulasView`, tách thành `grade-10-data`, `grade-11-data`, `grade-12-data`.
- **Các phòng Lab 3D/2D:** Lazy-load bằng `React.lazy` trong `SimulationsView.tsx` kèm `preload()` khi hover trên `AnimatedSidebar`, và tách chunk theo từng domain (`lab-mechanics`, `lab-electromagnetism`, `lab-optics`, `lab-thermodynamics`, `lab-wave`, `lab-capacitor`, `lab-circuit`).
- **WebGL Context Preservation:** `Dashboard.tsx` giữ cache ẩn cho `SimulationsView` sau lần mở đầu tiên (`cachedSimulations`) để chuyển qua lại giữa các trang chính mà không mất WebGL context.

---

## 5. Kiến Trúc Dịch Vụ AI & Proxy / AI Service & Proxy Routing

1. **Production / Proxy Mode (`VITE_USE_FIREBASE_FUNCTIONS=true` hoặc `import.meta.env.PROD`):**
   - `geminiService.ts` gọi `callGeminiAPI` trong `src/core/services/aiClient.ts`.
   - `AIClient` gửi `POST` tới `VITE_FIREBASE_FUNCTIONS_URL || VITE_VERCEL_API_URL || '/api'` (`/gemini`).
   - Backend (`server.js`, `api/gemini.js`, `backend-api/server.js`, hoặc `functions/src/index.ts`) đọc `process.env.GEMINI_API_KEY` phía server và gọi Google Gemini API.
   - Nếu backend gặp lỗi và người dùng đã tự nhập key trong `ApiKeyModal` (`localStorage`), `geminiService.ts` hỗ trợ self-healing fallback sang `AntigravityClient`.
2. **Local Development / Bring-Your-Own-Key Mode:**
   - `getApiKeys()` ưu tiên `localStorage.getItem('GEMINI_API_KEY')` (thiết lập qua `ApiKeyModal`), sau đó mới đọc `import.meta.env.VITE_GEMINI_API_KEY` (từ `.env.local` khi chạy `npm run dev`).
   - `AntigravityClient` (`src/core/services/AntigravityService.ts`) hỗ trợ nhiều key phân cách dấu phẩy để xoay vòng tự động và thử lần lượt `gemini-2.5-flash` → `gemini-2.0-flash` → `gemini-1.5-flash`, kết hợp `QuotaManager` giới hạn 100 lượt/ngày phía client.

---

## 6. Quy Ước Hiệu Năng WebGL & Vật Lý / WebGL & Physics Invariants

- **Vòng lặp 60FPS không gây re-render React:** Các mô phỏng Canvas/R3F đọc state trực tiếp qua `useStore.getState()` hoặc `useRef` thay vì gọi `setState` mỗi frame trong `useFrame()`.
- **Dọn dẹp WebGL an toàn (`useWebGLCleanup.ts`):** Chỉ dùng `gl.dispose()` khi hủy scene; **không** dùng `scene.traverse + dispose()` hoặc gọi `gl.forceContextLoss()` khi chuyển trang.
- **Độ chính xác Vật Lý SGK:** Mọi công thức vật lý dùng hằng số chuẩn ($g = 9.81\text{ m/s}^2$, $\mu_0 = 4\pi \times 10^{-7}\text{ H/m}$), giữ sai số mô phỏng `< 5%` so với giá trị giải tích SGK Vật Lý phổ thông Việt Nam.
