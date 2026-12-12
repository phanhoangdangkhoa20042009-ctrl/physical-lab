const puppeteer = require('puppeteer');

(async () => {
    console.log('=== KÍCH HOẠT HỆ THỐNG KIỂM THỬ RUNTIME TỰ ĐỘNG ===');
    let browser;
    try {
        console.log('Thử kết nối tới Chrome đang chạy qua port 9222...');
        browser = await puppeteer.connect({
            browserURL: 'http://127.0.0.1:9222'
        });
        console.log('✅ Đã kết nối thành công tới trình duyệt đang mở!');
    } catch {
        console.log('⚠️ Không tìm thấy trình duyệt debug (9222). Khởi chạy Chrome Headless mới...');
        try {
            browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            });
            console.log('✅ Đã khởi tạo Chrome Headless thành công!');
        } catch (launchErr) {
            console.error('❌ Lỗi nghiêm trọng: Không thể khởi chạy Puppeteer:', launchErr.message);
            process.exit(1);
        }
    }
    
    const page = await browser.newPage();
    // Thiết lập viewport lớn để tránh lỗi responsive của sidebar
    await page.setViewport({ width: 1440, height: 900 });
    
    let errors = [];
    let warnings = [];
    
    page.on('console', msg => {
        const text = msg.text();
        if (msg.type() === 'error') {
            errors.push(`[CONSOLE ERROR] ${text}`);
            console.log(`🔴 BROWSER ERROR: ${text}`);
        } else if (msg.type() === 'warning') {
            warnings.push(`[CONSOLE WARN] ${text}`);
        }
    });
    
    page.on('pageerror', err => {
        const errStr = err.toString();
        errors.push(`[PAGE CRASH] ${errStr}`);
        console.log(`🔴 PAGE EXCEPTION: ${errStr}`);
    });

    console.log('Đang truy cập ứng dụng https://physical-lab-phanhoangdangkhoa.web.app ...');
    try {
        await page.goto('https://physical-lab-phanhoangdangkhoa.web.app', { waitUntil: 'networkidle2', timeout: 20000 });
        console.log('✅ Trang chủ load thành công.');
        
        console.log('Chờ 3 giây để hệ thống ổn định...');
        await new Promise(r => setTimeout(r, 3000));

        // 1. Kiểm tra điều hướng Simulations qua DockNav
        console.log('Đang tìm nút "Mô Phỏng" trên DockNav...');
        const dockSimSelector = 'button[aria-label="Mô Phỏng"]';
        await page.waitForSelector(dockSimSelector, { visible: true, timeout: 5000 });
        await page.click(dockSimSelector);
        console.log('✅ Đã click chuyển sang tab Mô Phỏng.');
        
        await new Promise(r => setTimeout(r, 3000)); // Chờ load SimulationsView và lab mặc định (collision_pro)

        // 2. Chạy qua tất cả các Lab bằng cách giả lập click các nút trong AnimatedSidebar
        // Lấy danh sách các nút và ID từ sidebar
        const labs = [
            { id: 'collision_pro', name: 'Va Chạm Đàn Hồi' },
            { id: 'lab', name: 'Dao Động Cơ' },
            { id: 'pendulum', name: 'Con Lắc Đôi (Chaos)' },
            { id: 'projectile', name: 'Chuyển Động Ném' },
            { id: 'wave', name: 'Sóng Cơ & Âm Học' },
            { id: 'circuit', name: 'Mạch Điện 2D (Lab)' },
            { id: 'capacitor', name: 'Tụ Điện & Mạch RC' },
            { id: 'faraday', name: 'Cảm Ứng Từ (Basic)' },
            { id: 'static', name: 'Tĩnh Điện Trường' },
            { id: 'thermo', name: 'Nhiệt Động Lực Học' },
            { id: 'optics', name: 'Quang Hình (Pro)' },
            { id: 'interference', name: 'Giao Thoa Ánh Sáng' },
            { id: 'builder', name: 'Sandbox Vật Lý (2D)' },
            { id: 'astronomy', name: 'Hệ Mặt Trời (3D)' }
        ];

        console.log('\n--- BẮT ĐẦU VÒNG LẶP KIỂM THỬ CHUYỂN LAB CHUYÊN SÂU ---');
        for (const lab of labs) {
            console.log(`👉 Chuyển sang Lab: ${lab.name} (${lab.id})...`);
            
            // Tìm nút tương ứng và click
            const clicked = await page.evaluate((labId) => {
                const buttons = Array.from(document.querySelectorAll('button'));
                // Tìm button có handler onclick chứa route id hoặc key trùng khớp
                const btn = buttons.find(b => b.outerHTML.includes(labId) || b.textContent.includes(labId));
                if (btn) {
                    btn.click();
                    return true;
                }
                
                // Fallback: thay đổi trực tiếp React state nếu có hoặc giả lập trigger
                // Click nút thông qua API
                return false;
            }, lab.id);

            // Fallback điều hướng bằng cách click vào các thẻ button dựa trên aria-label hoặc thuộc tính text
            if (!clicked) {
                try {
                    // Thử tìm button có text hoặc title phù hợp
                    const element = await page.evaluateHandle((labName) => {
                        const btns = Array.from(document.querySelectorAll('button'));
                        return btns.find(b => (b.textContent && b.textContent.includes(labName)) || (b.ariaLabel && b.ariaLabel.includes(labName)));
                    }, lab.name);
                    
                    if (element && element.asElement()) {
                        await element.asElement().click();
                        console.log(`   (Click thành công qua text/aria-label: ${lab.name})`);
                    } else {
                        // Kế hoạch C: Force set hash URL nếu component có hỗ trợ lắng nghe
                        await page.evaluate((id) => {
                            // Gọi hàm callback onSelectMode trên view nếu được gắn toàn cục
                            // Hoặc giả lập click qua query string
                            console.log(`   Cannot find button for ${id}, skipping click`);
                        }, lab.id);
                    }
                } catch (clickErr) {
                    console.log(`   ⚠️ Lỗi khi click button: ${clickErr.message}`);
                }
            }

            // Chờ 2.5 giây để load tài nguyên R3F/Physics và kiểm tra lỗi crash
            await new Promise(r => setTimeout(r, 2500));
            
            // Chụp màn hình để xác nhận visual
            // (Chỉ chụp nếu chạy chế độ debug hoặc lưu tạm)
        }
        
        console.log('\n--- KẾT THÚC VÒNG LẶP KIỂM THỬ ---');
        console.log('\n=======================================');
        console.log('📊 BÁO CÁO RUNTIME LỖI:');
        if (errors.length === 0) {
            console.log('✅ HỆ THỐNG KHÔNG CÓ LỖI RUNTIME NÀO! (0 errors)');
        } else {
            console.log(`❌ Phát hiện ${errors.length} lỗi trong quá trình chạy:`);
            errors.forEach((err, i) => console.log(`   [Lỗi ${i+1}]: ${err}`));
        }
        console.log(`⚠️ Số lượng cảnh báo (Warnings): ${warnings.length}`);
        console.log('=======================================');

    } catch (e) {
        console.error('❌ Lỗi kịch bản hoặc timeout:', e.message);
    } finally {
        await page.close();
        if (browser) {
            await browser.close();
        }
        console.log('Đã đóng kết nối trình duyệt.');
    }
})();
