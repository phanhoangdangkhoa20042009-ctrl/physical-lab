# BẢN THUYẾT MINH CHI TIẾT SẢN PHẨM DỰ THI
## ĐỀ TÀI: PHYSICAL LAB - PHÒNG THÍ NGHIỆM VẬT LÝ ẢO TƯƠNG TÁC 3D TÍCH HỢP GIA SƯ ẢO AI VÀ HỆ THỐNG PKM KẾT NỐI TRI THỨC

---

### 5. Ý TƯỞNG THỰC HIỆN ĐỀ TÀI

Xuất phát từ hoạt động trải nghiệm thực tế tại Ngày hội STEM (Science, Technology, Engineering, and Mathematics) của nhà trường, em đã nhận thấy niềm đam mê khám phá khoa học cực kỳ lớn của các bạn học sinh đối với các mô hình trực quan. Tuy nhiên, trong chương trình học chính khóa, việc tiếp thu môn Vật lý vẫn còn gặp nhiều rào cản do tính chất trừu tượng của các công thức và định luật. Từ đó, em đã ấp ủ ý tưởng xây dựng **"Physical Lab"** – một phòng thí nghiệm Vật lý ảo đa chiều (hỗ trợ cả môi trường tương tác 2D và 3D), tích hợp Trí tuệ Nhân tạo (AI) hỗ trợ cá nhân hóa học tập, giúp học sinh chủ động trải nghiệm, quan sát và thấu hiểu thế giới Vật lý một cách trực quan sinh động nhất.

#### *Thông tin về các mô hình, sản phẩm tương tự đã có trên thị trường:*
Hiện nay, trên thế giới và tại Việt Nam đã có một số công cụ hỗ trợ mô phỏng thí nghiệm học tập:
1. **PhET Interactive Simulations (Đại học Colorado Boulder):** Đây là trang web mô phỏng thí nghiệm rất lâu đời và phổ biến nhất hiện nay.
2. **Các phần mềm mô phỏng thương mại (như Crocodile Physics):** Phần mềm cài đặt trên máy tính hỗ trợ thiết kế mạch điện và các thí nghiệm cơ học.
3. **Các video thí nghiệm thực tế trên Youtube hoặc các phần mềm trình chiếu tĩnh:** Được sử dụng làm tư liệu tham khảo trong các bài giảng điện tử.

#### *Hạn chế, thiếu sót của các sản phẩm hiện tại:*
Qua nghiên cứu và trải nghiệm thực tế, em nhận thấy các giải pháp trên còn tồn tại nhiều điểm hạn chế lớn như sau:
* **Đối với PhET:** Mặc dù rất đồ sộ nhưng PhET được phát triển từ lâu, đa số các mô phỏng chạy trên nền tảng 2D phẳng đơn giản, giao diện chưa bắt mắt và chưa theo kịp xu hướng đồ họa hiện đại. Một số thuật toán mô phỏng chuyển động chưa đạt độ chính xác cao đối với các hệ phi tuyến phức tạp. Đặc biệt, PhET hoàn toàn thiếu sự tương tác thông minh, không có hệ thống hướng dẫn hay phản hồi số liệu thời gian thực (telemetry) chi tiết cho học sinh mà chỉ đơn thuần là các mô hình tĩnh để thay đổi tham số.
* **Đối với các phần mềm thương mại đắt tiền:** Các phần mềm này thường yêu cầu bản quyền với giá thành rất cao, khó cài đặt và đòi hỏi cấu hình máy tính mạnh. Điều này tạo ra rào cản tiếp cận cực kỳ lớn đối với phần lớn học sinh phổ thông, đặc biệt là các bạn học sinh ở vùng cao, vùng sâu vùng xa, nơi điều kiện cơ sở vật chất còn nhiều thiếu thốn.
* **Hạn chế tại phòng thí nghiệm trường học:** Hầu hết các trường THPT hiện nay đều gặp khó khăn về thiết bị thí nghiệm: dụng cụ bị hỏng hóc theo thời gian, thiếu thốn số lượng khiến học sinh ít khi được trực tiếp cầm nắm, thực hành mà chủ yếu chỉ được xem giáo viên làm mẫu một lần. Có những thí nghiệm phản trực quan hoặc diễn ra quá nhanh (như va chạm đàn hồi) hoặc nguy hiểm (như thí nghiệm đoản mạch điện, nhiệt động lực học áp suất cao) hoàn toàn không thể thực hiện trực tiếp trong lớp học.
* **Nguy cơ mất an toàn khi tự thực hành tại nhà:** Khi học sinh muốn tự mình tìm hiểu và làm thí nghiệm tại nhà, nếu thiếu sự giám sát chặt chẽ của giáo viên sẽ dễ dẫn đến nguy cơ mất an toàn (chập cháy điện, vỡ dụng cụ thủy tinh, cháy nổ nhiệt).
* **Thiếu sự liên kết tri thức:** Học sinh sau khi làm thí nghiệm xong thường không hệ thống hóa được kiến thức đã học với lý thuyết trong sách giáo khoa, dẫn đến việc học thực hành bị tách rời khỏi lý thuyết kiểm tra.

