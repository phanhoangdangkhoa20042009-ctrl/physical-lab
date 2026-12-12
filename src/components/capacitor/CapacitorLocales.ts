export interface HelpContent {
    title: string;
    function: string;
    usage: string;
    relation: string;
    explanation: string;
}

export const CAPACITOR_TEXT = {
    // Labels
    title: "Phòng Thí Nghiệm Tụ Điện",
    source: "Nguồn điện",
    dcBattery: "Pin (DC)",
    acSine: "Xoay chiều (AC)",
    voltage: "Điện áp (V)",
    frequency: "Tần số (Hz)",
    plateGeometry: "Hình học bản cực",
    area: "Diện tích (mm²)",
    separation: "Khoảng cách (mm)",
    dielectric: "Điện môi",
    material: "Vật liệu",
    insertion: "Độ chèn",
    circuit: "Mạch điện",
    batteryMode: "Chế độ Pin",
    bulbMode: "Chế độ Bóng đèn",
    switchClosed: "Công tắc: ĐÓNG",
    switchOpen: "Công tắc: MỞ",
    showElectrons: "Hiện dòng electron",
    showHeatMap: "Hiện nhiệt độ dây",
    showEField: "Hiện điện trường",
    showPhasor: "Hiện giản đồ pha",
    showSkinEffect: "Hiệu ứng bề mặt",
    showWaterAnalogy: "Mô hình thủy lực",
    showSparkGap: "Bật khe phóng điện",
    showImpedance: "Trở kháng 3D (Z)",
    showChemicalBattery: "Cấu trúc pin hóa học",
    components: "Linh kiện [B]",
    useLDR: "Dùng Quang trở (LDR)",
    lightIntensity: "Cường độ sáng",
    transistorAnalogy: "Mô hình van Transistor",
    rectifierMode: "Mạch cầu chỉnh lưu",
    semiconductors: "Bán dẫn [3.1, 3.3]",
    diode: "Diode (Kết lớp PN)",
    ledBandgap: "Độ rộng vùng cấm LED (eV)",
    ics: "Vi mạch tích hợp [4.3, 4.4]",
    timer555: "Cấu trúc 555 Timer",
    opAmp: "Hồi tiếp Op-Amp",
    advanced: "Nâng cao [C]",
    transmissionLine: "Đường dây truyền tải",
    breadboard: "Giao diện Breadboard",
    logicGate: "Cổng Logic (NAND)",
    tools: "Công cụ [5.5, 6.1, 6.5]",
    resistorColor: "Đọc mã màu điện trở",
    exportPDF: "Xuất báo cáo (PDF)",
    resetFuse: "ĐẶT LẠI CẦU CHÌ",
    interactiveLamp: "Đèn bàn tương tác",
    testCharge: "Điện tích thử (+)",
    meters: {
        capacitance: "Điện dung",
        charge: "Điện tích",
        energy: "Năng lượng"
    },
    // Canvas Overlays
    canvas: {
        transistorModel: "Mô hình Transistor",
        base: "Cực Base",
        pnJunction: "Kết lớp PN (Diode)",
        conducting: "DẪN ĐIỆN",
        blocking: "KHÓA",
        timer555: "555 TIMER",
        ffSet: "FF: SET",
        ffRst: "FF: RST",
        ffMem: "FF: Mem",
        bodePlot: "Bode Plot (Hệ số khuếch đại)",
        bridgeRectifier: "Cầu Chỉnh Lưu",
        nandGate: "Cổng Logic NAND",
        boom: "💥 BÙM! 💥",
        overload: "Mạch quá tải (P > 1000W)",
        piston: "PÍT-TÔNG",
        pump: "MÁY BƠM",
        elastic: "Màng thun"
    },
    // Help Content
    help: {
        source: {
            title: "Nguồn điện (Source)",
            function: "Cung cấp năng lượng điện cho tụ điện.",
            usage: "Chọn 'Pin (DC)' để nạp điện một chiều ổn định. Chọn 'Xoay chiều (AC)' để tạo dòng điện dao động hình sin.",
            relation: "Nguồn AC kích hoạt các tính năng nâng cao như Giản đồ pha, Trở kháng và Hiệu ứng bề mặt.",
            explanation: "Tưởng tượng nguồn điện như một máy bơm nước. DC là máy bơm đẩy nước theo một hướng. AC là pít-tông đẩy kéo nước qua lại liên tục."
        },
        plateGeometry: {
            title: "Hình học bản cực",
            function: "Thay đổi kích thước và khoảng cách hai bản tụ.",
            usage: "Điều chỉnh thanh trượt Diện tích (A) và Khoảng cách (d).",
            relation: "Điện dung C tỉ lệ thuận với Diện tích (A) và tỉ lệ nghịch với Khoảng cách (d). C = εA/d.",
            explanation: "Bản cực lớn hơn giống như bể chứa nước rộng hơn (chứa được nhiều hơn). Khoảng cách gần hơn giúp lực hút tĩnh điện mạnh hơn, giữ được nhiều điện tích hơn."
        },
        dielectric: {
            title: "Chất điên môi (Dielectric)",
            function: "Thêm vật liệu cách điện vào giữa hai bản tụ để tăng điện dung.",
            usage: "Chọn vật liệu (Giấy, Kính, Teflon) và điều chỉnh độ chèn sâu vào tụ.",
            relation: "Vật liệu có hằng số điện môi k càng lớn thì điện dung C càng tăng (C' = kC).",
            explanation: "Chất điện môi làm giảm điện trường bên trong tụ, cho phép tụ tích được nhiều điện tích hơn tại cùng một mức điện áp. Giống như đặt một tấm xốp co giãn vào giữa lò xo để nén được nhiều năng lượng hơn."
        },
        circuit: {
            title: "Mạch điện",
            function: "Điều khiển kết nối của tụ điện với tải hoặc nguồn.",
            usage: "Chuyển đổi giữa Nguồn (nạp) và Bóng đèn (xả). Đóng/Mở công tắc ngắt mạch.",
            relation: "Khi xả qua bóng đèn, năng lượng từ tụ chuyển thành quang năng (sáng) và nhiệt năng.",
            explanation: "Khi sạc, tụ điện giống như kéo căng một dây thun. Khi xả qua bóng đèn, dây thun co lại, giải phóng năng lượng làm quay chong chóng (sáng đèn)."
        },
        acFeatures: {
            title: "Tính năng AC (Xoay chiều)",
            function: "Công cụ phân tích dành riêng cho dòng điện xoay chiều.",
            usage: "Bật Giản đồ pha để xem mối lệch pha V-I. Bật Hiệu ứng bề mặt để xem phân bố dòng điện tần số cao.",
            relation: "Trong mạch AC, Dòng điện (I) sớm pha hơn Điện áp (V) một góc 90 độ.",
            explanation: "Giản đồ pha giống như hai kim đồng hồ quay, kim này chạy trước kim kia. Hiệu ứng bề mặt là hiện tượng dòng điện 'thích' chạy ở lớp vỏ ngoài dây dẫn khi tần số cao."
        },
        sparkGap: {
            title: "Khe phóng điện (Spark Gap)",
            function: "Mô phỏng hiện tượng đánh thủng điện môi khi điện áp quá cao.",
            usage: "Thử tăng điện áp hoặc giảm khoảng cách d đến mức giới hạn để xem tia lửa điện.",
            relation: "Xảy ra khi Cường độ điện trường (E = V/d) vượt quá độ bền điện môi của vật liệu.",
            explanation: "Khi lực điện quá mạnh, nó xé toạc các electron khỏi nguyên tử chất cách điện, biến nó thành chất dẫn điện tạm thời, tạo ra tia chớp (giống sét)."
        },
        waterAnalogy: {
            title: "Mô hình thủy lực",
            function: "So sánh trực quan mạch điện với hệ thống ống nước.",
            usage: "Quan sát sự tương đồng giữa Áp suất (Voltage) và Màng ngăn cao su (Capacitor).",
            relation: "Dòng nước chảy = Dòng điện. Màng cao su căng = Tụ tích điện.",
            explanation: "Tụ điện không cho dòng DC chạy qua, giống như màng cao su chặn dòng nước nhưng vẫn truyền áp lực (điện áp) khi bị căng ra."
        },
        components: {
            title: "Linh kiện & Bán dẫn",
            function: "Thí nghiệm với các linh kiện điện tử khác nhau.",
            usage: "Bật Quang trở (LDR) để thay đổi trở kháng theo ánh sáng. Bật Diode để xem chỉnh lưu.",
            relation: "Kết hợp tụ điện với Diode tạo mạch chỉnh lưu. Kết hợp với LDR tạo cảm biến ánh sáng.",
            explanation: "Diode giống như van một chiều chỉ cho dòng điện đi qua một hướng. Transistor giống như vòi nước điều khiển được lưu lượng."
        },
        tools: {
            title: "Công cụ & Tiện ích",
            function: "Các công cụ hỗ trợ đo đạc và an toàn.",
            usage: "Dùng thang màu để đọc giá trị điện trở. Xuất báo cáo PDF kết quả thí nghiệm.",
            relation: "Giúp sinh viên thực hành kỹ năng đọc vòng màu và lưu trữ dữ liệu.",
            explanation: "Giống như hộp đồ nghề của kỹ sư điện, gồm bảng tra mã màu và máy in báo cáo."
        }
    }
};
