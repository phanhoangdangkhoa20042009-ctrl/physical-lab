# Dự án: Physical Lab (Phòng Thí Nghiệm Vật Lý Ảo)
> Mô phỏng vật lý tương tác cho học sinh phổ thông Việt Nam.
> Stack: React 18 + TypeScript + Vite + R3F + Zustand + Rapier Physics.

---

## ⚠️ MANDATORY ONBOARDING — ĐỌC ĐÚNG THỨ TỰ, KHÔNG BỎ QUA

```
Mọi AI Agent (Claude, Gemini, GPT, Cursor, Cline...) BẮT BUỘC đọc theo thứ tự này
TRƯỚC KHI làm bất cứ điều gì — kể cả trả lời câu hỏi đơn giản:
```

| Thứ tự | File | Mục đích | Ước tính thời gian đọc |
|--------|------|----------|------------------------|
| **0** | `.agent/workflows/onboarding_checklist.md` | ⚡ Checklist nhanh — cổng vào mọi session | 30 giây |
| **1** | `.clinerules` | ⚖️ Luật cốt lõi — tất cả rules bắt buộc | 3 phút |
| **2** | `.agent/workflows/agent_working_protocol.md` | ⚡ Quy trình làm việc hàng ngày | 2 phút |
| **3** | `docs/BUG_REGISTRY.md` | 🐛 Tránh re-fix bug cũ, học từ lỗi | 2 phút |
| **4** | `.agent/current-task.md` | 📌 Context session hiện tại + todo | 1 phút |
| **5∗** | `.agent/workflows/how_to_write_plan.md` | 📝 **Chỉ khi viết Plan** — Format + Task Brief | 2 phút |

**KHÔNG bắt đầu sửa code nếu chưa đọc xong 4 file đầu.**  
**KHÔNG viết plan nếu chưa đọc file số 5.**

---

## 📋 KHI NÀO ĐỌC FILE NÀO?

| Tình huống | File bắt buộc đọc thêm |
|-----------|------------------------|
| **Bắt đầu mọi session** | File 0–4 Onboarding ở trên |
| **Viết plan / Implementation** | + `workflows/how_to_write_plan.md` (★ MỚI) |
| **Fix bug** | + `skills/diagnose/SKILL.md` |
| **Feature mới / Refactor lớn** | + `workflows/ai_master_workflow.md` |
| **Viết plan / task / report** | + `skills/task-report-templates/SKILL.md` |
| **Sau khi code xong** | + `skills/verification-report/SKILL.md` |
| **UI/UX thay đổi** | + `workflows/verify_absolute_zero_ui.md` |
| **Kiểm tra toàn hệ thống** | + `workflows/full_system_check.md` |
| **Dự án mới / Onboard agent** | + `skills/build-system/SKILL.md` |

---

## 🗂️ KIẾN TRÚC TÀI LIỆU AI

```
.agent/
├── workflows/                              ← QUY TRÌNH (đọc khi cần)
│   ├── onboarding_checklist.md             ← ⚡ Cổng vào mọi session (★ MỚI)
│   ├── how_to_write_plan.md                ← 📝 Viết Plan + Task Brief (★ MỚI)
│   ├── ai_master_workflow.md               ← 🌟 Hướng dẫn tổng thể 11 phần
│   ├── agent_working_protocol.md           ← ⚡ Quy trình hàng ngày (BẮT BUỘC)
│   ├── full_system_check.md                ← 🔬 Kiểm tra toàn hệ thống
│   ├── verify_absolute_zero_ui.md          ← ✅ Verify UI/UX Design System
│   ├── verify_collision_lab.md             ← ✅ Verify Collision Lab
│   ├── verify_generator_lab.md             ← ✅ Verify Generator Lab
│   ├── verify_phase_1.md                   ← ✅ Verify Visual Core
│   └── write_implementation_prompt.md      ← 📐 Viết plan lớn chuyên nghiệp
│
├── skills/                                 ← KỸ NĂNG CHUYÊN BIỆT
│   ├── build-system/SKILL.md               ← 🏗️ Xây hệ thống tài liệu từ đầu
│   ├── verification-report/SKILL.md        ← 📋 Template Verification 5 tầng
│   ├── task-report-templates/SKILL.md      ← 📝 6 templates Plan/Task/Report
│   ├── karpathy-guidelines/SKILL.md        ← 🎯 Nguyên tắc lập trình Karpathy
│   └── diagnose/SKILL.md                   ← 🔍 Debug & Root Cause Analysis
│
├── prompts/
│   └── prompting-techniques.md             ← Cách viết prompt hiệu quả
│
├── current-task.md                         ← 📌 TODO TRACKING (cập nhật mỗi session)
└── implementation_plan.md                  ← 📐 Plan hiện tại (nếu đang có task)

docs/
└── BUG_REGISTRY.md                         ← 🐛 Lịch sử toàn bộ bugs (KHÔNG xóa)

.clinerules                                 ← ⚖️ LUẬT CỐT LÕI (đọc đầu tiên)
```

---

## 🧠 HỆ THỐNG PHÂN LOẠI TASK — CHỌN ĐÚNG LOẠI