Từ những lý do trên, em đã quyết định xây dựng giải pháp **Physical Lab** – một nền tảng phòng thí nghiệm ảo tương tác 2D và 3D chạy trực tiếp trên trình duyệt web (không cần cài đặt), hoàn toàn miễn phí, tích hợp Trí tuệ Nhân tạo làm gia sư đồng hành và hệ thống quản lý tri thức cá nhân (Second Brain) nhằm mang lại những tiết học sinh động, thú vị, xóa bỏ sự nhàm chán của những giờ học lý thuyết suông.

---

### 6. TÍNH MỚI, TÍNH SÁNG TẠO

Sản phẩm **Physical Lab** mang lại những cải tiến vượt bậc và những điểm mới sáng tạo mang tính đột phá so với các công cụ thí nghiệm ảo truyền thống:

1. **Không gian tương tác 3D chân thực bằng WebGL:**
   * Thay vì các hình ảnh 2D phẳng, sản phẩm ứng dụng công nghệ đồ họa 3D hiện đại (React Three Fiber và Three.js) kết hợp với công cụ vật lý thời gian thực (Rapier Physics). Học sinh có thể tự do xoay camera, thu phóng, thay đổi góc nhìn để quan sát cấu tạo chi tiết của thiết bị (ví dụ: ngắm đường sức từ 3D bao quanh nam châm cảm ứng, nhìn đa chiều chuyển động hỗn loạn của hạt khí lý tưởng trong bình piston).
2. **Gia sư ảo AI tích hợp trực tiếp (AI Virtual Tutor):**
   * Đây là điểm sáng tạo độc đáo nhất. Hệ thống tích hợp Trí tuệ nhân tạo (Gemini AI) hoạt động như một giáo viên phụ tá ảo. AI có khả năng tự động đọc và phân tích trạng thái thời gian thực của phòng thí nghiệm (ví dụ: các thông số điện áp hiện thời, nhiệt độ bình khí, hay chiều dài dây con lắc). Từ đó, AI đưa ra các câu hỏi gợi mở, giải thích cặn kẽ hiện tượng vật lý dựa trên các số liệu thực tế mà học sinh vừa thiết lập, giúp cá nhân hóa quá trình học tập.
3. **Hệ thống kết nối tri thức thông minh (Second Brain & Roadmap):**
   * Sản phẩm xây dựng một "Bộ não thứ hai" (Second Brain) tích hợp bản đồ học tập (Roadmap) và sơ đồ tư duy (Knowledge Graph). Học sinh vừa có thể thực hành thí nghiệm, vừa ghi chép kiến thức, hệ thống hóa các định luật và công thức vật lý ngay trên cùng một giao diện. Các khái niệm lý thuyết được liên kết trực tiếp đến phòng lab tương ứng để thực hành ngay lập tức.
4. **Hệ thống 12 phòng thí nghiệm dao động cơ học phong phú, chuyên sâu:**
   * Thay vì chỉ dừng lại ở mô hình con lắc đơn cơ bản, hệ thống cung cấp **12 chế độ mô phỏng dao động cơ học** từ SGK đến đại học: Con lắc đơn, Con lắc kép (Lagrangian Chaos), Con lắc lò xo thẳng đứng, Con lắc lò xo nằm ngang, Hệ con lắc liên kết song song, Con lắc vật lý (thanh đồng chất), Con lắc nón (quay tròn 3D), Con lắc xoắn (mô-men hồi phục dây xoắn), Con lắc tắt dần trong chất lưu (không khí/nước/dầu), Con lắc thang máy gia tốc (trọng lực biểu kiến), Con lắc Blackburn (vẽ hình Lissajous), và Con lắc từ tính hỗn loạn.
