
const http = require('http');

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/',
    method: 'GET',
    timeout: 1000 // 1s timeout
};

const req = http.request(options, (res) => {
    if (res.statusCode === 200) {
        console.log("✅ Server Ready (200 OK)");
        process.exit(0);
    } else {
        // console.log(`⏳ Server Responded ${res.statusCode} (Waiting...)`);
        process.exit(1);
    }
});

req.on('error', () => {
    // console.error(`⏳ Connection Refused (Waiting...)`);
    process.exit(1);
});

req.end();
