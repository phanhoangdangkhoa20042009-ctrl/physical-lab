import { Lesson } from '@/src/domain/types';

export const GRADE_10_LESSONS: Lesson[] = [
    {
        id: "l10_1",
        grade: 10,
        chapter: "Chương I: Động học chất điểm",
        title: "Chuyển động thẳng & Tròn đều",
        miniSim: 'car-motion',
        // User uploaded image for Motion
        image: "C:/Users/phanh/.gemini/antigravity/brain/6a70811d-fb30-4ec1-b681-fcecc97b96a3/uploaded_image_0_1768320812272.png",
        content: `
            <div class="space-y-6">
                <p class="text-xl font-light leading-relaxed">Động học chất điểm mở ra cánh cửa vào thế giới vật lý bằng việc nghiên cứu cách các vật thể di chuyển. Từ những chiếc xe đua F1 lao đi với tốc độ chóng mặt đến sự chuyển động tĩnh lặng của các hành tinh, tất cả đều tuân theo các quy luật của không gian và thời gian.</p>
                
                <div class="bg-indigo-900/30 p-6 rounded-2xl border-l-4 border-indigo-500 italic text-indigo-200">
                    "Chuyển động là thuộc tính cố hữu của vật chất. Không có vật chất nào không vận động." - Friedrich Engels
                </div>

                <h3 class="text-2xl font-bold text-white mt-8">💡 Lưu ý quan trọng</h3>
                <ul class="list-disc list-inside space-y-2 text-slate-300">
                    <li><strong class="text-indigo-400">Hệ quy chiếu:</strong> Chuyển động có tính tương đối. Một vật có thể đứng yên so với vật này nhưng lại chuyển động so với vật khác.</li>
                    <li><strong class="text-indigo-400">Chất điểm:</strong> Chỉ áp dụng khi kích thước vật rất nhỏ so với quỹ đạo. Ví dụ: Trái Đất quay quanh Mặt Trời là chất điểm, nhưng tự quay quanh trục thì không.</li>
                </ul>
            </div>
        `,
        sections: [
            {
                title: "1. Vận tốc & Tốc độ",
                content: `
                    <p>Phân biệt rõ hai khái niệm này:</p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div class="bg-emerald-900/20 p-4 rounded-xl border border-emerald-500/30">
                            <h4 class="font-bold text-emerald-400">Tốc độ (Scalar)</h4>
                            <p class="text-sm">Đại lượng vô hướng, luôn dương, đặc trưng cho sự nhanh chậm.</p>
                        </div>
                        <div class="bg-blue-900/20 p-4 rounded-xl border border-blue-500/30">
                            <h4 class="font-bold text-blue-400">Vận tốc (Vector)</h4>
                            <p class="text-sm">Đại lượng có hướng, cho biết hướng chuyển động và độ lớn.</p>
                        </div>
                    </div>
                `
            }
        ],
        formulas: [
            {
                id: "f10_1",
                grade: 10,
                cat: "Động học",
                name: "Chuyển động thẳng đều",
                eq: "x = x_0 + vt",
                intro: "Phương trình tọa độ theo thời gian.",
                detail: "Đồ thị x-t là đường thẳng xiên góc. Độ dốc của đường thẳng chính là giá trị vận tốc v.",
                frequency: 3,
                image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=2070&auto=format&fit=crop", // Speed car
                vectors: [{ symbol: "v", label: "Vận tốc", color: "#3b82f6", type: "velocity" }],
                variables: [{ symbol: "x", name: "Tọa độ", unit: "m" }, { symbol: "v", name: "Vận tốc", unit: "m/s" }, { symbol: "t", name: "Thời gian", unit: "s" }]
            },
            {
                id: "f10_2",
                grade: 10,
                cat: "Động học",
                name: "Biến đổi đều",
                eq: "x = x_0 + v_0t + \\frac{1}{2}at^2",
                intro: "Phương trình chuyển động tổng quát.",
                detail: "Đây là dạng phương trình bậc 2 (Parabol). Nếu a > 0: Parabol quay bề lõm lên trên (nhanh dần theo chiều dương).",
                frequency: 5,
                image: "https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?q=80&w=2128&auto=format&fit=crop", // Rocket launch
                variables: [{ symbol: "x", name: "Tọa độ", unit: "m" }, { symbol: "v_0", name: "Vận tốc đầu", unit: "m/s" }, { symbol: "a", name: "Gia tốc", unit: "m/s²" }, { symbol: "t", name: "Thời gian", unit: "s" }]
            },
            { id: "f10_5", grade: 10, cat: "Động học", name: "Chuyển động tròn đều", eq: "a_{ht} = \\frac{v^2}{R}", intro: "Gia tốc hướng tâm.", detail: "Giữ vật luôn đổi hướng để tạo nên quỹ đạo tròn.", frequency: 3, image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=2070&auto=format&fit=crop" }
        ]
    },
    {
        id: "l10_2",
        grade: 10,
        chapter: "Chương II: Động lực học chất điểm",
        title: "Các định luật Newton & Lực cơ học",
        miniSim: 'forces-block',
        image: "C:/Users/phanh/.gemini/antigravity/brain/6a70811d-fb30-4ec1-b681-fcecc97b96a3/uploaded_image_1_1768320812272.png",
        content: "<p>Chuyến du hành tìm hiểu NGUYÊN NHÂN của chuyển động. Tại sao vật này đứng yên, vật kia lại bay đi?</p>",
        sections: [
            {
                title: "Isaac Newton (1642 - 1727)",
                content: `
                    <div class="flex items-center gap-6">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/3/39/GodfreyKneller-IsaacNewton-1689.jpg" class="w-32 h-32 rounded-full object-cover border-4 border-indigo-500/50 shadow-lg" alt="Newton" />
                        <div>
                           <p>Thiên tài vĩ đại nhất lịch sử Vật lý. Ông đã thống nhất chuyển động của quả táo rơi và Mặt Trăng quay quanh Trái Đất bằng định luật Vạn vật hấp dẫn.</p>
                           <p class="text-sm text-slate-400 mt-2">"Tôi chỉ như một đứa trẻ vui chơi trên bãi biển, tìm được hòn sỏi nhẵn hay vỏ sò đẹp, trong khi đại dương chân lý vĩ đại vẫn còn bí ẩn trước mắt."</p>
                        </div>
                    </div>
                `
            }
        ],
        formulas: [
            {
                id: "f10_6",
                grade: 10,
                cat: "Động lực học",
                name: "Định luật II Newton",
                eq: "\\vec{F}_{hl} = m\\vec{a}",
                intro: "Trái tim của Cơ học cổ điển.",
                detail: "Lực là nguyên nhân gây ra gia tốc (sự biến đổi vận tốc). Khối lượng m là mức quán tính.",
                frequency: 5,
                image: "https://plus.unsplash.com/premium_photo-1677103216833-281b371bfab4?q=80&w=2070&auto=format&fit=crop" // Abstract Force
            },
            { id: "f10_7", grade: 10, cat: "Động lực học", name: "Lực hấp dẫn", eq: "F = G\\frac{m_1m_2}{r^2}", intro: "Vạn vật hấp dẫn.", detail: "G = 6.67e-11. Giải thích quỹ đạo hành tinh.", frequency: 4, image: "https://images.unsplash.com/photo-1614730341194-75c60740a2d3?q=80&w=2070&auto=format&fit=crop" }
        ]
    },
    {
        id: "l10_3",
        grade: 10,
        chapter: "Chương III: Cân bằng & Chuyển động của vật rắn",
        title: "Cân bằng lực & Moment",
        content: "<p>Điều kiện cân bằng của vật rắn. Moment lực.</p>",
        formulas: [
            { id: "f10_10", grade: 10, cat: "Tĩnh học", name: "Moment lực", eq: "M = F.d", intro: "Tác dụng làm quay.", detail: "d: cánh tay đòn.", frequency: 4 },
            { id: "f10_11", grade: 10, cat: "Tĩnh học", name: "Điều kiện cân bằng", eq: "\\sum \\vec{F} = 0", intro: "Tổng hợp lực bằng 0.", detail: "Vật đứng yên hoặc thẳng đều.", frequency: 4 }
        ]
    },
    {
        id: "l10_4",
        grade: 10,
        chapter: "Chương IV: Các định luật bảo toàn",
        title: "Công & Năng lượng",
        miniSim: 'pendulum',
        content: "<p>Bảo toàn động lượng, Cơ năng, Công cơ học.</p>",
        sections: [
            { title: "Định luật bảo toàn cơ năng", content: "<p>W = Wđ + Wt = const (trong hệ kín).</p>" }
        ],
        formulas: [
            { id: "f10_12", grade: 10, cat: "Năng lượng", name: "Công cơ học", eq: "A = F.s.\\cos\\alpha", intro: "Công sinh ra.", detail: "Đơn vị Joule.", frequency: 4 },
            { id: "f10_13", grade: 10, cat: "Năng lượng", name: "Động năng", eq: "W_d = \\frac{1}{2}mv^2", intro: "Năng lượng chuyển động.", detail: "Luôn dương.", frequency: 5 },
            { id: "f10_14", grade: 10, cat: "Năng lượng", name: "Thế năng", eq: "W_t = mgh", intro: "Năng lượng vị trí.", detail: "Phụ thuộc mốc thế năng.", frequency: 4 },
            { id: "f10_15", grade: 10, cat: "Năng lượng", name: "Cơ năng", eq: "W = W_d + W_t", intro: "Bảo toàn cơ năng.", detail: "Tổng động năng và thế năng.", frequency: 5 }
        ]
    },
    {
        id: "l10_5",
        grade: 10,
        chapter: "Chương V: Chất khí",
        title: "Thuyết động học phân tử & Các đẳng quá trình",
        content: "<p>Phương trình trạng thái khí lý tưởng. Các định luật Boyle-Mariotte, Charles, Gay-Lussac.</p>",
        formulas: [
            { id: "f10_16", grade: 10, cat: "Nhiệt học", name: "PTCP Khí lí tưởng", eq: "pV = nRT", intro: "Clapeyron-Mendeleev.", detail: "R = 8.31 J/mol.K", frequency: 5 },
            { id: "f10_17", grade: 10, cat: "Nhiệt học", name: "Định luật Boyle", eq: "p_1V_1 = p_2V_2", intro: "Đẳng nhiệt.", detail: "Nhiệt độ không đổi.", frequency: 4 },
            { id: "f10_18", grade: 10, cat: "Nhiệt học", name: "Định luật Charles", eq: "\\frac{V_1}{T_1} = \\frac{V_2}{T_2}", intro: "Đẳng áp.", detail: "Áp suất không đổi.", frequency: 3 }
        ]
    },
    {
        id: "l10_6",
        grade: 10,
        chapter: "Chương VI: Cơ sở của Nhiệt động lực học",
        title: "Nguyên lý I & II NĐLH",
        content: "<p>Nội năng, Nhiệt lượng, Công. Các nguyên lý nhiệt động lực học.</p>",
        formulas: [
            { id: "f10_19", grade: 10, cat: "Nhiệt học", name: "Nguyên lý I NĐLH", eq: "\\Delta U = A + Q", intro: "Bảo toàn năng lượng.", detail: "Q>0: Thu nhiệt. A>0: Nhận công.", frequency: 5 }
        ]
    },
    {
        id: "l10_7",
        grade: 10,
        chapter: "Chương VII: Chất rắn và Chất lỏng & Sự chuyển thể",
        title: "Biến dạng cơ & Sự nở dài",
        content: "<p>Cơ sở vật lý của chất rắn và lỏng. Sự nở dài, nở khối. Lực căng bề mặt.</p>",
        formulas: [
            { id: "f10_20", grade: 10, cat: "Vật chất", name: "Nở dài", eq: "\\Delta l = l_0\\alpha\\Delta t", intro: "Sự giãn nở vì nhiệt.", detail: "Alpha: hệ số nở dài.", frequency: 3 },
            { id: "f10_21", grade: 10, cat: "Vật chất", name: "Lực căng bề mặt", eq: "F = \\sigma l", intro: "Suất căng bề mặt.", detail: "Sigma: hệ số căng bề mặt.", frequency: 2 }
        ]
    }
];