5. **Vẽ các vectơ lực và đại lượng động học thời gian thực:**
   * Hệ thống hiển thị các mũi tên vectơ chuyển động và lực kèm nhãn động học trực tiếp tại tâm quả nặng: Trọng lực ($\vec{F}_g$), Lực căng dây ($\vec{T}$), Lực đàn hồi lò xo ($\vec{F}_{đh}$), Vận tốc chuyển động ($\vec{v}$), và Lực cản môi trường ($\vec{F}_d$), giúp học sinh phân tích sơ đồ phân tích lực trực quan.
6. **Hệ thống 4 đồ thị Oxy đồng bộ và co giãn kích thước linh hoạt:**
   * Tích hợp 4 loại đồ thị Oxy trực quan thời gian thực: Năng lượng theo thời gian ($E-t$), Lực theo thời gian ($F-t$), Li độ theo thời gian ($x-t$), và Không gian pha ($\theta-\omega$). Đồ thị có đầy đủ gốc tọa độ $O$, trục hướng mũi tên, chia vạch và nhãn đơn vị rõ ràng. Người dùng có thể tùy chỉnh co giãn kích thước đồ thị (từ 80% đến 180%) bằng thanh trượt trực tiếp trên Sidebar điều khiển.
7. **Độ chính xác toán lý cao và công nghệ đa luồng (Web Workers):**
   * Các mô phỏng động lực học cơ học sử dụng phương pháp tích phân số Runge-Kutta bậc 4 (RK4) để giải hệ phương trình vi phân (được kiểm định sai số dưới 5% so với lý thuyết). Đối với các thí nghiệm nặng về tính toán số như Bể sóng cơ học (Ripple Tank 3D), sản phẩm đã cô lập thuật toán tính truyền sóng sang một luồng xử lý riêng biệt dưới nền (Web Worker), giúp giữ vững tốc độ khung hình 60 FPS mượt mà.

---

### 7. MÔ TẢ CẤU TẠO MÔ HÌNH SẢN PHẨM

Vì đây là một sản phẩm phần mềm giáo dục số (Digital Educational Product), cấu tạo của sản phẩm được định hình bởi kiến trúc phần mềm và các công nghệ lập trình tiên tiến thay vì các vật liệu cơ lý thông thường.

#### *Các "nguyên vật liệu" phần mềm cấu thành hệ thống:*
Sản phẩm được phát triển dựa trên các thư viện và framework mã nguồn mở phổ biến nhất hiện nay, đảm bảo tính ổn định và khả năng tối ưu hóa chi phí:
* **Giao diện & Logic cốt lõi:** React 18 + TypeScript (giúp quản lý mã nguồn chặt chẽ, tối ưu luồng dữ liệu).
* **Đồ họa 3D và Vật lý:** `@react-three/fiber` (đưa Three.js vào React) + `@react-three/rapier` (tính toán va chạm, trọng lực thời gian thực).
* **Trí tuệ nhân tạo:** `@google/generative-ai` (Gemini API cung cấp mô hình ngôn ngữ lớn để trả lời và gợi ý học tập).
* **Quản lý trạng thái:** `Zustand` (lưu trữ và đồng bộ hóa tức thời dữ liệu thí nghiệm giữa UI điều khiển và khung cảnh 3D).
* **Giao diện người dùng (UI):** `TailwindCSS` kết hợp `framer-motion` cho các hiệu ứng chuyển động mượt mà, tạo cảm giác cao cấp (Premium UX).

#### *Bảng giá thành nguyên vật liệu phần mềm (Phát triển sản phẩm):*
Một trong những ưu điểm lớn của Physical Lab là giá thành phát triển cực kỳ tối giản, hoàn toàn khả thi cho việc triển khai đại trà:
| STT | Tên thành phần / Thư viện | Mục đích sử dụng | Đơn giá | Thành tiền |
|---|---|---|---|---|
| 1 | React 18, Vite, TypeScript | Framework và công cụ xây dựng | Miễn phí (Mã nguồn mở) | 0 VNĐ |
| 2 | Three.js & R3F | Kết xuất đồ họa 3D WebGL | Miễn phí (Mã nguồn mở) | 0 VNĐ |
| 3 | Rapier Physics Engine | Mô phỏng tương tác vật lý | Miễn phí (Mã nguồn mở) | 0 VNĐ |
| 4 | Gemini API (Google) | Trí tuệ nhân tạo hỗ trợ học sinh | Gói miễn phí cho giáo dục | 0 VNĐ |
| 5 | Vercel / Netlify | Máy chủ lưu trữ và triển khai web | Gói Starter (Miễn phí) | 0 VNĐ |
| **Tổng** | **Chi phí cấu thành sản phẩm** | | | **0 VNĐ** |

