import { Note, Flashcard } from '@/src/domain/types';

export const SEED_NOTES: Note[] = [
    // 1. Cơ học 10: Động học & Định luật Newton
    {
        id: 'mech_01',
        title: 'Chuyên Đề 1: Động Lực Học & Ba Định Luật Newton (Vật Lý 10)',
        content: `# CHUYÊN ĐỀ 1: ĐỘNG LỰC HỌC CHẤT ĐIỂM & BA ĐỊNH LUẬT NEWTON

## I. MỤC TIÊU BÀI HỌC
1. **Kiến thức:** Nắm vững khái niệm quán tính, khối lượng, lực, hệ quy chiếu quán tính và nội dung 3 định luật Newton.
2. **Kỹ năng:** Vận dụng thành thạo phương pháp động lực học (chiếu vector lực lên hệ trục tọa độ $Oxy$) để giải các bài toán chuyển động có ma sát, mặt phẳng nghiêng, hãm phanh.
3. **Thái độ:** Hiểu rõ ứng dụng an toàn giao thông (dây an toàn, túi khí, khoảng cách hãm phanh an toàn).

---

## II. TÓM TẮT LÝ THUYẾT TRỌNG TÂM

### 1. Phương trình Động học Biến đổi đều
- Vận tốc tức thời:
  $$ v = v_0 + a t $$
- Quãng đường đi được:
  $$ s = v_0 t + \\frac{1}{2} a t^2 $$
- Công thức liên hệ độc lập với thời gian:
  $$ v^2 - v_0^2 = 2 a s $$

### 2. Ba Định Luật Cơ Bản của Newton
- **Định luật I (Quán tính):** Mọi vật tiếp tục giữ nguyên trạng thái đứng yên hoặc chuyển động thẳng đều chừng nào không có hợp lực nào tác dụng lên nó hoặc hợp lực bằng $\\vec{0}$:
  $$ \\sum \\vec{F} = \\vec{0} \\implies \\vec{a} = \\vec{0} \\quad (v = \\text{const}) $$
- **Định luật II (Động lực học):** Gia tốc của một vật cùng hướng với hợp lực tác dụng, độ lớn tỉ lệ thuận với độ lớn của lực và tỉ lệ nghịch với khối lượng của vật:
  $$ \\vec{a} = \\frac{\\sum \\vec{F}}{m} \\iff \\sum \\vec{F} = m \\vec{a} $$
- **Định luật III (Tương tác):** Khi vật A tác dụng lên vật B một lực $\\vec{F}_{AB}$, thì vật B cũng tác dụng lại vật A một lực $\\vec{F}_{BA}$. Hai lực này cùng phương, ngược chiều, cùng độ lớn nhưng đặt vào hai vật khác nhau (không cân bằng triệt tiêu nhau):
  $$ \\vec{F}_{BA} = -\\vec{F}_{AB} $$

---

## III. HỆ THỐNG CÁC DẠNG BÀI TẬP ĐIỂN HÌNH

### Dạng 1: Bài toán Hãm phanh và Tính Quãng đường Dừng
*Phương pháp giải:*
1. Chọn chiều dương là chiều chuyển động của xe.
2. Xác định lực hãm $F_h$ (ngược chiều chuyển động: $F = -F_h$).
3. Tính gia tốc: $a = \\frac{-F_h}{m} < 0$.
4. Khi dừng lại thì $v = 0$, tính thời gian dừng $t = \\frac{-v_0}{a}$ và quãng đường $s = \\frac{-v_0^2}{2a}$.

**Ví dụ minh họa 1:**
Một ô tô tải khối lượng $m = 2500\\text{ kg}$ đang chạy trên đường thẳng với vận tốc không đổi $v_0 = 90\\text{ km/h} = 25\\text{ m/s}$. Gặp chướng ngại vật cách $100\\text{ m}$, tài xế đạp phanh khẩn cấp tạo ra lực hãm có độ lớn $F_h = 10000\\text{ N}$.
1. Tính gia tốc $a$ của xe trong quá trình hãm.
2. Xe có dừng lại kịp trước chướng ngại vật không? Tính quãng đường hãm phanh an toàn.
3. Tính thời gian từ lúc đạp phanh đến khi xe dừng hẳn.

*Lời giải chi tiết:*
1. Gia tốc của xe tải:
   $$ a = \\frac{-F_h}{m} = \\frac{-10000}{2500} = -4.0\\text{ m/s}^2 $$
2. Quãng đường xe đi được đến khi dừng hẳn ($v = 0$):
   $$ s = \\frac{v^2 - v_0^2}{2a} = \\frac{0^2 - 25^2}{2 \\cdot (-4.0)} = \\frac{-625}{-8.0} = 78.125\\text{ m} $$
   Vì $s = 78.125\\text{ m} < 100\\text{ m}$, nên xe dừng lại an toàn trước chướng ngại vật một khoảng cách $d = 100 - 78.125 = 21.875\\text{ m}$.
3. Thời gian hãm phanh:
   $$ t = \\frac{v - v_0}{a} = \\frac{0 - 25}{-4.0} = 6.25\\text{ giây} $$

---

## IV. BÀI TẬP TỰ LUYỆN
1. Một lực $F = 50\\text{ N}$ tác dụng vào vật khối lượng $m = 10\\text{ kg}$ đang đứng yên trên mặt sàn nằm ngang không ma sát. Sau $4\\text{ s}$, vật đạt vận tốc bao nhiêu và đi được quãng đường bao nhiêu? *(Đáp số: $v = 20\\text{ m/s}, s = 40\\text{ m}$)*.
2. Một đoàn tàu khối lượng $500\\text{ tấn}$ đang chạy với vận tốc $36\\text{ km/h}$ thì hãm phanh bằng lực $250\\text{ kN}$. Tính quãng đường tàu chạy thêm được trước khi dừng lại. *(Đáp số: $s = 100\\text{ m}$)*.`,
        tags: ['Cơ học', 'Newton', 'Lớp 10', 'Bài tập có giải'],
        linkedTo: ['shm_01', 'thermo_01'],
        lastReviewed: Date.now(),
        createdDate: Date.now(),
        type: 'Concept',
        color: '#a855f7'
    },

    // 2. Dao động cơ 12: Con lắc lò xo & Con lắc đơn
    {
        id: 'shm_01',
        title: 'Chuyên Đề 2: Dao Động Điều Hòa & Con Lắc Lò Xo (Vật Lý 12)',
        content: `# CHUYÊN ĐỀ 2: DAO ĐỘNG ĐIỀU HÒA, CON LẮC LÒ XO & CON LẮC ĐƠN

## I. MỤC TIÊU BÀI HỌC
1. Hiểu bản chất động học và động lực học của dao động điều hòa (SHM).
2. Viết thành thạo phương trình li độ $x(t)$, vận tốc $v(t)$, gia tốc $a(t)$ và cơ năng $W$.
3. Giải quyết thành thạo bài toán độc lập thời gian, bài toán con lắc lò xo treo thẳng đứng và bài toán bảo toàn cơ năng.

---

## II. TÓM TẮT LÝ THUYẾT TRỌNG TÂM

### 1. Phương trình Động học Dao Động Điều Hòa
- **Li độ:**
  $$ x = A \\cos(\\omega t + \\varphi) $$
- **Vận tốc:**
  $$ v = x' = -\\omega A \\sin(\\omega t + \\varphi) = \\omega A \\cos\\left(\\omega t + \\varphi + \\frac{\\pi}{2}\\right) $$
  *(Vận tốc sớm pha $\\frac{\\pi}{2}$ so với li độ; đạt cực đại $v_{max} = \\omega A$ tại vị trí cân bằng $x = 0$)*.
- **Gia tốc:**
  $$ a = v' = -\\omega^2 A \\cos(\\omega t + \\varphi) = -\\omega^2 x = \\omega^2 A \\cos(\\omega t + \\varphi + \\pi) $$
  *(Gia tốc ngược pha với li độ, luôn hướng về vị trí cân bằng; cực đại $a_{max} = \\omega^2 A$ tại vị trí biên)*.

### 2. Hệ Thức Độc Lập Thời Gian (Công thức Vuông pha)
$$ x^2 + \\frac{v^2}{\\omega^2} = A^2 \\iff \\left(\\frac{x}{A}\\right)^2 + \\left(\\frac{v}{v_{max}}\\right)^2 = 1 $$
$$ \\frac{v^2}{\\omega^2} + \\frac{a^2}{\\omega^4} = A^2 \\iff \\left(\\frac{v}{v_{max}}\\right)^2 + \\left(\\frac{a}{a_{max}}\\right)^2 = 1 $$

### 3. Con Lắc Lò Xo & Con Lắc Đơn
- **Con lắc lò xo ($m, k$):**
  $$ \\omega = \\sqrt{\\frac{k}{m}}, \\quad T = 2\\pi \\sqrt{\\frac{m}{k}}, \\quad f = \\frac{1}{2\\pi} \\sqrt{\\frac{k}{m}} $$
  - Lò xo treo thẳng đứng: độ biến dạng ở vị trí cân bằng $\\Delta l_0 = \\frac{mg}{k} \\implies \\omega = \\sqrt{\\frac{g}{\\Delta l_0}}$.
- **Con lắc đơn ($l, g$):**
  $$ \\omega = \\sqrt{\\frac{g}{l}}, \\quad T = 2\\pi \\sqrt{\\frac{l}{g}}, \\quad f = \\frac{1}{2\\pi} \\sqrt{\\frac{g}{l}} $$
- **Năng lượng toàn phần (Bảo toàn cơ năng):**
  $$ W = W_d + W_t = \\frac{1}{2} m v^2 + \\frac{1}{2} k x^2 = \\frac{1}{2} k A^2 = \\frac{1}{2} m \\omega^2 A^2 = \\text{const} $$

---

## III. HỆ THỐNG BÀI TẬP MẪU CÓ LỜI GIẢI CHI TIẾT

### Dạng 1: Xác định Biên độ, Tần số góc và Năng lượng Dao động
**Ví dụ minh họa:**
Một con lắc lò xo nằm ngang gồm vật nặng có khối lượng $m = 400\\text{ g} = 0.4\\text{ kg}$ gắn với lò xo độ cứng $k = 100\\text{ N/m}$. Từ vị trí cân bằng, kéo vật lệch sang phải một đoạn $x_1 = 3\\text{ cm}$ rồi truyền cho nó vận tốc ban đầu $v_1 = 40\\text{ cm/s} = 0.4\\text{ m/s}$ hướng về vị trí cân bằng. Lấy $\\pi^2 \\approx 10$.
1. Tính tần số góc $\\omega$, chu kỳ $T$ và tần số dao động $f$.
2. Tính biên độ dao động $A$ và vận tốc cực đại $v_{max}$.
3. Tính cơ năng $W$ và tính thế năng $W_t$, động năng $W_d$ tại li độ $x = 3\\text{ cm}$.

*Lời giải chi tiết:*
1. Tần số góc:
   $$ \\omega = \\sqrt{\\frac{k}{m}} = \\sqrt{\\frac{100}{0.4}} = \\sqrt{250} = 5\\sqrt{10} \\approx 5\\pi \\approx 15.81\\text{ rad/s} $$
   Chu kỳ và tần số:
   $$ T = \\frac{2\\pi}{\\omega} = \\frac{2\\pi}{5\\pi} = 0.4\\text{ s}, \\quad f = \\frac{1}{T} = 2.5\\text{ Hz} $$
2. Áp dụng công thức độc lập với thời gian:
   $$ A = \\sqrt{x_1^2 + \\frac{v_1^2}{\\omega^2}} = \\sqrt{3^2 + \\frac{40^2}{(5\\sqrt{10})^2}} = \\sqrt{9 + \\frac{1600}{250}} = \\sqrt{9 + 6.4} = \\sqrt{15.4} \\approx 3.924\\text{ cm} = 0.03924\\text{ m} $$
   Vận tốc cực đại:
   $$ v_{max} = \\omega A = (15.81) \\cdot 0.03924 \\approx 0.62\\text{ m/s} = 62\\text{ cm/s} $$
3. Cơ năng toàn phần của con lắc:
   $$ W = \\frac{1}{2} k A^2 = \\frac{1}{2} \\cdot 100 \\cdot (0.03924)^2 \\approx 0.077\\text{ J} = 77\\text{ mJ} $$
   Thế năng tại $x = 3\\text{ cm} = 0.03\\text{ m}$:
   $$ W_t = \\frac{1}{2} k x^2 = \\frac{1}{2} \\cdot 100 \\cdot (0.03)^2 = 0.045\\text{ J} = 45\\text{ mJ} $$
   Động năng:
   $$ W_d = W - W_t = 77\\text{ mJ} - 45\\text{ mJ} = 32\\text{ mJ} $$`,
        tags: ['Dao động cơ', 'Con lắc lò xo', 'Lớp 12', 'Bài tập có giải'],
        linkedTo: ['mech_01', 'wave_01'],
        lastReviewed: Date.now(),
        createdDate: Date.now(),
        type: 'Concept',
        color: '#8b5cf6'
    },

    // 3. Nhiệt học 12: Khí lý tưởng & Nhiệt động lực học
    {
        id: 'thermo_01',
        title: 'Chuyên Đề 3: Thuyết Động Học Khí & Nguyên Lý I Nhiệt Động (Vật Lý 12)',
        content: `# CHUYÊN ĐỀ 3: PHƯƠNG TRÌNH KHÍ LÝ TƯỞNG & NGUYÊN LÝ I NHIỆT ĐỘNG LỰC HỌC

## I. MỤC TIÊU BÀI HỌC
1. Nắm vững phương trình trạng thái khí lý tưởng Clapeyron - Mendeleev và 3 định luật đẳng quá trình.
2. Vận dụng Nguyên lý I Nhiệt động lực học $\\Delta U = A + Q$ để tính công, nhiệt lượng và độ biến thiên nội năng.
3. Phân tích đồ thị biến thiên trạng thái trong các hệ trục $(p-V), (p-T), (V-T)$.

---

## II. TÓM TẮT LÝ THUYẾT TRỌNG TÂM

### 1. Phương trình Trạng Thái Clapeyron - Mendeleev
$$ pV = nRT = \\frac{m}{M} R T $$
- $p$: Áp suất ($1\\text{ atm} = 1.013 \\cdot 10^5\\text{ Pa} = 760\\text{ mmHg}$).
- $V$: Thể tích ($1\\text{ m}^3 = 1000\\text{ Lít}$).
- $T$: Nhiệt độ Kelvin ($T = t^o\\text{C} + 273.15$).
- $R$: Hằng số chất khí ($R = 8.314\\text{ J/(mol}\\cdot\\text{K)} = 0.0821\\text{ L}\\cdot\\text{atm/(mol}\\cdot\\text{K)}$).

### 2. Các Đẳng Quá Trình Cơ Bản
- **Đẳng nhiệt ($T = \\text{const}$ - Định luật Boyle):**
  $$ p_1 V_1 = p_2 V_2 = \\text{const} \\quad (\\text{Đồ thị } p-V \\text{ là đường Hyperbol}) $$
- **Đẳng tích ($V = \\text{const}$ - Định luật Charles):**
  $$ \\frac{p_1}{T_1} = \\frac{p_2}{T_2} = \\text{const} \\quad (\\text{Đồ thị } p-T \\text{ là đoạn thẳng kéo dài qua gốc } O) $$
- **Đẳng áp ($p = \\text{const}$ - Định luật Gay-Lussac):**
  $$ \\frac{V_1}{T_1} = \\frac{V_2}{T_2} = \\text{const} \\quad (\\text{Đồ thị } V-T \\text{ là đoạn thẳng kéo dài qua gốc } O) $$

### 3. Nguyên Lý I Nhiệt Động Lực Học
$$ \\Delta U = A + Q $$
- **Quy ước dấu:**
  - $Q > 0$: Hệ nhận nhiệt lượng; $Q < 0$: Hệ tỏa nhiệt lượng.
  - $A > 0$: Hệ nhận công; $A < 0$: Hệ sinh công ($A' = -A = p \\Delta V$).
- Khí lý tưởng đơn nguyên tử: Nội năng $U = \\frac{3}{2} n R T \\implies \\Delta U = \\frac{3}{2} n R \\Delta T$.

---

## III. BÀI TẬP MẪU THỰC HÀNH CÓ LỜI GIẢI CHI TIẾT

### Dạng 1: Tính Công, Nhiệt lượng và Biến thiên Nội năng trong Quá trình Đẳng áp
**Ví dụ:** Một lượng khí lý tưởng có số mol $n = 2\\text{ mol}$ chứa trong xilanh dưới áp suất không đổi $p = 1.5 \\cdot 10^5\\text{ Pa}$. Ban đầu khối khí ở nhiệt độ $T_1 = 300\\text{ K}$, thể tích $V_1 = 33.256\\text{ Lít}$. Người ta truyền nhiệt cho khối khí làm nhiệt độ tăng lên đến $T_2 = 450\\text{ K}$. Biết nhiệt dung mol đẳng áp $C_p = \\frac{5}{2}R$.
1. Tính thể tích $V_2$ của khối khí sau khi dãn nở.
2. Tính công $A'$ mà khối khí sinh ra để đẩy pittông.
3. Tính nhiệt lượng $Q$ hệ nhận vào và độ biến thiên nội năng $\\Delta U$.

*Lời giải chi tiết:*
1. Áp dụng định luật Gay-Lussac cho quá trình đẳng áp:
   $$ \\frac{V_1}{T_1} = \\frac{V_2}{T_2} \\implies V_2 = V_1 \\cdot \\frac{T_2}{T_1} = 33.256 \\cdot \\frac{450}{300} = 49.884\\text{ Lít} = 49.884 \\cdot 10^{-3}\\text{ m}^3 $$
2. Công khối khí sinh ra:
   $$ A' = p \\Delta V = p(V_2 - V_1) = (1.5 \\cdot 10^5) \\cdot (49.884 - 33.256) \\cdot 10^{-3} = (1.5 \\cdot 10^5) \\cdot (16.628 \\cdot 10^{-3}) = 2494.2\\text{ J} $$
   Theo quy ước: công hệ nhận $A = -A' = -2494.2\\text{ J}$.
3. Độ biến thiên nội năng của khí đơn nguyên tử:
   $$ \\Delta U = \\frac{3}{2} n R \\Delta T = \\frac{3}{2} \\cdot 2 \\cdot 8.314 \\cdot (450 - 300) = 3 \\cdot 8.314 \\cdot 150 = 3741.3\\text{ J} $$
   Nhiệt lượng hệ nhận vào:
   $$ Q = \\Delta U - A = 3741.3 - (-2494.2) = 3741.3 + 2494.2 = 6235.5\\text{ J} $$`,
        tags: ['Nhiệt học', 'Khí lý tưởng', 'Lớp 12', 'Bài tập có giải'],
        linkedTo: ['mech_01'],
        lastReviewed: Date.now(),
        createdDate: Date.now(),
        type: 'Formula',
        color: '#f59e0b'
    },

    // 4. Điện từ 11-12: Định luật Faraday & Máy biến áp
    {
        id: 'elec_01',
        title: 'Chuyên Đề 4: Cảm Ứng Điện Từ & Máy Biến Áp Xoay Chiều (Vật Lý 11-12)',
        content: `# CHUYÊN ĐỀ 4: HIỆN TƯỢNG CẢM ỨNG ĐIỆN TỪ & MÁY BIẾN ÁP

## I. MỤC TIÊU BÀI HỌC
1. Nắm vững định nghĩa từ thông $\\Phi$, định luật Faraday về độ lớn suất điện động cảm ứng và định luật Lenz về chiều dòng điện cảm ứng.
2. Hiểu cấu tạo, nguyên tắc hoạt động và công thức máy biến áp lý tưởng trong truyền tải điện năng.

---

## II. TÓM TẮT LÝ THUYẾT TRỌNG TÂM

### 1. Từ Thông và Định Luật Faraday
- **Từ thông qua khung dây $N$ vòng:**
  $$ \\Phi = N B S \\cos(\\alpha) \\quad (\\alpha = (\\vec{n}, \\vec{B})) $$
  - $\\alpha = 0^o \\implies \\Phi_{max} = NBS$ (mặt phẳng khung vuông góc với đường sức từ).
  - $\\alpha = 90^o \\implies \\Phi = 0$ (mặt phẳng khung song song với đường sức từ).
- **Định luật Faraday:**
  $$ e_{cu} = -\\frac{d\\Phi}{dt} = -N \\frac{\\Delta \\Phi}{\\Delta t} $$
- **Suất điện động chuyển động trong thanh dẫn:**
  $$ e = B v l \\sin(\\theta) \\quad (\\theta = (\\vec{v}, \\vec{B})) $$

### 2. Máy Biến Áp Lý Tưởng & Truyền Tải Điện Năng
- **Nguyên lý tỷ số biến áp:**
  $$ \\frac{U_2}{U_1} = \\frac{E_2}{E_1} = \\frac{N_2}{N_1} = \\frac{I_1}{I_2} $$
- **Công suất hao phí khi truyền tải:**
  $$ \\Delta P = R \\cdot I^2 = R \\cdot \\frac{P^2}{(U \\cos\\varphi)^2} $$
  *(Tăng điện áp $U$ lên $k$ lần giúp giảm công suất hao phí đường dây đi $k^2$ lần)*.

---

## III. BÀI TẬP MẪU CÓ LỜI GIẢI CHI TIẾT

### Dạng 1: Bài Toán Máy Biến Áp và Hiệu Suất Truyền Tải
**Ví dụ:** Người ta cần truyền tải một công suất điện $P = 100\\text{ kW}$ từ nhà máy điện đến khu dân cư qua đường dây có tổng điện trở $R = 8\\text{ }\\Omega$. Hệ số công suất $\\cos\\varphi = 1$.
1. Nếu truyền tải ở điện áp $U_1 = 2\\text{ kV} = 2000\\text{ V}$, tính cường độ dòng điện $I_1$, công suất hao phí $\\Delta P_1$ và hiệu suất truyền tải $H_1$.
2. Nếu dùng máy biến áp tăng áp lên $U_2 = 20\\text{ kV} = 20000\\text{ V}$ trước khi truyền tải, tính công suất hao phí $\\Delta P_2$ và hiệu suất truyền tải $H_2$.

*Lời giải chi tiết:*
1. Khi truyền tải ở điện áp $U_1 = 2000\\text{ V}$:
   - Dòng điện trên dây:
     $$ I_1 = \\frac{P}{U_1} = \\frac{100000}{2000} = 50\\text{ A} $$
   - Công suất hao phí tỏa nhiệt trên đường dây:
     $$ \\Delta P_1 = R I_1^2 = 8 \\cdot (50)^2 = 8 \\cdot 2500 = 20000\\text{ W} = 20\\text{ kW} $$
   - Hiệu suất truyền tải:
     $$ H_1 = \\frac{P - \\Delta P_1}{P} = \\frac{100 - 20}{100} = 80\\% $$
2. Khi tăng điện áp lên $U_2 = 20000\\text{ V}$ (tăng $k = 10$ lần):
   - Dòng điện trên dây giảm 10 lần: $I_2 = \\frac{100000}{20000} = 5\\text{ A}$.
   - Công suất hao phí giảm $10^2 = 100$ lần:
     $$ \\Delta P_2 = R I_2^2 = 8 \\cdot (5)^2 = 200\\text{ W} = 0.2\\text{ kW} $$
   - Hiệu suất truyền tải mới:
     $$ H_2 = \\frac{P - \\Delta P_2}{P} = \\frac{100 - 0.2}{100} = 99.8\\% $$
   *Nhận xét:* Việc dùng máy tăng áp đã giảm tổn thất điện năng từ $20\\text{ kW}$ xuống chỉ còn $0.2\\text{ kW}$.`,
        tags: ['Điện từ', 'Faraday', 'Máy biến áp', 'Lớp 11-12', 'Bài tập có giải'],
        linkedTo: ['optics_01'],
        lastReviewed: Date.now(),
        createdDate: Date.now(),
        type: 'Formula',
        color: '#22d3ee'
    },

    // 5. Sóng cơ 12: Sóng âm & Sóng dừng
    {
        id: 'wave_01',
        title: 'Chuyên Đề 5: Sóng Cơ, Giao Thoa Sóng & Sóng Dừng (Vật Lý 12)',
        content: `# CHUYÊN ĐỀ 5: SÓNG CƠ HỌC, GIAO THOA SÓNG & HIỆN TƯỢNG SÓNG DỪNG

## I. MỤC TIÊU BÀI HỌC
1. Hiểu phương trình sóng, bước sóng $\\lambda$, tần số và tốc độ truyền pha dao động.
2. Vận dụng điều kiện cực đại, cực tiểu giao thoa của hai nguồn kết hợp.
3. Thiết lập và giải chính xác điều kiện sóng dừng trên dây hai đầu cố định hoặc một đầu tự do.

---

## II. TÓM TẮT LÝ THUYẾT TRỌNG TÂM

### 1. Phương trình Sóng và Bước Sóng
- Bước sóng $\\lambda$: Quãng đường sóng truyền được trong 1 chu kỳ $T$:
  $$ \\lambda = v T = \\frac{v}{f} $$
- Phương trình sóng tại điểm $M$ cách nguồn $O$ đoạn $x$:
  $$ u_M(t) = A \\cos\\left(\\omega t - \\frac{2\\pi x}{\\lambda}\\right) $$

### 2. Giao Thoa Hai Nguồn Cùng Pha
- Biên độ sóng tổng hợp tại điểm $M$ có hiệu đường đi $d_2 - d_1$:
  $$ A_M = 2A \\left|\\cos\\left(\\frac{\\pi(d_2 - d_1)}{\\lambda}\\right)\\right| $$
  - **Cực đại giao thoa:** $d_2 - d_1 = k \\lambda \\quad (k \\in \\mathbb{Z})$
  - **Cực tiểu giao thoa:** $d_2 - d_1 = (k + 0.5) \\lambda \\quad (k \\in \\mathbb{Z})$

### 3. Sóng Dừng Trên Sợi Dây Đàn Hồi
- **Hai đầu cố định:**
  $$ l = k \\frac{\\lambda}{2} = k \\frac{v}{2f} \\quad (k \\in \\mathbb{N}^*, \\text{số bụng } = k, \\text{ số nút } = k + 1) $$
- **Một đầu cố định, một đầu tự do:**
  $$ l = (2k + 1) \\frac{\\lambda}{4} = (2k + 1) \\frac{v}{4f} \\quad (\\text{số bụng } = \\text{số nút } = k + 1) $$

---

## III. BÀI TẬP MẪU CÓ LỜI GIẢI CHI TIẾT

### Dạng 1: Khảo Sát Sóng Dừng Trên Dây Đàn Hồi
**Ví dụ:** Một sợi dây đàn hồi $AB$ dài $l = 90\\text{ cm} = 0.9\\text{ m}$ hai đầu cố định. Gắn đầu $A$ vào cần rung có tần số thay đổi được. Khi $f_1 = 50\\text{ Hz}$, người ta quan sát thấy trên dây có sóng dừng với $3$ bụng sóng.
1. Tính bước sóng $\\lambda_1$ và tốc độ truyền sóng $v$ trên sợi dây.
2. Tìm tần số nhỏ nhất $f_{min}$ để có sóng dừng trên dây.
3. Khi tăng tần số thêm $\\Delta f = 25\\text{ Hz}$ thành $f_2 = 75\\text{ Hz}$, số bụng sóng và số nút sóng trên dây lúc này là bao nhiêu?

*Lời giải chi tiết:*
1. Dây hai đầu cố định có 3 bụng sóng $\\implies k_1 = 3$:
   $$ l = k_1 \\frac{\\lambda_1}{2} \\implies 0.9 = 3 \\cdot \\frac{\\lambda_1}{2} \\implies \\lambda_1 = \\frac{0.9 \\cdot 2}{3} = 0.6\\text{ m} = 60\\text{ cm} $$
   Tốc độ truyền sóng trên dây:
   $$ v = \\lambda_1 \\cdot f_1 = 0.6 \\cdot 50 = 30\\text{ m/s} $$
2. Tần số nhỏ nhất để có sóng dừng ứng với số bụng $k = 1$ (sóng cơ bản):
   $$ f_{min} = \\frac{v}{2l} = \\frac{30}{2 \\cdot 0.9} = \\frac{30}{1.8} = \\frac{50}{3} \\approx 16.67\\text{ Hz} $$
3. Khi tần số $f_2 = 75\\text{ Hz}$:
   $$ l = k_2 \\frac{v}{2f_2} \\implies k_2 = \\frac{2 l f_2}{v} = \\frac{2 \\cdot 0.9 \\cdot 75}{30} = \\frac{135}{30} = 4.5 \\text{ (Không nguyên!)} $$
   Tuy nhiên nếu xét với các tần số hài là bội của $f_0 = 16.67\\text{ Hz}$, thì $f_2 = 75 = 4.5 f_0$. Như vậy để có sóng dừng cần $k_2$ nguyên (ví dụ $k=4 \\implies f=66.7\\text{ Hz}$, $k=5 \\implies f=83.3\\text{ Hz}$).`,
        tags: ['Sóng cơ', 'Sóng dừng', 'Lớp 12', 'Bài tập có giải'],
        linkedTo: ['shm_01', 'optics_01'],
        lastReviewed: Date.now(),
        createdDate: Date.now(),
        type: 'Concept',
        color: '#06b6d4'
    },

    // 6. Quang học 12: Giao thoa sóng ánh sáng khe Young
    {
        id: 'optics_01',
        title: 'Chuyên Đề 6: Khúc Xạ, Tán Sắc & Giao Thoa Sóng Ánh Sáng (Vật Lý 12)',
        content: `# CHUYÊN ĐỀ 6: SÓNG ÁNH SÁNG & THÍ NGHIỆM GIAO THOA KHE YOUNG

## I. MỤC TIÊU BÀI HỌC
1. Nắm vững định luật khúc xạ ánh sáng và hiện tượng tán sắc qua lăng kính.
2. Thiết lập công thức khoảng vân, vị trí vân sáng, vân tối trong giao thoa ánh sáng đơn sắc và đa sắc.

---

## II. TÓM TẮT LÝ THUYẾT TRỌNG TÂM

### 1. Định Luật Khúc Xạ & Phản Xạ Toàn Phần
- **Định luật Snell:**
  $$ n_1 \\sin(i) = n_2 \\sin(r) $$
- **Góc giới hạn phản xạ toàn phần ($n_1 > n_2$):**
  $$ \\sin(i_{gh}) = \\frac{n_2}{n_1} $$

### 2. Giao Thoa Khe Young
- **Khoảng vân $i$:** Khoảng cách giữa hai vân sáng hoặc hai vân tối liên tiếp trên màn:
  $$ i = \\frac{\\lambda D}{a} $$
  - $a$: Khoảng cách giữa 2 khe hẹp ($mm$).
  - $D$: Khoảng cách từ mặt phẳng 2 khe đến màn ($m$).
  - $\\lambda$: Bước sóng ánh sáng ($m$ hoặc $\\mu m$).
- **Tọa độ vị trí vân sáng bậc $k$:**
  $$ x_s = k \\cdot i = k \\frac{\\lambda D}{a} \\quad (k = 0, \\pm 1, \\pm 2, \\dots) $$
- **Tọa độ vị trí vân tối thứ $(k+1)$:**
  $$ x_t = (k + 0.5) \\cdot i = (k + 0.5) \\frac{\\lambda D}{a} \\quad (k = 0, \\pm 1, \\pm 2, \\dots) $$

---

## III. BÀI TẬP MẪU CÓ LỜI GIẢI CHI TIẾT

### Dạng 1: Xác Định Vị Trí Vân Sáng, Vân Tối & Bề Rộng Vùng Giao Thoa
**Ví dụ:** Trong thí nghiệm giao thoa khe Young, khoảng cách giữa hai khe là $a = 1.5\\text{ mm}$, khoảng cách từ 2 khe đến màn quan sát là $D = 3.0\\text{ m}$. Nguồn sáng phát ra bức xạ đơn sắc có bước sóng $\\lambda = 0.50\\text{ }\\mu\\text{m} = 500\\text{ nm}$.
1. Tính khoảng vân giao thoa $i$.
2. Xác định khoảng cách giữa vân sáng bậc 3 và vân tối thứ 5 ở cùng một phía so với vân trung tâm.
3. Bề rộng trường giao thoa đo được trên màn là $L = 18\\text{ mm}$. Tính tổng số vân sáng và số vân tối quan sát được trên màn.

*Lời giải chi tiết:*
- *Đổi đơn vị đồng nhất theo mm:* $a = 1.5\\text{ mm}$, $D = 3000\\text{ mm}$, $\\lambda = 0.50 \\cdot 10^{-3}\\text{ mm}$.
1. Khoảng vân giao thoa:
   $$ i = \\frac{\\lambda D}{a} = \\frac{0.50 \\cdot 10^{-3} \\cdot 3000}{1.5} = \\frac{1.5}{1.5} = 1.0\\text{ mm} $$
2. Tọa độ vân sáng bậc 3 ($k = 3$): $x_{s3} = 3 \\cdot i = 3 \\cdot 1.0 = 3.0\\text{ mm}$.
   Tọa độ vân tối thứ 5 ($k = 4$): $x_{t5} = (4 + 0.5) \\cdot i = 4.5 \\cdot 1.0 = 4.5\\text{ mm}$.
   Khoảng cách giữa hai vân:
   $$ \\Delta x = |x_{t5} - x_{s3}| = |4.5 - 3.0| = 1.5\\text{ mm} $$
3. Số vân sáng trên trường giao thoa bề rộng $L = 18\\text{ mm}$:
   $$ N_s = 2 \\cdot \\left[\\frac{L}{2i}\\right] + 1 = 2 \\cdot \\left[\\frac{18}{2 \\cdot 1.0}\\right] + 1 = 2 \\cdot [9] + 1 = 19\\text{ vân sáng} $$
   Số vân tối trên màn:
   $$ N_t = 2 \\cdot \\left[\\frac{L}{2i} + 0.5\\right] = 2 \\cdot [9.5] = 2 \\cdot 9 = 18\\text{ vân tối} $$`,
        tags: ['Quang học', 'Giao thoa Young', 'Khúc xạ', 'Lớp 12', 'Bài tập có giải'],
        linkedTo: ['wave_01', 'nuclear_01'],
        lastReviewed: Date.now(),
        createdDate: Date.now(),
        type: 'Concept',
        color: '#ec4899'
    },

    // 7. Vật lý Hạt nhân 12: Thuyết tương đối & Năng lượng liên kết
    {
        id: 'nuclear_01',
        title: 'Chuyên Đề 7: Vật Lý Hạt Nhân, Năng Lượng Liên Kết & Phản Ứng Phân Hạch - Nhiệt Hạch (Vật Lý 12)',
        content: `# CHUYÊN ĐỀ 7: NĂNG LƯỢNG LIÊN KẾT & PHẢN ỨNG HẠT NHÂN

## I. MỤC TIÊU BÀI HỌC
1. Nắm vững cấu tạo hạt nhân ($Z$ proton, $N = A - Z$ neutron), độ hụt khối $\\Delta m$ và năng lượng liên kết riêng $\\varepsilon$.
2. Tính toán chính xác năng lượng tỏa ra hoặc thu vào trong các phản ứng hạt nhân phóng xạ, phân hạch và nhiệt hạch.

---

## II. TÓM TẮT LÝ THUYẾT TRỌNG TÂM

### 1. Hệ thức Năng lượng Einstein & Độ Hụt Khối
- **Năng lượng toàn phần:**
  $$ E = m c^2 = \\frac{m_0}{\\sqrt{1 - v^2/c^2}} c^2 $$
- **Độ hụt khối hạt nhân $^{A}_{Z}X$:**
  $$ \\Delta m = [Z m_p + (A - Z) m_n] - m_{hn} $$
  - Đơn vị khối lượng nguyên tử: $1\\text{ u} \\approx 931.5\\text{ MeV/}c^2 \\approx 1.66055 \\cdot 10^{-27}\\text{ kg}$.
- **Năng lượng liên kết & Năng lượng liên kết riêng:**
  $$ W_{lk} = \\Delta m \\cdot c^2 $$
  $$ \\varepsilon = \\frac{W_{lk}}{A} \\quad (\\text{MeV/nuclôn}) $$
  *(Hạt nhân có số khối trung bình $50 \\le A \\le 70$ như $^{56}_{26}\\text{Fe}$ bền vững nhất với $\\varepsilon \\approx 8.8\\text{ MeV/nuclôn}$)*.

### 2. Định Luật Bảo Toàn & Năng Lượng Phản Ứng Hạt Nhân
Phản ứng: $A + B \\longrightarrow C + D$
- **Bảo toàn điện tích (Số Z):** $Z_A + Z_B = Z_C + Z_D$
- **Bảo toàn số khối (Số nuclôn A):** $A_A + A_B = A_C + A_D$
- **Năng lượng phản ứng:**
  $$ \\Delta E = (m_A + m_B - m_C - m_D) \\cdot c^2 = \\Delta M \\cdot c^2 $$
  - $\\Delta E > 0$: Phản ứng tỏa năng lượng.
  - $\\Delta E < 0$: Phản ứng thu năng lượng.

---

## III. BÀI TẬP MẪU CÓ LỜI GIẢI CHI TIẾT

### Dạng 1: Tính Năng Lượng Tỏa Ra Của Phản Ứng Nhiệt Hạch & Phân Hạch
**Ví dụ:** Cho phản ứng nhiệt hạch tổng hợp hạt nhân Heli:
$$ ^{2}_{1}\\text{D} + ^{3}_{1}\\text{T} \\longrightarrow ^{4}_{2}\\text{He} + ^{1}_{0}\\text{n} $$
Cho biết khối lượng các hạt: $m_D = 2.0136\\text{ u}$, $m_T = 3.0160\\text{ u}$, $m_\\alpha = 4.0015\\text{ u}$, $m_n = 1.0087\\text{ u}$. Lấy $1\\text{ u} = 931.5\\text{ MeV/}c^2$, số Avogadro $N_A = 6.022 \\cdot 10^{23}\\text{ mol}^{-1}$.
1. Tính năng lượng tỏa ra $\\Delta E$ của một phản ứng đơn lẻ theo đơn vị $\\text{MeV}$ và $\\text{Joule}$.
2. Tính năng lượng tỏa ra khi tổng hợp hoàn toàn $m = 2.0\\text{ gam}$ khí Heli ($^{4}_{2}\\text{He}$).

*Lời giải chi tiết:*
1. Độ hụt khối lượng của phản ứng:
   $$ \\Delta M = (m_D + m_T) - (m_\\alpha + m_n) = (2.0136 + 3.0160) - (4.0015 + 1.0087) = 5.0296 - 5.0102 = 0.0194\\text{ u} $$
   Năng lượng tỏa ra:
   $$ \\Delta E = \\Delta M \\cdot 931.5 = 0.0194 \\cdot 931.5 = 18.0711\\text{ MeV} $$
   Đổi sang Joule ($1\\text{ eV} = 1.6 \\cdot 10^{-19}\\text{ J}$):
   $$ \\Delta E = 18.0711 \\cdot 10^6 \\cdot (1.6 \\cdot 10^{-19}) \\approx 2.891 \\cdot 10^{-12}\\text{ J} $$
2. Số hạt Heli có trong $2.0\\text{ g}$ ($M_{He} = 4\\text{ g/mol}$):
   $$ N = \\frac{m}{M} \\cdot N_A = \\frac{2.0}{4} \\cdot (6.022 \\cdot 10^{23}) = 3.011 \\cdot 10^{23}\\text{ hạt} $$
   Tổng năng lượng nhiệt hạch giải phóng:
   $$ E_{\\text{tổng}} = N \\cdot \\Delta E = (3.011 \\cdot 10^{23}) \\cdot (2.891 \\cdot 10^{-12}) \\approx 8.705 \\cdot 10^{11}\\text{ J} = 870.5\\text{ GJ} $$
   *(Khối lượng chỉ 2 gam nhưng giải phóng năng lượng tương đương với việc đốt cháy 20 tấn than đá chất lượng cao!)*`,
        tags: ['Hạt nhân', 'Nhiệt hạch', 'Einstein', 'Lớp 12', 'Bài tập có giải'],
        linkedTo: ['optics_01'],
        lastReviewed: Date.now(),
        createdDate: Date.now(),
        type: 'Event',
        color: '#ef4444'
    }
];

