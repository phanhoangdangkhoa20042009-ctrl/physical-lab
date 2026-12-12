# PHYSICAL LAB — DESIGN IDEAS & IMPROVEMENT PLAN
> Mỗi lab: 5-10 ý tưởng cụ thể, ưu tiên theo tác động giáo dục.

---

## 1. MECHANICS BUILDER (Lắp Ráp Cơ Học 3D)
**Hiện trạng:** Sandbox 3D Rapier. Canvas đen khi mở. Không có hướng dẫn.

| # | Ý tưởng | Mô tả kỹ thuật | Ưu tiên |
|---|---|---|---|
| M1 | **Welcome Overlay + Preset Gallery** | Khi `entities={}`: hiện panel 3 preset có thumbnail — "Con Lắc", "Mặt Phẳng Nghiêng", "Atwood". Click để load ngay. (✅ DONE) | 🔴 Critical |
| M2 | **Object Palette Sidebar** | Panel trái có thumbnail 3D mini cho từng loại object (Mass, Ramp, Pulley, Spring). Hover = preview tooltip vật lý. (✅ DONE) | 🟠 High |
| M3 | **Properties Inspector Panel** | Khi chọn entity: hiện mass, friction, restitution dưới dạng input số có validate (không cho NaN). (✅ DONE) | 🟠 High |
| M4 | **Physics Info HUD** | Overlay real-time: hiện KE, PE, Total Energy, momentum. Cảnh báo khi energy drift > 5%. (✅ DONE) | 🟠 High |
| M5 | **Connection Wizard** | Khi kéo dây từ entity A → entity B: hiện popup chọn loại (Rope/Spring/Revolute/Prismatic) + config parameters. | 🟠 High |
| M6 | **Replay & Step Mode** | Sau khi chạy, có thể Step Frame-by-Frame, play ngược (Time Machine đã có logic, cần UI). | 🟡 Medium |
| M7 | **Snap to Grid** | Grid 3D với snap 0.5m để đặt object chính xác. Toggle bật/tắt. | 🟡 Medium |
| M8 | **Save/Load Scene (LocalStorage)** | Serialise entities+connections → JSON → localStorage. Load lại sau khi reload. | 🟡 Medium |
| M9 | **Mobile Touch Support** | Pinch-to-zoom, long-press = context menu (Add Object). | 🟢 Low |
| M10 | **Export Video (WebCodecs)** | Record 5 giây physics → download .webm để học sinh nộp bài. | 🟢 Low |

---

## 2. MÁY ATWOOD / PULLEY SYSTEM LAB
**Hiện trạng:** Wrapper của MechanicsBuilder. Canvas đen (race condition đã fix). Không có số liệu.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| A1 | **Real-time Telemetry Panel** | Hiện a_thực, T_thực từ Rapier mỗi frame. So sánh với a_lý_thuyết = (m1-m2)g/(m1+m2). | 🔴 Critical |
| A2 | **m1, m2 Sliders** | Sidebar có slider thay đổi mass trước khi start. Cập nhật công thức lý thuyết realtime. | 🔴 Critical |
| A3 | **Position-Time Graph** | Canvas chart nhỏ phía dưới vẽ y(t) của m1, m2. Học sinh thấy ngay chuyển động đều biến. | 🟠 High |
| A4 | **Tape Ticker Simulation** | Animate một "băng giấy" dọc theo đường đi của m1, đánh dấu vị trí mỗi 0.02s → học sinh đọc a từ băng. | 🟠 High |
| A5 | **Pause & Measure** | Pause → click vào quả nặng → hiện popup: velocity, acceleration tại thời điểm đó. | 🟠 High |
| A6 | **Preset Mass Buttons** | Buttons: "5kg vs 2kg", "3kg vs 3kg (cân bằng)", "10kg vs 1kg (cực đoan)". | 🟡 Medium |
| A7 | **Energy Bar Chart** | Stacked bar: KE_m1 + KE_m2 + PE_m1 + PE_m2 = const. Kiểm chứng bảo toàn năng lượng. | 🟡 Medium |
| A8 | **Friction Toggle** | Switch bật/tắt ma sát ròng rọc. Khi có ma sát, hiển thị Q_nhiệt sinh ra. | 🟢 Low |