*Nhận xét: Với mức chi phí 0 VNĐ, sản phẩm có khả năng phân phối miễn phí hoàn toàn đến tay hàng triệu học sinh và giáo viên trên cả nước.*

#### *Cách "lắp ráp" và quy trình thiết lập hệ thống:*

Quy trình phát triển sản phẩm được chia thành **4 giai đoạn** khoa học, có sự kết nối chặt chẽ, đảm bảo tính chính xác về vật lý, hiệu năng vận hành và trải nghiệm học tập:

---

**• Giai đoạn 1: Thiết lập Kiến trúc Nền tảng (Core Engine & Clean Architecture)**

Đây là giai đoạn đặt nền móng cho toàn bộ hệ thống. Mọi quyết định kiến trúc trong bước này đều nhằm mục tiêu duy nhất: đảm bảo phần mềm có thể mở rộng liên tục mà không gây rò rỉ bộ nhớ (Memory Leak) hay suy giảm hiệu suất.

Tác giả đã xây dựng hook dọn dẹp bộ nhớ WebGL chuyên sâu (`useWebGLCleanup`), cho phép giải phóng hoàn toàn tài nguyên GPU (Geometries, Materials, Textures, Render Targets) mỗi khi học sinh chuyển đổi giữa các phòng thí nghiệm. Song song đó, kiến trúc quản lý trạng thái ứng dụng (State Management) được thiết lập theo mô hình kết hợp giữa thư viện Zustand và Ref-mutation, đảm bảo vòng lặp vật lý tốc độ cao (60 lần/giây) không kích hoạt việc vẽ lại toàn bộ giao diện không cần thiết — giải pháp kỹ thuật quan trọng giúp ổn định hiệu năng đồ họa. Kiến trúc hệ thống tuân theo mô hình phân lớp rõ ràng: Lớp Vật lý (Physics Engine) → Lớp Dữ liệu Chung (Shared State) → Lớp Hiển thị (Three.js Render), đảm bảo logic tính toán và đồ họa hoàn toàn độc lập với nhau.

---

**• Giai đoạn 2: Lập trình các Module Vật lý (14 phòng lab)**

Đây là giai đoạn cốt lõi của đề tài. Mỗi phòng thí nghiệm ảo được xây dựng xuất phát từ những quan sát thực tế tại lớp học và phòng thí nghiệm trường, từ đó xác định rõ **nguyên nhân hạn chế → giải pháp trên web → kết quả học sinh nhận được**:

* ***Cơ học (12 chế độ dao động):***
  * *Quan sát thực tế:* Trong giờ thực hành, học sinh thường chỉ được xem giáo viên làm mẫu thí nghiệm con lắc đơn một lần với duy nhất một chiều dài dây cố định. Các thí nghiệm nâng cao như con lắc kép hỗn loạn hay con lắc từ tính không thể thực hiện tại trường vì nguy hiểm và tốn kém.
  * *Giải pháp:* Xây dựng 12 mô hình dao động tương tác trên web, học sinh tự tay kéo thả vật, thay đổi chiều dài dây, khối lượng, lực cản môi trường bằng thanh trượt.
  * *Kết quả:* Học sinh tự mình "phá vỡ" quy luật bằng cách thử các giá trị cực đoan (dây dài 10 m, lực cản bằng 0...), quan sát trực tiếp sự thay đổi chu kỳ, biên độ và đồ thị năng lượng — điều không bao giờ thực hiện được trong phòng lab thật.

* ***Nhiệt học (10 quá trình nhiệt động lực học):***
  * *Quan sát thực tế:* Thí nghiệm chất khí trong chương trình hầu như chỉ dừng ở hình vẽ trong sách vì dụng cụ piston, bình áp suất tại trường thiếu hoặc hỏng. Học sinh không hình dung được tại sao nén khí lại nóng lên hay giãn nở lại lạnh đi.
  * *Giải pháp:* Xây dựng phòng thí nghiệm nhiệt học ảo với bình piston 3D, nơi từng phân tử khí chuyển động hiển thị trực quan. Học sinh kéo pittông để nén/giãn và thấy nhiệt độ, áp suất, thể tích thay đổi theo thời gian thực.
  * *Kết quả:* Học sinh tự phát hiện và kiểm chứng được các định luật Boyle, Gay-Lussac, Charles và chu trình Carnot ngay trên màn hình mà không cần bất kỳ dụng cụ nào, đảm bảo an toàn tuyệt đối.

