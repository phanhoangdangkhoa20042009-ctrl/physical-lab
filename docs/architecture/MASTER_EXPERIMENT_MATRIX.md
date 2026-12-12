# MASTER EXPERIMENT MATRIX & EDUCATIONAL ECOSYSTEM
*Concept Coverage Architecture for Physical Lab*

Thay vì "hardcode" từng tính năng nhỏ lẻ, tài liệu này định nghĩa **Hệ sinh thái Tri thức Vật lý** - một ma trận bao phủ toàn bộ chương trình học từ THPT đến Đại học đại cương.

---

## I. EXPERIMENT GENERATION STRATEGY
Không thiết kế thủ công 500 thí nghiệm. Tất cả được sinh ra theo công thức:
`[Reusable Apparatus] + [Physics Systems] + [Measurement Workflow] = [Experiment Generation]`

**Ví dụ (Hệ Quang Học):**
- **Apparatus:** Laser, Slit Plate, Lens, Screen, Gas Tube.
- **Physics:** Huygens-Fresnel, Snell's Law, Quantum photon emission.
- **Sinh ra:** Khe Young kép, Nhiễu xạ qua lỗ tròn, Quang phổ phát xạ khí Neon, Giao thoa kế Michelson.

---

## II. EDUCATIONAL PROGRESSION (TIẾN TRÌNH HỌC TẬP)
Hệ thống tự động thay đổi UI và độ phức tạp theo Level:
1. **Beginner (Guided):** Kéo thả đơn giản, xem hiện tượng (Ví dụ: Kéo 2 bản cực tụ điện ra xa $\to$ thấy ít electron hơn). Chống lỗi (Safe mode).
2. **Intermediate (Configurable):** Bắt đầu dùng Multimeter/Oscilloscope để lấy số đo, tính toán công thức cơ bản.
3. **Advanced (Freeform):** Bật các yếu tố Non-ideal (ESR, Ma sát, Rò rỉ). Tính toán sai số. Tự xây dựng setup.
4. **Scientific / University (Analytical):** Chế độ "Scientific Mode" với Bode plots, Nyquist plots, Vector Field Maps, FFT Analysis, và Export CSV để plot bằng Python.

---

## III. MISCONCEPTION CORRECTION SYSTEM (SỬA LỖI NHẬN THỨC)
Simulation được thiết kế đặc biệt để đập tan các hiểu lầm kinh điển:
- **Sai lầm:** *"Dòng điện bị 'tiêu thụ' khi qua bóng đèn."*
  $\to$ **Correction:** Visualize số lượng electron vào bằng đúng số lượng electron ra (Conservation of charge). Thứ mất đi là thế năng (Voltage drop).
- **Sai lầm:** *"Electron chạy với tốc độ ánh sáng."*
  $\to$ **Correction:** Bật "Drift Velocity Mode" $\to$ Thấy electron trôi lờ đờ như ốc sên (vài mm/s), thứ truyền đi nhanh là "Sóng điện trường".
- **Sai lầm:** *"Lực ma sát luôn làm cản trở chuyển động."*
  $\to$ **Correction:** Thí nghiệm xe kéo $\to$ Ma sát nghỉ đẩy bánh xe tiến về phía trước.

---

## IV. FAILURE EDUCATION (HỌC TỪ SỰ PHÁ HỦY)
Không chặn lỗi của người dùng, mà biến rủi ro thành bài học vật lý:
| Hành động phá hoại | Hiện tượng (Failure Mode) | Bài học Vật lý (Educational Meaning) |
|---|---|---|
| Nối tắt 2 đầu Pin | Dây đồng đỏ rực, đứt phựt | Joule Heating ($I^2R$), Định luật Ohm |
| Cấp 100kV vào Tụ điện | Tia sét xuyên mâm kính | Dielectric Breakdown (Điện áp đánh thủng) |
| Rút cuộn dây ra khỏi mạch đột ngột | Tia lửa điện bắn tại công tắc | Back-EMF (Suất điện động tự cảm do $di/dt$ lớn) |
| Chỉnh tần số dao động đúng tần số riêng của cầu | Nhịp rung tăng sốc, cầu gãy gập | Resonance Catastrophe (Thảm họa cộng hưởng) |

---

## V. DISCOVERY EXPERIENCES (HỌC QUA KHÁM PHÁ)
Trải nghiệm không có sẵn kịch bản. Người học nghịch ngợm và vô tình tìm ra chân lý:
- Vô tình để 2 sóng âm cùng tần số đập vào nhau $\to$ Điểm to điểm nhỏ (Standing Waves / Beats).
- Vô tình ném nam châm qua ống đồng thay vì ống nhựa $\to$ Nam châm rơi chậm lại (Định luật Lenz).

---

## VI. THE MASTER EXPERIMENT MATRIX (COVERAGE MAP)
Hệ thống 6 Lab phủ kín chương trình học.

