import { Lesson } from '@/src/domain/types';

export const GRADE_11_LESSONS: Lesson[] = [
    {
        id: "l11_1",
        grade: 11,
        chapter: "Chương I: Dao động điều hòa",
        title: "Phương trình dao động, Vận tốc & Gia tốc",
        miniSim: 'lab',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Dao động điều hòa là dao động trong đó li độ của vật là một hàm cosin (hoặc sin) của thời gian: <code>x = A\\cos(\\omega t + \\varphi)</code>.</p>
                <div class="bg-amber-50 p-4 rounded-2xl border-l-4 border-[#C83000] font-medium">
                    <p>Vận tốc sớm pha <code>\\pi/2</code> so với li độ; gia tốc sớm pha <code>\\pi/2</code> so với vận tốc (ngược pha với li độ): <code>a = -\\omega^2 x</code>.</p>
                </div>
            </div>
        `,
        formulas: [
            {
                id: "f11_01",
                grade: 11,
                cat: "Dao động",
                name: "Vận tốc cực đại trong dao động điều hòa",
                eq: "v_{max} = \\omega A",
                jsEq: "vars.omega * vars.A",
                intro: "Vận tốc của vật khi đi qua vị trí cân bằng theo chiều dương.",
                detail: "Tại vị trí biên, vận tốc của vật triệt tiêu bằng 0.",
                frequency: 5,
                variables: [
                    { symbol: "omega", name: "Tần số góc", unit: "rad/s", defaultValue: 10 },
                    { symbol: "A", name: "Biên độ dao động", unit: "m", defaultValue: 0.05 }
                ]
            },
            {
                id: "f11_02",
                grade: 11,
                cat: "Dao động",
                name: "Gia tốc cực đại trong dao động điều hòa",
                eq: "a_{max} = \\omega^2 A",
                jsEq: "(vars.omega ^ 2) * vars.A",
                intro: "Độ lớn gia tốc cực đại đạt được tại hai vị trí biên.",
                detail: "Gia tốc luôn hướng về vị trí cân bằng và tỉ lệ thuận với độ lớn li độ.",
                frequency: 5,
                variables: [
                    { symbol: "omega", name: "Tần số góc", unit: "rad/s", defaultValue: 8 },
                    { symbol: "A", name: "Biên độ", unit: "m", defaultValue: 0.04 }
                ]
            },
            {
                id: "f11_03",
                grade: 11,
                cat: "Dao động",
                name: "Hệ thức độc lập thời gian giữa li độ và vận tốc",
                eq: "A^2 = x^2 + \\frac{v^2}{\\omega^2}",
                jsEq: "sqrt((vars.x ^ 2) + ((vars.v ^ 2) / (vars.omega ^ 2)))",
                intro: "Liên hệ vuông pha giữa li độ x và vận tốc v.",
                detail: "Dùng để tính biên độ A khi biết li độ x và vận tốc v tại cùng một thời điểm.",
                frequency: 5,
                variables: [
                    { symbol: "x", name: "Li độ tức thời", unit: "m", defaultValue: 0.03 },
                    { symbol: "v", name: "Vận tốc tức thời", unit: "m/s", defaultValue: 0.4 },
                    { symbol: "omega", name: "Tần số góc", unit: "rad/s", defaultValue: 10 }
                ]
            }
        ]
    },
    {
        id: "l11_2",
        grade: 11,
        chapter: "Chương II: Con lắc lò xo & Con lắc đơn",
        title: "Chu kỳ, Tần số & Năng lượng dao động",
        miniSim: 'lab',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Con lắc lò xo và con lắc đơn là hai mô hình dao động điều hòa kinh điển. Cơ năng của con lắc tỉ lệ thuận với bình phương biên độ dao động.</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_04",
                grade: 11,
                cat: "Con lắc",
                name: "Chu kỳ dao động con lắc lò xo",
                eq: "T = 2\\pi\\sqrt{\\frac{m}{k}}",
                jsEq: "2 * 3.14159 * sqrt(vars.m / vars.k)",
                intro: "Chu kỳ dao động tự do của con lắc lò xo.",
                detail: "Chu kỳ không phụ thuộc vào biên độ dao động và gia tốc trọng trường g.",
                frequency: 5,
                variables: [
                    { symbol: "m", name: "Khối lượng vật nặng", unit: "kg", defaultValue: 0.4 },
                    { symbol: "k", name: "Độ cứng lò xo", unit: "N/m", defaultValue: 100 }
                ]
            },
            {
                id: "f11_05",
                grade: 11,
                cat: "Con lắc",
                name: "Chu kỳ dao động con lắc đơn",
                eq: "T = 2\\pi\\sqrt{\\frac{l}{g}}",
                jsEq: "2 * 3.14159 * sqrt(vars.l / 9.81)",
                intro: "Chu kỳ dao động của con lắc đơn với góc lệch nhỏ (alpha0 < 10 độ).",
                detail: "Áp dụng gia tốc trọng trường g = 9.81 m/s².",
                frequency: 5,
                variables: [
                    { symbol: "l", name: "Chiều dài dây treo", unit: "m", defaultValue: 1.0 }
                ]
            },
            {
                id: "f11_06",
                grade: 11,
                cat: "Con lắc",
                name: "Cơ năng của con lắc lò xo",
                eq: "W = \\frac{1}{2}kA^2",
                jsEq: "0.5 * vars.k * (vars.A ^ 2)",
                intro: "Cơ năng bảo toàn trong suốt quá trình dao động điều hòa.",
                detail: "Động năng và thế năng biến thiên tuần hoàn với tần số góc gấp đôi 2*omega.",
                frequency: 5,
                variables: [
                    { symbol: "k", name: "Độ cứng lò xo", unit: "N/m", defaultValue: 80 },
                    { symbol: "A", name: "Biên độ dao động", unit: "m", defaultValue: 0.05 }
                ]
            }
        ]
    },
    {
        id: "l11_3",
        grade: 11,
        chapter: "Chương III: Dao động tắt dần, Cưỡng bức & Cộng hưởng",
        title: "Tổn hao cơ năng & Hiện tượng cộng hưởng biên độ",
        miniSim: 'pendulum',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Do lực cản môi trường, dao động thực tế luôn tắt dần. Khi tác dụng ngoại lực tuần hoàn, hệ thực hiện dao động cưỡng bức. Nếu tần số ngoại lực bằng tần số riêng, biên độ đạt giá trị cực đại (hiện tượng cộng hưởng).</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_07",
                grade: 11,
                cat: "Dao động",
                name: "Điều kiện cộng hưởng cơ học",
                eq: "f_{ngoai\\_luc} = f_0",
                jsEq: "vars.f0",
                intro: "Biên độ dao động cưỡng bức đạt cực đại khi tần số ngoại lực bằng tần số riêng của hệ.",
                detail: "Hiện tượng có ứng dụng lớn trong thiết kế cầu đường, giảm chấn toà nhà và nhạc cụ.",
                frequency: 4,
                variables: [
                    { symbol: "f0", name: "Tần số riêng của hệ", unit: "Hz", defaultValue: 2.5 }
                ]
            }
        ]
    },
    {
        id: "l11_4",
        grade: 11,
        chapter: "Chương IV: Mô tả sóng & Sự truyền sóng cơ",
        title: "Bước sóng, Tốc độ truyền sóng & Phương trình sóng",
        miniSim: 'wave',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Sóng cơ là sự lan truyền dao động trong môi trường vật chất. Bước sóng là quãng đường sóng truyền đi được trong một chu kỳ dao động.</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_08",
                grade: 11,
                cat: "Sóng cơ",
                name: "Hệ thức liên hệ giữa bước sóng, vận tốc và tần số",
                eq: "\\lambda = vT = \\frac{v}{f}",
                jsEq: "vars.v / vars.f",
                intro: "Khoảng cách giữa hai điểm gần nhau nhất trên cùng phương truyền sóng dao động cùng pha.",
                detail: "Vận tốc truyền sóng phụ thuộc vào bản chất môi trường (nhiệt độ, mật độ đàn hồi).",
                frequency: 5,
                variables: [
                    { symbol: "v", name: "Tốc độ truyền sóng", unit: "m/s", defaultValue: 340 },
                    { symbol: "f", name: "Tần số sóng", unit: "Hz", defaultValue: 440 }
                ]
            },
            {
                id: "f11_09",
                grade: 11,
                cat: "Sóng cơ",
                name: "Độ lệch pha giữa hai điểm trên phương truyền sóng",
                eq: "\\Delta\\varphi = \\frac{2\\pi d}{\\lambda}",
                jsEq: "(2 * 3.14159 * vars.d) / vars.lambda",
                intro: "Độ trễ pha dao động giữa hai điểm cách nhau khoảng cách d.",
                detail: "Cùng pha khi d = k*lambda, ngược pha khi d = (k + 0.5)*lambda.",
                frequency: 5,
                variables: [
                    { symbol: "d", name: "Khoảng cách giữa 2 điểm", unit: "m", defaultValue: 0.25 },
                    { symbol: "lambda", name: "Bước sóng", unit: "m", defaultValue: 0.5 }
                ]
            }
        ]
    },
    {
        id: "l11_5",
        grade: 11,
        chapter: "Chương V: Giao thoa sóng",
        title: "Hiện tượng giao thoa hai nguồn kết hợp",
        miniSim: 'interference',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Giao thoa là hiện tượng hai sóng kết hợp khi gặp nhau tạo nên các vân cực đại (tăng cường) và các vân cực tiểu (triệt tiêu) xen kẽ ổn định trong không gian.</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_10",
                grade: 11,
                cat: "Giao thoa",
                name: "Vị trí cực đại giao thoa (2 nguồn cùng pha)",
                eq: "d_2 - d_1 = k\\lambda",
                jsEq: "vars.k * vars.lambda",
                intro: "Hiệu đường truyền bằng một số nguyên lần bước sóng.",
                detail: "k = 0 là vân cực đại trung tâm; k = ±1, ±2... là cực đại bậc 1, bậc 2.",
                frequency: 5,
                variables: [
                    { symbol: "k", name: "Bậc cực đại (k nguyên)", unit: "", defaultValue: 2 },
                    { symbol: "lambda", name: "Bước sóng", unit: "m", defaultValue: 0.04 }
                ]
            },
            {
                id: "f11_11",
                grade: 11,
                cat: "Giao thoa",
                name: "Vị trí cực tiểu giao thoa (2 nguồn cùng pha)",
                eq: "d_2 - d_1 = (k + 0.5)\\lambda",
                jsEq: "(vars.k + 0.5) * vars.lambda",
                intro: "Hiệu đường truyền bằng một số nửa nguyên lần bước sóng.",
                detail: "Tại đây hai sóng truyền tới ngược pha nhau và triệt tiêu dao động.",
                frequency: 4,
                variables: [
                    { symbol: "k", name: "Chỉ số vân cực tiểu", unit: "", defaultValue: 1 },
                    { symbol: "lambda", name: "Bước sóng", unit: "m", defaultValue: 0.04 }
                ]
            }
        ]
    },
    {
        id: "l11_6",
        grade: 11,
        chapter: "Chương VI: Sóng dừng & Sóng âm",
        title: "Điều kiện sóng dừng & Đặc trưng vật lý của âm",
        miniSim: 'wave',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Sóng dừng hình thành do sự giao thoa giữa sóng tới và sóng phản xạ trên cùng một phương truyền. Nút sóng luôn đứng yên, bụng sóng dao động với biên độ cực đại.</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_12",
                grade: 11,
                cat: "Sóng dừng",
                name: "Điều kiện sóng dừng trên dây hai đầu cố định",
                eq: "l = k\\frac{\\lambda}{2}",
                jsEq: "vars.k * (vars.lambda / 2)",
                intro: "Chiều dài sợi dây bằng một số nguyên lần nửa bước sóng.",
                detail: "Trên dây có k bụng sóng và (k + 1) nút sóng (kể cả 2 đầu cố định).",
                frequency: 5,
                variables: [
                    { symbol: "k", name: "Số bụng sóng", unit: "", defaultValue: 4 },
                    { symbol: "lambda", name: "Bước sóng", unit: "m", defaultValue: 0.6 }
                ]
            },
            {
                id: "f11_13",
                grade: 11,
                cat: "Sóng âm",
                name: "Mức cường độ âm (Decibel)",
                eq: "L = 10\\lg\\left(\\frac{I}{I_0}\\right)",
                jsEq: "10 * log(vars.I / 1e-12)",
                intro: "Đặc trưng vật lý gắn liền với độ to của âm thanh.",
                detail: "Cường độ âm chuẩn I0 = 10^-12 W/m² tại tần số 1000 Hz. Đơn vị đo là dB.",
                frequency: 4,
                variables: [
                    { symbol: "I", name: "Cường độ âm tại điểm xét", unit: "W/m²", defaultValue: 1e-4 }
                ]
            }
        ]
    },
    {
        id: "l11_7",
        grade: 11,
        chapter: "Chương VII: Điện trường & Định luật Coulomb",
        title: "Tương tác tĩnh điện & Cường độ điện trường",
        miniSim: 'static',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Định luật Coulomb mô tả tương tác giữa hai điện tích điểm đứng yên trong chân không hoặc chất điện môi. Điện trường là môi trường vật chất bao quanh điện tích và tác dụng lực điện lên điện tích khác đặt trong nó.</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_14",
                grade: 11,
                cat: "Điện trường",
                name: "Định luật Coulomb về tương tác tĩnh điện",
                eq: "F = k\\frac{|q_1q_2|}{\\varepsilon r^2}",
                jsEq: "(9e9 * abs(vars.q1 * vars.q2)) / (vars.eps * (vars.r ^ 2))",
                intro: "Lực hút giữa hai điện tích trái dấu hoặc lực đẩy giữa hai điện tích cùng dấu.",
                detail: "Hằng số k = 9·10^9 N·m²/C². Chân không có hằng số điện môi epsilon = 1.",
                frequency: 5,
                variables: [
                    { symbol: "q1", name: "Điện tích điểm q1", unit: "C", defaultValue: 2e-6 },
                    { symbol: "q2", name: "Điện tích điểm q2", unit: "C", defaultValue: -4e-6 },
                    { symbol: "r", name: "Khoảng cách giữa hai điện tích", unit: "m", defaultValue: 0.1 },
                    { symbol: "eps", name: "Hằng số điện môi", unit: "", defaultValue: 1 }
                ]
            },
            {
                id: "f11_15",
                grade: 11,
                cat: "Điện trường",
                name: "Cường độ điện trường của điện tích điểm",
                eq: "E = k\\frac{|Q|}{\\varepsilon r^2}",
                jsEq: "(9e9 * abs(vars.Q)) / (vars.eps * (vars.r ^ 2))",
                intro: "Đại lượng đặc trưng cho tác dụng lực của điện trường tại một điểm.",
                detail: "Đơn vị V/m hoặc N/C. Hướng ra xa điện tích dương và hướng lại gần điện tích âm.",
                frequency: 5,
                variables: [
                    { symbol: "Q", name: "Điện tích nguồn Q", unit: "C", defaultValue: 5e-7 },
                    { symbol: "r", name: "Khoảng cách từ điểm xét tới Q", unit: "m", defaultValue: 0.2 },
                    { symbol: "eps", name: "Hằng số điện môi", unit: "", defaultValue: 1 }
                ]
            }
        ]
    },
    {
        id: "l11_8",
        grade: 11,
        chapter: "Chương VIII: Tụ điện & Mạch RC",
        title: "Điện dung, Năng lượng điện trường & Thời gian phóng nạp",
        miniSim: 'capacitor',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Tụ điện là hệ thống gồm hai vật dẫn đặt gần nhau và ngăn cách bằng lớp điện môi. Tụ điện có khả năng tích lũy điện tích và năng lượng điện trường.</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_16",
                grade: 11,
                cat: "Tụ điện",
                name: "Điện dung của tụ điện phẳng",
                eq: "C = \\frac{\\varepsilon S}{4\\pi k d}",
                jsEq: "(vars.eps * vars.S) / (4 * 3.14159 * 9e9 * vars.d)",
                intro: "Điện dung đặc trưng cho khả năng tích điện của tụ ở hiệu điện thế U.",
                detail: "S là diện tích bản tụ (m²), d là khoảng cách giữa 2 bản (m). Đơn vị Farad (F).",
                frequency: 5,
                variables: [
                    { symbol: "S", name: "Diện tích bản tụ", unit: "m²", defaultValue: 0.02 },
                    { symbol: "d", name: "Khoảng cách giữa 2 bản", unit: "m", defaultValue: 0.001 },
                    { symbol: "eps", name: "Hằng số điện môi lớp đệm", unit: "", defaultValue: 1 }
                ]
            },
            {
                id: "f11_17",
                grade: 11,
                cat: "Tụ điện",
                name: "Năng lượng điện trường dự trữ trong tụ điện",
                eq: "W = \\frac{1}{2}CU^2 = \\frac{1}{2}\\frac{Q^2}{C}",
                jsEq: "0.5 * vars.C * (vars.U ^ 2)",
                intro: "Năng lượng tích lũy trong không gian điện trường giữa hai bản tụ.",
                detail: "Khi phóng điện qua tải tiêu thụ, năng lượng này chuyển thành nhiệt năng hoặc quang năng.",
                frequency: 5,
                variables: [
                    { symbol: "C", name: "Điện dung tụ", unit: "F", defaultValue: 1e-4 },
                    { symbol: "U", name: "Hiệu điện thế nạp", unit: "V", defaultValue: 12 }
                ]
            },
            {
                id: "f11_18",
                grade: 11,
                cat: "Mạch RC",
                name: "Hằng số thời gian phóng nạp mạch RC",
                eq: "\\tau = RC",
                jsEq: "vars.R * vars.C",
                intro: "Thời gian để hiệu điện thế trên tụ đạt ~63.2% giá trị cực đại khi nạp.",
                detail: "Quá trình nạp coi như hoàn tất sau khoảng thời gian 5*tau.",
                frequency: 4,
                variables: [
                    { symbol: "R", name: "Điện trở mạch", unit: "Ω", defaultValue: 1000 },
                    { symbol: "C", name: "Điện dung tụ", unit: "F", defaultValue: 1e-4 }
                ]
            }
        ]
    },
    {
        id: "l11_9",
        grade: 11,
        chapter: "Chương IX: Dòng điện không đổi & Định luật Ohm",
        title: "Suất điện động, Định luật Ohm toàn mạch & Công suất",
        miniSim: 'circuit',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Dòng điện không đổi là dòng chuyển dời có hướng của các điện tích theo thời gian. Suất điện động của nguồn đặc trưng cho khả năng thực hiện công của các lực lạ bên trong nguồn điện.</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_19",
                grade: 11,
                cat: "Mạch điện",
                name: "Định luật Ohm cho toàn mạch kín",
                eq: "I = \\frac{\\mathcal{E}}{R_N + r}",
                jsEq: "vars.E / (vars.RN + vars.r)",
                intro: "Cường độ dòng điện chạy trong mạch kín tỉ lệ thuận với suất điện động của nguồn.",
                detail: "RN là điện trở tương đương mạch ngoài, r là điện trở trong của nguồn.",
                frequency: 5,
                variables: [
                    { symbol: "E", name: "Suất điện động nguồn (E)", unit: "V", defaultValue: 12 },
                    { symbol: "RN", name: "Điện trở mạch ngoài", unit: "Ω", defaultValue: 5 },
                    { symbol: "r", name: "Điện trở trong của nguồn", unit: "Ω", defaultValue: 1 }
                ]
            },
            {
                id: "f11_20",
                grade: 11,
                cat: "Mạch điện",
                name: "Công suất tỏa nhiệt trên điện trở (Định luật Joule-Lenz)",
                eq: "\\mathcal{P} = I^2 R = \\frac{U^2}{R}",
                jsEq: "(vars.I ^ 2) * vars.R",
                intro: "Tốc độ tỏa nhiệt trên điện trở thuần khi có dòng điện chạy qua.",
                detail: "Đo bằng Watt (W). Nhiệt lượng tỏa ra sau thời gian t là Q = P * t.",
                frequency: 5,
                variables: [
                    { symbol: "I", name: "Cường độ dòng điện", unit: "A", defaultValue: 2 },
                    { symbol: "R", name: "Điện trở", unit: "Ω", defaultValue: 15 }
                ]
            }
        ]
    },
    {
        id: "l11_10",
        grade: 11,
        chapter: "Chương X: Khúc xạ ánh sáng & Thấu kính mỏng",
        title: "Định luật khúc xạ Snell & Công thức thấu kính",
        miniSim: 'optics',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Khúc xạ ánh sáng là hiện tượng tia sáng bị gãy khúc tại mặt phân cách giữa hai môi trường trong suốt có chiết suất khác nhau. Thấu kính mỏng tạo ảnh thật hoặc ảnh ảo tuân theo định luật quang học hình học.</p>
            </div>
        `,
        formulas: [
            {
                id: "f11_21",
                grade: 11,
                cat: "Quang hình",
                name: "Định luật khúc xạ ánh sáng (Snell-Descartes)",
                eq: "n_1 \\sin i = n_2 \\sin r",
                jsEq: "(asin((vars.n1 * sin(vars.i * 3.14159 / 180)) / vars.n2) * 180) / 3.14159",
                intro: "Liên hệ giữa góc tới i và góc khúc xạ r qua mặt phân cách.",
                detail: "n1, n2 là chiết suất tuyệt đối của hai môi trường.",
                frequency: 5,
                variables: [
                    { symbol: "n1", name: "Chiết suất môi trường tới (n1)", unit: "", defaultValue: 1 },
                    { symbol: "n2", name: "Chiết suất môi trường khúc xạ (n2)", unit: "", defaultValue: 1.33 },
                    { symbol: "i", name: "Góc tới (i)", unit: "độ", defaultValue: 45 }
                ]
            },
            {
                id: "f11_22",
                grade: 11,
                cat: "Quang hình",
                name: "Công thức xác định vị trí ảnh qua thấu kính mỏng",
                eq: "\\frac{1}{f} = \\frac{1}{d} + \\frac{1}{d'}",
                jsEq: "(vars.d * vars.f) / (vars.d - vars.f)",
                intro: "Mối liên hệ giữa tiêu cự thấu kính f, khoảng cách vật d và khoảng cách ảnh d'.",
                detail: "Thấu kính hội tụ f > 0; thấu kính phân kỳ f < 0; ảnh thật d' > 0; ảnh ảo d' < 0.",
                frequency: 5,
                variables: [
                    { symbol: "f", name: "Tiêu cự thấu kính", unit: "m", defaultValue: 0.2 },
                    { symbol: "d", name: "Khoảng cách từ vật tới thấu kính", unit: "m", defaultValue: 0.3 }
                ]
            },
            {
                id: "f11_23",
                grade: 11,
                cat: "Quang hình",
                name: "Độ phóng đại của ảnh qua thấu kính",
                eq: "k = -\\frac{d'}{d}",
                jsEq: "-vars.d_phay / vars.d",
                intro: "Tỉ số chiều cao ảnh so với chiều cao vật.",
                detail: "k > 0: ảnh cùng chiều với vật (ảnh ảo); k < 0: ảnh ngược chiều vật (ảnh thật).",
                frequency: 4,
                variables: [
                    { symbol: "d_phay", name: "Khoảng cách ảnh (d')", unit: "m", defaultValue: 0.6 },
                    { symbol: "d", name: "Khoảng cách vật (d)", unit: "m", defaultValue: 0.3 }
                ]
            }
        ]
    }
];