* ***Quang học (Quang hình + 6 thí nghiệm giao thoa):***
  * *Quan sát thực tế:* Thí nghiệm giao thoa ánh sáng Young là thí nghiệm quan trọng nhất của Vật lý 12 nhưng hầu hết trường học không có bộ dụng cụ laser khe đôi. Khi giáo viên chiếu hình ảnh vân sáng/tối tĩnh trên màn chiếu, học sinh không hiểu tại sao thay đổi bước sóng ánh sáng lại làm thay đổi khoảng vân.
  * *Giải pháp:* Xây dựng 6 thí nghiệm giao thoa tương tác (Young, Newton, Michelson, Fresnel, Nêm không khí, Màng mỏng) kèm hệ thống vẽ đường tia sáng động. Học sinh kéo thanh trượt để thay đổi bước sóng và thấy ngay màu sắc ánh sáng cùng khoảng vân thay đổi theo.
  * *Kết quả:* Học sinh tự mình rút ra công thức $i = \lambda L/d$ từ quan sát, thay vì phải học thuộc lòng — đây là cách tiếp cận đúng tinh thần khoa học mà thí nghiệm thật không cho phép vì không thể thay đổi bước sóng dễ dàng.

* ***Điện học (Mạch điện Kirchhoff):***
  * *Quan sát thực tế:* Khi học sinh lắp mạch điện sai trong phòng thực hành, hậu quả là chập cháy điện trở, nổ tụ điện, thậm chí gây nguy hiểm. Vì vậy giáo viên thường không cho học sinh tự tay mắc mạch phức tạp mà chỉ quan sát. Học sinh không có cơ hội tìm hiểu điều gì xảy ra khi thay đổi giá trị điện trở trong mạch cầu Wheatstone hay mạch RLC.
  * *Giải pháp:* Xây dựng phòng thí nghiệm mạch điện ảo hoàn toàn an toàn, cho phép học sinh tự do thay đổi mọi linh kiện, kể cả cố tình tạo đoản mạch hay đảo cực nguồn mà không gây hậu quả gì.
  * *Kết quả:* Học sinh có thể thực hành không giới hạn số lần, đọc ngay giá trị điện áp và dòng điện tại từng nhánh mạch, từ đó tự kiểm chứng định luật Kirchhoff và hiểu sâu hơn bài học trước khi vào phòng thực hành thật.


---

**• Giai đoạn 3: Tích hợp Trí tuệ Nhân tạo & Hệ thống PKM**

Giai đoạn này biến Physical Lab từ một phần mềm mô phỏng đơn thuần thành một **người gia sư ảo thông minh**:

Hệ thống kết nối trực tiếp với API Gemini (Google) thông qua lớp dịch vụ `geminiService.ts`, hỗ trợ đa mô hình (`gemini-2.5-flash`, `gemini-2.5-pro`) với cơ chế tự động chuyển đổi (failover) khi một mô hình gặp sự cố. Toàn bộ ngữ cảnh phòng thí nghiệm (các thông số đang thiết lập: chiều dài dây con lắc, điện áp nguồn, chiết suất vật liệu...) được tự động đưa vào prompt ngữ cảnh (Context-Aware Prompt), giúp AI hiểu đúng tình huống cụ thể của học sinh thay vì đưa ra câu trả lời chung chung. System prompt được hiệu chỉnh để AI đóng vai một giáo sư Vật lý ôn hòa, khuyến khích tư duy phản biện thay vì đưa ra đáp án trực tiếp. Hệ thống quản lý hạn mức sử dụng miễn phí (`QuotaManager`) đảm bảo học sinh có thể dùng 100 câu hỏi/ngày mà không cần trả phí. Phần backend được triển khai trên Railway Cloud (Node.js) với Firebase Functions làm trung gian bảo mật API Key, đảm bảo key không bị lộ ra phía người dùng.

Đồng thời, hệ thống **Second Brain (PKM — Personal Knowledge Management)** được xây dựng với cơ sở dữ liệu ghi chú liên kết. Học sinh có thể ghi chép kiến thức ngay trong phòng thí nghiệm, tạo liên kết giữa các định luật vật lý và thí nghiệm tương ứng, xem lại lịch sử các thí nghiệm đã thực hiện và xuất báo cáo thực hành dưới dạng CSV.

---

**• Giai đoạn 4: Kiểm thử Chất lượng Toàn diện (5-Tier Verification)**

Mọi tính năng đều trải qua quy trình kiểm thử chất lượng 5 tầng nghiêm ngặt trước khi được chấp nhận đưa vào hệ thống:

