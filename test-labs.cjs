const puppeteer = require('puppeteer');

(async () => {
    console.log('Khởi động Puppeteer...');
    const browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    
    // Đăng ký log lỗi console
    let errors = [];
    page.on('console', msg => {
        if (msg.type() === 'error') {
            errors.push(msg.text());
        }
    });
    
    page.on('pageerror', err => {
        errors.push(err.toString());
    });

    console.log('Đang truy cập http://localhost:3005 ...');
    try {
        await page.goto('http://localhost:3005', { waitUntil: 'networkidle2' });
        
        console.log('Đang chờ load ứng dụng...');
        await page.waitForTimeout(3000); // Chờ 3s cho 3D render

        console.log('=> Các lỗi thu thập được trong quá trình render ban đầu:');
        if (errors.length === 0) {
            console.log('✅ Không có lỗi Runtime/Console nào!');
        } else {
            errors.forEach((err, i) => console.log(`❌ Lỗi ${i+1}:`, err));
        }
        
    } catch (e) {
        console.error('Không thể truy cập ứng dụng:', e);
    } finally {
        await browser.close();
    }
})();
