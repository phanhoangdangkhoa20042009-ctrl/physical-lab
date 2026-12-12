import { Lesson } from '@/src/domain/types';

export const GRADE_10_LESSONS: Lesson[] = [
    {
        id: "l10_1",
        grade: 10,
        chapter: "Chương I: Mở đầu & Sai số phép đo",
        title: "Khái quát về Vật lý học & Sai số thực hành",
        miniSim: 'projectile',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Vật lý học là ngành khoa học tự nhiên nghiên cứu về các dạng vận động của vật chất và năng lượng. Trong thực nghiệm vật lý, mọi phép đo đều đi kèm với sai số do dụng cụ và người quan sát.</p>
                <div class="bg-amber-50 p-4 rounded-2xl border-l-4 border-[#C83000] font-medium">
                    <h4 class="font-black text-[#263D5B] mb-1">Quy tắc ghi kết quả phép đo chuẩn:</h4>
                    <p>Kết quả phép đo đại lượng A được viết dưới dạng: <code>A = \\bar{A} \\pm \\Delta A</code>, trong đó \\bar{A} là giá trị trung bình và \\Delta A là sai số tuyệt đối.</p>
                </div>
            </div>
        `,
        formulas: [
            {
                id: "f10_01",
                grade: 10,
                cat: "Sai số",
                name: "Sai số tuyệt đối của phép đo",
                eq: "\\Delta A = \\overline{\\Delta A} + \\Delta A_{dc}",
                jsEq: "vars.dAdc + vars.dA_tb",
                intro: "Tổng sai số ngẫu nhiên và sai số dụng cụ.",
                detail: "Sai số dụng cụ thường lấy bằng nửa độ chia nhỏ nhất hoặc một độ chia nhỏ nhất trên thang đo.",
                frequency: 4,
                variables: [
                    { symbol: "dA_tb", name: "Sai số ngẫu nhiên trung bình", unit: "SI", defaultValue: 0.02 },
                    { symbol: "dAdc", name: "Sai số dụng cụ", unit: "SI", defaultValue: 0.01 }
                ]
            },
            {
                id: "f10_02",
                grade: 10,
                cat: "Sai số",
                name: "Sai số tỉ đối (Sai số phần trăm)",
                eq: "\\delta A = \\frac{\\Delta A}{\\bar{A}} \\times 100\\%",
                jsEq: "(vars.dA / vars.A_tb) * 100",
                intro: "Đặc trưng cho độ chính xác của phép đo.",
                detail: "Phép đo càng chính xác khi sai số tỉ đối delta A càng nhỏ.",
                frequency: 4,
                variables: [
                    { symbol: "dA", name: "Sai số tuyệt đối", unit: "SI", defaultValue: 0.05 },
                    { symbol: "A_tb", name: "Giá trị trung bình", unit: "SI", defaultValue: 5 }
                ]
            }
        ]
    },
    {
        id: "l10_2",
        grade: 10,
        chapter: "Chương II: Mô tả chuyển động",
        title: "Độ dịch chuyển, Vận tốc & Tốc độ",
        miniSim: 'projectile',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Khác với quãng đường đi được (đại lượng vô hướng luôn dương), độ dịch chuyển là một đại lượng vectơ nối vị trí đầu và vị trí cuối của chuyển động.</p>
                <div class="bg-amber-50 p-4 rounded-2xl border-l-4 border-[#C83000] font-medium">
                    <p>Vận tốc trung bình bằng độ dịch chuyển chia cho khoảng thời gian: <code>\\vec{v} = \\frac{\\Delta\\vec{d}}{\\Delta t}</code>.</p>
                </div>
            </div>
        `,
        formulas: [
            {
                id: "f10_03",
                grade: 10,
                cat: "Động học",
                name: "Tốc độ trung bình",
                eq: "v_{tb} = \\frac{s}{t}",
                jsEq: "vars.s / vars.t",
                intro: "Đại lượng đặc trưng cho mức độ nhanh chậm của chuyển động.",
                detail: "s là tổng quãng đường vật đi được trong khoảng thời gian t.",
                frequency: 5,
                variables: [
                    { symbol: "s", name: "Quãng đường", unit: "m", defaultValue: 100 },
                    { symbol: "t", name: "Thời gian", unit: "s", defaultValue: 10 }
                ]
            },
            {
                id: "f10_04",
                grade: 10,
                cat: "Động học",
                name: "Vận tốc trung bình",
                eq: "v = \\frac{d}{t}",
                jsEq: "vars.d / vars.t",
                intro: "Đặc trưng cho độ biến thiên vị trí theo thời gian.",
                detail: "d là độ dịch chuyển của vật (có thể âm, dương hoặc bằng 0).",
                frequency: 5,
                variables: [
                    { symbol: "d", name: "Độ dịch chuyển", unit: "m", defaultValue: 80 },
                    { symbol: "t", name: "Thời gian dịch chuyển", unit: "s", defaultValue: 8 }
                ]
            }
        ]
    },
    {
        id: "l10_3",
        grade: 10,
        chapter: "Chương III: Chuyển động biến đổi đều",
        title: "Gia tốc & Chuyển động thẳng biến đổi đều",
        miniSim: 'projectile',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Chuyển động thẳng biến đổi đều là chuyển động có quỹ đạo là đường thẳng và gia tốc là hằng số không đổi theo thời gian.</p>
                <div class="bg-amber-50 p-4 rounded-2xl border-l-4 border-[#C83000]">
                    <p class="font-bold">Hệ thức độc lập thời gian: <code>v^2 - v_0^2 = 2ad</code>.</p>
                </div>
            </div>
        `,
        formulas: [
            {
                id: "f10_05",
                grade: 10,
                cat: "Động học",
                name: "Vận tốc tức thời",
                eq: "v = v_0 + at",
                jsEq: "vars.v0 + vars.a * vars.t",
                intro: "Vận tốc tại thời điểm t trong chuyển động thẳng biến đổi đều.",
                detail: "Gia tốc a cùng dấu v0 khi nhanh dần đều, trái dấu v0 khi chậm dần đều.",
                frequency: 5,
                variables: [
                    { symbol: "v0", name: "Vận tốc ban đầu", unit: "m/s", defaultValue: 5 },
                    { symbol: "a", name: "Gia tốc", unit: "m/s²", defaultValue: 2 },
                    { symbol: "t", name: "Thời gian", unit: "s", defaultValue: 4 }
                ]
            },
            {
                id: "f10_06",
                grade: 10,
                cat: "Động học",
                name: "Độ dịch chuyển biến đổi đều",
                eq: "d = v_0t + \\frac{1}{2}at^2",
                jsEq: "vars.v0 * vars.t + 0.5 * vars.a * (vars.t ^ 2)",
                intro: "Độ dịch chuyển sau khoảng thời gian t.",
                detail: "Nếu vật chuyển động không đổi chiều, độ dịch chuyển d bằng quãng đường s.",
                frequency: 5,
                variables: [
                    { symbol: "v0", name: "Vận tốc ban đầu", unit: "m/s", defaultValue: 4 },
                    { symbol: "a", name: "Gia tốc", unit: "m/s²", defaultValue: 1.5 },
                    { symbol: "t", name: "Thời gian", unit: "s", defaultValue: 6 }
                ]
            },
            {
                id: "f10_07",
                grade: 10,
                cat: "Động học",
                name: "Hệ thức độc lập thời gian Torricelli",
                eq: "v^2 - v_0^2 = 2ad",
                jsEq: "sqrt((vars.v0 ^ 2) + 2 * vars.a * vars.d)",
                intro: "Liên hệ giữa vận tốc, gia tốc và độ dịch chuyển không phụ thuộc thời gian.",
                detail: "Công thức áp dụng nhanh khi đề bài không cung cấp biến số thời gian t.",
                frequency: 5,
                variables: [
                    { symbol: "v0", name: "Vận tốc đầu", unit: "m/s", defaultValue: 0 },
                    { symbol: "a", name: "Gia tốc", unit: "m/s²", defaultValue: 2.5 },
                    { symbol: "d", name: "Độ dịch chuyển", unit: "m", defaultValue: 20 }
                ]
            }
        ]
    },
    {
        id: "l10_4",
        grade: 10,
        chapter: "Chương IV: Rơi tự do & Chuyển động ném",
        title: "Sự rơi tự do & Chuyển động ném ngang, ném xiên",
        miniSim: 'projectile',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Sự rơi tự do là sự rơi của một vật chỉ dưới tác dụng của trọng lực. Chuyển động ném xiên được phân tích thành chuyển động thẳng đều theo phương ngang và chuyển động biến đổi đều theo phương thẳng đứng.</p>
            </div>
        `,
        formulas: [
            {
                id: "f10_08",
                grade: 10,
                cat: "Rơi tự do",
                name: "Vận tốc rơi tự do",
                eq: "v = gt = \\sqrt{2gh}",
                jsEq: "sqrt(2 * 9.81 * vars.h)",
                intro: "Vận tốc chạm đất của vật rơi tự do từ độ cao h.",
                detail: "Gia tốc trọng trường chuẩn g = 9.81 m/s² tại mặt đất.",
                frequency: 5,
                variables: [
                    { symbol: "h", name: "Độ cao rơi", unit: "m", defaultValue: 45 }
                ]
            },
            {
                id: "f10_09",
                grade: 10,
                cat: "Ném xiên",
                name: "Tầm xa của vật ném xiên",
                eq: "L = \\frac{v_0^2 \\sin 2\\alpha}{g}",
                jsEq: "((vars.v0 ^ 2) * sin(2 * vars.alpha * 3.14159 / 180)) / 9.81",
                intro: "Tầm xa cực đại đạt được khi góc ném alpha = 45 độ.",
                detail: "Bỏ qua lực cản của không khí.",
                frequency: 5,
                variables: [
                    { symbol: "v0", name: "Vận tốc ban đầu", unit: "m/s", defaultValue: 25 },
                    { symbol: "alpha", name: "Góc ném", unit: "độ", defaultValue: 45 }
                ]
            },
            {
                id: "f10_10",
                grade: 10,
                cat: "Ném xiên",
                name: "Tầm bay cao cực đại",
                eq: "H = \\frac{v_0^2 \\sin^2\\alpha}{2g}",
                jsEq: "((vars.v0 * sin(vars.alpha * 3.14159 / 180)) ^ 2) / (2 * 9.81)",
                intro: "Độ cao cực đại mà vật đạt được so với điểm ném.",
                detail: "Tại đỉnh quỹ đạo, vận tốc theo phương thẳng đứng vy = 0.",
                frequency: 4,
                variables: [
                    { symbol: "v0", name: "Vận tốc ban đầu", unit: "m/s", defaultValue: 20 },
                    { symbol: "alpha", name: "Góc ném", unit: "độ", defaultValue: 60 }
                ]
            }
        ]
    },
    {
        id: "l10_5",
        grade: 10,
        chapter: "Chương V: Ba định luật Newton",
        title: "Định luật I, II và III Newton",
        miniSim: 'collision_pro',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Ba định luật Newton đặt nền tảng cho Cơ học cổ điển. Lực không phải là nguyên nhân duy trì chuyển động mà là nguyên nhân làm thay đổi vận tốc (gây ra gia tốc) của vật.</p>
            </div>
        `,
        formulas: [
            {
                id: "f10_11",
                grade: 10,
                cat: "Động lực học",
                name: "Định luật II Newton",
                eq: "\\vec{F} = m\\vec{a}",
                jsEq: "vars.m * vars.a",
                intro: "Gia tốc của một vật cùng hướng với lực tác dụng lên vật.",
                detail: "Độ lớn của gia tốc tỉ lệ thuận với độ lớn của lực và tỉ lệ nghịch với khối lượng của vật.",
                frequency: 5,
                variables: [
                    { symbol: "m", name: "Khối lượng", unit: "kg", defaultValue: 2.5 },
                    { symbol: "a", name: "Gia tốc", unit: "m/s²", defaultValue: 4 }
                ]
            },
            {
                id: "f10_12",
                grade: 10,
                cat: "Động lực học",
                name: "Định luật III Newton (Lực và phản lực)",
                eq: "\\vec{F}_{AB} = -\\vec{F}_{BA}",
                jsEq: "vars.FAB",
                intro: "Trong mọi tương tác, lực và phản lực luôn xuất hiện theo từng cặp trực đối.",
                detail: "Lực và phản lực cùng phương, ngược chiều, cùng độ lớn và đặt vào hai vật khác nhau.",
                frequency: 4,
                variables: [
                    { symbol: "FAB", name: "Lực tác dụng của A lên B", unit: "N", defaultValue: 50 }
                ]
            }
        ]
    },
    {
        id: "l10_6",
        grade: 10,
        chapter: "Chương VI: Các lực cơ học trong thực tế",
        title: "Trọng lực, Lực ma sát & Lực đàn hồi Hooke",
        miniSim: 'lab',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Khảo sát các lực cơ học thường gặp: trọng lực (lực hút Trái Đất), lực ma sát trượt (cản trở chuyển động) và lực đàn hồi của lò xo.</p>
            </div>
        `,
        formulas: [
            {
                id: "f10_13",
                grade: 10,
                cat: "Lực cơ học",
                name: "Trọng lực tác dụng lên vật",
                eq: "P = mg",
                jsEq: "vars.m * 9.81",
                intro: "Lực hấp dẫn mà Trái Đất tác dụng lên vật.",
                detail: "Điểm đặt tại trọng tâm của vật, phương thẳng đứng, chiều hướng về tâm Trái Đất.",
                frequency: 5,
                variables: [
                    { symbol: "m", name: "Khối lượng", unit: "kg", defaultValue: 60 }
                ]
            },
            {
                id: "f10_14",
                grade: 10,
                cat: "Lực cơ học",
                name: "Lực ma sát trượt",
                eq: "F_{mst} = \\mu_t N",
                jsEq: "vars.mu * vars.N",
                intro: "Lực ma sát xuất hiện ở mặt tiếp xúc khi vật trượt trên bề mặt.",
                detail: "Hệ số ma sát mu không có đơn vị, phụ thuộc vào bản chất và tình trạng của hai mặt tiếp xúc.",
                frequency: 5,
                variables: [
                    { symbol: "mu", name: "Hệ số ma sát trượt", unit: "", defaultValue: 0.2 },
                    { symbol: "N", name: "Áp lực pháp tuyến", unit: "N", defaultValue: 200 }
                ]
            },
            {
                id: "f10_15",
                grade: 10,
                cat: "Lực cơ học",
                name: "Định luật Hooke về lực đàn hồi lò xo",
                eq: "F_{dh} = k|\\Delta l|",
                jsEq: "vars.k * vars.dl",
                intro: "Lực đàn hồi của lò xo tỉ lệ thuận với độ biến dạng của nó.",
                detail: "k là độ cứng của lò xo (N/m). Chỉ áp dụng trong giới hạn đàn hồi.",
                frequency: 5,
                variables: [
                    { symbol: "k", name: "Độ cứng lò xo", unit: "N/m", defaultValue: 100 },
                    { symbol: "dl", name: "Độ biến dạng (|Delta l|)", unit: "m", defaultValue: 0.05 }
                ]
            }
        ]
    },
    {
        id: "l10_7",
        grade: 10,
        chapter: "Chương VII: Chuyển động tròn đều",
        title: "Tốc độ góc, Gia tốc hướng tâm & Lực hướng tâm",
        miniSim: 'astronomy',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Chuyển động tròn đều có tốc độ dài không đổi nhưng hướng của vectơ vận tốc luôn thay đổi, do đó luôn có gia tốc hướng vào tâm quỹ đạo.</p>
            </div>
        `,
        formulas: [
            {
                id: "f10_16",
                grade: 10,
                cat: "Chuyển động tròn",
                name: "Liên hệ giữa tốc độ dài và tốc độ góc",
                eq: "v = \\omega r",
                jsEq: "vars.omega * vars.r",
                intro: "Liên hệ giữa tốc độ tiếp tuyến và tốc độ quay.",
                detail: "omega đo bằng rad/s, r là bán kính quỹ đạo tròn.",
                frequency: 5,
                variables: [
                    { symbol: "omega", name: "Tốc độ góc", unit: "rad/s", defaultValue: 10 },
                    { symbol: "r", name: "Bán kính quỹ đạo", unit: "m", defaultValue: 0.5 }
                ]
            },
            {
                id: "f10_17",
                grade: 10,
                cat: "Chuyển động tròn",
                name: "Gia tốc hướng tâm",
                eq: "a_{ht} = \\frac{v^2}{r} = \\omega^2 r",
                jsEq: "(vars.v ^ 2) / vars.r",
                intro: "Đặc trưng cho sự biến đổi về hướng của vận tốc.",
                detail: "Vectơ gia tốc hướng tâm luôn vuông góc với vận tốc và hướng vào tâm quỹ đạo.",
                frequency: 5,
                variables: [
                    { symbol: "v", name: "Tốc độ dài", unit: "m/s", defaultValue: 6 },
                    { symbol: "r", name: "Bán kính quỹ đạo", unit: "m", defaultValue: 1.2 }
                ]
            },
            {
                id: "f10_18",
                grade: 10,
                cat: "Chuyển động tròn",
                name: "Lực hướng tâm",
                eq: "F_{ht} = m\\frac{v^2}{r} = m\\omega^2 r",
                jsEq: "vars.m * (vars.v ^ 2) / vars.r",
                intro: "Hợp lực của các lực tác dụng lên vật chuyển động tròn đều.",
                detail: "Lực hướng tâm không phải là lực mới mà là hợp lực của các lực thực tế giữ vật trên quỹ đạo cong.",
                frequency: 4,
                variables: [
                    { symbol: "m", name: "Khối lượng", unit: "kg", defaultValue: 1.5 },
                    { symbol: "v", name: "Tốc độ dài", unit: "m/s", defaultValue: 4 },
                    { symbol: "r", name: "Bán kính", unit: "m", defaultValue: 0.8 }
                ]
            }
        ]
    },
    {
        id: "l10_8",
        grade: 10,
        chapter: "Chương VIII: Năng lượng, Công & Công suất",
        title: "Công cơ học, Công suất & Hiệu suất năng lượng",
        miniSim: 'lab',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Năng lượng là đại lượng đặc trưng cho khả năng sinh công của vật. Công suất đặc trưng cho tốc độ sinh công của lực.</p>
            </div>
        `,
        formulas: [
            {
                id: "f10_19",
                grade: 10,
                cat: "Năng lượng",
                name: "Công cơ học của lực không đổi",
                eq: "A = Fs\\cos\\alpha",
                jsEq: "vars.F * vars.s * cos(vars.alpha * 3.14159 / 180)",
                intro: "Năng lượng truyền cho vật thông qua lực tác dụng.",
                detail: "Công phát động khi 0 <= alpha < 90 độ, công cản khi 90 < alpha <= 180 độ, công triệt tiêu khi alpha = 90 độ.",
                frequency: 5,
                variables: [
                    { symbol: "F", name: "Lực tác dụng", unit: "N", defaultValue: 100 },
                    { symbol: "s", name: "Quãng đường dịch chuyển", unit: "m", defaultValue: 15 },
                    { symbol: "alpha", name: "Góc hợp bởi lực và độ dời", unit: "độ", defaultValue: 0 }
                ]
            },
            {
                id: "f10_20",
                grade: 10,
                cat: "Năng lượng",
                name: "Công suất cơ học",
                eq: "\\mathcal{P} = \\frac{A}{t} = Fv",
                jsEq: "vars.A / vars.t",
                intro: "Đại lượng đo bằng công sinh ra trong một đơn vị thời gian.",
                detail: "Đơn vị Watt (W), 1 kW = 1000 W. Khi kéo vật vận tốc đều: P = Fv.",
                frequency: 5,
                variables: [
                    { symbol: "A", name: "Công thực hiện", unit: "J", defaultValue: 5000 },
                    { symbol: "t", name: "Thời gian sinh công", unit: "s", defaultValue: 10 }
                ]
            },
            {
                id: "f10_21",
                grade: 10,
                cat: "Năng lượng",
                name: "Hiệu suất chuyển hóa năng lượng",
                eq: "\\mathcal{H} = \\frac{A_{ich}}{A_{tp}} \\times 100\\%",
                jsEq: "(vars.A_ich / vars.A_tp) * 100",
                intro: "Tỉ số giữa năng lượng có ích và năng lượng toàn phần cung cấp.",
                detail: "Do ma sát và tỏa nhiệt hao phí, hiệu suất của mọi động cơ thực tế luôn nhỏ hơn 100%.",
                frequency: 4,
                variables: [
                    { symbol: "A_ich", name: "Công có ích", unit: "J", defaultValue: 800 },
                    { symbol: "A_tp", name: "Công toàn phần", unit: "J", defaultValue: 1000 }
                ]
            }
        ]
    },
    {
        id: "l10_9",
        grade: 10,
        chapter: "Chương IX: Động năng, Thế năng & Bảo toàn cơ năng",
        title: "Định lý động năng & Định luật bảo toàn cơ năng",
        miniSim: 'lab',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Cơ năng của một vật bằng tổng động năng và thế năng. Trong một hệ kín chỉ chịu tác dụng của lực thế (như trọng lực, lực đàn hồi), cơ năng được bảo toàn tuyệt đối.</p>
            </div>
        `,
        formulas: [
            {
                id: "f10_22",
                grade: 10,
                cat: "Cơ năng",
                name: "Động năng của vật chuyển động",
                eq: "W_d = \\frac{1}{2}mv^2",
                jsEq: "0.5 * vars.m * (vars.v ^ 2)",
                intro: "Dạng năng lượng vật có được do nó đang chuyển động.",
                detail: "Động năng tỉ lệ thuận với khối lượng và bình phương vận tốc của vật.",
                frequency: 5,
                variables: [
                    { symbol: "m", name: "Khối lượng", unit: "kg", defaultValue: 2 },
                    { symbol: "v", name: "Vận tốc", unit: "m/s", defaultValue: 10 }
                ]
            },
            {
                id: "f10_23",
                grade: 10,
                cat: "Cơ năng",
                name: "Thế năng trọng trường",
                eq: "W_t = mgz",
                jsEq: "vars.m * 9.81 * vars.z",
                intro: "Năng lượng tương tác giữa Trái Đất và vật phụ thuộc vào vị trí của vật.",
                detail: "z là độ cao của vật so với mốc thế năng đã chọn (mặt đất).",
                frequency: 5,
                variables: [
                    { symbol: "m", name: "Khối lượng", unit: "kg", defaultValue: 5 },
                    { symbol: "z", name: "Độ cao so với mốc", unit: "m", defaultValue: 12 }
                ]
            },
            {
                id: "f10_24",
                grade: 10,
                cat: "Cơ năng",
                name: "Định luật bảo toàn cơ năng",
                eq: "W = W_d + W_t = \\text{const}",
                jsEq: "0.5 * vars.m * (vars.v ^ 2) + vars.m * 9.81 * vars.z",
                intro: "Tổng động năng và thế năng của vật trong trường trọng lực không đổi.",
                detail: "Khi động năng cực đại thì thế năng bằng 0 và ngược lại.",
                frequency: 5,
                variables: [
                    { symbol: "m", name: "Khối lượng", unit: "kg", defaultValue: 3 },
                    { symbol: "v", name: "Vận tốc", unit: "m/s", defaultValue: 4 },
                    { symbol: "z", name: "Độ cao", unit: "m", defaultValue: 8 }
                ]
            }
        ]
    },
    {
        id: "l10_10",
        grade: 10,
        chapter: "Chương X: Động lượng & Cân bằng vật rắn",
        title: "Định luật bảo toàn động lượng & Moment lực",
        miniSim: 'collision_pro',
        content: `
            <div class="space-y-4 text-[#263D5B] text-sm leading-relaxed">
                <p>Động lượng là đại lượng vectơ đặc trưng cho khả năng truyền tương tác của chuyển động. Trong va chạm giữa các vật không chịu ngoại lực, tổng động lượng của hệ được bảo toàn.</p>
            </div>
        `,
        formulas: [
            {
                id: "f10_25",
                grade: 10,
                cat: "Động lượng",
                name: "Động lượng của chất điểm",
                eq: "\\vec{p} = m\\vec{v}",
                jsEq: "vars.m * vars.v",
                intro: "Vectơ động lượng cùng hướng với vectơ vận tốc của vật.",
                detail: "Đơn vị kg·m/s hoặc N·s.",
                frequency: 5,
                variables: [
                    { symbol: "m", name: "Khối lượng", unit: "kg", defaultValue: 1.5 },
                    { symbol: "v", name: "Vận tốc", unit: "m/s", defaultValue: 8 }
                ]
            },
            {
                id: "f10_26",
                grade: 10,
                cat: "Động lượng",
                name: "Xung lượng của lực & Độ biến thiên động lượng",
                eq: "\\vec{F}\\Delta t = \\Delta\\vec{p}",
                jsEq: "vars.F * vars.dt",
                intro: "Độ biến thiên động lượng của một vật bằng xung lượng của lực tác dụng.",
                detail: "Lực tác dụng trong thời gian càng ngắn thì lực tương tác va chạm sinh ra càng lớn.",
                frequency: 5,
                variables: [
                    { symbol: "F", name: "Lực tác dụng", unit: "N", defaultValue: 500 },
                    { symbol: "dt", name: "Thời gian va chạm", unit: "s", defaultValue: 0.05 }
                ]
            },
            {
                id: "f10_27",
                grade: 10,
                cat: "Tĩnh học",
                name: "Quy tắc Moment lực",
                eq: "M = Fd",
                jsEq: "vars.F * vars.d",
                intro: "Đại lượng đặc trưng cho tác dụng làm quay của lực quanh một trục cố định.",
                detail: "d là cánh tay đòn (khoảng cách vuông góc từ trục quay đến giá của lực).",
                frequency: 5,
                variables: [
                    { symbol: "F", name: "Lực làm quay", unit: "N", defaultValue: 80 },
                    { symbol: "d", name: "Cánh tay đòn", unit: "m", defaultValue: 0.35 }
                ]
            }
        ]
    }
];
