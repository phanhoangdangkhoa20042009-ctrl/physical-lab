# Danh Mục 14 Phòng Thí Nghiệm Vật Lý / 14 Physics Lab Modules

> **Điều hướng nhanh / Quick Navigation:** [← Trang chủ README](../README.md) • [Hướng Dẫn Sử Dụng](USER_GUIDE.md) • [Cài Đặt & Kiến Trúc](SETUP_AND_ARCHITECTURE.md)

Tất cả 14 phòng thí nghiệm được tích hợp trong `SimulationsView` (`src/app/pages/SimulationsView.tsx`) và điều hướng qua thanh bên `AnimatedSidebar` (`src/components/ui/core/AnimatedSidebar.tsx`).  
*All 14 modules run inside `SimulationsView` and are selectable from `AnimatedSidebar`.*

---

## 📑 Mục Lục 14 Mô-đun / Module Index

1. [`collision_pro` — Va Chạm Đàn Hồi Pro 3D / Elastic Collision Pro 3D](#1-collision_pro--va-chạm-đàn-hồi-pro-3d--elastic-collision-pro-3d)
2. [`projectile` — Chuyển Động Ném Xiên / Projectile Motion](#2-projectile--chuyển-động-ném-xiên--projectile-motion)
3. [`wave` — Sóng Cơ & Lan Truyền / Mechanical Waves & Propagation](#3-wave--sóng-cơ--lan-truyền--mechanical-waves--propagation)
4. [`interference` — Giao Thoa Sóng Nước & Khe / Wave Interference & Optics 3D](#4-interference--giao-thoa-sóng-nước--khe--wave-interference--optics-3d)
5. [`capacitor` — Tụ Điện & Mạch RC Pro / Capacitor & RC Circuit Pro](#5-capacitor--tụ-điện--mạch-rc-pro--capacitor--rc-circuit-pro)
6. [`circuit` — Mạch Điện 2D (MNA) / 2D Circuit Lab (MNA)](#6-circuit--mạch-điện-2d-mna--2d-circuit-lab-mna)
7. [`static` — Tương Tác Điện Tích 3D / 3D Electrostatics](#7-static--tương-tác-điện-tích-3d--3d-electrostatics)
8. [`faraday` — Cảm Ứng Từ & Faraday / Electromagnetic Induction & Faraday](#8-faraday--cảm-ứng-từ--faraday--electromagnetic-induction--faraday)
9. [`optics` — Quang Hình Học Tuyến Tính / Geometric Ray-Tracing Optics](#9-optics--quang-hình-học-tuyến-tính--geometric-ray-tracing-optics)
10. [`pendulum` — Con Lắc Đôi Hỗn Loạn / Chaotic Double Pendulum](#10-pendulum--con-lắc-đôi-hỗn-loạn--chaotic-double-pendulum)
11. [`lab` — Dao Động Cơ Lò Xo & Dây / Oscillations & Pendulum Lab](#11-lab--dao-động-cơ-lò-xo--dây--oscillations--pendulum-lab)
12. [`thermo` — Khí Lý Tưởng & Nhiệt Động / Ideal Gas & Thermodynamics (GasLab 2D)](#12-thermo--khí-lý-tưởng--nhiệt-động--ideal-gas--thermodynamics-gaslab-2d)
13. [`astronomy` — Thiên Văn Hệ Mặt Trời / Solar System & Kepler Astronomy](#13-astronomy--thiên-văn-hệ-mặt-trời--solar-system--kepler-astronomy)
14. [`builder` — Sandbox Vật Lý Tự Do / 2D Rigid-Body Physics Sandbox](#14-builder--sandbox-vật-lý-tự-do--2d-rigid-body-physics-sandbox)

---

## 1. `collision_pro` — Va Chạm Đàn Hồi Pro 3D / Elastic Collision Pro 3D

- **Nhãn Sidebar / Tag:** `Va Chạm Đàn Hồi Pro` (`3D`)
- **Component:** `src/components/collision/CollisionScene.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Khảo sát **Định luật bảo toàn động lượng** và **Định luật bảo toàn cơ năng** trong va chạm đàn hồi ($e = 1$) và va chạm mềm / không đàn hồi ($0 \le e < 1$):
  $$\vec{p} = m_1 \vec{v}_1 + m_2 \vec{v}_2 = \text{const}, \qquad E_đ = \frac{1}{2}m_1 v_1^2 + \frac{1}{2}m_2 v_2^2$$
- **🇬🇧 Physics Principles:**
  Simulates 1D, 2D, and 3D collisions on an air-table with conservation of linear momentum and kinetic energy controlled by the restitution coefficient $e \in [0, 1]$.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - Chuyển đổi không gian `1D` / `2D` / `3D`, preset chuẩn (như Con lắc Newton, va chạm trực diện, va chạm lệch tâm).
  - Hiển thị mũi tên vectơ vận tốc/động lượng (`VectorArrow`), tâm khối (`CenterOfMass`), đường dự đoán (`PredictionRender`), đồ thị năng lượng (`EnergyGraph`) và giải thích hiện tượng bằng AI (`AIExplanationModal`).

![Lab 01 — Va Chạm Đàn Hồi Pro 3D](screenshots/lab-01-collision-pro.png)

---

## 2. `projectile` — Chuyển Động Ném Xiên / Projectile Motion

- **Nhãn Sidebar / Tag:** `Chuyển Động Ném Xiên` (`3D`)
- **Component:** `src/components/ProjectileSim.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Phân tích chuyển động ném xiên theo hai trục độc lập ($g = 9.81\text{ m/s}^2$) khi bỏ qua hoặc có xét lực cản không khí ($\rho = 1.225\text{ kg/m}^3$):
  $$x(t) = (v_0 \cos\alpha)\, t, \qquad y(t) = h_0 + (v_0 \sin\alpha)\, t - \frac{1}{2}g t^2$$
- **🇬🇧 Physics Principles:**
  Models parabolic motion and aerodynamic drag/spin trajectories with ground bounce elasticity.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - Tùy chỉnh vận tốc đầu $v_0$, góc ném $\alpha$, độ cao $h_0$, gia tốc $g$, khối lượng $m$, hệ số cản `drag`, độ xoáy `spin`, đàn hồi `elasticity`, và tốc độ mô phỏng.
  - Theo dõi động năng/thế năng tức thời, lịch sử các phát bắn, bật vectơ thành phần và phân tích bằng AI.

![Lab 02 — Chuyển Động Ném Xiên](screenshots/lab-02-projectile.png)

---

## 3. `wave` — Sóng Cơ & Lan Truyền / Mechanical Waves & Propagation

- **Nhãn Sidebar / Tag:** `Sóng Cơ & Lan Truyền` (`2D`)
- **Component:** `src/components/wave/WaveLab.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Phương trình sóng cơ và điều kiện giao thoa hai nguồn kết hợp, điều kiện sóng dừng trên dây hai đầu cố định:
  $$\lambda = \frac{v}{f} = vT, \qquad d_2 - d_1 = k\lambda \text{ (cực đại)}, \qquad \ell = k\frac{\lambda}{2}$$
- **🇬🇧 Physics Principles:**
  Visualizes mechanical wave propagation, two-source constructive/destructive interference, standing wave harmonics, and slit diffraction.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - **3 tab chuyên biệt:** `Giao thoa sóng nước (2 nguồn)` (`RippleTank3D`), `Sóng dừng & Họa âm` (`StandingWave3D`), và `Sóng nước qua khe chắn 2D/3D` (`WaterSlitLab3D`).

![Lab 03 — Sóng Cơ & Lan Truyền](screenshots/lab-03-wave.png)

---

## 4. `interference` — Giao Thoa Sóng Nước & Khe / Wave Interference & Optics 3D

- **Nhãn Sidebar / Tag:** `Giao Thoa Sóng Nước & Khe` (`3D`)
- **Component:** `src/modules/lab-wave/InterferenceLab.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Định luật khúc xạ ánh sáng Snell, góc giới hạn phản xạ toàn phần và công thức khoảng vân giao thoa khe Young:
  $$n_1 \sin i = n_2 \sin r, \qquad \sin i_{gh} = \frac{n_2}{n_1}, \qquad i = \frac{\lambda D}{a}$$
- **🇬🇧 Physics Principles:**
  Covers Snell's refraction, Total Internal Reflection (TIR), Young's double-slit fringes, and classical thin-film / interferometry phenomena.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - **7 mô-đun con:** `Khúc Xạ & Phản Xạ` (`RefractionLab3D`), `Khe Young 3D` (`InterferenceLab3D`), `Giao thoa Michelson`, `Vân tròn Newton`, `Gương Fresnel`, `Nêm không khí`, và `Màng Mỏng`.

![Lab 04 — Giao Thoa & Nhiễu Xạ Ánh Sáng](screenshots/lab-04-interference.png)

---

## 5. `capacitor` — Tụ Điện & Mạch RC Pro / Capacitor & RC Circuit Pro

- **Nhãn Sidebar / Tag:** `Tụ Điện & Mạch RC Pro` (`3D`)
- **Component:** `src/modules/lab-capacitor/CapacitorLabPro.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Điện dung tụ điện phẳng, năng lượng điện trường và quá trình quá độ nạp/xả tụ với hằng số thời gian $\tau = RC$:
  $$C = \frac{\varepsilon \varepsilon_0 S}{d}, \qquad q = CU, \qquad W = \frac{1}{2}CU^2, \qquad u_C(t) = U_0\left(1 - e^{-t/RC}\right)$$
- **🇬🇧 Physics Principles:**
  Simulates parallel-plate capacitance with adjustable dielectric $\varepsilon$, stored energy, and RC/RLC transient charge/discharge dynamics.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - **4 chế độ mạch:** Tụ phẳng (`plate`), Mạch RC (`rc`), Mạch RLC (`rlc`), và Ghép tụ (`combo`) với nguồn DC/AC.
  - Mô phỏng **64 electron dịch chuyển** (`InstancedMesh`) và **màn hình Dao động ký DSO** (`OscilloscopeRingBuffer`) vẽ đồng thời $V_{\text{in}}$ và đáp ứng mạch.

![Lab 05 — Tụ Điện & Mạch RC Pro](screenshots/lab-05-capacitor.png)

---

## 6. `circuit` — Mạch Điện 2D (MNA) / 2D Circuit Lab (MNA)

- **Nhãn Sidebar / Tag:** `Mạch Điện 2D (MNA)` (`2D`)
- **Component:** `src/components/circuit/CircuitSimulator.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Giải mạng mạch điện bất kỳ theo **Định luật Ôm** và **Hai định luật Kirchhoff** thông qua phương pháp **Phân tích nút cải tiến (Modified Nodal Analysis — MNA)**:
  $$I = \frac{U}{R}, \qquad \sum I_{\text{nút}} = 0, \qquad \sum U_{\text{vòng}} = 0$$
- **🇬🇧 Physics Principles:**
  Real-time Modified Nodal Analysis (MNA) linear solver supporting DC/AC sources, resistors, bulbs, switches, capacitors, inductors, ammeters, and voltmeters.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - Kéo-thả linh kiện từ thư viện bên trái, nối dây giữa các chân pin, xoay góc 90°, chỉnh thông số trong `PropertiesPanel` và lưu mạch tự động vào `localStorage`.

![Lab 06 — Mạch Điện 2D (MNA)](screenshots/lab-06-circuit.png)

---

## 7. `static` — Tương Tác Điện Tích 3D / 3D Electrostatics

- **Nhãn Sidebar / Tag:** `Tương Tác Điện Tích 3D` (`3D`)
- **Component:** `src/modules/lab-electromagnetism/Electro3D.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Tương tác tĩnh điện **Định luật Coulomb**, cường độ điện trường và điện thế do hệ điện tích điểm gây ra:
  $$F = k\frac{|q_1 q_2|}{\varepsilon r^2}, \qquad V = \sum_i k\frac{q_i}{r_i}, \qquad \vec{E} = -\nabla V$$
- **🇬🇧 Physics Principles:**
  Visualizes electrostatic potential $V$ via a GPU GLSL Voltage Terrain shader and simulates dynamic N-body Coulomb attraction/repulsion.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - Chuyển đổi giữa chế độ **Địa hình Điện thế (`terrain`)** và **Động lực học N-hạt (`nbody`)**, cùng góc nhìn **3D / 2D**.
  - Thêm/xóa điện tích dương/âm (tối đa 12 điện tích trong shader), quan sát lưới điện thế biến dạng thời gian thực.

![Lab 07 — Tương Tác Điện Tích 3D](screenshots/lab-07-electro3d.png)

---

## 8. `faraday` — Cảm Ứng Từ & Faraday / Electromagnetic Induction & Faraday

- **Nhãn Sidebar / Tag:** `Cảm Ứng Từ & Faraday` (`3D`)
- **Component:** `src/modules/lab-electromagnetism/FaradayLab.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Từ thông qua khung dây $N$ vòng, **Định luật cảm ứng điện từ Faraday** và **Định luật Lenz**:
  $$\Phi = N B S \cos\alpha, \qquad e_c = -\frac{\Delta \Phi}{\Delta t}$$
- **🇬🇧 Physics Principles:**
  Demonstrates magnetic flux linkage, Faraday's induction law, Lenz's opposing current direction, eddy current braking, and motional EMF.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - **6 kịch bản thí nghiệm:** *Thí nghiệm cơ bản*, *Định luật Lenz (Chiều dòng điện)*, *Máy phát điện xoay chiều (AC)*, *Máy biến áp (Transformer)*, *Phanh Foucault (Eddy Current)*, và *Thanh Ray Dẫn Điện (Motional EMF)*.
  - Kéo nam châm thủ công hoặc bật tự động dao động, đảo cực `NS/SN`, bật đường sức từ, vectơ Lenz, và xuất báo cáo thí nghiệm.

![Lab 08 — Cảm Ứng Từ & Faraday](screenshots/lab-08-faraday.png)

---

## 9. `optics` — Quang Hình Học Tuyến Tính / Geometric Ray-Tracing Optics

- **Nhãn Sidebar / Tag:** `Quang Hình Học Tuyến Tính` (`3D`)
- **Component:** `src/modules/lab-optics/OpticsLab.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Định luật truyền thẳng, phản xạ ánh sáng, khúc xạ qua lăng kính và **Công thức thấu kính mỏng**:
  $$\frac{1}{f} = \frac{1}{d} + \frac{1}{d'}, \qquad k = -\frac{d'}{d}, \qquad D = \frac{1}{f}$$
- **🇬🇧 Physics Principles:**
  Interactive ray-tracing optical engine computing reflections, Snell refractions, wavelength dispersion, and thin-lens image formation.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - 12 dụng cụ quang học: *Laser, Điểm sáng, Chùm song song, Thấu kính, Lăng kính, Gương phẳng, Gương lõm, Gương lồi, Khối thủy tinh, Màn chiếu, Khe hẹp, Vật sáng AB*.
  - Tùy chỉnh bước sóng ánh sáng ($\text{nm}$), chiết suất $n$, xoay/kéo từng phần tử, hoặc tải nhanh 3 preset: *Hội tụ*, *Tán sắc*, *Gương cầu*.

![Lab 09 — Quang Hình Học Tuyến Tính](screenshots/lab-09-optics.png)

---

## 10. `pendulum` — Con Lắc Đôi Hỗn Loạn / Chaotic Double Pendulum

- **Nhãn Sidebar / Tag:** `Con Lắc Đôi Hỗn Loạn` (`2D`)
- **Component:** `src/components/capacitor/DoublePendulumSim.tsx`
- **🇻🇳 Nguyên lý & Công thức vật lý:**
  Hệ phương trình vi phân Euler–Lagrange phi tuyến cho con lắc kép hai bậc tự do $(\theta_1, \theta_2)$, được tích phân bằng thuật toán **Runge–Kutta bậc 4 (RK4)** để đảm bảo ổn định năng lượng và mô tả tính hỗn loạn nhạy cảm với điều kiện ban đầu.
- **🇬🇧 Physics Principles:**
  Solves the coupled nonlinear Lagrangian equations of motion for a double pendulum via a **4th-order Runge-Kutta (RK4)** integrator.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - Điều chỉnh khối lượng $m_1, m_2$, chiều dài $l_1, l_2$, gia tốc trọng trường $g$, hệ số tắt dần `damping`, và bật/tắt vết quỹ đạo phát sáng của quả nặng thứ 2.

![Lab 10 — Con Lắc Đôi Hỗn Loạn](screenshots/lab-10-double-pendulum.png)

---

## 11. `lab` — Dao Động Cơ Lò Xo & Dây / Oscillations & Pendulum Lab

- **Nhãn Sidebar / Tag:** `Dao Động Cơ Lò Xo & Dây` (`3D`)
- **Component:** `src/modules/lab-mechanics/PendulumLab.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Dao động điều hòa, chu kỳ con lắc đơn & con lắc lò xo, dao động tắt dần và cộng hưởng cưỡng bức:
  $$T_{\text{đơn}} = 2\pi\sqrt{\frac{\ell}{g}}, \qquad T_{\text{lò xo}} = 2\pi\sqrt{\frac{m}{k}}, \qquad x = A\cos(\omega t + \varphi)$$
- **🇬🇧 Physics Principles:**
  Comprehensive oscillation simulator covering harmonic restoring forces, viscous/quadratic damping, driven resonance, and coupled normal modes.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - **12 chế độ dao động:** *Simple (Con lắc đơn), Double (Kép), SpringVertical (Lò xo đứng), SpringHorizontal (Lò xo ngang), Coupled (Liên kết), Physical (Vật lý), Conical (Nón), Torsional (Xoắn), Damped (Tắt dần), Elevator (Thang máy gia tốc $a$), Blackburn, Magnetic (Từ tính)*.
  - Tích hợp **thước đo kéo thả**, **đồng hồ bấm giây**, **đèn hoạt nghiệm (Strobe)**, biểu đồ pha ($\theta - \omega$), đồ thị năng lượng và lực hồi phục.

![Lab 11 — Dao Động Cơ Lò Xo & Dây](screenshots/lab-11-pendulum-lab.png)

---

## 12. `thermo` — Khí Lý Tưởng & Nhiệt Động / Ideal Gas & Thermodynamics (GasLab 2D)

- **Nhãn Sidebar / Tag:** `Khí Lý Tưởng & Nhiệt Động` (`2D`)
- **Component:** `src/modules/lab-thermodynamics/GasLab2D.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Phương trình trạng thái khí lý tưởng **Clapeyron–Mendeleev**, các đẳng quá trình và hiệu suất động cơ nhiệt Carnot:
  $$pV = nRT, \qquad \frac{p_1 V_1}{T_1} = \frac{p_2 V_2}{T_2}, \qquad pV^\gamma = \text{const}, \qquad \eta = 1 - \frac{T_{\text{lạnh}}}{T_{\text{nóng}}}$$
- **🇬🇧 Physics Principles:**
  2D kinetic-molecular cylinder simulator validating Boyle's, Charles's, Gay-Lussac's, and adiabatic laws, Carnot cycles, Maxwell-Boltzmann speed distributions, and Graham's diffusion.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - **10 chế độ:** `isothermal` (Boyle), `isochoric` (Gay-Lussac), `isobaric` (Charles), `adiabatic`, `carnot`, `kinetic`, `free`, `heatengine`, `pvt`, `diffusion`.
  - Xi-lanh thủy tinh trực quan có đèn cồn gia nhiệt / khối băng làm lạnh và đồ thị thời gian thực $p-V$.

![Lab 12 — Khí Lý Tưởng & Nhiệt Động](screenshots/lab-12-gaslab-2d.png)

---

## 13. `astronomy` — Thiên Văn Hệ Mặt Trời / Solar System & Kepler Astronomy

- **Nhãn Sidebar / Tag:** `Thiên Văn Hệ Mặt Trời` (`3D`)
- **Component:** `src/modules/lab-solar/AstronomyLab.tsx`
- **🇻🇳 Nguyên lý & Công thức SGK:**
  Định luật Vạn vật hấp dẫn Newton và **Ba định luật Kepler** về chuyển động hành tinh:
  $$F_{hd} = G\frac{Mm}{r^2}, \qquad \frac{T_1^2}{a_1^3} = \frac{T_2^2}{a_2^3}$$
- **🇬🇧 Physics Principles:**
  3D orbital mechanics of the Solar System demonstrating Kepler's laws, orbital eccentricity (including Halley's Comet $e = 0.967$), and centripetal gravity.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - Chuyển đổi tỉ lệ **Visual** (trực quan) và **Real** (tỉ lệ thực), khóa tâm quan sát theo từng hành tinh, bật/tắt quỹ đạo, vành đai tiểu hành tinh, sao chổi Halley, và làm bài trắc nghiệm thiên văn.

![Lab 13 — Thiên Văn Hệ Mặt Trời](screenshots/lab-13-astronomy.png)

---

## 14. `builder` — Sandbox Vật Lý Tự Do / 2D Rigid-Body Physics Sandbox

- **Nhãn Sidebar / Tag:** `Sandbox Vật Lý Tự Do` (`PRO`)
- **Component:** `src/components/simulations/CustomScenarioBuilder.tsx`
- **🇻🇳 Nguyên lý & Công thức vật lý:**
  Mô phỏng động lực học vật rắn 2D thời gian thực bằng **Matter.js** (trọng lực, mô-men quay, va chạm đa giác, ma sát bề mặt và ràng buộc chuột `MouseConstraint`).
- **🇬🇧 Physics Principles:**
  Freeform 2D rigid-body simulation built on **Matter.js**, supporting gravity, impulse collisions, friction, and interactive spring-like mouse constraints.
- **Chế độ & Điều khiển / Controls & Sub-Modes:**
  - Chọn công cụ tạo khối hộp (`Box`), hình tròn (`Circle`), kéo-thả ném trực tiếp vật thể trong khung thí nghiệm, tạm dừng (`Pause`) hoặc đặt lại (`Reset`).

![Lab 14 — Sandbox Vật Lý Tự Do](screenshots/lab-14-sandbox.png)
