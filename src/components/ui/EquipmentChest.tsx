import React, { useState } from 'react';
import { 
    X, Ruler, Timer, Scale, Box, Database, Gauge, 
    Hash, Sliders, Grid, Grid3x3, Compass, Magnet, 
    Sparkles, Eye, Activity, Cpu, Zap, Thermometer, 
    Anchor, ChevronRight, Briefcase 
} from 'lucide-react';

interface EquipmentItem {
    id: string;
    name: string;
    description: string;
    specs: string;
    category: 'Cơ học' | 'Điện học' | 'Từ học' | 'Thiết bị đo chung';
    icon: any;
    targetModule: 'projectile' | 'wave' | 'capacitor' | 'optics' | 'pendulum' | 'lab' | 'thermo' | 'faraday' | 'static' | 'interference' | 'builder' | 'collision_pro' | 'circuit' | 'astronomy';
}

const EQUIPMENT_ITEMS: EquipmentItem[] = [
    // ─── Cơ học (5 items) ───
    {
        id: 'ruler',
        name: 'Thước mét tiêu chuẩn',
        description: 'Dùng để đo chiều dài bản tụ, khoảng cách di chuyển của con lắc hoặc độ cao ném của quả bóng.',
        specs: 'Dải đo: 0 - 100 cm, Vạch chia: 1 mm, Chất liệu: Gỗ phủ acrylic chống xước.',
        category: 'Cơ học',
        icon: Ruler,
        targetModule: 'collision_pro'
    },
    {
        id: 'stopwatch',
        name: 'Đồng hồ bấm giây cơ',
        description: 'Đo khoảng thời gian giữa các điểm va chạm động lực học hoặc thời gian nạp xả tụ điện.',
        specs: 'Độ chia nhỏ nhất: 0.01 giây, Có chức năng Split/Lap Time đo chu kỳ.',
        category: 'Cơ học',
        icon: Timer,
        targetModule: 'collision_pro'
    },
    {
        id: 'force_meter',
        name: 'Lực kế lò xo',
        description: 'Đo độ lớn lực căng dây của con lắc, trọng lực hoặc xung lực sinh ra khi xảy ra va chạm đàn hồi.',
        specs: 'Dải đo lực: 0 - 5.0 Newton, Sai số: ±0.05 N, Lò xo thép không gỉ.',
        category: 'Cơ học',
        icon: Scale,
        targetModule: 'collision_pro'
    },
    {
        id: 'mass_set',
        name: 'Bộ quả cân chuẩn',
        description: 'Thay đổi khối lượng của các hạt/vật thể va chạm trên bàn đệm khí air-table.',
        specs: 'Gồm các quả cân: 50g, 100g, 200g, 500g tiêu chuẩn kiểm định F2.',
        category: 'Cơ học',
        icon: Box,
        targetModule: 'collision_pro'
    },
    {
        id: 'friction_block',
        name: 'Khối nêm cản ma sát',
        description: 'Tạo ma sát trượt để kiểm chứng định luật bảo toàn động lượng có tiêu hao.',
        specs: 'Kích thước: 10x5x3 cm, Vật liệu: Gỗ/Thép xi mạ, Hệ số ma sát μ = 0.32.',
        category: 'Cơ học',
        icon: Database,
        targetModule: 'collision_pro'
    },

    // ─── Điện học (6 items) ───
    {
        id: 'ammeter',
        name: 'Ampe kế kỹ thuật số',
        description: 'Theo dõi trực tiếp dòng điện sạc điện tích vào tụ điện hoặc dòng phóng qua bóng đèn phụ tải.',
        specs: 'Dải đo: 0 - 10.0 Ampe, Độ phân giải: 1 mA, Nội trở siêu nhỏ < 0.04 Ohm.',
        category: 'Điện học',
        icon: Gauge,
        targetModule: 'capacitor'
    },
    {
        id: 'voltmeter',
        name: 'Vôn kế điện tử hiển thị số',
        description: 'Đo điện áp tích lũy tức thời trên hai bản cực tụ hoặc hiệu điện thế nguồn cấp điện.',
        specs: 'Dải đo: 0 - 600V DC/AC, Trở kháng ngõ vào: 10 MΩ cực cao bảo vệ mạch.',
        category: 'Điện học',
        icon: Gauge,
        targetModule: 'capacitor'
    },
    {
        id: 'ohmmeter',
        name: 'Ôm kế đo điện trở',
        description: 'Kiểm tra trở kháng của các phụ tải bóng đèn, cuộn dây cảm ứng hoặc dây dẫn kim loại.',
        specs: 'Dải đo: 0.1 Ω - 2.0 MΩ, Chế độ auto-range tự chuyển đổi dải đo thông minh.',
        category: 'Điện học',
        icon: Hash,
        targetModule: 'circuit'
    },
    {
        id: 'rheostat',
        name: 'Biến trở con chạy',
        description: 'Điều chỉnh điện trở phụ tải để thay đổi hằng số thời gian τ (RC) phóng/nạp điện.',
        specs: 'Điện trở lớn nhất: 1000 Ohm, Công suất chịu tải dòng lớn đến 2.0 Ampe.',
        category: 'Điện học',
        icon: Sliders,
        targetModule: 'capacitor'
    },
    {
        id: 'decade_box',
        name: 'Hộp điện trở thập phân',
        description: 'Tạo điện trở chuẩn xác bằng các nấc xoay điều khiển, dùng vẽ đường đặc tuyến volt-ampere.',
        specs: 'Trị số thiết lập: 1 Ω - 9999 Ω, Sai số cực thấp dưới 0.15%.',
        category: 'Điện học',
        icon: Grid,
        targetModule: 'circuit'
    },
    {
        id: 'breadboard',
        name: 'Bản mạch thí nghiệm (Breadboard)',
        description: 'Lắp ráp nhanh các mạch RC, mạch tích phân mà không cần sử dụng hàn thiếc hàn chì.',
        specs: 'Số điểm cắm: 830 lỗ, Có rãnh phân phối nguồn kép dọc hai bên sườn bản.',
        category: 'Điện học',
        icon: Grid3x3,
        targetModule: 'circuit'
    },

    // ─── Từ học (5 items) ───
    {
        id: 'compass',
        name: 'Kim la bàn từ tính',
        description: 'Xác định hướng và cực của từ trường bao quanh lõi sắt từ hoặc dây dẫn mang dòng điện.',
        specs: 'Vỏ nhựa trong suốt chống nhiễm từ, Kim chỉ thép cobalt có độ nhạy từ trường cao.',
        category: 'Từ học',
        icon: Compass,
        targetModule: 'faraday'
    },
    {
        id: 'u_magnet',
        name: 'Nam châm chữ U',
        description: 'Tạo từ trường đều tập trung cao ở giữa hai cực từ Bắc-Nam phục vụ thí nghiệm cảm ứng.',
        specs: 'Chất liệu: Nam châm AlNiCo đúc cường độ cao, Cảm ứng từ B ≈ 0.4 Tesla.',
        category: 'Từ học',
        icon: Magnet,
        targetModule: 'faraday'
    },
    {
        id: 'iron_filings',
        name: 'Bình mạt sắt rắc mịn',
        description: 'Vẽ từ phổ từ trường để học sinh quan sát dạng hình học của các đường sức từ.',
        specs: 'Hạt mạt sắt nghiền siêu mịn kích thước 120 mesh, Đóng chai có màng rây phân phối.',
        category: 'Từ học',
        icon: Sparkles,
        targetModule: 'faraday'
    },
    {
        id: 'hall_probe',
        name: 'Đầu dò cảm biến Hall',
        description: 'Chuyển đổi cường độ từ trường thành tín hiệu điện thế Hall để ghi nhận số liệu.',
        specs: 'Độ nhạy tuyến tính: 120 mV / Tesla, Dải đo ổn định: -2.0 đến +2.0 Tesla.',
        category: 'Từ học',
        icon: Eye,
        targetModule: 'faraday'
    },
    {
        id: 'teslameter',
        name: 'Tesla kế kỹ thuật số',
        description: 'Đọc số liệu định lượng cường độ từ trường tính bằng đơn vị Tesla hoặc Gauss.',
        specs: 'Hiển thị: LCD 4 số, Chức năng giữ giá trị đỉnh (Peak Hold), Tần số đo: DC - 500Hz.',
        category: 'Từ học',
        icon: Activity,
        targetModule: 'faraday'
    },

    // ─── Thiết bị đo chung (5 items) ───
    {
        id: 'oscilloscope',
        name: 'Máy hiện sóng kĩ thuật số DSO',
        description: 'Vẽ đồ thị dao động của điện áp xoay chiều AC và quá trình quá độ sạc xả tụ RC theo thời gian.',
        specs: 'Băng thông: 100 Megahertz, Tốc độ lấy mẫu: 1 GSa/s, 2 kênh đo độc lập.',
        category: 'Thiết bị đo chung',
        icon: Activity,
        targetModule: 'capacitor'
    },
    {
        id: 'multimeter',
        name: 'Vạn năng kế số True-RMS',
        description: 'Vạn năng đo nhanh các đại lượng hiệu dụng xoay chiều và một chiều V, A, Ohm, F.',
        specs: 'Đo True-RMS độ chính xác cao, Tự động tắt máy, Có chức năng buzzer kiểm tra thông mạch.',
        category: 'Thiết bị đo chung',
        icon: Cpu,
        targetModule: 'circuit'
    },
    {
        id: 'power_supply',
        name: 'Nguồn điện một chiều điều chỉnh DC',
        description: 'Nguồn ổn áp chính xác cung cấp năng lượng hoạt động cho toàn bộ phòng thí nghiệm.',
        specs: 'Điện áp điều chỉnh: 0 - 500.0 Volt, Hạn chế dòng tối đa: 3.0A bảo vệ đoản mạch.',
        category: 'Thiết bị đo chung',
        icon: Zap,
        targetModule: 'capacitor'
    },
    {
        id: 'ir_thermometer',
        name: 'Súng đo nhiệt độ hồng ngoại IR',
        description: 'Đo gián tiếp nhiệt lượng tỏa ra khi va chạm phát nhiệt hoặc khi bóng đèn quá công suất.',
        specs: 'Dải đo nhiệt: -50 đến 600°C, Thời gian phản hồi: < 500ms, Có laser định vị.',
        category: 'Thiết bị đo chung',
        icon: Thermometer,
        targetModule: 'collision_pro'
    },
    {
        id: 'lab_stand',
        name: 'Giá đỡ thí nghiệm chữ V',
        description: 'Định vị giữ cố định ống dây, nam châm hoặc treo con lắc lò xo ở vị trí xác định vững chắc.',
        specs: 'Trục inox dài 60cm, Đế gang đúc nặng 2.1kg chống lật nghiêng, Kèm 3 khớp kẹp xoay.',
        category: 'Thiết bị đo chung',
        icon: Anchor,
        targetModule: 'faraday'
    }
];