---

## 3. CON LẮC ĐƠN 3D (experiments/PendulumLab)
**Hiện trạng:** Wrapper MechanicsBuilder. Canvas đen (đã fix). Không có slider điều chỉnh.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| P1 | **Length & Mass Sliders** | Sidebar: slider L (0.5-3m), m (0.1-5kg). Thay đổi → reset + rebuild scene tự động. (✅ DONE) | 🔴 Critical |
| P2 | **Period Counter** | Đếm số chu kỳ, tính T_thực. So sánh T_lý_thuyết = 2π√(L/g). (✅ DONE) | 🔴 Critical |
| P3 | **Angle Display** | HUD hiện góc θ(t) realtime, vận tốc góc ω(t). (✅ DONE) | 🟠 High |
| P4 | **Phase Space Plot** | Mini chart: θ vs ω (ellipse với góc nhỏ, sai số lớn góc lớn → học sinh thấy phi tuyến). (✅ DONE) | 🟠 High |
| P5 | **Environment Presets** | Buttons: Trái Đất (g=9.81), Mặt Trăng (1.62), Sao Hoả (3.72). (✅ DONE) | 🟠 High |
| P6 | **Multiple Pendulums** | Thêm 2-3 con lắc cùng lúc với L khác nhau → học sinh quan sát T phụ thuộc L. | 🟡 Medium |
| P7 | **Damping Control** | Slider hệ số tắt dần b. Animate quỹ đạo xoắn ốc trong phase space. (✅ DONE) | 🟡 Medium |
| P8 | **Slow Motion** | Nút 0.1x để quan sát chi tiết điểm cực biên. (✅ DONE) | 🟢 Low |

---

## 4. CHAOS BACKTESTER (QA Tool)
**Hiện trạng:** Chaos Monkey tool. Canvas đen (đã fix). Chỉ dành cho dev.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| CB1 | **Metrics Dashboard** | Hiện: object count, joint count, FPS, JS Heap (MB), frame time (ms). Real-time graph. | 🟠 High |
| CB2 | **Test Scenarios Có Cấu Trúc** | Chọn scenario: "Spawn 100 objects", "Spam joints", "Extreme gravity". Track pass/fail. | 🟠 High |
| CB3 | **Auto-Report** | Sau khi chạy 60s, xuất JSON report: peak objects, min FPS, max heap, errors caught. | 🟡 Medium |
| CB4 | **Error Capture** | Hook vào `window.onerror` + `console.error` → hiện trong live log. | 🟡 Medium |
| CB5 | **Memory Leak Detector** | So sánh JS Heap trước và sau 10 lần clear → nếu heap tăng liên tục = memory leak. | 🟡 Medium |

---

## 5. MÁNG ĐỆM KHÍ / AIR TRACK LAB
**Hiện trạng:** Hoạt động tốt. Có Photogate DAQ. Thiếu data output.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| AT1 | **Photogate N/A State** | Hiện "—" thay vì 0.0000 khi chưa trigger. Hiện ✅ khi đã trigger. (✅ DONE) | 🟠 High |
| AT2 | **Measurement Table** | Bảng ghi t₁, t₂, Δt, v = Δx/Δt, a = Δv/Δt qua nhiều lần chạy. (✅ DONE) | 🟠 High |
| AT3 | **Velocity-Time Graph** | Canvas chart vẽ v(t) của xe. Học sinh thấy đường thẳng = a đều. (✅ DONE) | 🟠 High |
| AT4 | **Export CSV** | Button "Tải kết quả (.csv)". Học sinh dùng Excel phân tích. (✅ DONE) | 🟡 Medium |
| AT5 | **Multiple Runs Overlay** | Chạy nhiều lần → vẽ chồng v(t). So sánh ảnh hưởng của m. | 🟡 Medium |
| AT6 | **Collision Mode** | Thêm xe thứ 2. Nghiên cứu va chạm đàn hồi/không đàn hồi qua Photogate. | 🟡 Medium |
| AT7 | **Error Analysis** | Tính % sai số so với a_lý_thuyết = mg/(M+m). (✅ DONE) | 🟢 Low |
| AT8 | **Mobile Landscape** | Rotate 90° trên mobile để xem máng đệm khí full width. | 🟢 Low |