```
AI NHẬN REQUEST → PHÂN LOẠI TASK TRƯỚC KHI LÀM

┌─────────────────────────────────────────────────────────────────┐
│  LOẠI 1: BUG FIX                                                │
│  Dấu hiệu: "lỗi", "không hoạt động", "crash", "sai kết quả"   │
│  → Workflow: Diagnose → Plan → Fix 1 file → tsc → tiếp         │
│  → Skills: diagnose/SKILL.md                                    │
├─────────────────────────────────────────────────────────────────┤
│  LOẠI 2: FEATURE MỚI                                            │
│  Dấu hiệu: "thêm", "tạo mới", "xây dựng", "implement"         │
│  → Workflow: Research → Plan đầy đủ → Confirm → Build          │
│  → Skills: task-report-templates, karpathy-guidelines           │
├─────────────────────────────────────────────────────────────────┤
│  LOẠI 3: REFACTOR / CLEANUP                                     │
│  Dấu hiệu: "sửa lại", "cải thiện", "optimize", "dọn dẹp"      │
│  → Workflow: Grep scope → Plan surgical → No breaking change    │
│  → Skills: karpathy-guidelines                                  │
├─────────────────────────────────────────────────────────────────┤
│  LOẠI 4: UI/UX / DESIGN                                         │
│  Dấu hiệu: "giao diện", "thiết kế", "màu sắc", "layout"       │
│  → Workflow: Stitch check → Alignment plan → Visual verify      │
│  → Skills: verify_absolute_zero_ui.md                           │
├─────────────────────────────────────────────────────────────────┤
│  LOẠI 5: PHYSICS / MATH                                         │
│  Dấu hiệu: "công thức", "vật lý", "sai số", "tính toán"       │
│  → Workflow: SGK verify → Calculator check → Error < 5%         │
│  → Skills: verification-report (Tầng 5)                         │
├─────────────────────────────────────────────────────────────────┤
│  LOẠI 6: PERFORMANCE / OPTIMIZATION                             │
│  Dấu hiệu: "chậm", "lag", "fps", "memory", "tối ưu"           │
│  → Workflow: Profile → Bottleneck → Fix → Benchmark             │
│  → Skills: verification-report (Tầng 4)                         │
├─────────────────────────────────────────────────────────────────┤
│  LOẠI 7: RESEARCH / ANALYSIS                                    │
│  Dấu hiệu: "tìm hiểu", "phân tích", "giải thích", "tại sao"   │
│  → Workflow: Read → Grep → Summarize → Không sửa code          │
│  → Không cần Plan trước khi trả lời                             │
├─────────────────────────────────────────────────────────────────┤
│  LOẠI 8: DOCUMENTATION / SYSTEM                                 │
│  Dấu hiệu: "viết tài liệu", "cập nhật", "hệ thống làm việc"   │
│  → Workflow: ai_master_workflow.md → build-system/SKILL.md      │
│  → Skills: build-system, task-report-templates                  │
├─────────────────────────────────────────────────────────────────┤
│  LOẠI 9: FULL QA / VERIFICATION                                 │
│  Dấu hiệu: "kiểm tra toàn bộ", "verify", "QA", "đảm bảo"      │
│  → Workflow: full_system_check.md + verification-report         │
│  → Chạy đủ 5 tầng: Static → Build → Runtime → Perf → Physics   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📌 BÀI HỌC LỚN TỪ THỰC CHIẾN (không được quên)

> "Không có rule explicit = Agent sẽ làm sai. Mọi điều 'hiển nhiên' phải được viết thành luật cứng."

| Bug ID | Bài học cốt lõi | Luật áp dụng |
|--------|----------------|-------------|
| BUG-018 | KHÔNG `scene.traverse + dispose()` trong R3F | §6 .clinerules |
| BUG-019 | Field lines PHẢI anchor vào tọa độ vật lý của poles | §7 .clinerules |
| BUG-020 | Agent PHẢI báo cáo plan TRƯỚC khi viết bất kỳ dòng code | §10 .clinerules |
| BUG-025 | `gl.forceContextLoss()` = giết context vĩnh viễn, dùng `gl.dispose()` | §6 .clinerules |
| BUG-012 | `useState` trong 60FPS RAF = stale closure, dùng `getState()` | §5 .clinerules |
| —  | Luôn `grep_search` TRƯỚC khi viết code mới | §8 .clinerules |
| — | Đọc TOÀN BỘ file trước khi sửa, không đọc 50 dòng | §10 .clinerules |

---

## 🔄 TRẠNG THÁI HỆ THỐNG TÀI LIỆU

| Tài liệu | Phiên bản | Cập nhật lần cuối | Trạng thái |
|---------|-----------|-------------------|-----------|
| `.clinerules` | **V10 FINAL** | **2026-05-20** | ✅ Active |
| `onboarding_checklist.md` | **V1.0** | **2026-05-20** | ✅ Active (★ MỚI) |
| `how_to_write_plan.md` | **V1.0** | **2026-05-20** | ✅ Active (★ MỚI) |
| `agent_working_protocol.md` | **V3** | **2026-05-20** | ✅ Active |
| `ai_master_workflow.md` | V1.0 | 2026-05-20 | ✅ Active |
| `BUG_REGISTRY.md` | BUG-028 | 2026-05-20 | ✅ Active |
| `task-report-templates/SKILL.md` | **V2** | **2026-05-20** | ✅ Active |
| `verification-report/SKILL.md` | V1.0 | 2026-05-20 | ✅ Active |
| `build-system/SKILL.md` | V1.0 | 2026-05-20 | ✅ Active |
| `write_implementation_prompt.md` | **V1.1** | **2026-05-20** | ✅ Active |
| `AGENTS.md` (file này) | **V3.0** | **2026-05-20** | ✅ Active |
