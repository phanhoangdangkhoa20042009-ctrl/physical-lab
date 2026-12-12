import fs from 'fs';
import path from 'path';

const filePath = path.resolve('constants.ts');
const _outputPath = path.resolve('constants_fixed.ts');

try {
    console.log(`Reading ${filePath}...`);
    // Read as UTF-8 string (which contains the mojibake characters)
    const content = fs.readFileSync(filePath, 'utf8');

    // Convert string to buffer using 'binary' (Latin-1) to recover original bytes
    // This assumes the mojibake characters map 1:1 to bytes 0-255
    const buffer = Buffer.from(content, 'binary');

    // valid UTF-8 check? 
    // If the buffer is valid UTF-8, we can decode it.

    const fixedContent = buffer.toString('utf8');

    console.log("--- Preview Original (First 100 chars) ---");
    console.log(content.substring(0, 100));
    console.log("\n--- Preview Fixed (First 100 chars) ---");
    console.log(fixedContent.substring(0, 100));

    // Sanity check: "Nguyễn"
    if (fixedContent.includes("Nguyễn") || fixedContent.includes("Vật lý")) {
        console.log("\nSUCCESS: Detected correct Vietnamese characters!");
        fs.writeFileSync(filePath, fixedContent, 'utf8'); // Overwrite directly? Or safely?
        // Let's safe write for now
        console.log(`Saved fixed content to ${filePath}`);
    } else {
        console.warn("\nWARNING: Fixed content does not look basically correct. NOT saving.");
    }

} catch (err) {
    console.error("Error:", err);
}