---

## 6. LỰC ĐẨY ÁC-SI-MÉT
**Hiện trạng:** Hoạt động tốt. Controls bên phải (không nhất quán). Thiếu Reset.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| AR1 | **Controls Sidebar sang trái** | Đổi layout `flex-row` → controls panel đặt trái (nhất quán với tất cả lab khác). (✅ DONE) | 🟠 High |
| AR2 | **Nút Reset** | Reset toàn bộ về giá trị mặc định (water, m=1kg, V=0.001m³, chìm=0%). (✅ DONE) | 🟠 High |
| AR3 | **Dynamometer Co Giãn** | Lò xo trong 3D thực sự co/giãn tỉ lệ với (P - F_A). Khi F_A > P: lò xo chùng hoàn toàn, dây treo đứt dứt khoát. | 🟠 High |
| AR4 | **Vật Chìm Hoàn Toàn** | Khi immersion=100%: màu nước che phủ vật, animate bong bóng khí nổi lên. | 🟡 Medium |
| AR5 | **Vật Nổi Mode** | Khi F_A > P: vật tự "nổi" lên khỏi lực kế, animate floating. | 🟡 Medium |
| AR6 | **So Sánh 2 Chất Lỏng** | Split view: cùng vật, 2 chất lỏng khác nhau. Học sinh so sánh F_A trực tiếp. | 🟡 Medium |
| AR7 | **Experiment Log** | Bảng ghi tự động: mỗi lần thay đổi chất lỏng/thể tích → ghi vào bảng F_A, lực kế. | 🟢 Low |
| AR8 | **Touch Support** | Slider "Độ chìm" hoạt động với touch trên tablet. | 🟢 Low |

---

## 7. DAO ĐỘNG CƠ (PendulumLab 2D — Con Lắc/Lò Xo)
**Hiện trạng:** Rất đầy đủ. 5 mode (Simple/Double/Spring/Coupled/Lissajous). Thiếu onboarding.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| DC1 | **First-Use Tutorial** | Lần đầu mở: overlay 3 bước nhỏ có arrow chỉ vào nút ▶️, slider Length, nút Reset. | 🟠 High |
| DC2 | **Period Calculator Display** | Dưới nút Play: hiện T_lý_thuyết = 2π√(L/g) cập nhật theo slider. Sau khi chạy: so sánh T_đo. | 🟠 High |
| DC3 | **Data Export** | Button "Xuất CSV": t, θ, ω, KE, PE theo thời gian. | 🟡 Medium |
| DC4 | **Resonance Visualizer** | Khi scenario "Cộng hưởng": highlight khi f_driving ≈ f_natural. Biên độ tăng → đổi màu đỏ cảnh báo. | 🟡 Medium |
| DC5 | **Stroboscope Mode** | Chụp ảnh nhanh vị trí con lắc mỗi T/8 → vẽ chồng → học sinh thấy quỹ đạo. | 🟡 Medium |
| DC6 | **Double Pendulum Lyapunov** | Mode hỗn loạn: vẽ 2 con lắc đôi gần nhau (θ₀ sai lệch 0.001°). Divergence theo thời gian = butterfly effect. | 🟡 Medium |
| DC7 | **Lab Worksheet Integration** | Panel bên phải: câu hỏi gợi mở cho học sinh điền vào. VD: "Tăng L gấp đôi, T thay đổi thế nào?" | 🟡 Medium |
| DC8 | **Màu theo năng lượng** | Dây con lắc đổi màu theo KE (xanh→đỏ khi nhanh). | 🟢 Low |