export const EquipmentChest = ({ onSelectModule }: { onSelectModule: (id: string) => void }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'Cơ học' | 'Điện học' | 'Từ học' | 'Thiết bị đo chung'>('Cơ học');

    const filteredItems = EQUIPMENT_ITEMS.filter(item => item.category === activeTab);

    return (
        <>
            {/* Floating Handle Button (Tactile 3D Stamp) */}
            <button
                onClick={() => setIsOpen(true)}
                className="fixed right-0 top-1/3 -translate-y-1/2 z-50 btn-3d btn-3d-orange border-r-0 px-3 py-4 rounded-l-2xl shadow-[-4px_4px_0_#263D5B] flex flex-col items-center gap-2 group cursor-pointer text-white"
                title="Mở rương dụng cụ vật lý"
                aria-label="Mở rương dụng cụ vật lý"
            >
                <Briefcase size={20} className="group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest writing-mode-vertical [writing-mode:vertical-lr] select-none font-mono">
                    RƯƠNG DỤNG CỤ
                </span>
            </button>

            {/* Sliding Drawer Container */}
            <div 
                className={`fixed top-0 right-0 h-full w-[400px] z-50 border-l-[2.5px] border-[#263D5B] shadow-[-8px_0_0_#263D5B,0_20px_50px_rgba(38,61,91,0.3)] flex flex-col transition-all duration-300 ease-in-out bg-[#FAF7F0] text-[#263D5B] ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
            >
                {/* Header */}
                <div className="p-5 border-b-2 border-[#263D5B] flex justify-between items-center bg-white shrink-0">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-amber-100 border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] shadow-[0_2px_0_#263D5B]">
                            <Briefcase size={18} />
                        </div>
                        <div>
                            <h3 className="text-sm font-black text-[#263D5B] tracking-wider uppercase font-mono">Rương Thiết Bị Thí Nghiệm</h3>
                            <p className="text-[10px] text-[#475569] font-mono font-bold">21 Thiết bị đo & Dụng cụ chuẩn SGK</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setIsOpen(false)}
                        className="p-1.5 hover:bg-amber-100 rounded-lg text-[#263D5B] border border-transparent hover:border-[#263D5B] transition-all cursor-pointer"
                        aria-label="Đóng rương"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Navigation Tabs */}
                <div className="flex bg-[#F4EEDF] border-b-2 border-[#263D5B] p-1 gap-1 shrink-0">
                    {(['Cơ học', 'Điện học', 'Từ học', 'Thiết bị đo chung'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 py-2 text-[10px] font-black rounded-lg transition-all cursor-pointer ${
                                activeTab === tab 
                                    ? 'bg-white text-[#C83000] shadow-[0_2px_0_#263D5B] border border-[#263D5B]' 
                                    : 'text-[#475569] hover:text-[#263D5B]'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Items List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scroll">
                    {filteredItems.map(item => {
                        const IconComponent = item.icon;
                        return (
                            <div 
                                key={item.id}
                                className="bg-white border-2 border-[#263D5B] rounded-2xl p-4 shadow-[0_3px_0_#263D5B] flex gap-3.5 transition-all hover:-translate-y-0.5 hover:shadow-[0_5px_0_#263D5B]"
                            >
                                <div className="w-11 h-11 shrink-0 bg-amber-100 rounded-xl border-2 border-[#263D5B] flex items-center justify-center text-[#C83000] shadow-[0_2px_0_#263D5B]">
                                    <IconComponent size={20} />
                                </div>
                                <div className="flex-1 flex flex-col justify-between">
                                    <div>
                                        <h4 className="text-xs font-black text-[#263D5B] mb-1 font-mono">{item.name}</h4>
                                        <p className="text-[10px] text-[#475569] leading-relaxed mb-2 font-medium">{item.description}</p>
                                    </div>
                                    <div className="text-[9px] text-[#475569] font-mono font-semibold bg-[#FAF7F0] p-2 rounded-xl border border-[#263D5B]/20 mb-3 leading-relaxed">
                                        {item.specs}
                                    </div>
                                    <button
                                        onClick={() => {
                                            onSelectModule(item.targetModule);
                                            setIsOpen(false);
                                        }}
                                        className="w-full py-2 btn-3d btn-3d-orange rounded-xl text-[10px] font-black tracking-widest uppercase flex items-center justify-center gap-1 cursor-pointer"
                                    >
                                        Sử dụng thiết bị
                                        <ChevronRight size={12} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
};
