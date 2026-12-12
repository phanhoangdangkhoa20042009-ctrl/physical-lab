/**
 * Centralized AI Client for Physical Lab
 * Unified gateway communicating with backend Firebase Functions (callGeminiAPI)
 * Standard Model: gemini-2.0-flash-exp
 */

export interface AIRequestOptions {
    prompt: string;
    imageBase64?: string;
    systemInstruction?: string;
    responseMode?: 'text' | 'json';
    timeoutMs?: number;
}

export interface AIResponse {
    success: boolean;
    text: string;
    usedModel: string;
    error?: string;
}

const FUNCTIONS_URL = import.meta.env.VITE_FIREBASE_FUNCTIONS_URL || 
                      import.meta.env.VITE_VERCEL_API_URL || 
                      '/api';

export class AIClient {
    private static readonly DEFAULT_TIMEOUT = 20000;
    private static readonly MODEL = 'gemini-2.0-flash-exp';

    /**
     * Send structured prompt to backend Firebase Functions / API Proxy
     */
    static async request(options: AIRequestOptions): Promise<AIResponse> {
        const {
            prompt,
            imageBase64,
            systemInstruction = 'Bạn là trợ lý Vật lý (Physical Lab AI). Trả lời ngắn gọn, chính xác bằng tiếng Việt. Dùng LaTeX $...$ cho công thức.',
            responseMode = 'text',
            timeoutMs = this.DEFAULT_TIMEOUT
        } = options;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        try {
            // Chuẩn bị payload tương thích cả Firebase onCall và Vercel Serverless
            const endpoint = FUNCTIONS_URL.endsWith('/gemini') ? FUNCTIONS_URL : `${FUNCTIONS_URL}/gemini`;
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    data: {
                        prompt,
                        imageBase64,
                        systemInstruction,
                        responseMode,
                        model: this.MODEL
                    },
                    // Tương thích phẳng
                    prompt,
                    imageBase64,
                    systemInstruction,
                    responseMode,
                    model: this.MODEL
                }),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`Máy chủ AI phản hồi lỗi: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            // Xử lý cả response từ Firebase onCall (data.result) và API phẳng (data.text)
            const resultData = data.result || data;
            const text = resultData.text || resultData.response || '';

            return {
                success: true,
                text,
                usedModel: resultData.usedModel || this.MODEL
            };
        } catch (err: any) {
            clearTimeout(timeoutId);
            const isAborted = err.name === 'AbortError';
            const errorMessage = isAborted 
                ? 'Yêu cầu tới AI đã quá thời gian chờ (Timeout). Vui lòng thử lại.'
                : (err.message || 'Không thể kết nối tới máy chủ AI.');

            return {
                success: false,
                text: '',
                usedModel: this.MODEL,
                error: errorMessage
            };
        }
    }
}

export const callGeminiAPI = async (params: {
    prompt: string;
    imageBase64?: string;
    systemInstruction?: string;
    responseMode?: 'text' | 'json';
}) => {
    return AIClient.request(params);
};