---

## 8. NHIỆT ĐỘNG LỰC HỌC (ThermodynamicsLab)
**Hiện trạng:** 7 scenarios, particle sim 2D. Bug: màu particle sai khi trộn khí.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| TH1 | **Fix Particle Color Bug** | Lưu `type` (hot/cold) vào `props[i*4+2]` khi init. Không dùng vị trí để quyết định màu. | 🔴 Critical |
| TH2 | **P-V Diagram Real-time** | Chart nhỏ vẽ đường P-V theo thời gian. Isothermal=hyperbol, Isochoric=thẳng đứng, Isobaric=ngang. | 🟠 High |
| TH3 | **Maxwell-Boltzmann Histogram** | Histogram phân bố tốc độ hạt. Học sinh thấy phân phối MB hình chuông. (✅ DONE) | 🟠 High |
| TH4 | **Thermometer Visual** | Dụng cụ đo nhiệt độ 3D phía bên. Cột mercury thay đổi theo T. | 🟡 Medium |
| TH5 | **Pressure Gauge** | Đồng hồ áp suất quay kim. Kết nối với pressure state. | 🟡 Medium |
| TH6 | **Entropy Counter** | Scenario 4 (Trộn khí): đo entropy S theo thời gian. Chứng minh S tăng đơn điệu. | 🟡 Medium |
| TH7 | **Heat Source/Sink** | Click vào vùng canvas để đặt nguồn nhiệt (hạt gần đó tăng tốc) hoặc bồn lạnh (giảm tốc). | 🟡 Medium |
| TH8 | **Gas Laws Verifier** | Khi scenario Đẳng tích: tự tính P₁/T₁ và P₂/T₂, hiển thị sai số so với định luật Charles. | 🟢 Low |
| TH9 | **FPS Watchdog** | Nếu FPS < 20 do quá nhiều particles: tự giảm particle count + cảnh báo. | 🟢 Low |

---

## 9. CẢM ỨNG TỪ / FARADAY LAB
**Hiện trạng:** Web Worker. 6 scenarios. Magic numbers chưa có comment.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| FL1 | **Document Magic Numbers** | Thêm comment giải thích `* 50` (UI scaling factor), `* 0.05` (time normalization). (✅ DONE) | 🟠 High |
| FL2 | **EMF vs Velocity Graph** | Drag nam châm → vẽ EMF(t). Học sinh thấy EMF ∝ dB/dt. (✅ DONE) | 🟠 High |
| FL3 | **Lenz's Law Visualizer** | Khi nam châm vào: vẽ mũi tên dòng điện cảm ứng + lực Lenz (ngược chiều chuyển động). (✅ DONE) | 🟠 High |
| FL4 | **Number of Loops Interactive** | Slider N (1-20 vòng). Hiển thị EMF tăng N lần khi tăng N vòng. | 🟡 Medium |
| FL5 | **AC Generator Animation** | Scenario 2: quay cuộn dây thật sự trong 3D. Hiện sin wave EMF realtime. | 🟡 Medium |
| FL6 | **Transformer Ratio Verifier** | Scenario 3: tính N₁/N₂ và V₁/V₂, so sánh tự động, hiện % sai số. | 🟡 Medium |
| FL7 | **Eddy Current Brake** | Scenario 4: thả nam châm qua ống đồng 3D. So sánh tốc độ rơi: đồng vs nhựa. | 🟡 Medium |
| FL8 | **Export EMF Data** | Xuất CSV: t, Φ, EMF. Học sinh vẽ đồ thị Excel. | 🟢 Low |

---