* **Tầng 1 — Kiểm tra tĩnh (Static Analysis):** Quét toàn bộ mã nguồn bằng ESLint với ruleset nghiêm ngặt (`max-warnings: 0`), phát hiện và loại bỏ triệt để các lỗi tiềm ẩn ngay từ giai đoạn viết code.
* **Tầng 2 — Biên dịch kiểu dữ liệu (Type Check):** Chạy `tsc --noEmit` với chế độ TypeScript Strict Mode, đảm bảo 0 lỗi kiểu dữ liệu trong toàn bộ hơn 50.000 dòng mã nguồn.
* **Tầng 3 — Kiểm thử tích hợp (Runtime Testing):** Chạy tự động hóa E2E (End-to-End) qua toàn bộ 14 phòng thí nghiệm, mô phỏng thao tác của người dùng thực (click, kéo thả thanh trượt, bật/tắt công tắc) để phát hiện lỗi giao diện và lỗi tương tác.
* **Tầng 4 — Kiểm tra hiệu năng (Performance Profiling):** Đo FPS (Frames Per Second) trên phần cứng thấp (máy tính có GPU tích hợp) và trình duyệt di động. Mục tiêu: đạt **45–60 FPS ổn định** trên mọi thiết bị phổ thông. Hệ thống tự động điều chỉnh chất lượng đồ họa (Capability Tier) dựa trên FPS đo được trong 3 giây đầu.
* **Tầng 5 — Kiểm định vật lý (Physics Accuracy Audit):** Đối chiếu kết quả tính toán của từng phòng thí nghiệm với giá trị lý thuyết trong Sách Giáo Khoa Vật lý Việt Nam (lớp 10, 11, 12). Ví dụ: Con lắc đơn $L = 1\text{m}$ → chu kỳ lý thuyết $T = 2\pi\sqrt{L/g} = 2{,}007\text{s}$ → mô phỏng đạt $2{,}005\text{s}$ (sai số $< 0{,}1\%$). Tiêu chuẩn chấp nhận: **sai số vật lý lý tưởng dưới 5%** trên toàn bộ các phòng thí nghiệm.

**Thời gian thực hiện đề tài:** Tác giả mất khoảng **12 tuần** để nghiên cứu tài liệu sách giáo khoa, lên ý tưởng thiết kế UI/UX, lập trình mã nguồn, tối ưu hóa công thức toán lý và tiến hành thử nghiệm lớp học thực tế.

---

### 8. NGUYÊN TẮC HOẠT ĐỘNG, VẬN HÀNH

#### *Nguyên tắc vận hành dành cho người dùng:*
1. **Trực quan hóa qua thao tác trực tiếp:** Người dùng truy cập trang web, chọn phòng lab mong muốn từ bảng điều khiển. Học sinh có thể trực tiếp kéo thả các vật thể (quá bóng va chạm, quả nặng con lắc, thấu kính hội tụ) hoặc nối dây thiết lập mạch điện trên màn hình tương tác.
2. **Điều khiển tham số linh hoạt:** Hệ thống cung cấp các thanh trượt (slider) và hộp nhập số để người dùng thay đổi tức thời các biến số vật lý (khối lượng, chiều dài dây, điện dung tụ điện, chiết suất môi trường...).
3. **Telemetry & Đồ thị trực thời:** Các chỉ số vật lý ẩn (như thế năng, động năng, cường độ dòng điện, áp suất bình khí) được hiển thị dạng số liên tục và vẽ trực tiếp lên đồ thị động theo thời gian thực.
4. **Tương tác với AI Gia Sư:** Học sinh chỉ cần nhấp chọn biểu tượng AI trợ giúp, đặt câu hỏi về hiện tượng đang quan sát, AI sẽ dựa trên các thông số thực tế của phòng lab để giải thích bài học ngay lập tức.

#### *Nguyên lý hoạt động khoa học bên trong phần mềm (12 mô hình dao động):*
* **1. Con lắc đơn (Simple Pendulum):** Mô phỏng phương trình động lực học dao động góc phi tuyến bằng RK4:
  $$\frac{d^2\theta}{dt^2} = -\frac{g}{L}\sin\theta - \frac{b}{m}\dot{\theta}$$
* **2. Con lắc kép (Double Pendulum):** Giải hệ phương trình vi phân Euler-Lagrange hỗn loạn cho 2 góc lệch $\theta_1, \theta_2$.
* **3. Con lắc lò xo dọc (Vertical Spring):** Dao động điều hòa dọc trục chịu tác dụng trọng lực và lực đàn hồi lò xo:
  $$m\ddot{y} = -k y - b \dot{y}$$
