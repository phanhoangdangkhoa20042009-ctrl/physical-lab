/**
 * ANTIGRAVITY SERVICE V5
 * Fix: Rotate Key on 400 (Expired/Invalid) Errors
 */

import { GoogleGenerativeAI } from "@google/generative-ai";

const CONFIG = {
    MAX_RETRIES: 2,             // Fail fast to allow key rotation
    BASE_DELAY: 2000,
    MAX_DELAY: 15000,
    TIMEOUT: 45000,
};

// CẬP NHẬT DANH SÁCH MODEL (Safe Mode)
// Nguồn: https://ai.google.dev/gemini-api/docs/models — cập nhật 2026-06-14
const DEFAULT_MODEL_PRIORITY = [
    "gemini-2.5-flash",   // ✅ Bản mới nhất, hoạt động ổn định
    "gemini-2.0-flash",   // ✅ Dự phòng
    "gemini-1.5-flash",
];

const getModelPriority = (): string[] => {
    try {
        const userModel = localStorage.getItem('GEMINI_MODEL');
        if (userModel) {
            return Array.from(new Set([userModel, ...DEFAULT_MODEL_PRIORITY]));
        }
    } catch (e) {
        // Safe check for SSR
    }
    return DEFAULT_MODEL_PRIORITY;
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getBackoffTime = (attempt: number) => {
    const exp = Math.pow(2, attempt) * CONFIG.BASE_DELAY;
    const jitter = Math.random() * 1000;
    return Math.min(exp + jitter, CONFIG.MAX_DELAY);
};

export class AntigravityClient {
    private apiKeys: string[];
    private currentKeyIndex = 0;
    private genAI: GoogleGenerativeAI;

    constructor(apiKeys: string | string[]) {
        this.apiKeys = Array.isArray(apiKeys) ? apiKeys : [apiKeys];
        if (this.apiKeys.length === 0 || !this.apiKeys[0]) throw new Error("No Valid API Key provided");

        // Initialize with first key
        this.genAI = new GoogleGenerativeAI(this.apiKeys[0]);
        console.log(`🔑 [Antigravity] Initialized with Key #${this.currentKeyIndex + 1} (...${this.apiKeys[0].slice(-6)})`);
    }

    /**
     * Rotates to the next available API Key.
     * Returns true if rotation was successful (there are multiple keys).
     */
    private rotateKey(): boolean {
        if (this.apiKeys.length <= 1) return false;

        this.currentKeyIndex = (this.currentKeyIndex + 1) % this.apiKeys.length;
        const nextKey = this.apiKeys[this.currentKeyIndex];
        console.log(`🔄 [Antigravity] Switching to Backup Key #${this.currentKeyIndex + 1} (...${nextKey.slice(-6)})`);
        this.genAI = new GoogleGenerativeAI(nextKey);
        return true;
    }

    async generateContent(prompt: string, imageBase64?: string, systemInstruction?: string, generationConfig?: any) {
        let lastError: any = null;
        let errorsLog: string[] = [];
        const activePriority = getModelPriority();

        for (const modelName of activePriority) {
            console.log(`🚀 [Antigravity] Kích hoạt: ${modelName}`);

            try {
                const result = await this.executeWithRetry(modelName, prompt, imageBase64, systemInstruction, generationConfig);
                return { result, usedModel: modelName };
            } catch (error: any) {
                console.warn(`⚠️ [Antigravity] ${modelName} thất bại.`);
                lastError = error;
                errorsLog.push(`${modelName}: ${error.message}`);

                // Fail-over logic: Continue to next model
                continue;
            }
        }

        // Nếu chạy hết vòng lặp mà không return được
        console.error("🔥 [Antigravity] Toàn bộ hệ thống thất bại.", errorsLog);
        throw new Error(`Hệ thống đang bảo trì hoặc quá tải. Vui lòng thử lại sau. (Chi tiết: ${lastError?.message})`);
    }

    private async executeWithRetry(modelName: string, prompt: string, imageBase64?: string, systemInstruction?: string, generationConfig?: any) {
        let contentPart: any[] = [prompt];
        if (imageBase64) {
            const data = imageBase64.split(',')[1] || imageBase64;
            contentPart = [prompt, { inlineData: { data, mimeType: "image/jpeg" } }];
        }

        let attempt = 0;
        let rotationCount = 0;

        while (attempt <= CONFIG.MAX_RETRIES) {
            try {
                // IMPORTANT: Access genAI directly here so it uses the *current* rotated instance
                const model = this.genAI.getGenerativeModel({
                    model: modelName,
                    systemInstruction: systemInstruction,
                    generationConfig: generationConfig
                });

                const result = await model.generateContent(contentPart);
                return result;
            } catch (error: any) {

                // AUTO-KEY ROTATION LOGIC
                // Updated V5: Catch 400 (Expired/Invalid) AND 429 (Quota)
                const status = error.status || 0;
                const msg = (error.message || "").toLowerCase();

                const isQuotaError = status === 429 || msg.includes("429") || msg.includes("quota");
                const isAuthError = status === 400 || status === 403 || msg.includes("key expired") || msg.includes("api key") || msg.includes("not valid");

                // Prevent infinite loop by tracking rotation count in a single retry block
                if ((isQuotaError || isAuthError) && rotationCount < this.apiKeys.length) {
                    console.warn(`⚡ [Antigravity] Key Failure (${status}: ${msg}). Attempting rotation...`);
                    if (this.rotateKey()) {
                        rotationCount++;
                        // Don't increment attempt, retry immediately with new key
                        continue;
                    }
                }

                attempt++;
                rotationCount = 0; // Reset rotation count for next retry with backoff

                // Kiểm tra lỗi 404 (Not Found) -> Fail ngay lập tức
                if (msg.includes("404") || msg.includes("not found")) {
                    console.log(`🚫 [Antigravity] Model ${modelName} không tồn tại (404). Bỏ qua.`);
                    throw error;
                }

                if (attempt > CONFIG.MAX_RETRIES || !this.isTransientError(error)) {
                    throw error;
                }

                const waitTime = getBackoffTime(attempt);
                console.log(`⏳ [Antigravity] ${modelName} quá tải (${status}). Chờ ${Math.round(waitTime / 1000)}s...`);
                await delay(waitTime);
            }
        }
    }

    private isTransientError(error: any): boolean {
        const msg = (error.message || "").toLowerCase();
        return (
            msg.includes("429") ||
            msg.includes("503") ||
            msg.includes("500") ||
            msg.includes("quota") ||
            msg.includes("overloaded")
        );
    }
}