### 1. CAPACITOR & CIRCUITS LAB
| Concept Topic | Required Apparatus | Measurements | Failure Modes |
|---|---|---|---|
| **RC Charging/Discharging** | Battery, Resistor, Capacitor, Switch | V/I Graph (Oscilloscope), Time Constant ($\tau$) | Tụ nổ do quá áp, Điện trở cháy do quá nhiệt. |
| **Dielectric Polarization** | Glass/Teflon Blocks, Parallel Plates | Mật độ điện tích, Hằng số điện môi $k$ | Phân cực quá mức làm cháy vật liệu chèn. |
| **X-Ray Capacitor Bank** | Cao áp DC, Dàn tụ song song siêu lớn | Joule, Đỉnh dòng phóng | Phóng điện sai cách tạo vụ nổ dây chuyền. |
| **Supercapacitor vs Battery** | Supercap, Battery, Motor tải | Đường cong rớt áp (Voltage drop) | Sụt áp tĩnh (ESR drop). |

### 2. FARADAY & ELECTROMAGNETISM LAB
| Concept Topic | Required Apparatus | Measurements | Failure Modes |
|---|---|---|---|
| **Lenz's Law & Eddy Currents** | Ống đồng/Nhôm, Nam châm rơi | Vận tốc rơi, Lực cản từ | Ống kim loại nóng lên (Induction heating). |
| **AC Transformer** | Cuộn sơ cấp/Thứ cấp, Lõi sắt từ | Tỷ số vòng dây, Phase Shift | Kêu "Hum" do từ giảo, Cháy do lõi bão hòa. |
| **Wireless Charging** | 2 Cuộn cảm phẳng, Máy phát AC | Hiệu suất truyền tải, Tần số cộng hưởng | Quá nhiệt do sai lệch tần số (Off-resonance). |
| **Induction Cooktop** | Chảo nhôm/Kính/Sắt, Cuộn dây phẳng | Nhiệt độ chảo (Thermal Camera) | Đặt nồi kính không nóng, nồi sắt bốc khói. |

### 3. ELECTROSTATICS & MODERN PHYSICS
| Concept Topic | Required Apparatus | Measurements | Failure Modes |
|---|---|---|---|
| **Coulomb's Law** | Hạt điện tích điểm, Thước đo | Lực Newton, Khoảng cách $r$ | Hạt hút nhau gia tốc cực đại văng khỏi map. |
| **Millikan Oil Drop** | Bình xịt dầu, Nguồn DC cao áp | Lực nâng, Trọng lực, Điện tích hạt | Điện áp sai $\to$ Giọt dầu rớt hoặc bay mất. |
| **CRT (Cathode Ray Tube)** | Súng Electron, Tấm bẻ cong E/B | Góc lệch, Vệt sáng Phosphor | Bắn lệch quỹ đạo phá hỏng thành kính. |
| **Lightning Simulator** | Mây tích điện, Trạm quan trắc | Mật độ Ion, Đường dẫn sét (Stepped leaders)| Sét đánh hỏng các dụng cụ dưới đất. |

### 4. ADVANCED OPTICS LAB
| Concept Topic | Required Apparatus | Measurements | Failure Modes |
|---|---|---|---|
| **Snell's Law & Refraction** | Laser, Lăng kính, Bể nước | Góc tới, Góc khúc xạ, Chiết suất | Phản xạ toàn phần (Total Internal Reflection). |
| **Human Eye Simulator** | Thấu kính đàn hồi (Thủy tinh thể), Võng mạc | Tiêu cự $f$, Độ tụ $D$ | Cận thị (Điểm hội tụ nằm trước màng lưới). |
| **Telescope/Microscope Builder** | Lenses (Kepler/Galileo setup) | Độ phóng đại, Khẩu độ NA | Aberration (Cầu sai/Sắc sai) hình bị nhòe. |
| **Gas Spectroscopy** | Khí Neon/Argon, Lăng kính | Vạch quang phổ, Bước sóng $\lambda$ | Khí áp suất sai không phát sáng. |

### 5. WAVE & INTERFERENCE LAB
| Concept Topic | Required Apparatus | Measurements | Failure Modes |
|---|---|---|---|
| **Standing Waves (Harmonics)** | Dây đàn hồi, Máy rung tần số | Số bụng sóng, Nút sóng, Tần số $f$ | Dây đứt do lực căng cộng hưởng. |
| **Chladni Plate** | Tấm kim loại, Cát rắc, Loa | Hoa văn hình học, Tần số cộng hưởng | (Hiện tượng nghệ thuật vật lý). |
| **Doppler Racing Mode** | Xe phát sóng âm chạy ngang qua | Độ dịch chuyển Pitch (Tần số biểu kiến)| Phá vỡ rào cản âm thanh (Sonic boom). |
| **Fourier Synthesizer** | Nguồn sóng Sine nhiều Harmonic | Dạng sóng tổng hợp (Square/Sawtooth) | Nhiễu phase (Phase noise). |

### 6. ENGINEERING CREATION (SANDBOX)
| Concept Topic | Required Apparatus | Measurements | Failure Modes |
|---|---|---|---|
| **Build a Railgun** | Nguồn MegaVolt, Thanh ray, Đạn | Lực Lorentz, Vận tốc đạn | Ray bốc hơi do dòng quá lớn (Vaporization). |
| **Automation & Feedback Loop** | Sensors, Relays, Logic gates | Độ trễ (Latency), System Stability | Mạch dao động liên tục không dừng (Ringing). |
| **Challenge Mode: Diagnoser** | Hộp đen bị lỗi linh kiện (Blackbox)| Multimeter probing | Chẩn đoán sai $\to$ Hệ thống nổ tung. |
