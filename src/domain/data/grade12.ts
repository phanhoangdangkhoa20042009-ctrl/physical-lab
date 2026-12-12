import { Lesson } from '@/src/domain/types';

export const GRADE_12_LESSONS: Lesson[] = [
    {
        id: "l12_1",
        grade: 12,
        chapter: "Chương I: Vật lý nhiệt & Cấu trúc chất",
        title: "Nội năng & Định luật I Nhiệt động lực học",
        miniSim: 'thermo',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Nội năng của một hệ nhiệt động là tổng động năng của các phân tử chuyển động hỗn loạn và thế năng tương tác giữa chúng. Nội năng có thể thay đổi bằng hai cách: thực hiện công và truyền nhiệt.</p>
                <div class="bg-amber-50 p-4 rounded-2xl border-l-4 border-[#C83000] font-medium">
                    <p>Định luật I: Độ biến thiên nội năng của một hệ bằng tổng công và nhiệt lượng mà hệ nhận được: <code>\\Delta U = A + Q</code>.</p>
                    <p class="text-xs text-[#4B6382] mt-1">Quy ước dấu: Nhận công (A > 0), sinh công (A < 0); Nhận nhiệt (Q > 0), truyền nhiệt (Q < 0).</p>
                </div>
            </div>
        `,
        formulas: [
            {
                id: "f12_01",
                grade: 12,
                cat: "Nhiệt học",
                name: "Định luật I Nhiệt động lực học",
                eq: "\\Delta U = A + Q",
                jsEq: "vars.A + vars.Q",
                intro: "Bảo toàn và chuyển hóa năng lượng trong các quá trình nhiệt động.",
                detail: "Delta U chỉ phụ thuộc vào trạng thái đầu và trạng thái cuối của hệ.",
                frequency: 5,
                variables: [
                    { symbol: "A", name: "Công hệ nhận được", unit: "J", defaultValue: 150 },
                    { symbol: "Q", name: "Nhiệt lượng hệ nhận được", unit: "J", defaultValue: 350 }
                ]
            }
        ]
    },
    {
        id: "l12_2",
        grade: 12,
        chapter: "Chương II: Nhiệt lượng & Nhiệt dung riêng",
        title: "Nhiệt lượng, Nhiệt nóng chảy & Nhiệt hóa hơi",
        miniSim: 'thermo',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Nhiệt dung riêng c là nhiệt lượng cần cung cấp cho 1 kg chất để làm tăng nhiệt độ của nó thêm 1 Kelvin (hoặc 1 độ C). Trong quá trình chuyển thể, nhiệt độ của chất nguyên chất được giữ không đổi.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_02",
                grade: 12,
                cat: "Nhiệt học",
                name: "Nhiệt lượng làm thay đổi nhiệt độ vật",
                eq: "Q = mc\\Delta T",
                jsEq: "vars.m * vars.c * vars.dT",
                intro: "Nhiệt lượng vật thu vào để nóng lên hoặc tỏa ra để hạ nhiệt độ.",
                detail: "c là nhiệt dung riêng (J/kg·K). Nước có nhiệt dung riêng rất lớn: c ≈ 4180 J/kg·K.",
                frequency: 5,
                variables: [
                    { symbol: "m", name: "Khối lượng vật", unit: "kg", defaultValue: 2 },
                    { symbol: "c", name: "Nhiệt dung riêng", unit: "J/kg·K", defaultValue: 4180 },
                    { symbol: "dT", name: "Độ biến thiên nhiệt độ (Delta T)", unit: "K", defaultValue: 25 }
                ]
            },
            {
                id: "f12_03",
                grade: 12,
                cat: "Nhiệt học",
                name: "Nhiệt lượng nóng chảy",
                eq: "Q_{nc} = \\lambda m",
                jsEq: "vars.lambda * vars.m",
                intro: "Nhiệt lượng cần cung cấp để 1 lượng chất nóng chảy hoàn toàn ở nhiệt độ nóng chảy.",
                detail: "lambda là nhiệt nóng chảy riêng (J/kg).",
                frequency: 4,
                variables: [
                    { symbol: "lambda", name: "Nhiệt nóng chảy riêng", unit: "J/kg", defaultValue: 3.34e5 },
                    { symbol: "m", name: "Khối lượng chất nóng chảy", unit: "kg", defaultValue: 0.5 }
                ]
            }
        ]
    },
    {
        id: "l12_3",
        grade: 12,
        chapter: "Chương III: Khí lý tưởng & Thuyết động học phân tử",
        title: "Phương trình Clapeyron-Mendeleev & Đẳng quá trình",
        miniSim: 'thermo',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Khí lý tưởng là mô hình chất khí trong đó các phân tử được coi là các chất điểm và chỉ tương tác với nhau khi va chạm đàn hồi. Phương trình trạng thái liên hệ giữa áp suất p, thể tích V và nhiệt độ tuyệt đối T.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_04",
                grade: 12,
                cat: "Khí lý tưởng",
                name: "Phương trình trạng thái khí lý tưởng (Clapeyron-Mendeleev)",
                eq: "pV = nRT",
                jsEq: "(vars.n * 8.314 * vars.T) / vars.V",
                intro: "Xác định áp suất p của n mol khí lý tưởng ở thể tích V và nhiệt độ T.",
                detail: "Hằng số khí lý tưởng R = 8.314 J/mol·K. Nhiệt độ tuyệt đối T = t(°C) + 273.15.",
                frequency: 5,
                variables: [
                    { symbol: "n", name: "Số mol khí", unit: "mol", defaultValue: 1.5 },
                    { symbol: "T", name: "Nhiệt độ tuyệt đối", unit: "K", defaultValue: 300 },
                    { symbol: "V", name: "Thể tích bình chứa", unit: "m³", defaultValue: 0.05 }
                ]
            },
            {
                id: "f12_05",
                grade: 12,
                cat: "Khí lý tưởng",
                name: "Định luật Boyle (Quá trình đẳng nhiệt)",
                eq: "p_1V_1 = p_2V_2 = \\text{const}",
                jsEq: "(vars.p1 * vars.V1) / vars.V2",
                intro: "Ở nhiệt độ không đổi, áp suất tỉ lệ nghịch với thể tích khối khí.",
                detail: "Đường đẳng nhiệt trên hệ toạ độ (p, V) là một nhánh hypebol.",
                frequency: 5,
                variables: [
                    { symbol: "p1", name: "Áp suất trạng thái 1", unit: "Pa", defaultValue: 101325 },
                    { symbol: "V1", name: "Thể tích trạng thái 1", unit: "m³", defaultValue: 0.04 },
                    { symbol: "V2", name: "Thể tích trạng thái 2", unit: "m³", defaultValue: 0.02 }
                ]
            },
            {
                id: "f12_06",
                grade: 12,
                cat: "Khí lý tưởng",
                name: "Động năng tịnh tiến trung bình của phân tử khí",
                eq: "\\overline{E_d} = \\frac{3}{2}k_B T",
                jsEq: "1.5 * 1.380649e-23 * vars.T",
                intro: "Động năng trung bình của phân tử tỉ lệ thuận với nhiệt độ tuyệt đối của khối khí.",
                detail: "Hằng số Boltzmann kB = 1.38065·10^-23 J/K.",
                frequency: 4,
                variables: [
                    { symbol: "T", name: "Nhiệt độ tuyệt đối", unit: "K", defaultValue: 300 }
                ]
            }
        ]
    },
    {
        id: "l12_4",
        grade: 12,
        chapter: "Chương IV: Từ trường & Lực từ",
        title: "Lực từ tác dụng lên đoạn dây dẫn & Lực Lorentz",
        miniSim: 'faraday',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Từ trường tác dụng lực lên dây dẫn mang dòng điện và lên hạt mang điện chuyển động trong nó. Chiều của lực từ được xác định bằng quy tắc bàn tay trái.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_07",
                grade: 12,
                cat: "Từ trường",
                name: "Lực từ tác dụng lên đoạn dây dẫn mang dòng điện (Lực Ampere)",
                eq: "F = BIl\\sin\\alpha",
                jsEq: "vars.B * vars.I * vars.l * sin(vars.alpha * 3.14159 / 180)",
                intro: "Lực từ tác dụng lên đoạn dây dẫn dài l có dòng điện I trong từ trường đều B.",
                detail: "alpha là góc hợp bởi vectơ B và đoạn dòng điện Il.",
                frequency: 5,
                variables: [
                    { symbol: "B", name: "Cảm ứng từ", unit: "T", defaultValue: 0.4 },
                    { symbol: "I", name: "Cường độ dòng điện", unit: "A", defaultValue: 5 },
                    { symbol: "l", name: "Chiều dài đoạn dây", unit: "m", defaultValue: 0.2 },
                    { symbol: "alpha", name: "Góc hợp bởi B và dòng điện", unit: "độ", defaultValue: 90 }
                ]
            },
            {
                id: "f12_08",
                grade: 12,
                cat: "Từ trường",
                name: "Lực Lorentz tác dụng lên hạt mang điện chuyển động",
                eq: "f_L = |q|vB\\sin\\alpha",
                jsEq: "abs(vars.q) * vars.v * vars.B * sin(vars.alpha * 3.14159 / 180)",
                intro: "Lực từ làm lệch hướng chuyển động của hạt điện tích trong từ trường.",
                detail: "Lực Lorentz luôn vuông góc với vận tốc v nên không sinh công, chỉ làm thay đổi phương chuyển động.",
                frequency: 5,
                variables: [
                    { symbol: "q", name: "Điện tích của hạt", unit: "C", defaultValue: 1.6e-19 },
                    { symbol: "v", name: "Vận tốc của hạt", unit: "m/s", defaultValue: 2e6 },
                    { symbol: "B", name: "Cảm ứng từ", unit: "T", defaultValue: 0.15 },
                    { symbol: "alpha", name: "Góc hợp bởi v và B", unit: "độ", defaultValue: 90 }
                ]
            }
        ]
    },
    {
        id: "l12_5",
        grade: 12,
        chapter: "Chương V: Hiện tượng cảm ứng điện từ",
        title: "Từ thông, Định luật Faraday & Hiện tượng tự cảm",
        miniSim: 'faraday',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Khi từ thông qua một mạch kín biến thiên theo thời gian, trong mạch xuất hiện dòng điện cảm ứng. Suất điện động cảm ứng có độ lớn tỉ lệ thuận với tốc độ biến thiên của từ thông.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_09",
                grade: 12,
                cat: "Cảm ứng từ",
                name: "Từ thông qua diện tích S",
                eq: "\\Phi = BS\\cos\\alpha",
                jsEq: "vars.B * vars.S * cos(vars.alpha * 3.14159 / 180)",
                intro: "Đại lượng đặc trưng cho số lượng đường sức từ xuyên qua mặt diện tích S.",
                detail: "alpha là góc hợp bởi vectơ pháp tuyến n của diện tích S và vectơ cảm ứng từ B. Đơn vị Weber (Wb).",
                frequency: 5,
                variables: [
                    { symbol: "B", name: "Cảm ứng từ", unit: "T", defaultValue: 0.25 },
                    { symbol: "S", name: "Diện tích khung dây", unit: "m²", defaultValue: 0.05 },
                    { symbol: "alpha", name: "Góc giữa n và B", unit: "độ", defaultValue: 0 }
                ]
            },
            {
                id: "f12_10",
                grade: 12,
                cat: "Cảm ứng từ",
                name: "Độ lớn suất điện động cảm ứng (Định luật Faraday)",
                eq: "e_c = \\left|-\\frac{\\Delta\\Phi}{\\Delta t}\\right|",
                jsEq: "abs(vars.dPhi / vars.dt)",
                intro: "Độ lớn suất điện động cảm ứng sinh ra trong mạch kín.",
                detail: "Dấu trừ trong biểu thức gốc biểu thị định luật Lenz về chiều dòng điện cảm ứng chống lại sự biến thiên sinh ra nó.",
                frequency: 5,
                variables: [
                    { symbol: "dPhi", name: "Độ biến thiên từ thông (Delta Phi)", unit: "Wb", defaultValue: 0.1 },
                    { symbol: "dt", name: "Khoảng thời gian biến thiên", unit: "s", defaultValue: 0.02 }
                ]
            },
            {
                id: "f12_11",
                grade: 12,
                cat: "Cảm ứng từ",
                name: "Suất điện động tự cảm trong ống dây",
                eq: "e_{tc} = L\\left|\\frac{\\Delta i}{\\Delta t}\\right|",
                jsEq: "vars.L * abs(vars.di / vars.dt)",
                intro: "Suất điện động cảm ứng sinh ra do chính sự biến thiên của dòng điện trong mạch.",
                detail: "L là hệ số tự cảm của ống dây (Henry - H).",
                frequency: 4,
                variables: [
                    { symbol: "L", name: "Độ tự cảm của cuộn dây", unit: "H", defaultValue: 0.05 },
                    { symbol: "di", name: "Độ biến thiên dòng điện (Delta i)", unit: "A", defaultValue: 2 },
                    { symbol: "dt", name: "Thời gian biến thiên dòng điện", unit: "s", defaultValue: 0.01 }
                ]
            }
        ]
    },
    {
        id: "l12_6",
        grade: 12,
        chapter: "Chương VI: Dòng điện xoay chiều & Mạch RLC",
        title: "Đại cương dòng xoay chiều, Tổng trở & Cộng hưởng điện",
        miniSim: 'circuit',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Dòng điện xoay chiều là dòng điện có cường độ biến thiên điều hòa theo thời gian. Mạch RLC nối tiếp có tổng trở phụ thuộc vào tần số góc omega của nguồn điện.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_12",
                grade: 12,
                cat: "Điện xoay chiều",
                name: "Cảm kháng và Dung kháng của mạch AC",
                eq: "Z_L = \\omega L; \\quad Z_C = \\frac{1}{\\omega C}",
                jsEq: "vars.omega * vars.L",
                intro: "Đại lượng đặc trưng cho sự cản trở dòng xoay chiều của cuộn cảm L (hoặc tụ C).",
                detail: "Tần số góc omega = 2*pi*f. Đơn vị đo là Ohm (Ω).",
                frequency: 5,
                variables: [
                    { symbol: "omega", name: "Tần số góc", unit: "rad/s", defaultValue: 314.16 },
                    { symbol: "L", name: "Độ tự cảm L", unit: "H", defaultValue: 0.318 }
                ]
            },
            {
                id: "f12_13",
                grade: 12,
                cat: "Điện xoay chiều",
                name: "Tổng trở mạch RLC nối tiếp",
                eq: "Z = \\sqrt{R^2 + (Z_L - Z_C)^2}",
                jsEq: "sqrt((vars.R ^ 2) + ((vars.ZL - vars.ZC) ^ 2))",
                intro: "Cản trở toàn phần của đoạn mạch xoay chiều RLC mắc nối tiếp.",
                detail: "Hiện tượng cộng hưởng điện xảy ra khi ZL = ZC, lúc này Z = R đạt giá trị nhỏ nhất, I đạt cực đại.",
                frequency: 5,
                variables: [
                    { symbol: "R", name: "Điện trở thuần", unit: "Ω", defaultValue: 40 },
                    { symbol: "ZL", name: "Cảm kháng", unit: "Ω", defaultValue: 60 },
                    { symbol: "ZC", name: "Dung kháng", unit: "Ω", defaultValue: 30 }
                ]
            }
        ]
    },
    {
        id: "l12_7",
        grade: 12,
        chapter: "Chương VII: Công suất điện xoay chiều & Máy biến áp",
        title: "Hệ số công suất & Truyền tải điện năng đi xa",
        miniSim: 'circuit',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Máy biến áp là thiết bị biến đổi điện áp xoay chiều mà không làm thay đổi tần số của dòng điện. Tăng điện áp trước khi truyền tải giúp giảm tối đa hao phí do tỏa nhiệt trên đường dây.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_14",
                grade: 12,
                cat: "Điện xoay chiều",
                name: "Công suất tiêu thụ mạch điện xoay chiều",
                eq: "\\mathcal{P} = UI\\cos\\varphi",
                jsEq: "vars.U * vars.I * vars.cosPhi",
                intro: "Công suất tiêu thụ thực tế trên đoạn mạch xoay chiều.",
                detail: "cos(phi) = R/Z là hệ số công suất của mạch (0 <= cos(phi) <= 1).",
                frequency: 5,
                variables: [
                    { symbol: "U", name: "Điện áp hiệu dụng", unit: "V", defaultValue: 220 },
                    { symbol: "I", name: "Cường độ dòng hiệu dụng", unit: "A", defaultValue: 2 },
                    { symbol: "cosPhi", name: "Hệ số công suất cos(phi)", unit: "", defaultValue: 0.85 }
                ]
            },
            {
                id: "f12_15",
                grade: 12,
                cat: "Điện xoay chiều",
                name: "Hệ thức máy biến áp lí tưởng",
                eq: "\\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}",
                jsEq: "(vars.U1 * vars.N2) / vars.N1",
                intro: "Liên hệ giữa điện áp và số vòng dây cuộn sơ cấp và thứ cấp.",
                detail: "Máy tăng áp có N2 > N1; máy hạ áp có N2 < N1.",
                frequency: 4,
                variables: [
                    { symbol: "U1", name: "Điện áp cuộn sơ cấp", unit: "V", defaultValue: 220 },
                    { symbol: "N1", name: "Số vòng cuộn sơ cấp", unit: "vòng", defaultValue: 1000 },
                    { symbol: "N2", name: "Số vòng cuộn thứ cấp", unit: "vòng", defaultValue: 500 }
                ]
            }
        ]
    },
    {
        id: "l12_8",
        grade: 12,
        chapter: "Chương VIII: Giao thoa ánh sáng (Khe Young)",
        title: "Tán sắc ánh sáng, Khoảng vân & Giao thoa khe Young",
        miniSim: 'interference',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Thí nghiệm Young là bằng chứng thực nghiệm trực tiếp chứng minh ánh sáng có tính chất sóng. Khoảng vân i là khoảng cách giữa hai vân sáng hoặc hai vân tối liên tiếp.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_16",
                grade: 12,
                cat: "Giao thoa ánh sáng",
                name: "Khoảng vân giao thoa khe Young",
                eq: "i = \\frac{\\lambda D}{a}",
                jsEq: "(vars.lambda * vars.D) / vars.a",
                intro: "Khoảng cách giữa hai vân sáng (hoặc hai vân tối) liền kề nhau trên màn.",
                detail: "lambda là bước sóng ánh sáng (m), D là khoảng cách từ 2 khe tới màn (m), a là khoảng cách giữa 2 khe (m).",
                frequency: 5,
                variables: [
                    { symbol: "lambda", name: "Bước sóng ánh sáng", unit: "m", defaultValue: 6e-7 },
                    { symbol: "D", name: "Khoảng cách 2 khe tới màn", unit: "m", defaultValue: 2.0 },
                    { symbol: "a", name: "Khoảng cách giữa 2 khe", unit: "m", defaultValue: 1e-3 }
                ]
            },
            {
                id: "f12_17",
                grade: 12,
                cat: "Giao thoa ánh sáng",
                name: "Tọa độ vị trí vân sáng trên màn",
                eq: "x_s = k i = k\\frac{\\lambda D}{a}",
                jsEq: "vars.k * ((vars.lambda * vars.D) / vars.a)",
                intro: "Vị trí của vân sáng bậc k so với vân sáng trung tâm x = 0.",
                detail: "k = 0 là vân sáng chính giữa; k = ±1, ±2... tương ứng vân sáng bậc 1, bậc 2.",
                frequency: 5,
                variables: [
                    { symbol: "k", name: "Bậc vân sáng", unit: "", defaultValue: 3 },
                    { symbol: "lambda", name: "Bước sóng", unit: "m", defaultValue: 5e-7 },
                    { symbol: "D", name: "Khoảng cách tới màn", unit: "m", defaultValue: 1.5 },
                    { symbol: "a", name: "Khoảng cách 2 khe", unit: "m", defaultValue: 1e-3 }
                ]
            }
        ]
    },
    {
        id: "l12_9",
        grade: 12,
        chapter: "Chương IX: Lượng tử ánh sáng",
        title: "Photon, Hiện tượng quang điện & Phương trình Einstein",
        miniSim: 'optics',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Thuyết lượng tử của Planck và Einstein khẳng định ánh sáng gồm các hạt năng lượng gọi là photon. Mỗi photon mang một lượng tử năng lượng epsilon = h*f.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_18",
                grade: 12,
                cat: "Lượng tử ánh sáng",
                name: "Năng lượng của một lượng tử photon",
                eq: "\\varepsilon = hf = \\frac{hc}{\\lambda}",
                jsEq: "(6.62607e-34 * 299792458) / vars.lambda",
                intro: "Lượng năng lượng gián đoạn mà mỗi photon ánh sáng mang theo.",
                detail: "Hằng số Planck h = 6.626·10^-34 J·s, vận tốc ánh sáng c = 3·10^8 m/s.",
                frequency: 5,
                variables: [
                    { symbol: "lambda", name: "Bước sóng ánh sáng", unit: "m", defaultValue: 5e-7 }
                ]
            },
            {
                id: "f12_19",
                grade: 12,
                cat: "Lượng tử ánh sáng",
                name: "Giới hạn quang điện của kim loại",
                eq: "\\lambda_0 = \\frac{hc}{A}",
                jsEq: "(6.62607e-34 * 299792458) / vars.A",
                intro: "Bước sóng dài nhất của ánh sáng kích thích có thể gây ra hiện tượng quang điện ngoài.",
                detail: "A là công thoát electron của kim loại (Joule). Điều kiện để xảy ra quang điện: lambda <= lambda0.",
                frequency: 5,
                variables: [
                    { symbol: "A", name: "Công thoát kim loại", unit: "J", defaultValue: 3.2e-19 }
                ]
            }
        ]
    },
    {
        id: "l12_10",
        grade: 12,
        chapter: "Chương X: Vật lý hạt nhân & Phóng xạ",
        title: "Độ hụt khối, Năng lượng liên kết & Định luật phóng xạ",
        miniSim: 'astronomy',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Hạt nhân nguyên tử được cấu tạo từ các nucleon (proton và neutron). Khối lượng của hạt nhân luôn nhỏ hơn tổng khối lượng của các nucleon riêng rẽ cấu thành nên nó một lượng gọi là độ hụt khối.</p>
            </div>
        `,
        formulas: [
            {
                id: "f12_20",
                grade: 12,
                cat: "Hạt nhân",
                name: "Độ hụt khối của hạt nhân nguyên tử",
                eq: "\\Delta m = [Zm_p + (A-Z)m_n] - m_{hn}",
                jsEq: "(vars.Z * 1.007276 + (vars.A - vars.Z) * 1.008665) - vars.m_hn",
                intro: "Chênh lệch giữa tổng khối lượng các nucleon tự do và khối lượng hạt nhân liên kết.",
                detail: "Tính bằng đơn vị u (1 u ≈ 931.5 MeV/c²). mp ≈ 1.007276 u, mn ≈ 1.008665 u.",
                frequency: 5,
                variables: [
                    { symbol: "Z", name: "Số proton (Z)", unit: "", defaultValue: 2 },
                    { symbol: "A", name: "Số khối (A)", unit: "", defaultValue: 4 },
                    { symbol: "m_hn", name: "Khối lượng thực nghiệm hạt nhân", unit: "u", defaultValue: 4.0015 }
                ]
            },
            {
                id: "f12_21",
                grade: 12,
                cat: "Hạt nhân",
                name: "Năng lượng liên kết của hạt nhân",
                eq: "W_{lk} = \\Delta m \\cdot c^2",
                jsEq: "vars.dm * 931.5",
                intro: "Năng lượng tỏa ra khi các nucleon riêng rẽ liên kết tạo thành hạt nhân.",
                detail: "Năng lượng liên kết riêng Wlk/A đặc trưng cho độ bền vững của hạt nhân. Các hạt nhân có số khối 50 < A < 70 (như Fe) là bền vững nhất.",
                frequency: 5,
                variables: [
                    { symbol: "dm", name: "Độ hụt khối (Delta m)", unit: "u", defaultValue: 0.03038 }
                ]
            },
            {
                id: "f12_22",
                grade: 12,
                cat: "Phóng xạ",
                name: "Định luật phân rã phóng xạ",
                eq: "N(t) = N_0 \\cdot 2^{-\\frac{t}{T}} = N_0 e^{-\\lambda t}",
                jsEq: "vars.N0 * (2 ^ (-vars.t / vars.T))",
                intro: "Số hạt nhân phóng xạ còn lại sau thời gian t.",
                detail: "T là chu kỳ bán rã (thời gian để một nửa số hạt nhân ban đầu phân rã).",
                frequency: 5,
                variables: [
                    { symbol: "N0", name: "Số hạt nhân ban đầu", unit: "hạt", defaultValue: 1e12 },
                    { symbol: "t", name: "Thời gian phân rã", unit: "ngày", defaultValue: 16 },
                    { symbol: "T", name: "Chu kỳ bán rã", unit: "ngày", defaultValue: 8 }
                ]
            }
        ]
    }
];