## 10. TĨNH ĐIỆN (ElectrostaticsLab)
**Hiện trạng:** Drag & drop điện tích. Canvas 2D. Chưa có simulation thực sự (điện tích không di chuyển theo lực Coulomb).

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| ES1 | **Dynamic Charges** | Điện tích thực sự di chuyển theo F=kq₁q₂/r². Toggle "Tĩnh/Động". | 🔴 Critical |
| ES2 | **Field Line Rendering** | Vẽ đường sức điện trường thực sự (trace từng ray từ điện tích dương đến âm). | 🟠 High |
| ES3 | **Equipotential Lines** | Toggle hiện đường đẳng thế. Màu gradient từ đỏ (+) đến xanh (-). | 🟠 High |
| ES4 | **Coulomb Force Calculator** | Khi chọn 2 điện tích: tính F = kq₁q₂/r² và hiện đúng giá trị Newton (không dùng fake K=5000). | 🟠 High |
| ES5 | **Charge Value Slider** | Sau khi đặt điện tích: click → slider thay đổi giá trị q (-10nC đến +10nC). | 🟡 Medium |
| ES6 | **Electric Potential Map** | Heatmap màu nền theo V(x,y). Xanh=âm, đỏ=dương. | 🟡 Medium |
| ES7 | **Gauss's Law Demo** | Vẽ mặt Gauss (hình cầu/hộp). Đếm số đường sức xuyên qua = Q_enclosed/ε₀. | 🟡 Medium |
| ES8 | **Test Charge Tracer** | Thả "điện tích thử" nhỏ → animate di chuyển theo đường sức. | 🟢 Low |

---

## 11. TỤ ĐIỆN (CapacitorLabPro)
**Hiện trạng:** R3F + Web Worker. GPGPU particles. Rất nâng cao. Không có onboarding.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| CP1 | **Beginner Mode** | Toggle "Nâng cao / Cơ bản". Ẩn GPGPU, chỉ hiện sơ đồ mạch 2D + các công thức C, Q, U. (✅ DONE) | 🟠 High |
| CP2 | **Charging Curve Annotation** | Trên oscilloscope: vẽ đường τ = RC, 5τ = đầy. Label rõ ràng. (✅ DONE) | 🟠 High |
| CP3 | **Dielectric Selector** | Dropdown: Không khí (K=1), Giấy (K=3.5), Gốm (K=7), Nước (K=80). Mỗi cái có màu riêng + animation particles khác nhau. (✅ DONE) | 🟠 High |
| CP4 | **Breakdown Warning Sequence** | Khi voltage gần V_breakdown: particles đỏ dần, âm thanh cảnh báo, sau đó ArcFlash. (✅ DONE) | 🟡 Medium |
| CP5 | **Energy Stored Display** | U = ½CV². Hiện số realtime, vẽ bar chart E_stored vs E_dissipated. (✅ DONE) | 🟡 Medium |
| CP6 | **Series/Parallel Mode** | Thêm tụ thứ 2. Toggle nối tiếp/song song. Tính C_total. | 🟡 Medium |
| CP7 | **Reset After Breakdown** | Nút "Thay tụ mới" sau khi breakdown. Animation "Đổi tụ" 1 giây rồi reset. (✅ DONE) | 🟡 Medium |
| CP8 | **Worker Cleanup** | `physicsWorker` là module-level variable → leak nếu component unmount. Cần terminate trong useEffect cleanup. (✅ DONE) | 🟠 High |

---

## 12. QUANG HÌNH (OpticsLab)
**Hiện trạng:** Ray tracing 2D. Drag/drop lens/mirror/prism. Thiếu nhiều loại gương/thấu kính.