* **4. Con lắc lò xo nằm ngang (Horizontal Spring):** Vật nặng trượt trên mặt phẳng nằm ngang nối với lò xo gắn tường:
  $$m\ddot{x} = -k x - b \dot{x}$$
* **5. Con lắc liên kết (Coupled Pendulum):** Hai con lắc đơn nối song song qua lò xo ngang, xuất hiện sự truyền năng lượng tuần hoàn giữa 2 vật.
* **6. Con lắc vật lý (Physical Pendulum):** Mô phỏng thanh mảnh đồng chất có mô-men quán tính đối với trục quay đi qua đầu thanh $I = \frac{1}{3} m L^2$:
  $$\theta'' = -\frac{1.5 g}{L}\sin\theta - \frac{3b}{m}\dot{\theta}$$
* **7. Con lắc nón (Conical Pendulum):** Vật nặng chuyển động tròn đều trong mặt phẳng nằm ngang, chịu lực quán tính ly tâm đẩy ra xa trục quay thẳng đứng:
  $$\ddot{\theta} = \omega_{spin}^2 \sin\theta \cos\theta - \frac{g}{L}\sin\theta - b \dot{\theta}$$
* **8. Con lắc xoắn (Torsional Pendulum):** Đĩa tròn nằm ngang xoay quanh sợi dây thép có mô-men xoắn đàn hồi khôi phục $M = -k\theta$ (với mô-men quán tính đĩa $I = \frac{1}{2} m R^2$).
* **9. Con lắc tắt dần (Damped Pendulum):** Đánh giá mức độ tiêu hao cơ năng trong các chất lưu khác nhau (Không khí, Nước, Dầu máy) thông qua hệ số cản nhớt.
* **10. Con lắc thang máy (Elevator Pendulum):** Khi thang máy chuyển động nhanh/chậm dần đều thẳng đứng với gia tốc $a_{elev}$, con lắc dao động với gia tốc trọng trường biểu kiến hiệu dụng $g_{eff} = g + a_{elev}$.
* **11. Con lắc Blackburn (Blackburn Pendulum):** Điểm treo dây chữ Y làm cho chu kỳ dao động theo hai phương vuông góc khác nhau ($T_x = 2\pi\sqrt{L_x/g}$ và $T_y = 2\pi\sqrt{L_y/g}$), tạo ra quỹ đạo Lissajous nghệ thuật.
* **12. Con lắc từ tính hỗn loạn (Magnetic Pendulum):** Quả nặng sắt chịu lực hút Coulomb phi tuyến từ 3 cực từ đặt ở dưới mặt đế theo tam giác đều:
  $$\mathbf{F}_{mag} = \sum_{i=1}^3 \frac{C_{mag} \cdot (\mathbf{R}_i - \mathbf{r})}{(|\mathbf{R}_i - \mathbf{r}|^2 + d^2)^{1.5}}$$

---

### 9. KHẢ NĂNG ÁP DỤNG CỦA SẢN PHẨM

#### *Khả năng áp dụng vào thực tế:*
Sản phẩm **Physical Lab** có tính khả thi cực kỳ cao và đã bước đầu được ứng dụng thử nghiệm thực tế:
* **Địa điểm thử nghiệm:** Tại phòng học STEM và các tiết học Vật lý chính khóa lớp 10, 11, 12 của nhà trường.
* **Thời gian thử nghiệm:** Trong giai đoạn học kỳ II năm học 2025 - 2026.
* **Hình thức triển khai:** Giáo viên sử dụng màn hình máy chiếu để trình diễn các thí nghiệm trực quan trong lúc giảng bài lý thuyết; học sinh sử dụng máy tính cá nhân hoặc điện thoại thông minh quét mã QR truy cập trang web để tự mình thực hành và thảo luận nhóm.

#### *Kết quả giải quyết các vấn đề thực tiễn của sản phẩm:*
1. **Trong học tập:** 
   * Giúp học sinh nắm vững các khái niệm trừu tượng như "pha dao động", "thế năng tĩnh điện", "sự khúc xạ ánh sáng". Học sinh không còn phải học thuộc lòng máy móc các công thức mà được trực tiếp nhìn thấy sự thay đổi số liệu tương ứng trên đồ thị.
   * Xóa tan sự buồn ngủ và nhàm chán trong giờ học Vật lý nhờ trải nghiệm tương tác game hóa sinh động.