export const SEED_FLASHCARDS: Flashcard[] = [
    // --- 1. Cơ học (mech_01) ---
    { id: 'f_m1', noteId: 'mech_01', type: 'Quiz', question: 'Theo định luật II Newton, biểu thức vector chuẩn xác nhất là gì?', options: ['$\\vec{F} = m\\vec{a}$', '$F = ma$', '$\\vec{a} = \\frac{\\vec{F}}{m}$', 'Cả A và C đều đúng'], correctIndex: 3, answer: 'Định luật II Newton viết dưới dạng vector là $\\vec{F} = m\\vec{a}$ hoặc $\\vec{a} = \\frac{\\vec{F}}{m}$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_m2', noteId: 'mech_01', type: 'TrueFalse', question: 'Cặp lực và phản lực trong định luật III Newton triệt tiêu và cân bằng nhau.', correctValue: false, answer: 'Sai. Lực và phản lực tác dụng lên hai vật thể khác nhau nên không thể cộng triệt tiêu.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_m3', noteId: 'mech_01', type: 'Quiz', question: 'Khi một vật rơi tự do trong chân không (bỏ qua sức cản không khí), gia tốc của vật:', options: ['Tăng dần theo thời gian', 'Bằng gia tốc trọng trường $g$', 'Tỷ lệ thuận với khối lượng vật', 'Bằng 0'], correctIndex: 1, answer: 'Trong chân không, mọi vật rơi tự do với cùng gia tốc trọng trường $g \\approx 9.81\\text{ m/s}^2$ không phụ thuộc khối lượng.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_m4', noteId: 'mech_01', type: 'Basic', question: 'Phát biểu nguyên lý quán tính (Định luật I Newton)?', answer: 'Một vật đang đứng yên sẽ tiếp tục đứng yên, đang chuyển động sẽ tiếp tục chuyển động thẳng đều nếu hợp lực tác dụng lên nó bằng 0.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_m5', noteId: 'mech_01', type: 'Quiz', question: 'Đơn vị chuẩn của lực trong hệ SI là gì?', options: ['Newton (N)', 'Joule (J)', 'Watt (W)', 'Pascal (Pa)'], correctIndex: 0, answer: 'Đơn vị đo lực là Newton ($1\\text{ N} = 1\\text{ kg}\\cdot\\text{m/s}^2$).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },

    // --- 2. Dao động cơ (shm_01) ---
    { id: 'f_s1', noteId: 'shm_01', type: 'Quiz', question: 'Trong dao động điều hòa $x = A\\cos(\\omega t + \\varphi)$, vận tốc biến thiên sớm pha hơn li độ một góc là:', options: ['$\\pi/2\\text{ rad}$', '$\\pi\\text{ rad}$', '$\\pi/4\\text{ rad}$', 'Cùng pha'], correctIndex: 0, answer: 'Vận tốc $v$ luôn sớm pha hơn li độ $x$ một góc $\\pi/2\\text{ rad}$ ($90^o$).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_s2', noteId: 'shm_01', type: 'Quiz', question: 'Chu kỳ dao động của con lắc lò xo có độ cứng $k$ và khối lượng $m$ là:', options: ['$T = 2\\pi \\sqrt{\\frac{m}{k}}$', '$T = 2\\pi \\sqrt{\\frac{k}{m}}$', '$T = \\frac{1}{2\\pi} \\sqrt{\\frac{m}{k}}$', '$T = 2\\pi \\sqrt{\\frac{l}{g}}$'], correctIndex: 0, answer: 'Chu kỳ dao động của con lắc lò xo là $T = 2\\pi\\sqrt{\\frac{m}{k}}$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_s3', noteId: 'shm_01', type: 'TrueFalse', question: 'Khi vật dao động điều hòa qua vị trí cân bằng, gia tốc của vật đạt giá trị cực đại.', correctValue: false, answer: 'Sai. Tại vị trí cân bằng $x = 0$ nên gia tốc $a = -\\omega^2 x = 0$. Gia tốc cực đại ở vị trí biên.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_s4', noteId: 'shm_01', type: 'Basic', question: 'Viết công thức tính cơ năng toàn phần của con lắc lò xo theo biên độ $A$ và độ cứng $k$?', answer: '$W = \\frac{1}{2} k A^2$ (cơ năng tỉ lệ thuận với bình phương biên độ dao động).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_s5', noteId: 'shm_01', type: 'Quiz', question: 'Khi con lắc đơn có chiều dài dây treo tăng lên gấp 4 lần thì chu kỳ dao động sẽ:', options: ['Tăng 2 lần', 'Giảm 2 lần', 'Tăng 4 lần', 'Không đổi'], correctIndex: 0, answer: 'Vì $T = 2\\pi\\sqrt{l/g}$, chu kỳ $T$ tỉ lệ với $\\sqrt{l}$. Khi $l$ tăng 4 lần thì $T$ tăng $\\sqrt{4} = 2$ lần.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },

    // --- 3. Nhiệt học (thermo_01) ---
    { id: 'f_t1', noteId: 'thermo_01', type: 'Quiz', question: 'Trong phương trình trạng thái khí lý tưởng $pV = nRT$, nhiệt độ $T$ bắt buộc đo theo thang nào?', options: ['Celsius ($^oC$)', 'Fahrenheit ($^oF$)', 'Kelvin ($K$)', 'Rankine'], correctIndex: 2, answer: 'Nhiệt động lực học sử dụng nhiệt giai tuyệt đối Kelvin ($T = t(^oC) + 273.15$).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_t2', noteId: 'thermo_01', type: 'Basic', question: 'Giá trị của hằng số khí lý tưởng $R$ trong hệ SI là bao nhiêu?', answer: '$R \\approx 8.314\\text{ J/(mol}\\cdot\\text{K)}$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_t3', noteId: 'thermo_01', type: 'Quiz', question: 'Trong quá trình đẳng nhiệt (nhiệt độ $T = \\text{const}$), áp suất $p$ và thể tích $V$ liên hệ:', options: ['Tỷ lệ thuận ($p/V = \\text{const}$)', 'Tỷ lệ nghịch ($p \\cdot V = \\text{const}$)', 'Tổng không đổi ($p + V = \\text{const}$)', 'Độc lập với nhau'], correctIndex: 1, answer: 'Theo định luật Boyle: Ở nhiệt độ không đổi, áp suất tỷ lệ nghịch với thể tích ($pV = \\text{const}$).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_t4', noteId: 'thermo_01', type: 'TrueFalse', question: 'Trong quá trình đẳng tích (thể tích $V = \\text{const}$), chất khí không sinh công cơ học ($A = 0$).', correctValue: true, answer: 'Đúng. Vì $A = -p\\Delta V = 0$ do thể tích không thay đổi $\\Delta V = 0$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_t5', noteId: 'thermo_01', type: 'Quiz', question: 'Nhiệt độ $0\\text{ K}$ (Độ không tuyệt đối) tương ứng với bao nhiêu độ C?', options: ['$-273.15^oC$', '$0^oC$', '$100^oC$', '$-459^oC$'], correctIndex: 0, answer: 'Độ không tuyệt đối là $0\\text{ K} = -273.15^oC$, tại đó động năng nhiệt phân tử đạt mức tối thiểu.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },

    // --- 4. Điện từ (elec_01) ---
    { id: 'f_e1', noteId: 'elec_01', type: 'Quiz', question: 'Nếu số vòng dây cuộn thứ cấp $N_2$ lớn hơn cuộn sơ cấp $N_1$ thì máy biến áp là:', options: ['Máy tăng áp', 'Máy hạ áp', 'Máy chỉnh lưu', 'Máy phát điện'], correctIndex: 0, answer: 'Vì $\\frac{U_2}{U_1} = \\frac{N_2}{N_1}$, khi $N_2 > N_1$ thì điện áp ra lớn hơn điện áp vào $U_2 > U_1$ (máy tăng áp).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_e2', noteId: 'elec_01', type: 'Quiz', question: 'Theo định luật Lenz, dòng điện cảm ứng xuất hiện trong mạch kín có chiều sao cho:', options: ['Cùng chiều dòng điện ban đầu', 'Từ trường do nó sinh ra chống lại nguyên nhân sinh ra nó', 'Làm tăng từ thông cực đại', 'Luôn theo chiều kim đồng hồ'], correctIndex: 1, answer: 'Định luật Lenz phát biểu: Dòng điện cảm ứng luôn tạo ra từ trường chống lại sự biến thiên của từ thông ban đầu.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_e3', noteId: 'elec_01', type: 'Basic', question: 'Biểu thức tính suất điện động cảm ứng theo định luật Faraday?', answer: '$e_{cu} = -\\frac{d\\Phi}{dt} = -N \\frac{\\Delta \\Phi}{\\Delta t}$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_e4', noteId: 'elec_01', type: 'TrueFalse', question: 'Máy biến áp có thể biến đổi cả điện áp của dòng điện một chiều (DC) không đổi.', correctValue: false, answer: 'Sai. Máy biến áp hoạt động dựa trên hiện tượng cảm ứng điện từ nên chỉ hoạt động với dòng điện xoay chiều (AC) có từ thông biến thiên theo thời gian.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_e5', noteId: 'elec_01', type: 'Quiz', question: 'Đơn vị của từ thông $\\Phi$ trong hệ SI là gì?', options: ['Weber (Wb)', 'Volt (V)', 'Tesla (T)', 'Henry (H)'], correctIndex: 0, answer: 'Từ thông $\\Phi$ có đơn vị là Weber ($1\\text{ Wb} = 1\\text{ T}\\cdot\\text{m}^2$).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },

    // --- 5. Sóng cơ (wave_01) ---
    { id: 'f_w1', noteId: 'wave_01', type: 'Quiz', question: 'Khoảng cách giữa hai nút sóng hoặc hai bụng sóng liên tiếp trên sợi dây có sóng dừng là:', options: ['$\\lambda / 2$', '$\\lambda$', '$\\lambda / 4$', '$2\\lambda$'], correctIndex: 0, answer: 'Trong sóng dừng, khoảng cách giữa 2 nút liên tiếp (hoặc 2 bụng liên tiếp) bằng một nửa bước sóng ($\\lambda / 2$).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_w2', noteId: 'wave_01', type: 'Quiz', question: 'Trên sợi dây dài $l$ hai đầu cố định có sóng dừng với $k$ bụng sóng, bước sóng $\\lambda$ tính bằng:', options: ['$\\lambda = \\frac{2l}{k}$', '$\\lambda = \\frac{l}{2k}$', '$\\lambda = \\frac{k}{2l}$', '$\\lambda = k \\cdot l$'], correctIndex: 0, answer: 'Vì $l = k\\frac{\\lambda}{2} \\implies \\lambda = \\frac{2l}{k}$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_w3', noteId: 'wave_01', type: 'TrueFalse', question: 'Sóng âm có thể truyền được trong môi trường chân không.', correctValue: false, answer: 'Sai. Sóng âm là sóng cơ học nên bắt buộc cần môi trường vật chất (rắn, lỏng, khí) để lan truyền, không truyền được trong chân không.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_w4', noteId: 'wave_01', type: 'Basic', question: 'Mối liên hệ giữa tốc độ truyền sóng $v$, bước sóng $\\lambda$, chu kỳ $T$ và tần số $f$?', answer: '$\\lambda = v \\cdot T = \\frac{v}{f} \\iff v = \\lambda \\cdot f$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_w5', noteId: 'wave_01', type: 'Quiz', question: 'Âm thanh mà tai người bình thường có thể nghe được nằm trong dải tần số nào?', options: ['$16\\text{ Hz} \\dots 20,000\\text{ Hz}$', '$0\\text{ Hz} \\dots 16\\text{ Hz}$', '$20,000\\text{ Hz} \\dots 100,000\\text{ Hz}$', 'Mọi tần số'], correctIndex: 0, answer: 'Dải âm nghe được của con người từ $16\\text{ Hz}$ (hạ âm) đến $20\\text{ kHz}$ (siêu âm).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },

    // --- 6. Quang học (optics_01) ---
    { id: 'f_o1', noteId: 'optics_01', type: 'Quiz', question: 'Điều kiện cần và đủ để xảy ra hiện tượng phản xạ toàn phần là gì?', options: ['Ánh sáng đi từ môi trường chiết quang kém sang hơn', 'Ánh sáng truyền từ môi trường có $n_1 > n_2$ và góc tới $i \\ge i_{gh}$', 'Góc tới $i = 0^o$', 'Chiết suất hai môi trường bằng nhau'], correctIndex: 1, answer: 'Điều kiện: 1) $n_1 > n_2$; 2) $i \\ge i_{gh}$ với $\\sin(i_{gh}) = \\frac{n_2}{n_1}$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_o2', noteId: 'optics_01', type: 'Basic', question: 'Công thức tính khoảng vân trong thí nghiệm giao thoa ánh sáng khe Young?', answer: '$i = \\frac{\\lambda D}{a}$, trong đó $\\lambda$ là bước sóng, $D$ là khoảng cách từ 2 khe đến màn, $a$ là khoảng cách giữa 2 khe.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_o3', noteId: 'optics_01', type: 'Quiz', question: 'Trong giao thoa khe Young, nếu khoảng cách từ màn đến hai khe $D$ tăng gấp đôi thì khoảng vân $i$ sẽ:', options: ['Giảm 2 lần', 'Tăng 2 lần', 'Không đổi', 'Tăng 4 lần'], correctIndex: 1, answer: 'Vì $i = \\frac{\\lambda D}{a}$, $i$ tỷ lệ thuận với $D$ nên $D$ tăng gấp đôi thì $i$ tăng gấp đôi.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_o4', noteId: 'optics_01', type: 'TrueFalse', question: 'Chiết suất tuyệt đối của mọi môi trường trong suốt luôn lớn hơn hoặc bằng 1.', correctValue: true, answer: 'Đúng. Chiết suất chân không $n = 1$, các môi trường thực tế đều có $n > 1$ (ví dụ nước $n \\approx 1.33$, thủy tinh $n \\approx 1.5$).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_o5', noteId: 'optics_01', type: 'Quiz', question: 'Hiện tượng cầu vồng sau cơn mưa là kết quả của hiện tượng quang học nào?', options: ['Giao thoa ánh sáng', 'Tán sắc và phản xạ toàn phần của ánh sáng qua giọt nước mưa', 'Nhiễu xạ ánh sáng', 'Quang điện ngoài'], correctIndex: 1, answer: 'Cầu vồng hình thành do ánh sáng Mặt Trời bị khúc xạ, phản xạ toàn phần và tán sắc qua các giọt nước mưa li ti.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },

    // --- 7. Hạt nhân (nuclear_01) ---
    { id: 'f_n1', noteId: 'nuclear_01', type: 'Quiz', question: 'Trong hệ thức tương đối tính Einstein $E = mc^2$, hằng số $c$ biểu thị đại lượng nào?', options: ['Vận tốc âm thanh', 'Tốc độ ánh sáng trong chân không ($c \\approx 3 \\cdot 10^8\\text{ m/s}$)', 'Hằng số Planck', 'Khối lượng electron'], correctIndex: 1, answer: '$c$ là tốc độ ánh sáng trong chân không ($c \\approx 299,792,458\\text{ m/s}$).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_n2', noteId: 'nuclear_01', type: 'Basic', question: 'Đại lượng nào đặc trưng cho mức độ bền vững của một hạt nhân nguyên tử?', answer: 'Năng lượng liên kết riêng $\\varepsilon = \\frac{W_{lk}}{A}$ (năng lượng liên kết tính trên một nuclôn).', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_n3', noteId: 'nuclear_01', type: 'Quiz', question: 'Hạt nhân nào sau đây có năng lượng liên kết riêng lớn nhất và bền vững nhất?', options: ['Uranium-235 ($^{235}U$)', 'Sắt-56 ($^{56}Fe$)', 'Hydro-1 ($^{1}H$)', 'Liti-7 ($^{7}Li$)'], correctIndex: 1, answer: 'Hạt nhân có số khối trung bình xung quanh $^{56}Fe$ (khoảng $A = 50 \\dots 70$) có năng lượng liên kết riêng cao nhất ($\\approx 8.8\\text{ MeV/nuclon}$) và bền vững nhất.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_n4', noteId: 'nuclear_01', type: 'TrueFalse', question: 'Trong phản ứng nhiệt hạch (tổng hợp hạt nhân), tổng khối lượng các hạt trước phản ứng lớn hơn tổng khối lượng các hạt sau phản ứng.', correctValue: true, answer: 'Đúng. Khối lượng bị hụt $\\Delta M > 0$ chuyển hóa thành năng lượng tỏa ra khổng lồ theo $E = \\Delta M \\cdot c^2$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' },
    { id: 'f_n5', noteId: 'nuclear_01', type: 'Quiz', question: 'Đơn vị đo khối lượng nguyên tử $u$ (amu) xấp xỉ bằng bao nhiêu MeV/$c^2$?', options: ['$931.5\\text{ MeV/}c^2$', '$511\\text{ MeV/}c^2$', '$1000\\text{ MeV/}c^2$', '$1.66 \\cdot 10^{-27}\\text{ MeV/}c^2$'], correctIndex: 0, answer: '$1\\text{ u} \\approx 931.5\\text{ MeV/}c^2 \\approx 1.66055 \\cdot 10^{-27}\\text{ kg}$.', nextReview: Date.now(), interval: 1, easeFactor: 2.5, repetition: 0, streak: 0, status: 'new' }
];