| # | Ý tưởng | Mô tả | Ưu tiên |
|---|---|---|---|
| OL1 | **Concave/Convex Mirror** | Thêm loại gương cầu lõm/lồi với ray tracing đúng (phản xạ theo pháp tuyến cong). | 🟠 High |
| OL2 | **Focal Point Indicator** | Khi chọn thấu kính/gương: hiện dấu F và 2F rõ ràng. | 🟠 High |
| OL3 | **Image Formation Finder** | Tự động tìm và đánh dấu ảnh tạo thành (thật/ảo, thuận/ngược, phóng đại). | 🟠 High |
| OL4 | **Wavelength Slider** | Slider λ 380-700nm. Laser đổi màu, chiết suất prism thay đổi theo Cauchy: n(λ) = A + B/λ². | 🟡 Medium |
| OL5 | **Preset Experiments** | Buttons: "Thí nghiệm Young", "Kính hiển vi", "Kính thiên văn", "Máy ảnh". Load scene ngay. | 🟡 Medium |
| OL6 | **Angle of Incidence/Refraction** | Khi tia sáng đập vào bề mặt: hiện góc tới θ₁, góc khúc xạ θ₂. Verify n₁sinθ₁ = n₂sinθ₂. (✅ DONE) | 🟡 Medium |
| OL7 | **Total Internal Reflection Demo** | Kéo tia từ kính sang không khí, khi θ > θ_c: tia phản xạ hoàn toàn, cảnh báo "Phản xạ toàn phần". (✅ DONE) | 🟡 Medium |
| OL8 | **Undo/Redo** | Ctrl+Z cho thao tác thêm/xóa/di chuyển elements. | 🟢 Low |
| OL9 | **Keyboard Shortcuts** | L=Laser, M=Mirror, N=Lens, P=Prism, Del=Xóa. | 🟢 Low |

---

## BẢNG ƯU TIÊN TỔNG HỢP (Top 20 cần làm trước)

| STT | Lab | Ý tưởng | Tác động |
|---|---|---|---|
| 1 | Atwood | Real-time a_thực vs a_lý_thuyết (✅ DONE) | Cốt lõi học tập |
| 2 | Atwood | m1/m2 Sliders (✅ DONE) | Không thể học nếu thiếu |
| 3 | MechanicsBuilder | Preset Gallery + Welcome Overlay (✅ DONE) | Giải quyết UX chết |
| 4 | ThermodynamicsLab | Fix particle color bug (✅ DONE) | Physics sai = không dùng được |
| 5 | ElectrostaticsLab | Dynamic charges (Coulomb motion) (✅ DONE) | Đây là simulation chứ không phải diagram |
| 6 | ElectrostaticsLab | Field lines rendering thực (✅ DONE) | Giá trị trực quan |
| 7 | CapacitorLabPro | Worker cleanup (memory leak) (✅ DONE) | Stability |
| 8 | CapacitorLabPro | Beginner Mode (✅ DONE) | Accessibility |
| 9 | AirTrackLab | Measurement Table (✅ DONE) | Data analysis |
| 10 | AirTrackLab | Velocity-Time Graph (✅ DONE) | Visualization |
| 11 | OpticsLab | Image Formation Finder (✅ DONE) | Core educational feature |
| 12 | OpticsLab | Focal Point Indicator (✅ DONE) | Missing basic feature |
| 13 | PendulumLab 2D | Period Calculator Display (✅ DONE) | Verification tool |
| 14 | FaradayLab | EMF vs Velocity Graph (✅ DONE) | Core learning |
| 15 | FaradayLab | Document Magic Numbers (✅ DONE) | Code quality |
| 16 | Con Lắc 3D | Length & Mass Sliders (✅ DONE) | Không thể thí nghiệm nếu thiếu |
| 17 | Con Lắc 3D | Period Counter (✅ DONE) | Verification |
| 18 | ArchimedesLab | Dynamometer co giãn theo lực (✅ DONE) | Visual accuracy |
| 19 | ThermodynamicsLab | P-V Diagram (✅ DONE) | Core thermodynamics |
| 20 | ElectrostaticsLab | Coulomb Force Calculator (✅ DONE) | Hiển thị µN thực tế |
| 21 | CapacitorLabPro | Charging curve annotation (✅ DONE) | Giải thích τ = RC |