2. **Trong giảng dạy của giáo viên:**
   * Cung cấp một công cụ trực quan hóa bài giảng mạnh mẽ, giáo viên không cần mất nhiều thời gian chuẩn bị dụng cụ thí nghiệm vật lý cồng kềnh mà vẫn có thể minh họa sinh động bài học chỉ bằng vài cú click chuột.
   * Dễ dàng thực hiện các thí nghiệm giới hạn biên (như cho khối lượng con lắc tăng lên hàng tấn, hoặc điện áp mạch điện lên hàng ngàn vôn) điều mà phòng thí nghiệm trường học không bao giờ làm được.
3. **Tiết kiệm tài chính và đảm bảo an toàn tuyệt đối:**
   * Khắc phục triệt để tình trạng thiếu dụng cụ thực hành tại các vùng khó khăn nhờ giải pháp truy cập trực tuyến miễn phí.
   * Loại bỏ hoàn toàn nguy cơ cháy nổ chập điện hay đổ vỡ hóa chất khi học sinh tự thực hành tại nhà, tạo môi trường học tập an toàn 100%.

---

### 10. PHỤ LỤC

#### **Danh sách hình ảnh minh họa giao diện sản phẩm:**

1. **Hình 1:** Giao diện **Thí nghiệm dao động cơ học nâng cao** (con lắc nón). Vẽ quỹ đạo xoay tròn 3D và các vectơ lực (trọng lực, lực căng dây, lực cản) kèm nhãn lực thời gian thực.
2. **Hình 2:** Đồ thị **Năng lượng & Lực theo thời gian Oxy**. Trực quan hóa các đường cong Động năng, Thế năng, Nhiệt năng, Cơ năng toàn phần và các lực tác dụng (Hồi phục, Cản, Căng dây) dạng Oxy.
3. **Hình 3:** Mô phỏng **Con lắc Blackburn**. Quỹ đạo Lissajous hình thành sắc nét khi quả nặng dao động với hai chu kỳ riêng biệt trên phương $X$ và $Y$.
4. **Hình 4:** Quỹ đạo hỗn loạn phi tuyến của **Con lắc từ tính**. Quả nặng bị hút lệch ngẫu nhiên qua lại giữa 3 cực nam châm dưới mặt đế.
5. **Hình 5:** Hộp thoại **Gia sư ảo AI hỗ trợ học tập**. Khung chat thông minh kết nối API Gemini, phân tích thông số thực của phòng thí nghiệm để giải đáp cặn kẽ thắc mắc của học sinh.

#### **Bảng so sánh tính năng giữa Physical Lab và các công cụ khác:**

| Tiêu chí so sánh | Thí nghiệm truyền thống tại trường | PhET Interactive Simulations | Physical Lab (Sản phẩm dự thi) |
|---|---|---|---|
| **Độ phong phú thí nghiệm**| 1-2 bộ thực hành cơ bản | 2-3 mô phỏng đơn | **12 chế độ dao động toàn diện** |
| **Hệ thống phân tích vectơ lực** | Không có hoặc vẽ tĩnh trên bảng | Chỉ vẽ vận tốc/gia tốc cơ bản | **Vẽ 5 vectơ lực thực tế kèm nhãn động** |
| **Hệ thống đồ thị Oxy** | Học sinh tự tính toán vẽ tay | Vẽ chung dạng sóng đơn | **4 đồ thị Oxy đồng bộ (Năng lượng, Lực, Li độ, Pha) + Co giãn kích thước** |
| **Gia sư AI hỗ trợ học tập**| Không có | Không hỗ trợ | **Tích hợp AI Virtual Tutor cá nhân hóa** |
| **Sơ đồ tư duy học tập (PKM)**| Không có | Không hỗ trợ | **Hệ thống Second Brain & Roadmap liên kết** |
| **Giá thành tiếp cận** | Tốn kém chi phí mua sắm dụng cụ | Miễn phí | **Miễn phí hoàn toàn (0 VNĐ thiết lập)** |
| **Độ an toàn** | Có nguy cơ chập cháy, rơi vỡ | An toàn tuyệt đối | **An toàn tuyệt đối 100%** |

---
***Hướng dẫn định dạng khi in báo cáo thuyết minh đề tài:***
*Để tuân thủ đúng quy cách của Ban tổ chức, tác giả vui lòng sao chép nội dung này sang Microsoft Word và thiết lập các thông số sau:*
* *Font chữ: Times New Roman, Cỡ chữ (Size): 13 hoặc 14.*
* *Giãn dòng (Line spacing): Single, Giãn đoạn (Paragraph spacing): 6pt (Before/After).*
* *Căn lề trang (Margins): Trên (Top) 2cm, Dưới (Bottom) 2cm, Trái (Left) 3cm, Phải (Right) 2cm.*
