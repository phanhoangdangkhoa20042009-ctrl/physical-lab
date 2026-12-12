import { Formula, Lesson } from './types';

export { EVENTS_DATA, SCIENTISTS_DATA } from './data/history';

export const LESSONS_DB: Lesson[] = [
    // ================= LỚP 10 =================
    {
        id: "l10_1",
        grade: 10,
        chapter: "Chương I: Động học chất điểm",
        title: "Chuyển động thẳng & Tròn đều",
        miniSim: 'car-motion',
        content: `
            <p class="mb-4 text-lg">Động học chất điểm nghiên cứu sự chuyển động của các vật thể mà không xét đến nguyên nhân gây ra chuyển động đó. Chúng ta sẽ làm quen với các khái niệm cơ bản như vận tốc, gia tốc, và các dạng chuyển động cơ bản: thẳng đều, thẳng biến đổi đều và tròn đều.</p>
            <p>Việc hiểu rõ các phương trình động học là bước đệm quan trọng để giải quyết các bài toán phức tạp hơn trong Động lực học sau này.</p>
        `,
        sections: [
            {
                title: "1. Các khái niệm cơ bản",
                content: `
                    <ul class="list-disc pl-5 space-y-2">
                        <li><strong>Chất điểm:</strong> Vật có kích thước rất nhỏ so với phạm vi chuyển động của nó.</li>
                        <li><strong>Hệ quy chiếu:</strong> Gồm vật làm mốc, hệ tọa độ, mốc thời gian và đồng hồ. Giúp xác định vị trí của vật.</li>
                        <li><strong>Vận tốc (v):</strong> Đại lượng vector đặc trưng cho sự nhanh chậm và hướng chuyển động. $$v = \\frac{\\Delta x}{\\Delta t}$$</li>
                        <li><strong>Gia tốc (a):</strong> Đại lượng vector đặc trưng cho sự thay đổi của vận tốc theo thời gian. $$a = \\frac{\\Delta v}{\\Delta t}$$</li>
                    </ul>
                `
            },
            {
                title: "2. Chuyển động thẳng biến đổi đều",
                content: `
                    <p>Là chuyển động có quỹ đạo là đường thẳng và độ lớn vận tốc tăng (nhanh dần) hoặc giảm (chậm dần) đều theo thời gian.</p>
                    <ul class="list-disc pl-5 space-y-2 mt-2">
                        <li><strong>Gia tốc:</strong> Không đổi (hằng số).</li>
                        <li><strong>Vận tốc:</strong> Hàm bậc nhất theo thời gian ($v = v_0 + at$).</li>
                        <li><strong>Tọa độ:</strong> Hàm bậc hai theo thời gian ($x = x_0 + v_0t + \\frac{1}{2}at^2$).</li>
                    </ul>
                `
            }
        ],
        concepts: [
            { id: "c_kine", label: "Động học", description: "Nghiên cứu chuyển động." },
            { id: "c_types", label: "Dạng chuyển động", description: "Thẳng đều, Biến đổi đều, Tròn đều." },
            { id: "c_quan", label: "Đại lượng", description: "Vận tốc, Gia tốc, Tọa độ." }
        ],
        formulas: [
            {
                id: "f10_1", grade: 10, cat: "Động học", name: "Chuyển động thẳng đều", eq: "x = x_0 + vt",
                intro: "Phương trình tọa độ của chuyển động thẳng đều.",
                detail: `
Chuyển động thẳng đều là chuyển động có quỹ đạo là đường thẳng và tốc độ trung bình như nhau trên mọi quãng đường.

1. Đặc điểm:
   - Vận tốc v là hằng số (không đổi cả về hướng và độ lớn).
   - Gia tốc a = 0.
   - Quãng đường đi được tỉ lệ thuận với thời gian: s = v.t

2. Phương trình chuyển động (Phương trình tọa độ):
   $$ x = x_0 + vt $$
   Trong đó:
   - x: Tọa độ tại thời điểm t.
   - x0: Tọa độ ban đầu (tại t = 0).
   - v: Vận tốc (mang dấu dương nếu chuyển động cùng chiều dương, âm nếu ngược chiều).
   - t: Thời gian chuyển động.

3. Đồ thị:
   - Đồ thị tọa độ - thời gian (x-t): Là một đường thẳng xiên góc. Hệ số góc (độ dốc) chính là vận tốc v.
   - Đồ thị vận tốc - thời gian (v-t): Là một đường thẳng song song với trục hoành (Ot).
                `,
                variables: [
                    { symbol: "x", name: "Tọa độ", unit: "m" },
                    { symbol: "x_0", name: "Tọa độ đầu", unit: "m" },
                    { symbol: "v", name: "Vận tốc", unit: "m/s" },
                    { symbol: "t", name: "Thời gian", unit: "s" }
                ],
                tags: ["Cơ bản"], frequency: 3,
                vectors: [{ symbol: "v", label: "Vận tốc", color: "#3b82f6", type: "velocity" }],
                jsEq: "vars.x_0 + vars.v * vars.t"
            },
            {
                id: "f10_2", grade: 10, cat: "Động học", name: "Vận tốc (Biến đổi đều)", eq: "v = v_0 + at",
                intro: "Công thức tính vận tốc tức thời.",
                detail: `
Công thức vận tốc trong chuyển động thẳng biến đổi đều (nhanh dần đều hoặc chậm dần đều).

1. Biểu thức:
   $$ v = v_0 + at $$
   - v: Vận tốc tại thời điểm t.
   - v0: Vận tốc ban đầu.
   - a: Gia tốc.
   - t: Thời gian.

2. Quy ước dấu (rất quan trọng):
   Chọn chiều dương là chiều chuyển động ban đầu (v0 > 0).
   - Nhanh dần đều: a cùng dấu với v0 (a > 0).
   - Chậm dần đều: a trái dấu với v0 (a < 0).
                `,
                variables: [
                    { symbol: "v", name: "Vận tốc", unit: "m/s" }, { symbol: "v_0", name: "Vận tốc đầu", unit: "m/s" }, { symbol: "a", name: "Gia tốc", unit: "m/s²" }, { symbol: "t", name: "Thời gian", unit: "s" }
                ],
                frequency: 5, vectors: [{ symbol: "v", label: "Vận tốc", color: "#3b82f6", type: "velocity" }, { symbol: "a", label: "Gia tốc", color: "#ef4444", type: "acceleration" }],
                jsEq: "vars.v_0 + vars.a * vars.t"
            },
            {
                id: "f10_5", grade: 10, cat: "Động học", name: "Chuyển động tròn đều", eq: "a_{ht} = \\frac{v^2}{r} = \\omega^2 r",
                intro: "Gia tốc hướng tâm.",
                detail: "Trong chuyển động tròn đều, tuy độ lớn vận tốc không đổi nhưng hướng vận tốc luôn thay đổi, sinh ra gia tốc hướng tâm luôn hướng vào tâm quỹ đạo.",
                variables: [
                    { symbol: "a_ht", name: "Gia tốc HT", unit: "m/s²" }, { symbol: "v", name: "Tốc độ dài", unit: "m/s" }, { symbol: "r", name: "Bán kính", unit: "m" }, { symbol: "omega", name: "Tốc độ góc", unit: "rad/s" }
                ],
                frequency: 3,
                jsEq: "(vars.v * vars.v) / vars.r"
            }
        ]
    },
    {
        id: "l10_2",
        grade: 10,
        chapter: "Chương II: Động lực học chất điểm",
        title: "Các định luật Newton & Lực cơ học",
        content: `
            <p class="mb-4 text-lg">Động lực học là phần vật lý nghiên cứu về nguyên nhân gây ra chuyển động và sự thay đổi chuyển động của vật thể. Trong chương này, chúng ta sẽ tìm hiểu về ba định luật vĩ đại của Isaac Newton, nền tảng của cơ học cổ điển.</p>
            <p>Ngoài ra, chúng ta cũng sẽ khảo sát các loại lực cơ học phổ biến trong tự nhiên như lực hấp dẫn, lực đàn hồi và lực ma sát. Hiểu rõ các lực này giúp giải thích được tại sao táo rơi, tại sao lò xo co giãn và tại sao xe cộ có thể phanh dừng lại.</p>
        `,
        sections: [
            {
                title: "1. Ba định luật Newton",
                content: `
                    <ul class="list-disc pl-5 space-y-2">
                        <li><strong>Định luật I (Quán tính):</strong> Vật sẽ đứng yên hoặc chuyển động thẳng đều mãi mãi nếu không có lực nào tác dụng lên nó hoặc hợp lực tác dụng bằng 0.</li>
                        <li><strong>Định luật II (F=ma):</strong> Gia tốc của vật cùng hướng với lực tác dụng, tỉ lệ thuận với độ lớn của lực và tỉ lệ nghịch với khối lượng của vật. Biểu thức: $$\\vec{F} = m\\vec{a}$$</li>
                        <li><strong>Định luật III (Hành động & Phản hành động):</strong> Khi vật A tác dụng lên vật B một lực, thì vật B cũng tác dụng ngược lại vật A một lực cùng phương, ngược chiều và cùng độ lớn.</li>
                    </ul>
                `
            },
            {
                title: "2. Các lực cơ học",
                content: `
                    <p>Các lực cơ học thường gặp:</p>
                    <ul class="list-disc pl-5 space-y-2 mt-2">
                        <li><strong>Lực hấp dẫn:</strong> Lực hút giữa hai vật có khối lượng. Phụ thuộc vào khoảng cách.</li>
                        <li><strong>Lực đàn hồi:</strong> Xuất hiện khi vật bị biến dạng (lò xo, dây chun). Luôn ngược chiều biến dạng.</li>
                        <li><strong>Lực ma sát:</strong> Cản trở chuyển động tương đối giữa hai bề mặt tiếp xúc (ma sát trượt, nghỉ, lăn).</li>
                    </ul>
                `
            }
        ],
        concepts: [
            { id: "c_newton", label: "Định luật Newton", description: "3 định luật cơ bản của chuyển động." },
            { id: "c_force", label: "Các loại lực", description: "Hấp dẫn, Đàn hồi, Ma sát." },
            { id: "c_apply", label: "Ứng dụng", description: "Bài toán hệ vật, mặt phẳng nghiêng." }
        ],
        formulas: [
            {
                id: "f10_6", grade: 10, cat: "Động lực học", name: "Định luật II Newton", eq: "\\vec{F}_{hl} = m\\vec{a}",
                intro: "Định luật quan trọng nhất của cơ học.",
                detail: `
Định luật II Newton là trái tim của Cơ học cổ điển. Nó thiết lập mối quan hệ định lượng chính xác giữa Lực (nguyên nhân) và Gia tốc (kết quả chuyển động).

1. Ý nghĩa vật lý:
   - Lực là nguyên nhân làm thay đổi vận tốc của vật (tức là gây ra gia tốc).
   - Khối lượng là đại lượng đặc trưng cho mức quán tính của vật. Vật càng nặng (m lớn) thì càng khó thay đổi vận tốc (a nhỏ với cùng một lực F).
   
2. Biểu thức vector:
   $$ \\vec{F} = m\\vec{a} $$
   Trong đó:
   - F: Hợp lực tác dụng lên vật (N). F phải là tổng vector của tất cả các lực.
   - m: Khối lượng của vật (kg). Luôn dương.
   - a: Gia tốc của vật (m/s²). Luôn cùng hướng với hợp lực F.

3. Lưu ý quan trọng khi giải bài tập:
   - Bước 1: Xác định vật khảo sát.
   - Bước 2: Phân tích tất cả các lực tác dụng lên vật (Trọng lực P, Phản lực N, Lực ma sát, Lực kéo...).
   - Bước 3: Vẽ giản đồ vector.
   - Bước 4: Viết phương trình định luật II dạng vector: $$ \\vec{P} + \\vec{N} + \\vec{F}_{ms} + ... = m\\vec{a} $$
   - Bước 5: Chiếu phương trình lên các trục tọa độ (Ox, Oy) để chuyển về dạng đại số. Chọn chiều dương là chiều chuyển động.

4. Ví dụ thực tế:
   - Khi đẩy một chiếc xe chết máy: Bạn cần một lực lớn để thắng quán tính (khối lượng) của xe và tạo ra gia tốc ban đầu.
   - Xe đua F1: Cần khối lượng nhẹ (m nhỏ) và động cơ mạnh (F lớn) để đạt gia tốc cực đại (a lớn).

5. Lịch sử:
   - Isaac Newton công bố trong tác phẩm Principia Mathematica năm 1687.
   - Trước Newton, Aristotle tin rằng cần có lực để duy trì vận tốc (sai). Newton khẳng định lực chỉ cần để *thay đổi* vận tốc.
                `,
                variables: [
                    { symbol: "F", name: "Lực tổng hợp", unit: "N" },
                    { symbol: "m", name: "Khối lượng", unit: "kg" },
                    { symbol: "a", name: "Gia tốc", unit: "m/s²" }
                ],
                relatedPeople: ["newton"], tags: ["Quan trọng", "Cơ bản"], frequency: 5,
                vectors: [{ symbol: "F", label: "Lực", color: "#ef4444", type: "force" }, { symbol: "a", label: "Gia tốc", color: "#3b82f6", type: "acceleration" }],
                jsEq: "vars.m * vars.a"
            },
            {
                id: "f10_7", grade: 10, cat: "Động lực học", name: "Lực hấp dẫn", eq: "F_{hd} = G\\frac{m_1m_2}{r^2}",
                intro: "Lực hút giữa mọi vật chất trong vũ trụ.",
                detail: `
Định luật vạn vật hấp dẫn của Newton khẳng định rằng mọi hạt vật chất trong vũ trụ đều hút nhau với một lực tỉ lệ thuận với tích khối lượng của chúng và tỉ lệ nghịch với bình phương khoảng cách giữa tâm của chúng.

1. Biểu thức:
   $$ F = G \\frac{m_1 m_2}{r^2} $$
   - G = 6.67 x 10^-11 (N.m²/kg²): Hằng số hấp dẫn, rất nhỏ, cho thấy lực hấp dẫn là lực yếu nhất trong 4 lực cơ bản.
   - m1, m2: Khối lượng hai vật (kg).
   - r: Khoảng cách giữa hai tâm vật (m).

2. Đặc điểm lực hấp dẫn:
   - Là lực hút xa (không cần tiếp xúc).
   - Tuân theo định luật III Newton: Vật A hút B bao nhiêu thì B hút A bấy nhiêu.
   - Có phạm vi tác dụng vô hạn, nhưng yếu đi rất nhanh theo khoảng cách (1/r²).

3. Ứng dụng:
   - Giải thích chuyển động của các hành tinh quanh Mặt Trời, Mặt Trăng quanh Trái Đất.
   - Giải thích hiện tượng thủy triều (do lực hút của Mặt Trăng).
   - Tính toán quỹ đạo vệ tinh nhân tạo, tàu vũ trụ.
   - Tìm ra các hành tinh mới (như Sao Hải Vương) thông qua sự nhiễu loạn quỹ đạo của các hành tinh khác.

4. Tại sao ta không thấy lực này hút hai người ngồi cạnh nhau?
   - Vì G quá nhỏ và khối lượng con người quá bé. Lực hút giữa hai người chỉ cỡ vài phần triệu Newton, hoàn toàn bị át bởi ma sát.
   - Lực hấp dẫn chỉ đáng kể khi ít nhất một trong hai vật có khối lượng thiên thể (như Trái Đất). Trọng lực (P = mg) chính là lực hấp dẫn của Trái Đất tác dụng lên vật ở gần mặt đất.
                `,
                variables: [
                    { symbol: "F", name: "Lực hấp dẫn", unit: "N" }, { symbol: "m1", name: "Khối lượng 1", unit: "kg" }, { symbol: "r", name: "Khoảng cách", unit: "m" }, { symbol: "G", name: "Hằng số G", unit: "", isConstant: true, defaultValue: 6.67e-11 }
                ],
                relatedPeople: ["newton", "cavendish"], frequency: 4, vectors: [{ symbol: "F", label: "Lực hút", color: "#8b5cf6", type: "force" }],
                jsEq: "(6.67e-11 * vars.m1 * vars.m2) / (vars.r * vars.r)"
            },
            { id: "f10_8", grade: 10, cat: "Động lực học", name: "Lực đàn hồi", eq: "F_{dh} = -k\\Delta l", intro: "Lực xuất hiện khi lò xo biến dạng.", detail: "Lực đàn hồi có xu hướng đưa vật về vị trí lò xo không biến dạng. Định luật Hooke: Trong giới hạn đàn hồi, lực đàn hồi tỉ lệ thuận với độ biến dạng." },
            { id: "f10_9", grade: 10, cat: "Động lực học", name: "Lực ma sát", eq: "F_{ms} = \\mu N", intro: "Lực cản trở chuyển động.", detail: "Xuất hiện ở bề mặt tiếp xúc. Hệ số ma sát mu phụ thuộc vào vật liệu và tình trạng bề mặt. Lực ma sát trượt không phụ thuộc diện tích tiếp xúc và tốc độ (gần đúng)." }
        ]
    },
    {
        id: "l10_3",
        grade: 10,
        chapter: "Chương III: Cân bằng & Chuyển động của vật rắn",
        title: "Cân bằng lực & Moment",
        miniSim: 'forces-block',
        content: "<p>Nghiên cứu điều kiện cân bằng của vật rắn dưới tác dụng của các lực. Khái niệm quan trọng nhất là Moment lực - đặc trưng cho tác dụng làm quay của lực.</p>",
        sections: [
            {
                title: "1. Cân bằng của vật rắn",
                content: `
                    <ul class="list-disc pl-5 space-y-2">
                        <li><strong>Vật chịu tác dụng của 2 lực:</strong> Hai lực phải cùng giá, cùng độ lớn và ngược chiều.</li>
                        <li><strong>Vật chịu tác dụng của 3 lực không song song:</strong> Ba lực phải đồng phẳng và đồng quy. Hợp lực của hai lực phải cân bằng với lực thứ ba.</li>
                    </ul>
                `
            },
            {
                title: "2. Moment lực & Quy tắc Hợp lực",
                content: `
                    <p><strong>Moment lực (M):</strong> Là đại lượng đặc trưng cho tác dụng làm quay của lực.</p>
                    <p>$$M = F.d$$</p>
                    <p>Trong đó d là cánh tay đòn (khoảng cách từ trục quay đến giá của lực).</p>
                    <p><strong>Quy tắc Moment:</strong> Vật có trục quay cố định sẽ cân bằng khi tổng moment lực làm quay theo chiều kim đồng hồ bằng tổng moment lực làm quay ngược chiều kim đồng hồ.</p>
                `
            }
        ],
        concepts: [
            { id: "c_moment", label: "Moment lực", description: "Làm quay vật." },
            { id: "c_eq", label: "Cân bằng", description: "Tổng hợp lực = 0." }
        ],
        formulas: [
            { id: "f10_10", grade: 10, cat: "Tĩnh học", name: "Moment lực", eq: "M = F.d", intro: "Tác dụng làm quay.", detail: "d: cánh tay đòn (m). F: Lực (N). M: Moment (N.m).", variables: [{ symbol: "M", name: "Moment", unit: "N.m" }, { symbol: "F", name: "Lực", unit: "N" }, { symbol: "d", name: "Cánh tay đòn", unit: "m" }], frequency: 3, jsEq: "vars.F * vars.d" },
            { id: "f10_11", grade: 10, cat: "Tĩnh học", name: "Điều kiện cân bằng", eq: "\\sum \\vec{F} = 0", intro: "Tổng hợp lực bằng 0.", detail: "Vật đứng yên hoặc chuyển động thẳng đều.", frequency: 4 }
        ]
    },
    {
        id: "l10_4",
        grade: 10,
        chapter: "Chương IV: Các định luật bảo toàn",
        title: "Công & Năng lượng",
        miniSim: 'pendulum',
        content: "<p>Nắm vững các định luật bảo toàn quan trọng nhất của vật lý: Bảo toàn động lượng và Bảo toàn cơ năng. Hiểu mối quan hệ giữa Công và Năng lượng.</p>",
        sections: [
            { title: "1. Công & Công suất", content: "<p>Công là số đo phần năng lượng được truyền từ vật này sang vật khác trong tương tác cơ học. Công suất là tốc độ thực hiện công.</p>" },
            { title: "2. Cơ năng", content: "<p>Bao gồm Động năng (do chuyển động) và Thế năng (do tương tác). Trong hệ kín không có ma sát, Cơ năng được bảo toàn.</p>" }
        ],
        concepts: [
            { id: "c_work", label: "Công", description: "F.s.cos(alpha)" },
            { id: "c_energy", label: "Năng lượng", description: "Khả năng sinh công." },
            { id: "c_conserve", label: "Bảo toàn", description: "Không tự sinh/mất đi." }
        ],
        formulas: [
            { id: "f10_12", grade: 10, cat: "Năng lượng", name: "Công cơ học", eq: "A = F.s.\\cos\\alpha", intro: "Công sinh ra.", detail: "A = F.s.cos(alpha)", variables: [{ symbol: "A", name: "Công", unit: "J" }, { symbol: "F", name: "Lực", unit: "N" }, { symbol: "s", name: "Quãng đường", unit: "m" }, { symbol: "alpha", name: "Góc", unit: "độ" }], frequency: 4, jsEq: "vars.F * vars.s * Math.cos(vars.alpha * Math.PI / 180)" },
            { id: "f10_13", grade: 10, cat: "Năng lượng", name: "Động năng", eq: "W_d = \\frac{1}{2}mv^2", intro: "Năng lượng chuyển động.", detail: "Wd = 0.5 * m * v^2", variables: [{ symbol: "W_d", name: "Động năng", unit: "J" }, { symbol: "m", name: "Khối lượng", unit: "kg" }, { symbol: "v", name: "Vận tốc", unit: "m/s" }], frequency: 5, jsEq: "0.5 * vars.m * vars.v * vars.v" },
            { id: "f10_14", grade: 10, cat: "Năng lượng", name: "Thế năng", eq: "W_t = mgh", intro: "Năng lượng vị trí.", detail: "Thế năng trọng trường.", variables: [{ symbol: "W_t", name: "Thế năng", unit: "J" }, { symbol: "m", name: "Khối lượng", unit: "kg" }, { symbol: "g", name: "Gia tốc", unit: "m/s²", isConstant: true, defaultValue: 9.8 }, { symbol: "h", name: "Độ cao", unit: "m" }], frequency: 4, jsEq: "vars.m * 9.8 * vars.h" },
            { id: "f10_15", grade: 10, cat: "Năng lượng", name: "Cơ năng", eq: "W = W_d + W_t", intro: "Bảo toàn cơ năng.", detail: "Tổng động năng và thế năng.", frequency: 5 }
        ]
    },
    {
        id: "l10_5",
        grade: 10,
        chapter: "Chương V: Chất khí",
        title: "Thuyết động học & Các đẳng quá trình",
        content: "<p>Phương trình trạng thái khí lý tưởng và các định luật Boyle-Mariotte, Charles, Gay-Lussac.</p>",
        formulas: [
            { id: "f10_16", grade: 10, cat: "Chất khí", name: "Phương trình trạng thái", eq: "\\frac{pV}{T} = const", intro: "Khí lý tưởng.", detail: "T là nhiệt độ tuyệt đối (K)." },
            { id: "f10_17", grade: 10, cat: "Chất khí", name: "Phương trình Clapeyron", eq: "pV = nRT", intro: "Mendeleev-Clapeyron.", detail: "R=8.31" }
        ]
    },
    // ================= LỚP 11 =================
    {
        id: "l11_1",
        grade: 11,
        chapter: "Chương I: Điện tích - Điện trường",
        title: "Định luật Coulomb & Tụ điện",
        content: "<p>Tương tác giữa các điện tích đứng yên. Khái niệm Điện trường, Điện thế, Hiệu điện thế.</p>",
        formulas: [
            {
                id: "f11_1", grade: 11, cat: "Điện trường", name: "Định luật Coulomb", eq: "F = k\\frac{|q_1q_2|}{\\varepsilon r^2}", intro: "Tương tác điện.", detail: "Lực hút/đẩy.",
                variables: [
                    { symbol: "F", name: "Lực điện", unit: "N" }, { symbol: "q1", name: "Điện tích 1", unit: "C" }, { symbol: "q2", name: "Điện tích 2", unit: "C" }, { symbol: "r", name: "Khoảng cách", unit: "m" }, { symbol: "epsilon", name: "Hằng số điện môi", unit: "" }
                ],
                relatedPeople: ["coulomb"], frequency: 5, vectors: [{ symbol: "F", label: "Lực điện", color: "#eab308", type: "force" }],
                jsEq: "(9e9 * Math.abs(vars.q1 * vars.q2)) / (vars.epsilon * vars.r * vars.r)"
            },
            { id: "f11_2", grade: 11, cat: "Điện trường", name: "Cường độ điện trường", eq: "E = k\\frac{|Q|}{r^2}", intro: "Đại lượng vector.", detail: "" },
            { id: "f11_3", grade: 11, cat: "Điện trường", name: "Công lực điện", eq: "A = qEd", intro: "Anh Quên Em Đi.", detail: "" },
            { id: "f11_4", grade: 11, cat: "Điện trường", name: "Điện dung tụ điện", eq: "C = \\frac{Q}{U}", intro: "Khả năng tích điện.", detail: "Đơn vị Farad (F)." }
        ]
    },
    {
        id: "l11_2",
        grade: 11,
        chapter: "Chương II: Dòng điện không đổi",
        title: "Định luật Ohm & Nguồn điện",
        content: "<p>Dòng điện trong các môi trường. Định luật Ohm cho đoạn mạch và toàn mạch.</p>",
        formulas: [
            { id: "f11_5", grade: 11, cat: "Dòng điện", name: "Định luật Ohm", eq: "I = \\frac{U}{R}", intro: "Định luật cơ bản.", detail: "" },
            { id: "f11_6", grade: 11, cat: "Dòng điện", name: "Ohm toàn mạch", eq: "I = \\frac{\\mathcal{E}}{R_N + r}", intro: "Mạch có nguồn.", detail: "" }
        ]
    },
    {
        id: "l11_3",
        grade: 11,
        chapter: "Chương IV: Từ trường",
        title: "Lực từ & Cảm ứng từ",
        content: "<p>Tương tác từ của dòng điện. Lực Lorentz và chuyển động của hạt mang điện trong từ trường.</p>",
        formulas: [
            { id: "f11_7", grade: 11, cat: "Từ trường", name: "Dây dẫn thẳng", eq: "B = 2.10^{-7}\\frac{I}{r}", intro: "Từ trường dòng thẳng.", detail: "" },
            { id: "f11_8", grade: 11, cat: "Từ trường", name: "Ống dây", eq: "B = 4\\pi.10^{-7}nI", intro: "Trong lòng ống dây.", detail: "" },
            { id: "f11_9", grade: 11, cat: "Từ trường", name: "Lực Lorentz", eq: "f = |q|vB\\sin\\alpha", intro: "Lực tác dụng lên hạt.", detail: "" }
        ]
    },
    {
        id: "l11_4",
        grade: 11,
        chapter: "Chương V: Cảm ứng điện từ",
        title: "Từ thông & Suất điện động cảm ứng",
        content: "<p>Hiện tượng từ sinh ra điện. Định luật Faraday và định luật Lenz.</p>",
        formulas: [
            { id: "f11_10", grade: 11, cat: "Cảm ứng", name: "Từ thông", eq: "\\Phi = BS\\cos\\alpha", intro: "Lượng đường sức.", detail: "" },
            { id: "f11_11", grade: 11, cat: "Cảm ứng", name: "Định luật Faraday", eq: "e_c = -\\frac{\\Delta \\Phi}{\\Delta t}", intro: "Suất điện động cảm ứng.", detail: "" }
        ]
    },
    {
        id: "l11_5",
        grade: 11,
        chapter: "Chương VI: Khúc xạ ánh sáng",
        title: "Khúc xạ & Thấu kính",
        content: "<p>Sự đổi phương truyền của ánh sáng. Thấu kính hội tụ và phân kỳ.</p>",
        formulas: [
            { id: "f11_12", grade: 11, cat: "Quang hình", name: "Định luật khúc xạ", eq: "n_1\\sin i = n_2\\sin r", intro: "Snell's Law.", detail: "Chiết suất." },
            { id: "f11_13", grade: 11, cat: "Quang hình", name: "Thấu kính mỏng", eq: "\\frac{1}{f} = \\frac{1}{d} + \\frac{1}{d'}", intro: "Tạo ảnh thấu kính.", detail: "" }
        ]
    },

    // ================= LỚP 12 =================
    {
        id: "l12_1",
        grade: 12,
        chapter: "Chương I: Dao động cơ",
        title: "Dao động điều hòa & Con lắc",
        content: "<p>Khảo sát dao động cơ học. Con lắc lò xo và con lắc đơn. Tổng hợp dao động.</p>",
        formulas: [
            { id: "f12_1", grade: 12, cat: "Dao động", name: "Phương trình dao động", eq: "x = A\\cos(\\omega t + \\varphi)", intro: "PT ly độ.", detail: "" },
            { id: "f12_2", grade: 12, cat: "Dao động", name: "Con lắc lò xo", eq: "\\omega = \\sqrt{\\frac{k}{m}}", intro: "Tần số góc.", detail: "" },
            { id: "f12_3", grade: 12, cat: "Dao động", name: "Con lắc đơn", eq: "\\omega = \\sqrt{\\frac{g}{l}}", intro: "Tần số góc.", detail: "" },
            { id: "f12_4", grade: 12, cat: "Dao động", name: "Năng lượng", eq: "W = \\frac{1}{2}kA^2", intro: "Cơ năng.", detail: "" }
        ]
    },
    {
        id: "l12_2",
        grade: 12,
        chapter: "Chương II: Sóng cơ & Sóng âm",
        title: "Giao thoa & Sóng dừng",
        content: "<p>Sự lan truyền dao động. Giao thoa sóng nước và sóng dừng trên dây.</p>",
        formulas: [
            { id: "f12_5", grade: 12, cat: "Sóng cơ", name: "Bước sóng", eq: "\\lambda = v/f", intro: "Quãng đường 1 chu kỳ.", detail: "" },
            { id: "f12_6", grade: 12, cat: "Sóng cơ", name: "Giao thoa", eq: "d_2 - d_1 = k\\lambda", intro: "Cực đại giao thoa.", detail: "" },
            { id: "f12_7", grade: 12, cat: "Sóng cơ", name: "Sóng dừng", eq: "l = k\\frac{\\lambda}{2}", intro: "Hai đầu cố định.", detail: "" }
        ]
    },
    {
        id: "l12_3",
        grade: 12,
        chapter: "Chương III: Dòng điện xoay chiều",
        title: "Mạch RLC & Công suất",
        content: "<p>Dòng điện có cường độ biến thiên điều hòa. Mạch R-L-C nối tiếp và hiện tượng cộng hưởng.</p>",
        formulas: [
            { id: "f12_8", grade: 12, cat: "Điện XC", name: "Cảm kháng", eq: "Z_L = \\omega L", intro: "Trở kháng cuộn dây.", detail: "" },
            { id: "f12_9", grade: 12, cat: "Điện XC", name: "Dung kháng", eq: "Z_C = \\frac{1}{\\omega C}", intro: "Trở kháng tụ điện.", detail: "" },
            { id: "f12_10", grade: 12, cat: "Điện XC", name: "Tổng trở", eq: "Z = \\sqrt{R^2 + (Z_L-Z_C)^2}", intro: "Trở kháng toàn mạch.", detail: "" },
        ]
    },
];

export const FORMULAS_DB: Formula[] = LESSONS_DB.flatMap(lesson => lesson.formulas || []);
